import { eq, and, desc, sql, type SQL } from 'drizzle-orm';
import { workflowDefinitions, workflowExecutions, auditLog } from '@openflow/db';
import type { Database } from '@openflow/db';

export class WorkflowService {
  constructor(private db: Database) {}

  async list(tenantId: string, params?: { page?: number; pageSize?: number; isActive?: boolean }) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const conditions: SQL[] = [eq(workflowDefinitions.tenantId, tenantId)];
    if (params?.isActive !== undefined) conditions.push(eq(workflowDefinitions.isActive, params.isActive));
    const where = and(...conditions);

    const [data, countResult] = await Promise.all([
      this.db
        .select()
        .from(workflowDefinitions)
        .where(where)
        .orderBy(desc(workflowDefinitions.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ count: sql<number>`count(*)` })
        .from(workflowDefinitions)
        .where(where),
    ]);

    const total = Number(countResult[0]?.count || 0);
    return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async getById(id: string, tenantId: string) {
    const [wf] = await this.db
      .select()
      .from(workflowDefinitions)
      .where(and(eq(workflowDefinitions.id, id), eq(workflowDefinitions.tenantId, tenantId)))
      .limit(1);
    return wf || null;
  }

  async create(
    tenantId: string,
    userId: string,
    input: {
      name: string;
      description?: string;
      trigger: { event: string; entityType: string };
      conditions?: Array<{ field: string; operator: string; value: unknown }>;
      actions: Array<{ type: string; params: Record<string, unknown> }>;
      isActive?: boolean;
    },
  ) {
    const [wf] = await this.db
      .insert(workflowDefinitions)
      .values({
        tenantId,
        name: input.name,
        description: input.description,
        trigger: input.trigger,
        conditions: input.conditions || [],
        actions: input.actions,
        isActive: input.isActive ?? true,
      })
      .returning();

    await this.db.insert(auditLog).values({
      tenantId,
      entityType: 'workflow',
      entityId: wf.id,
      action: 'create',
      userId,
      changes: { created: { old: null, new: { name: wf.name } } },
    });

    return wf;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    input: Partial<{
      name: string;
      description: string;
      trigger: { event: string; entityType: string };
      conditions: Array<{ field: string; operator: string; value: unknown }>;
      actions: Array<{ type: string; params: Record<string, unknown> }>;
      isActive: boolean;
    }>,
  ) {
    const [wf] = await this.db
      .update(workflowDefinitions)
      .set({ ...input, updatedAt: new Date() } as any)
      .where(and(eq(workflowDefinitions.id, id), eq(workflowDefinitions.tenantId, tenantId)))
      .returning();

    if (wf) {
      await this.db.insert(auditLog).values({
        tenantId,
        entityType: 'workflow',
        entityId: id,
        action: 'update',
        userId,
        changes: {},
      });
    }

    return wf || null;
  }

  async delete(id: string, tenantId: string) {
    const result = await this.db
      .delete(workflowDefinitions)
      .where(and(eq(workflowDefinitions.id, id), eq(workflowDefinitions.tenantId, tenantId)))
      .returning();
    return result.length > 0;
  }

  async getExecutions(workflowId: string, _tenantId: string) {
    return this.db
      .select()
      .from(workflowExecutions)
      .where(eq(workflowExecutions.workflowId, workflowId))
      .orderBy(desc(workflowExecutions.executedAt))
      .limit(50);
  }
}
