// Acceso a la base de datos con dos motores y una sola interfaz asíncrona:
// - PostgreSQL (Supabase) en producción, si existe DATABASE_URL.
// - SQLite (node:sqlite) en desarrollo y en las pruebas, sin servicios externos.
// Las consultas se escriben UNA vez, en SQL común a ambos: marcadores «?», ON CONFLICT … DO
// NOTHING, RETURNING y CAST(COUNT(*) AS INTEGER). Siempre con parámetros, nunca concatenando
// texto del usuario.
import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import type postgres from 'postgres';

export type Valor = string | number | null;

export interface Bd {
  readonly motor: 'sqlite' | 'postgres';
  /** Primera fila, o undefined. */
  uno<T>(sql: string, ...p: Valor[]): Promise<T | undefined>;
  todos<T>(sql: string, ...p: Valor[]): Promise<T[]>;
  /** Ejecuta y devuelve cuántas filas cambió. */
  ejecutar(sql: string, ...p: Valor[]): Promise<number>;
  /** Todo o nada. Dentro, usar SOLO la conexión `t` que recibe la función. */
  transaccion<T>(f: (t: Bd) => Promise<T>): Promise<T>;
  /** Mantenimiento periódico (estadísticas del planificador). */
  mantener(): Promise<void>;
  cerrar(): Promise<void>;
}

// — SQLite —

export function bdSqlite(db: DatabaseSync): Bd {
  const bd: Bd = {
    motor: 'sqlite',
    uno: async <T>(sql: string, ...p: Valor[]) => db.prepare(sql).get(...(p as SQLInputValue[])) as T | undefined,
    todos: async <T>(sql: string, ...p: Valor[]) => db.prepare(sql).all(...(p as SQLInputValue[])) as T[],
    ejecutar: async (sql, ...p) => Number(db.prepare(sql).run(...(p as SQLInputValue[])).changes),
    // SQLite responde sin esperar E/S: la transacción corre de principio a fin sin que se
    // intercale otra petición (no hay ninguna E/S real entre BEGIN y COMMIT).
    transaccion: async (f) => {
      db.exec('BEGIN');
      try {
        const r = await f(bd);
        db.exec('COMMIT');
        return r;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
    mantener: async () => db.exec('PRAGMA optimize'),
    cerrar: async () => {
      db.exec('PRAGMA optimize');
      db.close();
    },
  };
  return bd;
}

// — PostgreSQL —

/** «?» → «$1, $2…». Las consultas de AURA no llevan «?» dentro de textos literales. */
export function aMarcadoresPg(sql: string): string {
  let n = 0;
  return sql.replace(/\?/g, () => `$${++n}`);
}

type Sql = postgres.Sql | postgres.TransactionSql;

function sobrePg(sql: Sql, raiz: postgres.Sql | null): Bd {
  const consultar = (q: string, p: Valor[]) => sql.unsafe(aMarcadoresPg(q), p as postgres.ParameterOrJSON<never>[]);
  return {
    motor: 'postgres',
    uno: async <T>(q: string, ...p: Valor[]) => (await consultar(q, p))[0] as T | undefined,
    todos: async <T>(q: string, ...p: Valor[]) => [...(await consultar(q, p))] as T[],
    ejecutar: async (q, ...p) => (await consultar(q, p)).count,
    transaccion: async (f) => {
      if (!raiz) return f(sobrePg(sql, null)); // ya dentro de una transacción
      return (await raiz.begin((tx) => f(sobrePg(tx, null)))) as Awaited<ReturnType<typeof f>>;
    },
    mantener: async () => undefined, // PostgreSQL (autovacuum) lo hace solo
    cerrar: async () => {
      await raiz?.end({ timeout: 5 });
    },
  };
}

export function bdPostgres(sql: postgres.Sql): Bd {
  return sobrePg(sql, sql);
}
