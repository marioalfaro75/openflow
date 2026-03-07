import { pgTable, uuid, varchar, text, boolean, timestamp, jsonb, integer } from 'drizzle-orm/pg-core';
import { tenants } from './tenants.js';

export const workflowDefinitions = pgTable('workflow_definitions', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  trigger: jsonb('trigger').notNull().$type<{ event: string; entityType: string }>(),
  conditions: jsonb('conditions').default([]).$type<Array<{ field: string; operator: string; value: unknown }>>(),
  actions: jsonb('actions').default([]).$type<Array<{ type: string; params: Record<string, unknown> }>>(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const workflowExecutions = pgTable('workflow_executions', {
  id: uuid('id').primaryKey().defaultRandom(),
  workflowId: uuid('workflow_id').notNull().references(() => workflowDefinitions.id),
  entityType: varchar('entity_type', { length: 100 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  status: varchar('status', { length: 20 }).notNull(),
  actionsExecuted: integer('actions_executed').notNull().default(0),
  error: text('error'),
  executedAt: timestamp('executed_at', { withTimezone: true }).notNull().defaultNow(),
});
