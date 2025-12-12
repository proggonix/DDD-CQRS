import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';
import { Database } from './schema';

export function createKysely(connectionString: string) {
  const dialect = new PostgresDialect({
    pool: new pg.Pool({ connectionString }),
  });

  return new Kysely<Database>({ dialect });
}
