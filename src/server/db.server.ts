import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { createRepo, type Db, type Repo } from './repo';
import { BOOTSTRAP_SQL } from './schema';

let repo: Promise<Repo> | undefined;

/**
 * DATABASE_URL set: real Postgres through node-postgres.
 * Not set: embedded Postgres (PGlite) in ./.data, so the app runs with no setup.
 */
export function getRepo(): Promise<Repo> {
  repo ??= (async () => {
    if (process.env.DATABASE_URL) {
      const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
      await pool.query(BOOTSTRAP_SQL);
      return createRepo(drizzlePg(pool) as unknown as Db);
    }
    mkdirSync('.data', { recursive: true });
    const client = new PGlite('.data/pglite');
    await client.exec(BOOTSTRAP_SQL);
    return createRepo(drizzlePglite(client) as unknown as Db);
  })();
  return repo;
}
