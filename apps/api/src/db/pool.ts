import pg from 'pg';
import { config } from '../config.js';
// A CA supplied by the deployment must take precedence over URL SSL defaults.
const databaseUrl = config.databaseUrl ? new URL(config.databaseUrl) : undefined;
if (databaseUrl && config.databaseSslCa) {
  for (const key of ['sslmode','sslrootcert','sslcert','sslkey','ssl','uselibpqcompat']) databaseUrl.searchParams.delete(key);
}
export const pool = new pg.Pool({
  connectionString: databaseUrl?.toString(),
  ...(config.databaseSslCa ? { ssl: { ca: config.databaseSslCa, rejectUnauthorized: true } } : {}),
  // Vercel scales out: keep each function instance pool small. Use Supabase transaction pooler (6543).
  max: 1, connectionTimeoutMillis: 10_000, idleTimeoutMillis: 15_000,
  allowExitOnIdle: true
});
export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(sql: string, params: unknown[] = []) {
  return pool.query<T>(sql, params);
}
export type DbClient = pg.PoolClient;
export async function transaction<T>(callback:(db:DbClient)=>Promise<T>):Promise<T> {
  const client = await pool.connect();
  try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; }
  catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
