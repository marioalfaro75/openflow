import { eq, sql, and, ilike, type SQL, asc, desc } from 'drizzle-orm';
import type { PgTable, PgColumn } from 'drizzle-orm/pg-core';
import type { Database } from '@openflow/db';

export interface ListResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface RecordServiceOptions {
  tenantScoped?: boolean;
  searchColumns?: string[];
}

export class RecordService<TTable extends PgTable> {
  constructor(
    protected db: Database,
    protected table: TTable,
    protected options: RecordServiceOptions = { tenantScoped: true },
  ) {}

  async list(params: {
    tenantId?: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
    filters?: Record<string, unknown>;
  }): Promise<ListResult<TTable['$inferSelect']>> {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const offset = (page - 1) * pageSize;

    const conditions: SQL[] = [];

    // Tenant scoping
    if (this.options.tenantScoped && params.tenantId) {
      const tenantCol = (this.table as any).tenantId as PgColumn;
      if (tenantCol) {
        conditions.push(eq(tenantCol, params.tenantId));
      }
    }

    // Search
    if (params.search && this.options.searchColumns?.length) {
      const searchConditions = this.options.searchColumns.map((col) => {
        const column = (this.table as any)[col] as PgColumn;
        return ilike(column, `%${params.search}%`);
      });
      if (searchConditions.length > 0) {
        conditions.push(sql`(${sql.join(searchConditions, sql` OR `)})`);
      }
    }

    // Filters
    if (params.filters) {
      for (const [key, value] of Object.entries(params.filters)) {
        const column = (this.table as any)[key] as PgColumn | undefined;
        if (column && value !== undefined) {
          conditions.push(eq(column, value as any));
        }
      }
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    // Sort
    let orderByClause: SQL | undefined;
    if (params.sortBy) {
      const sortColumn = (this.table as any)[params.sortBy] as PgColumn | undefined;
      if (sortColumn) {
        orderByClause = params.sortOrder === 'desc' ? desc(sortColumn) : asc(sortColumn);
      }
    }

    const query = this.db.select().from(this.table as any);
    const countQuery = this.db.select({ count: sql<number>`count(*)` }).from(this.table as any);

    const [data, countResult] = await Promise.all([
      where
        ? orderByClause
          ? (query as any).where(where).orderBy(orderByClause).limit(pageSize).offset(offset)
          : (query as any).where(where).limit(pageSize).offset(offset)
        : orderByClause
          ? (query as any).orderBy(orderByClause).limit(pageSize).offset(offset)
          : (query as any).limit(pageSize).offset(offset),
      where ? (countQuery as any).where(where) : countQuery,
    ]);

    const total = Number(countResult[0]?.count || 0);

    return {
      data: data as TTable['$inferSelect'][],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getById(id: string, tenantId?: string): Promise<TTable['$inferSelect'] | null> {
    const conditions: SQL[] = [eq((this.table as any).id, id)];
    if (this.options.tenantScoped && tenantId) {
      conditions.push(eq((this.table as any).tenantId, tenantId));
    }

    const result = await (this.db.select().from(this.table as any) as any).where(and(...conditions)).limit(1);
    return result[0] || null;
  }

  async create(data: TTable['$inferInsert']): Promise<TTable['$inferSelect']> {
    const result = await this.db.insert(this.table).values(data as any).returning();
    return result[0] as TTable['$inferSelect'];
  }

  async update(id: string, data: Partial<TTable['$inferInsert']>, tenantId?: string): Promise<TTable['$inferSelect'] | null> {
    const conditions: SQL[] = [eq((this.table as any).id, id)];
    if (this.options.tenantScoped && tenantId) {
      conditions.push(eq((this.table as any).tenantId, tenantId));
    }

    const result = await (this.db.update(this.table).set({
      ...data,
      updatedAt: new Date(),
    } as any) as any).where(and(...conditions)).returning();
    return result[0] || null;
  }

  async delete(id: string, tenantId?: string): Promise<boolean> {
    const conditions: SQL[] = [eq((this.table as any).id, id)];
    if (this.options.tenantScoped && tenantId) {
      conditions.push(eq((this.table as any).tenantId, tenantId));
    }

    const result = await (this.db.delete(this.table) as any).where(and(...conditions)).returning();
    return result.length > 0;
  }
}
