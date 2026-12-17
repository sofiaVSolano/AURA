// Base de datos en PostgreSQL (Supabase). Mismo modelo y mismas restricciones que el
// esquema v4 de SQLite (bd.ts), con migraciones versionadas en la tabla aura_esquema.
// Diccionario de datos: docs/16-base-de-datos.md
import postgres from 'postgres';
import { bdPostgres, type Bd } from './conexion.ts';

const FECHA = (c: string) => `${c} text NOT NULL CHECK (${c} ~ '^[0-9]{4}-[01][0-9]-[0-3][0-9]')`;
const FECHA_OPCIONAL = (c: string) => `${c} text CHECK (${c} IS NULL OR ${c} ~ '^[0-9]{4}-[01][0-9]-[0-3][0-9]')`;
const ID = 'id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY';
const USUARIO = 'usuario_id integer NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE';
const BOOLEANO = (c: string) => `${c} smallint NOT NULL CHECK (${c} IN (0, 1))`;
const TIPOS_EXPERIENCIA = "'contenido-explorado', 'reflexion-registrada', 'experiencia-compartida', 'ejercicio-completado', 'sustentacion-practicada', 'avance-academico'";

export const TABLAS = [
  'usuarios', 'sesiones', 'experiencias', 'evaluaciones_ia', 'modulos_guardados', 'aura_perfiles', 'aura_decoraciones',
  'emocional_guardados', 'emocional_vistos', 'emocional_aprendizajes', 'academica_temas', 'academica_avances', 'academica_actividades',
] as const;

const ESQUEMA_1 = `
  CREATE TABLE usuarios (
    ${ID},
    -- El correo se guarda siempre en minúsculas: UNIQUE equivale a no distinguir mayúsculas
    correo text NOT NULL UNIQUE CHECK (length(correo) BETWEEN 3 AND 254 AND correo = lower(correo)),
    hash text NOT NULL CHECK (hash LIKE 'scrypt$%'),
    ${FECHA('creado')},
    consentimiento_version text NOT NULL,
    ${FECHA('consentimiento_fecha')}
  );

  CREATE TABLE sesiones (
    ${ID},
    token_hash text NOT NULL UNIQUE CHECK (length(token_hash) = 64),
    ${USUARIO},
    csrf text NOT NULL,
    ${FECHA('creada')},
    ${FECHA('expira')}
  );
  CREATE INDEX sesiones_usuario ON sesiones(usuario_id);
  CREATE INDEX sesiones_expira ON sesiones(expira);

  CREATE TABLE experiencias (
    ${ID},
    uid text NOT NULL UNIQUE,
    ${USUARIO},
    tipo text NOT NULL CHECK (tipo IN (${TIPOS_EXPERIENCIA})),
    dimension text NOT NULL CHECK (dimension IN ('emocional', 'academica')),
    ref_id text NOT NULL CHECK (length(ref_id) BETWEEN 1 AND 121),
    ${FECHA('fecha')},
    UNIQUE (usuario_id, tipo, ref_id)
  );
  CREATE INDEX experiencias_usuario ON experiencias(usuario_id, fecha);

  CREATE TABLE evaluaciones_ia (
    ${ID},
    ${USUARIO},
    clave text NOT NULL CHECK (clave = 'tesis' OR clave LIKE 'redaccion:%'),
    ${FECHA('fecha')}
  );
  CREATE INDEX evaluaciones_ia_usuario ON evaluaciones_ia(usuario_id, clave);

  CREATE TABLE modulos_guardados (
    ${ID},
    ${USUARIO},
    modulo text NOT NULL CHECK (modulo IN ('mi-aura', 'emocional', 'academica')),
    ${FECHA('actualizado')},
    UNIQUE (usuario_id, modulo)
  );

  CREATE TABLE aura_perfiles (
    ${ID},
    usuario_id integer NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
    nombre text NOT NULL CHECK (length(nombre) BETWEEN 1 AND 24),
    color_principal text NOT NULL,
    color_complementario text NOT NULL,
    forma text NOT NULL,
    expresion text NOT NULL,
    ${BOOLEANO('onboarding_completado')},
    momento_proyecto text,
    ${FECHA_OPCIONAL('fecha_inicio')},
    ultima_etapa_vista text NOT NULL
  );

  CREATE TABLE aura_decoraciones (
    ${ID},
    ${USUARIO},
    decoracion text NOT NULL,
    orden integer NOT NULL CHECK (orden >= 0),
    UNIQUE (usuario_id, decoracion)
  );

  CREATE TABLE emocional_guardados (
    ${ID},
    ${USUARIO},
    video_id text NOT NULL,
    orden integer NOT NULL CHECK (orden >= 0),
    UNIQUE (usuario_id, video_id)
  );

  CREATE TABLE emocional_vistos (
    ${ID},
    ${USUARIO},
    video_id text NOT NULL,
    fraccion double precision NOT NULL CHECK (fraccion BETWEEN 0 AND 1),
    ${BOOLEANO('completado')},
    UNIQUE (usuario_id, video_id)
  );

  CREATE TABLE emocional_aprendizajes (
    ${ID},
    uid text NOT NULL,
    ${USUARIO},
    video_id text NOT NULL,
    texto text NOT NULL CHECK (length(texto) BETWEEN 1 AND 1000),
    ${FECHA('fecha')},
    UNIQUE (usuario_id, uid)
  );

  CREATE TABLE academica_temas (
    ${ID},
    ${USUARIO},
    tema_id text NOT NULL,
    estado text NOT NULL CHECK (estado IN ('en-curso', 'explorado')),
    UNIQUE (usuario_id, tema_id)
  );

  CREATE TABLE academica_avances (
    ${ID},
    uid text NOT NULL,
    ${USUARIO},
    tema_id text NOT NULL,
    texto text NOT NULL CHECK (length(texto) BETWEEN 1 AND 1500),
    ${FECHA('fecha')},
    UNIQUE (usuario_id, uid)
  );

  CREATE TABLE academica_actividades (
    ${ID},
    ${USUARIO},
    clave text NOT NULL CHECK (clave LIKE '%/%'),
    ${FECHA('fecha')},
    UNIQUE (usuario_id, clave)
  );

  -- Vista de revisión: cuántos datos tiene cada cuenta (sin correo ni contenido)
  CREATE VIEW resumen_cuentas WITH (security_invoker = true) AS
  SELECT u.id, u.creado,
    (SELECT COUNT(*) FROM experiencias e WHERE e.usuario_id = u.id)::int AS experiencias,
    (SELECT COUNT(*) FROM emocional_guardados g WHERE g.usuario_id = u.id)::int AS guardados,
    (SELECT COUNT(*) FROM emocional_vistos v WHERE v.usuario_id = u.id)::int AS videos_vistos,
    (SELECT COUNT(*) FROM emocional_aprendizajes a WHERE a.usuario_id = u.id)::int AS aprendizajes,
    (SELECT COUNT(*) FROM academica_temas t WHERE t.usuario_id = u.id)::int AS temas_marcados,
    (SELECT COUNT(*) FROM academica_avances a WHERE a.usuario_id = u.id)::int AS avances,
    (SELECT COUNT(*) FROM academica_actividades a WHERE a.usuario_id = u.id)::int AS actividades,
    (SELECT COUNT(*) FROM evaluaciones_ia i WHERE i.usuario_id = u.id)::int AS evaluaciones_ia
  FROM usuarios u;
`;

/**
 * Supabase publica por defecto las tablas del esquema public en su API REST (roles anon y
 * authenticated). AURA no la usa: solo su backend entra a la base. Se activa RLS sin
 * políticas (nadie más puede leer ni escribir) y se retiran los permisos de esos roles.
 * El backend se conecta como dueño de las tablas, al que RLS no aplica.
 */
const PROTEGER = `
  DO $$
  DECLARE t text;
  BEGIN
    FOREACH t IN ARRAY ARRAY[${TABLAS.map((t) => `'${t}'`).join(', ')}] LOOP
      EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    END LOOP;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA %I FROM anon, authenticated', current_schema());
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA %I FROM anon, authenticated', current_schema());
    END IF;
  END $$;
`;

const MIGRACIONES: string[] = [ESQUEMA_1];

/** Versión del esquema que deja este código. */
export const VERSION_ESQUEMA_PG = MIGRACIONES.length;

/** Aplica las migraciones pendientes (con un candado: dos instancias no migran a la vez). */
async function migrar(sql: postgres.Sql): Promise<void> {
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(4054)`;
    await tx.unsafe('CREATE TABLE IF NOT EXISTS aura_esquema (version integer NOT NULL)');
    await tx.unsafe('ALTER TABLE aura_esquema ENABLE ROW LEVEL SECURITY');
    const [fila] = await tx<Array<{ version: number }>>`SELECT version FROM aura_esquema`;
    const version = fila?.version ?? 0;
    if (!fila) await tx`INSERT INTO aura_esquema (version) VALUES (0)`;
    for (let v = version; v < MIGRACIONES.length; v++) await tx.unsafe(MIGRACIONES[v]!);
    if (version < MIGRACIONES.length) await tx`UPDATE aura_esquema SET version = ${MIGRACIONES.length}`;
    await tx.unsafe(PROTEGER);
  });
}

export interface OpcionesPg {
  /** Esquema donde viven las tablas (por defecto public). Las pruebas usan uno temporal. */
  esquema?: string | undefined;
  /** Conexiones simultáneas como máximo (el plan gratuito de Supabase admite pocas). */
  maximo?: number;
}

/** Abre la conexión y deja la base migrada. `listo` falla si no se pudo conectar o migrar. */
export function abrirBdPostgres(url: string, { esquema, maximo = 5 }: OpcionesPg = {}): { bd: Bd; listo: Promise<void>; sql: postgres.Sql } {
  if (esquema !== undefined && !/^[a-z_][a-z0-9_]{0,62}$/.test(esquema)) throw new Error('Nombre de esquema no válido');
  const sql = postgres(url, {
    ssl: /localhost|127\.0\.0\.1/.test(new URL(url).hostname) ? false : 'require',
    max: maximo,
    idle_timeout: 60,
    connect_timeout: 15,
    // El pooler de Supabase en modo transacción no admite sentencias preparadas con nombre
    prepare: false,
    onnotice: () => undefined,
    ...(esquema && { connection: { search_path: esquema } }),
  });
  const listo = (async () => {
    if (esquema) await sql.unsafe(`CREATE SCHEMA IF NOT EXISTS ${esquema}`);
    await migrar(sql);
  })();
  return { bd: bdPostgres(sql), listo, sql };
}
