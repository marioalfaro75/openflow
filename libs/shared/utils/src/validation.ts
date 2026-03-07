import { z } from 'zod';

export const emailSchema = z.string().email().max(255);
export const passwordSchema = z.string().min(8).max(128);
export const nameSchema = z.string().min(1).max(255).trim();
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
export const uuidSchema = z.string().uuid();

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export const userCreateSchema = z.object({
  email: emailSchema,
  firstName: nameSchema,
  lastName: nameSchema,
  password: passwordSchema,
  role: z.string().optional(),
  teamIds: z.array(uuidSchema).optional(),
});

export const workItemCreateSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(50000).default(''),
  type: z.enum(['incident', 'service_request', 'change', 'problem', 'task']),
  priority: z.enum(['critical', 'high', 'medium', 'low']).optional(),
  categoryId: z.string().optional(),
  assigneeId: uuidSchema.optional(),
  assignmentGroupId: uuidSchema.optional(),
  configurationItemId: uuidSchema.optional(),
});

export const incidentCreateSchema = workItemCreateSchema.extend({
  urgency: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  impact: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  configurationItemId: uuidSchema.optional(),
  majorIncident: z.boolean().default(false),
});

export type PaginationInput = z.infer<typeof paginationSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type WorkItemCreateInput = z.infer<typeof workItemCreateSchema>;
export type IncidentCreateInput = z.infer<typeof incidentCreateSchema>;
