import { eq, and, ilike, sql, desc, asc, type SQL } from 'drizzle-orm';
import { configurationItems, ciRelationships, auditLog } from '@openflow/db';
import type { Database } from '@openflow/db';

export class CMDBService {
  constructor(private db: Database) {}

  async list(params: {
    tenantId: string;
    page?: number;
    pageSize?: number;
    search?: string;
    className?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;

    const conditions: SQL[] = [eq(configurationItems.tenantId, params.tenantId)];
    if (params.className) conditions.push(eq(configurationItems.className, params.className));
    if (params.status) conditions.push(eq(configurationItems.status, params.status));
    if (params.search) {
      conditions.push(
        sql`(${ilike(configurationItems.name, `%${params.search}%`)} OR ${ilike(configurationItems.className, `%${params.search}%`)})`,
      );
    }

    const where = and(...conditions);

    let orderBy: SQL = desc(configurationItems.createdAt);
    if (params.sortBy) {
      const col = (configurationItems as any)[params.sortBy];
      if (col) orderBy = params.sortOrder === 'asc' ? asc(col) : desc(col);
    }

    const [data, countResult] = await Promise.all([
      this.db
        .select()
        .from(configurationItems)
        .where(where)
        .orderBy(orderBy)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ count: sql<number>`count(*)` })
        .from(configurationItems)
        .where(where),
    ]);

    const total = Number(countResult[0]?.count || 0);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getById(id: string, tenantId: string) {
    const [ci] = await this.db
      .select()
      .from(configurationItems)
      .where(
        and(
          eq(configurationItems.id, id),
          eq(configurationItems.tenantId, tenantId),
        ),
      )
      .limit(1);
    return ci || null;
  }

  async create(
    tenantId: string,
    userId: string,
    input: {
      name: string;
      className: string;
      category: string;
      status?: string;
      ownerId?: string;
      attributes?: Record<string, unknown>;
    },
  ) {
    const [ci] = await this.db
      .insert(configurationItems)
      .values({
        tenantId,
        ...input,
        status: input.status || 'active',
        attributes: input.attributes || {},
      })
      .returning();

    await this.db.insert(auditLog).values({
      tenantId,
      entityType: 'configuration_item',
      entityId: ci.id,
      action: 'create',
      userId,
      changes: { created: { old: null, new: { name: ci.name } } },
    });

    return ci;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    input: Partial<{
      name: string;
      className: string;
      category: string;
      status: string;
      ownerId: string;
      attributes: Record<string, unknown>;
    }>,
  ) {
    const [ci] = await this.db
      .update(configurationItems)
      .set({ ...input, updatedAt: new Date() } as any)
      .where(
        and(
          eq(configurationItems.id, id),
          eq(configurationItems.tenantId, tenantId),
        ),
      )
      .returning();

    if (ci) {
      await this.db.insert(auditLog).values({
        tenantId,
        entityType: 'configuration_item',
        entityId: id,
        action: 'update',
        userId,
        changes: {},
      });
    }

    return ci || null;
  }

  async delete(id: string, tenantId: string) {
    const result = await this.db
      .delete(configurationItems)
      .where(
        and(
          eq(configurationItems.id, id),
          eq(configurationItems.tenantId, tenantId),
        ),
      )
      .returning();
    return result.length > 0;
  }

  async getRelationships(ciId: string, tenantId: string) {
    return this.db
      .select()
      .from(ciRelationships)
      .where(
        and(
          eq(ciRelationships.tenantId, tenantId),
          sql`(${eq(ciRelationships.sourceId, ciId)} OR ${eq(ciRelationships.targetId, ciId)})`,
        ),
      );
  }

  async addRelationship(
    tenantId: string,
    sourceId: string,
    targetId: string,
    type: string,
  ) {
    const [rel] = await this.db
      .insert(ciRelationships)
      .values({ tenantId, sourceId, targetId, type })
      .returning();
    return rel;
  }

  async removeRelationship(id: string, tenantId: string) {
    const result = await this.db
      .delete(ciRelationships)
      .where(
        and(
          eq(ciRelationships.id, id),
          eq(ciRelationships.tenantId, tenantId),
        ),
      )
      .returning();
    return result.length > 0;
  }
}
