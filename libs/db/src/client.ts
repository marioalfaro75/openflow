import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema/index.js';

export function createDb(connectionString?: string) {
  const url = connectionString || process.env.DATABASE_URL || 'postgresql://openflow:openflow@localhost:5432/openflow';
  const client = postgres(url);
  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>;
