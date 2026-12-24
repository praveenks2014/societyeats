import crypto from 'node:crypto';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js';
import { migrate as migratePostgres } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as schema from '@/lib/db/schema';
import type { Db } from '@/lib/db';

/**
 * A fresh database with every migration applied, installed as the app's db singleton.
 *   default                    in-memory Postgres (PGlite): fast, no setup
 *   TEST_DATABASE_URL=postgres://… (any maintenance database on a real server)
 *                              a brand-new database on that server, through the SAME postgres-js driver production uses. PGlite is more
 *                              forgiving than postgres-js (for example it accepts a bare Date inside a raw `sql` template), so the whole
 *                              suite also runs this way in CI.
 */
export async function useTestDb(): Promise<Db> {
  const url = process.env.TEST_DATABASE_URL;
  if (url) {
    const name = `kootu_t_${process.pid}_${crypto.randomBytes(4).toString('hex')}`;
    const admin = postgres(url, { max: 1, onnotice: () => {} });
    await admin.unsafe(`create database "${name}"`);
    await admin.end();
    const u = new URL(url);
    u.pathname = `/${name}`;
    const client = postgres(u.toString(), { max: 5, onnotice: () => {} });
    const db = drizzlePostgres(client, { schema });
    await migratePostgres(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });
    (globalThis as { __appDb?: unknown }).__appDb = Promise.resolve(db);
    return db as unknown as Db;
  }
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });
  (globalThis as { __appDb?: unknown }).__appDb = Promise.resolve(db);
  return db as unknown as Db;
}
