// Revisión de la base de datos sin exponer contenido personal: esquema, filas por
// tabla y totales por cuenta (sin correos ni textos). Uso: npm run bd:resumen
// Con DATABASE_URL revisa PostgreSQL (Supabase); si no, el archivo SQLite de RUTA_BD.
import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { leerConfig } from './config.ts';
import { abrirBdPostgres } from './bdPostgres.ts';
import { bdSqlite, type Bd } from './conexion.ts';

const config = leerConfig();
let bd: Bd;
let titulo: string;
let version: number;
let tablas: string[];
let columnasDe: (tabla: string) => Promise<string[]>;

if (config.urlBd) {
  const pg = abrirBdPostgres(config.urlBd, { esquema: config.esquemaBd, maximo: 1 });
  await pg.listo;
  bd = pg.bd;
  titulo = `PostgreSQL (${new URL(config.urlBd).hostname})`;
  version = (await bd.uno<{ version: number }>('SELECT version FROM aura_esquema'))?.version ?? 0;
  tablas = (
    await bd.todos<{ t: string }>("SELECT table_name AS t FROM information_schema.tables WHERE table_schema = current_schema() AND table_type = 'BASE TABLE' ORDER BY 1")
  ).map((f) => f.t);
  columnasDe = async (t) =>
    (await bd.todos<{ c: string }>('SELECT column_name AS c FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ? ORDER BY ordinal_position', t)).map(
      (f) => f.c,
    );
} else {
  if (!existsSync(config.rutaBd)) {
    console.log(`No hay base de datos en ${config.rutaBd} (se crea al iniciar el API).`);
    process.exit(0);
  }
  const db = new DatabaseSync(config.rutaBd, { readOnly: true });
  bd = { ...bdSqlite(db), cerrar: async () => db.close() };
  titulo = config.rutaBd;
  version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  tablas = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as Array<{ name: string }>).map((f) => f.name);
  columnasDe = async (t) => (db.prepare(`PRAGMA table_info("${t}")`).all() as Array<{ name: string }>).map((c) => c.name);
}

console.log(`Base: ${titulo}\nVersión del esquema: ${version}\n`);
console.log('Tabla'.padEnd(26) + 'Filas   Columnas');
for (const t of tablas) {
  // Los nombres de tabla vienen del catálogo de la propia base, no de una entrada externa
  const filas = (await bd.uno<{ n: number }>(`SELECT CAST(COUNT(*) AS INTEGER) AS n FROM "${t}"`))?.n ?? 0;
  console.log(t.padEnd(26) + String(filas).padStart(5) + '   ' + (await columnasDe(t)).join(', '));
}

const cuentas = await bd.todos<Record<string, unknown>>('SELECT * FROM resumen_cuentas ORDER BY creado');
console.log(`\nCuentas: ${cuentas.length} (por id interno, sin correo)`);
for (const c of cuentas) {
  const { id, creado, ...conteos } = c;
  console.log(`  #${String(id).padEnd(5)} creada ${String(creado).slice(0, 10)}  ` + Object.entries(conteos).map(([k, v]) => `${k}=${v}`).join(' '));
}
await bd.cerrar();
