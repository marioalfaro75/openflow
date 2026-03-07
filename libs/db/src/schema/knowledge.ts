import { pgTable, uuid, varchar, text, integer, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { tenants } from './tenants.js';
import { users } from './users.js';

export const knowledgeArticles = pgTable('knowledge_articles', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  number: varchar('number', { length: 20 }).notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  body: text('body').notNull(),
  categoryId: varchar('category_id', { length: 100 }),
  authorId: uuid('author_id').notNull().references(() => users.id),
  status: varchar('status', { length: 50 }).notNull().default('draft'),
  viewCount: integer('view_count').notNull().default(0),
  helpfulCount: integer('helpful_count').notNull().default(0),
  tags: jsonb('tags').default([]).$type<string[]>(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
