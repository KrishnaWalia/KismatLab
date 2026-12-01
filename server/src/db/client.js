// Database bootstrap.
//  • DATABASE_URL set  → Neon serverless PostgreSQL (WebSocket Pool) + Drizzle
//  • DATABASE_URL unset → embedded PGlite locally (unless REQUIRE_NEON=true or VERCEL)
import '../env.js';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { isPlaceholderDbUrl } from '../env.js';
import { SCHEMA_SQL } from './schemaSql.js';
import * as schema from './schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

let db = null;
let mode = null;
let dbHost = 'embedded-pglite';
let pgVersion = '';
let rawQuery = null;
let execScript = null;
let activePool = null;
let activePglite = null;
let initPromise = null;

function sanitizeNeonUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    u.searchParams.delete('channel_binding');
    if (!u.searchParams.has('sslmode')) {
      u.searchParams.set('sslmode', 'require');
    }
    return { sanitized: u.toString(), host: u.hostname };
  } catch {
    return { sanitized: rawUrl, host: 'neon-postgres' };
  }
}

function splitStatements(ddl) {
  return ddl
    .replace(/--[^\n]*/g, '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function openPglite(dataDir) {
  const { PGlite } = await import('@electric-sql/pglite');
  const { cube } = await import('@electric-sql/pglite/contrib/cube');
  const { earthdistance } = await import('@electric-sql/pglite/contrib/earthdistance');

  const create = async () => {
    const client = new PGlite(dataDir, { extensions: { cube, earthdistance } });
    await client.waitReady;
    return client;
  };

  try {
    return await create();
  } catch (err) {
    console.warn(`⚠️  Local PGlite directory looked stale (${err.message}); rebuilding ${dataDir}...`);
    rmSync(dataDir, { recursive: true, force: true });
    return await create();
  }
}

async function connect() {
  const url = (process.env.DATABASE_URL || '').trim();
  const usingPlaceholder = isPlaceholderDbUrl(url);
  const requireNeon = String(process.env.REQUIRE_NEON || '').toLowerCase() === 'true';

  if (process.env.VERCEL && usingPlaceholder) {
    throw new Error(
      'DATABASE_URL is missing in Vercel Environment Variables. Add your Neon PostgreSQL URL and redeploy.',
    );
  }

  if (requireNeon && usingPlaceholder) {
    throw new Error(
      'REQUIRE_NEON=true is set, but DATABASE_URL is missing or invalid. Set your Neon pooled connection string in .env.local or server/.env.',
    );
  }

  if (!usingPlaceholder) {
    const { sanitized, host } = sanitizeNeonUrl(url);
    const { Pool, neonConfig } = await import('@neondatabase/serverless');
    const { default: ws } = await import('ws');
    neonConfig.webSocketConstructor = ws;
    const pool = new Pool({ connectionString: sanitized });
    activePool = pool;
    const { drizzle } = await import('drizzle-orm/neon-serverless');
    db = drizzle(pool, { schema });
    rawQuery = (text, params = []) => pool.query(text, params);
    execScript = async (sqlText) => {
      for (const stmt of splitStatements(sqlText)) {
        await pool.query(stmt);
      }
    };
    mode = 'neon';
    dbHost = host;
  } else {
    const dataDir = path.resolve(serverRoot, process.env.PGLITE_DIR || '.pglite');
    const client = await openPglite(dataDir);
    activePglite = client;
    const { drizzle } = await import('drizzle-orm/pglite');
    db = drizzle(client, { schema });
    rawQuery = (text, params = []) => client.query(text, params);
    execScript = async (sqlText) => {
      await client.exec(sqlText);
    };
    mode = 'pglite';
    dbHost = 'local-pglite';
  }

  await execScript(SCHEMA_SQL);

  try {
    const vRes = await rawQuery('SELECT version() AS v');
    pgVersion = String(vRes.rows?.[0]?.v || '').split(' on ')[0];
  } catch {
    pgVersion = 'PostgreSQL';
  }

  return db;
}

export function initDb() {
  if (!initPromise) initPromise = connect();
  return initPromise;
}

export function getDb() {
  if (!db) throw new Error('Database not initialised — call initDb() first');
  return db;
}

export async function query(text, params = []) {
  await initDb();
  const res = await rawQuery(text, params);
  return res.rows;
}

export async function exec(sqlText) {
  await initDb();
  return execScript(sqlText);
}

export async function closeDb() {
  try {
    if (activePglite) await activePglite.close();
    if (activePool) await activePool.end();
  } catch {
    // ignore shutdown cleanup errors
  }
}

export async function getDbHealth() {
  await initDb();
  const [extRows, countRows] = await Promise.all([
    query(`SELECT extname FROM pg_extension WHERE extname IN ('cube', 'earthdistance') ORDER BY extname`),
    query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM partner_restaurants) AS restaurants,
        (SELECT COUNT(*)::int FROM matches) AS matches,
        (SELECT COUNT(*)::int FROM messages) AS messages
    `),
  ]);

  return {
    ok: true,
    db: mode,
    host: dbHost,
    pgVersion,
    extensions: extRows.map((r) => r.extname),
    counts: countRows[0] || { users: 0, restaurants: 0, matches: 0, messages: 0 },
  };
}

export const dbMode = () => mode;
export { schema };
