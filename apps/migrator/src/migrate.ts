import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';

async function runMigrations() {
  const url = process.env.DATABASE_URL || 'postgresql://openflow:openflow@localhost:5432/openflow';
  console.log('Running migrations...');

  const client = postgres(url, { max: 1 });
  const db = drizzle(client);

  await migrate(db, { migrationsFolder: '../../libs/db/drizzle' });

  console.log('Migrations complete!');
  await client.end();
  process.exit(0);
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
