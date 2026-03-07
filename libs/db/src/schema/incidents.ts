import { pgTable, uuid, varchar, boolean, text } from 'drizzle-orm/pg-core';
import { workItems } from './work-items.js';

export const incidents = pgTable('incidents', {
  id: uuid('id').primaryKey().defaultRandom(),
  workItemId: uuid('work_item_id').notNull().references(() => workItems.id, { onDelete: 'cascade' }).unique(),
  urgency: varchar('urgency', { length: 20 }).notNull().default('medium'),
  impact: varchar('impact', { length: 20 }).notNull().default('medium'),
  calculatedPriority: varchar('calculated_priority', { length: 20 }).notNull().default('medium'),
  configurationItemId: uuid('configuration_item_id'),
  slaDefinitionId: uuid('sla_definition_id'),
  majorIncident: boolean('major_incident').notNull().default(false),
  resolutionNotes: text('resolution_notes'),
});
