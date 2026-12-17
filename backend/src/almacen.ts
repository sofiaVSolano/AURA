// Datos personales en tablas normalizadas (una fila por dato, con sus restricciones).
// El API sigue intercambiando el «estado» de cada módulo como antes (mismo contrato
// con el frontend): aquí se traduce estado ⇄ tablas. Los estados ya llegan validados.
import type { Bd } from './conexion.ts';
import type { EstadoAura } from '../../frontend/src/features/mi-aura/dominio/modelo.ts';
import type { EstadoEmocional } from '../../frontend/src/features/emocional/dominio/estadoEmocional.ts';
import type { EstadoAcademico } from '../../frontend/src/features/academica/dominio/estadoAcademico.ts';

export const MODULOS = ['mi-aura', 'emocional', 'academica'] as const;
export type Modulo = (typeof MODULOS)[number];

/** Tablas de cada módulo (las experiencias de Mi AURA viven aparte: solo las escribe el servidor). */
const TABLAS: Record<Modulo, string[]> = {
  'mi-aura': ['aura_perfiles', 'aura_decoraciones'],
  emocional: ['emocional_guardados', 'emocional_vistos', 'emocional_aprendizajes'],
  academica: ['academica_temas', 'academica_avances', 'academica_actividades'],
};

/** ¿La persona ya guardó este módulo alguna vez? (distingue «vacío» de «nunca guardado»). */
export async function existeModulo(db: Bd, usuarioId: number, modulo: Modulo): Promise<boolean> {
  return Boolean(await db.uno('SELECT 1 FROM modulos_guardados WHERE usuario_id = ? AND modulo = ?', usuarioId, modulo));
}

export async function leerModulo(db: Bd, usuarioId: number, modulo: Modulo): Promise<EstadoAura | EstadoEmocional | EstadoAcademico | null> {
  if (modulo === 'mi-aura') return leerAura(db, usuarioId);
  if (!(await existeModulo(db, usuarioId, modulo))) return null;
  return modulo === 'emocional' ? leerEmocional(db, usuarioId) : leerAcademica(db, usuarioId);
}

/**
 * Reemplaza el módulo completo de la persona (en una transacción: todo o nada).
 * Si ya se está dentro de una transacción, `db` debe ser la conexión de esa transacción.
 */
export async function escribirModulo(
  db: Bd,
  usuarioId: number,
  modulo: Modulo,
  estado: unknown,
  { dentroDeTransaccion = false, actualizado = new Date().toISOString() }: { dentroDeTransaccion?: boolean; actualizado?: string } = {},
): Promise<void> {
  const hacer = async (t: Bd) => {
    await borrarTablas(t, usuarioId, modulo);
    if (modulo === 'mi-aura') await escribirAura(t, usuarioId, estado as EstadoAura);
    else if (modulo === 'emocional') await escribirEmocional(t, usuarioId, estado as EstadoEmocional);
    else await escribirAcademica(t, usuarioId, estado as EstadoAcademico);
    await t.ejecutar(
      `INSERT INTO modulos_guardados (usuario_id, modulo, actualizado) VALUES (?, ?, ?)
       ON CONFLICT (usuario_id, modulo) DO UPDATE SET actualizado = excluded.actualizado`,
      usuarioId,
      modulo,
      actualizado,
    );
  };
  if (dentroDeTransaccion) await hacer(db);
  else await db.transaccion(hacer);
}

export async function borrarModulo(db: Bd, usuarioId: number, modulo: Modulo): Promise<void> {
  await db.transaccion(async (t) => {
    await borrarTablas(t, usuarioId, modulo);
    await t.ejecutar('DELETE FROM modulos_guardados WHERE usuario_id = ? AND modulo = ?', usuarioId, modulo);
    if (modulo === 'mi-aura') await t.ejecutar('DELETE FROM experiencias WHERE usuario_id = ?', usuarioId);
  });
}

async function borrarTablas(db: Bd, usuarioId: number, modulo: Modulo) {
  // Los nombres de tabla vienen de la constante TABLAS (nunca del usuario)
  for (const t of TABLAS[modulo]) await db.ejecutar(`DELETE FROM ${t} WHERE usuario_id = ?`, usuarioId);
}

// — Mi AURA —
async function leerAura(db: Bd, usuarioId: number): Promise<EstadoAura | null> {
  const p = await db.uno<{
    nombre: string;
    color_principal: string;
    color_complementario: string;
    forma: string;
    expresion: string;
    onboarding_completado: number;
    momento_proyecto: string | null;
    fecha_inicio: string | null;
    ultima_etapa_vista: string;
  }>('SELECT * FROM aura_perfiles WHERE usuario_id = ?', usuarioId);
  const experiencias = (
    await db.todos<{ uid: string; tipo: string; dimension: string; ref_id: string; fecha: string }>(
      'SELECT uid, tipo, dimension, ref_id, fecha FROM experiencias WHERE usuario_id = ? ORDER BY fecha, id',
      usuarioId,
    )
  ).map((e) => ({ id: e.uid, tipo: e.tipo, dimension: e.dimension, refId: e.ref_id, fecha: e.fecha }));
  // Sin perfil pero con experiencias (p. ej. hizo un laboratorio antes de dar vida a su AURA)
  if (!p && experiencias.length === 0) return null;
  const decoraciones = (await db.todos<{ decoracion: string }>('SELECT decoracion FROM aura_decoraciones WHERE usuario_id = ? ORDER BY orden', usuarioId)).map(
    (d) => d.decoracion,
  );
  return {
    version: 1,
    preferencias: {
      nombre: p?.nombre ?? 'Aura',
      colorPrincipal: (p?.color_principal ?? 'morado') as EstadoAura['preferencias']['colorPrincipal'],
      colorComplementario: (p?.color_complementario ?? 'cielo') as EstadoAura['preferencias']['colorComplementario'],
      forma: (p?.forma ?? 'gota') as EstadoAura['preferencias']['forma'],
      expresion: (p?.expresion ?? 'serena') as EstadoAura['preferencias']['expresion'],
      decoraciones: decoraciones as EstadoAura['preferencias']['decoraciones'],
    },
    onboarding: { completado: Boolean(p?.onboarding_completado), momentoProyecto: p?.momento_proyecto ?? null, fechaInicio: p?.fecha_inicio ?? null },
    experiencias: experiencias as EstadoAura['experiencias'],
    ultimaEtapaVista: (p?.ultima_etapa_vista ?? 'origen') as EstadoAura['ultimaEtapaVista'],
  };
}

async function escribirAura(db: Bd, usuarioId: number, e: EstadoAura) {
  const p = e.preferencias;
  await db.ejecutar(
    `INSERT INTO aura_perfiles (usuario_id, nombre, color_principal, color_complementario, forma, expresion,
       onboarding_completado, momento_proyecto, fecha_inicio, ultima_etapa_vista)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    usuarioId,
    p.nombre,
    p.colorPrincipal,
    p.colorComplementario,
    p.forma,
    p.expresion,
    e.onboarding.completado ? 1 : 0,
    e.onboarding.momentoProyecto,
    e.onboarding.fechaInicio,
    e.ultimaEtapaVista,
  );
  for (const [i, d] of p.decoraciones.entries()) {
    await db.ejecutar('INSERT INTO aura_decoraciones (usuario_id, decoracion, orden) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', usuarioId, d, i);
  }
}

// — AURA emocional —
async function leerEmocional(db: Bd, usuarioId: number): Promise<EstadoEmocional> {
  const guardados = (await db.todos<{ video_id: string }>('SELECT video_id FROM emocional_guardados WHERE usuario_id = ? ORDER BY orden', usuarioId)).map(
    (g) => g.video_id,
  );
  const vistos: EstadoEmocional['vistos'] = {};
  for (const v of await db.todos<{ video_id: string; fraccion: number; completado: number }>(
    'SELECT video_id, fraccion, completado FROM emocional_vistos WHERE usuario_id = ?',
    usuarioId,
  )) {
    vistos[v.video_id] = { fraccion: v.fraccion, completado: Boolean(v.completado) };
  }
  const aprendizajes = (
    await db.todos<{ uid: string; video_id: string; texto: string; fecha: string }>(
      'SELECT uid, video_id, texto, fecha FROM emocional_aprendizajes WHERE usuario_id = ? ORDER BY fecha, id',
      usuarioId,
    )
  ).map((a) => ({ id: a.uid, videoId: a.video_id, texto: a.texto, fecha: a.fecha }));
  return { version: 1, guardados, vistos, aprendizajes };
}

async function escribirEmocional(db: Bd, usuarioId: number, e: EstadoEmocional) {
  for (const [i, v] of e.guardados.entries()) {
    await db.ejecutar('INSERT INTO emocional_guardados (usuario_id, video_id, orden) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', usuarioId, v, i);
  }
  for (const [id, a] of Object.entries(e.vistos)) {
    await db.ejecutar(
      'INSERT INTO emocional_vistos (usuario_id, video_id, fraccion, completado) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING',
      usuarioId,
      id,
      a.fraccion,
      a.completado ? 1 : 0,
    );
  }
  for (const x of e.aprendizajes) {
    // x.id → uid
    await db.ejecutar(
      'INSERT INTO emocional_aprendizajes (uid, usuario_id, video_id, texto, fecha) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
      x.id,
      usuarioId,
      x.videoId,
      x.texto,
      x.fecha,
    );
  }
}

// — AURA académica —
async function leerAcademica(db: Bd, usuarioId: number): Promise<EstadoAcademico> {
  const temas: EstadoAcademico['temas'] = {};
  for (const t of await db.todos<{ tema_id: string; estado: string }>('SELECT tema_id, estado FROM academica_temas WHERE usuario_id = ?', usuarioId)) {
    temas[t.tema_id] = t.estado as EstadoAcademico['temas'][string];
  }
  const avances = (
    await db.todos<{ uid: string; tema_id: string; texto: string; fecha: string }>(
      'SELECT uid, tema_id, texto, fecha FROM academica_avances WHERE usuario_id = ? ORDER BY fecha, id',
      usuarioId,
    )
  ).map((a) => ({ id: a.uid, temaId: a.tema_id, texto: a.texto, fecha: a.fecha }));
  const actividades: EstadoAcademico['actividades'] = {};
  for (const a of await db.todos<{ clave: string; fecha: string }>('SELECT clave, fecha FROM academica_actividades WHERE usuario_id = ?', usuarioId)) {
    actividades[a.clave] = a.fecha;
  }
  return { version: 1, temas, avances, actividades };
}

async function escribirAcademica(db: Bd, usuarioId: number, e: EstadoAcademico) {
  for (const [id, estado] of Object.entries(e.temas)) {
    await db.ejecutar('INSERT INTO academica_temas (usuario_id, tema_id, estado) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', usuarioId, id, estado);
  }
  for (const x of e.avances) {
    await db.ejecutar(
      'INSERT INTO academica_avances (uid, usuario_id, tema_id, texto, fecha) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
      x.id,
      usuarioId,
      x.temaId,
      x.texto,
      x.fecha,
    );
  }
  for (const [clave, fecha] of Object.entries(e.actividades)) {
    await db.ejecutar('INSERT INTO academica_actividades (usuario_id, clave, fecha) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', usuarioId, clave, fecha);
  }
}
