import { pgTable, uuid, varchar, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { tenants } from './tenants.js';

export const auditLog = pgTable('audit_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  entityType: varchar('entity_type', { length: 100 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  action: varchar('action', { length: 50 }).notNull(),
  userId: uuid('user_id').notNull(),
  changes: jsonb('changes').default({}).$type<Record<string, { old: unknown; new: unknown }>>(),
  timestamp: timestamp('timestamp', { withTimezone: true }).notNull().defaultNow(),
});
