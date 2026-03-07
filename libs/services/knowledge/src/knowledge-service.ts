import { eq, and, ilike, sql, desc, asc, type SQL } from 'drizzle-orm';
import { knowledgeArticles, auditLog } from '@openflow/db';
import type { Database } from '@openflow/db';

export class KnowledgeService {
  constructor(private db: Database) {}

  async list(params: {
    tenantId: string;
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
    categoryId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;

    const conditions: SQL[] = [eq(knowledgeArticles.tenantId, params.tenantId)];
    if (params.status) conditions.push(eq(knowledgeArticles.status, params.status));
    if (params.categoryId) conditions.push(eq(knowledgeArticles.categoryId, params.categoryId));
    if (params.search) {
      conditions.push(
        sql`(${ilike(knowledgeArticles.title, `%${params.search}%`)} OR ${ilike(knowledgeArticles.body, `%${params.search}%`)})`,
      );
    }

    const where = and(...conditions);

    let orderBy: SQL = desc(knowledgeArticles.createdAt);
    if (params.sortBy) {
      const col = (knowledgeArticles as any)[params.sortBy];
      if (col) orderBy = params.sortOrder === 'asc' ? asc(col) : desc(col);
    }

    const [data, countResult] = await Promise.all([
      this.db
        .select()
        .from(knowledgeArticles)
        .where(where)
        .orderBy(orderBy)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ count: sql<number>`count(*)` })
        .from(knowledgeArticles)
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
    const [article] = await this.db
      .select()
      .from(knowledgeArticles)
      .where(
        and(
          eq(knowledgeArticles.id, id),
          eq(knowledgeArticles.tenantId, tenantId),
        ),
      )
      .limit(1);

    if (article) {
      // Increment view count
      await this.db
        .update(knowledgeArticles)
        .set({ viewCount: sql`${knowledgeArticles.viewCount} + 1` })
        .where(eq(knowledgeArticles.id, id));
    }

    return article || null;
  }

  async create(
    tenantId: string,
    userId: string,
    input: {
      title: string;
      body: string;
      categoryId?: string;
      tags?: string[];
      status?: string;
    },
  ) {
    // Get next KB number
    const countResult = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(knowledgeArticles)
      .where(eq(knowledgeArticles.tenantId, tenantId));
    const num = Number(countResult[0]?.count || 0) + 1;
    const number = `KB${String(num).padStart(7, '0')}`;

    const [article] = await this.db
      .insert(knowledgeArticles)
      .values({
        tenantId,
        number,
        title: input.title,
        body: input.body,
        categoryId: input.categoryId,
        authorId: userId,
        status: input.status || 'draft',
        tags: input.tags || [],
      })
      .returning();

    await this.db.insert(auditLog).values({
      tenantId,
      entityType: 'knowledge_article',
      entityId: article.id,
      action: 'create',
      userId,
      changes: { created: { old: null, new: { title: article.title } } },
    });

    return article;
  }

  async update(
    id: string,
    tenantId: string,
    userId: string,
    input: Partial<{
      title: string;
      body: string;
      categoryId: string;
      tags: string[];
      status: string;
    }>,
  ) {
    const updates: Record<string, unknown> = { ...input, updatedAt: new Date() };
    if (input.status === 'published') updates.publishedAt = new Date();

    const [article] = await this.db
      .update(knowledgeArticles)
      .set(updates as any)
      .where(
        and(
          eq(knowledgeArticles.id, id),
          eq(knowledgeArticles.tenantId, tenantId),
        ),
      )
      .returning();

    if (article) {
      await this.db.insert(auditLog).values({
        tenantId,
        entityType: 'knowledge_article',
        entityId: id,
        action: 'update',
        userId,
        changes: {},
      });
    }

    return article || null;
  }

  async markHelpful(id: string, tenantId: string) {
    await this.db
      .update(knowledgeArticles)
      .set({ helpfulCount: sql`${knowledgeArticles.helpfulCount} + 1` })
      .where(
        and(
          eq(knowledgeArticles.id, id),
          eq(knowledgeArticles.tenantId, tenantId),
        ),
      );
  }
}
