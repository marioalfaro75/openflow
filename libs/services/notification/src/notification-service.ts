import { eq, and, desc, sql } from 'drizzle-orm';
import { notifications } from '@openflow/db';
import type { Database } from '@openflow/db';

export class NotificationService {
  constructor(private db: Database) {}

  async list(
    userId: string,
    tenantId: string,
    params?: { unreadOnly?: boolean; page?: number; pageSize?: number },
  ) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const conditions = [
      eq(notifications.userId, userId),
      eq(notifications.tenantId, tenantId),
    ];
    if (params?.unreadOnly) conditions.push(eq(notifications.isRead, false));
    const where = and(...conditions);

    const [data, countResult] = await Promise.all([
      this.db
        .select()
        .from(notifications)
        .where(where)
        .orderBy(desc(notifications.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ count: sql<number>`count(*)` })
        .from(notifications)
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

  async getUnreadCount(userId: string, tenantId: string): Promise<number> {
    const result = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.tenantId, tenantId),
          eq(notifications.isRead, false),
        ),
      );
    return Number(result[0]?.count || 0);
  }

  async create(input: {
    tenantId: string;
    userId: string;
    title: string;
    body: string;
    channel?: string;
    actionUrl?: string;
  }) {
    const [notif] = await this.db
      .insert(notifications)
      .values({
        tenantId: input.tenantId,
        userId: input.userId,
        title: input.title,
        body: input.body,
        channel: input.channel || 'in_app',
        actionUrl: input.actionUrl,
      })
      .returning();
    return notif;
  }

  async markAsRead(id: string, userId: string) {
    const [notif] = await this.db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .returning();
    return notif || null;
  }

  async markAllAsRead(userId: string, tenantId: string) {
    await this.db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.tenantId, tenantId),
          eq(notifications.isRead, false),
        ),
      );
  }
}
