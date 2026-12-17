// Configuración por variables de entorno (backend/.env, nunca versionado).
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const entero = (v: string | undefined, porDefecto: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : porDefecto;
};

export interface Config {
  puerto: number;
  host: string;
  rutaBd: string;
  /**
   * Conexión a PostgreSQL (Supabase): si existe, la base es PostgreSQL y RUTA_BD se ignora.
   * Sin ella, SQLite local en RUTA_BD (desarrollo y pruebas).
   */
  urlBd: string | undefined;
  /** Esquema de PostgreSQL (por defecto public). Solo para pruebas aisladas. */
  esquemaBd: string | undefined;
  origenesPermitidos: string[];
  cookieSegura: boolean;
  confiarProxy: boolean;
  produccion: boolean;
  diasSesion: number;
  /** Cuentas nuevas por IP y hora (frena registros masivos). */
  limiteRegistro: number;
  /** Raíz del contenido compartido (content/). */
  rutaContenido: string;
  /** Clave del proveedor de IA (opcional). Sin ella, las evaluaciones con IA se desactivan. */
  claveIa: string | undefined;
  /**
   * Cuenta de prueba compartida (demostraciones). Si se define, se crea al arrancar y la
   * página de ingreso ofrece «Usar credenciales de prueba». Sus datos los ve cualquiera.
   */
  cuentaPrueba: { correo: string; contrasena: string } | null;
}

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    // PORT: el que asignan plataformas como Render
    puerto: entero(env.PUERTO ?? env.PORT, 4054),
    host: env.HOST ?? '127.0.0.1',
    urlBd: env.DATABASE_URL?.trim() || undefined,
    esquemaBd: env.ESQUEMA_BD?.trim() || undefined,
    rutaBd: env.RUTA_BD === ':memory:' ? ':memory:' : resolve(raiz, env.RUTA_BD ?? './datos/aura.db'),
    origenesPermitidos: (env.ORIGENES_PERMITIDOS ?? 'http://localhost:4046,http://localhost:5173')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean),
    cookieSegura: env.COOKIE_SEGURA !== 'false',
    confiarProxy: env.CONFIAR_PROXY === 'true',
    produccion: env.NODE_ENV === 'production',
    diasSesion: entero(env.DIAS_SESION, 14),
    limiteRegistro: entero(env.LIMITE_REGISTRO, 5),
    rutaContenido: resolve(raiz, env.RUTA_CONTENIDO ?? '../content'),
    // Se acepta también «CLAUDE_API_KEY =» (con espacio antes del igual), como suele quedar al editar el .env a mano
    claveIa: (env.CLAUDE_API_KEY ?? env['CLAUDE_API_KEY '])?.trim() || undefined,
    cuentaPrueba:
      env.CUENTA_PRUEBA_CORREO?.trim() && env.CUENTA_PRUEBA_CLAVE?.trim()
        ? { correo: env.CUENTA_PRUEBA_CORREO.trim().toLowerCase(), contrasena: env.CUENTA_PRUEBA_CLAVE.trim() }
        : null,
  };
}
