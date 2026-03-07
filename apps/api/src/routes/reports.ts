import type { FastifyInstance } from 'fastify';
import { workItems, incidents, slaRecords } from '@openflow/db';
import { eq, and, sql, count, isNotNull, gte, lte } from 'drizzle-orm';
import { authMiddleware, requirePermission } from '@openflow/auth';

export async function reportRoutes(app: FastifyInstance) {
  const db = (app as any).db;

  app.addHook('preHandler', authMiddleware);

  // GET /summary
  app.get('/summary', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const user = (request as any).user;
    const tenantId = user.tenantId;

    // Total open incidents (state not in resolved/closed)
    const openResult = await db
      .select({ value: count() })
      .from(workItems)
      .innerJoin(incidents, eq(incidents.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          sql`${workItems.state} NOT IN ('resolved', 'closed')`,
        ),
      );

    // Resolved this week
    const now = new Date();
    const dayOfWeek = now.getDay();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - dayOfWeek);
    weekStart.setHours(0, 0, 0, 0);

    const resolvedResult = await db
      .select({ value: count() })
      .from(workItems)
      .innerJoin(incidents, eq(incidents.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          isNotNull(workItems.resolvedAt),
          gte(workItems.resolvedAt, weekStart),
        ),
      );

    // Average resolution time (hours) for resolved incidents
    const avgResult = await db
      .select({
        value: sql<number>`COALESCE(AVG(EXTRACT(EPOCH FROM (${workItems.resolvedAt} - ${workItems.createdAt})) / 3600), 0)`,
      })
      .from(workItems)
      .innerJoin(incidents, eq(incidents.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          isNotNull(workItems.resolvedAt),
        ),
      );

    // SLA compliance rate
    const slaTotal = await db
      .select({ value: count() })
      .from(slaRecords)
      .innerJoin(workItems, eq(slaRecords.workItemId, workItems.id))
      .where(eq(workItems.tenantId, tenantId));

    const slaBreach = await db
      .select({ value: count() })
      .from(slaRecords)
      .innerJoin(workItems, eq(slaRecords.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          sql`(${slaRecords.responseBreach} = true OR ${slaRecords.resolutionBreach} = true)`,
        ),
      );

    const totalSla = Number(slaTotal[0]?.value ?? 0);
    const breachedSla = Number(slaBreach[0]?.value ?? 0);
    const compliancePercent = totalSla > 0 ? ((totalSla - breachedSla) / totalSla) * 100 : 100;

    return {
      openIncidents: Number(openResult[0]?.value ?? 0),
      resolvedThisWeek: Number(resolvedResult[0]?.value ?? 0),
      avgResolutionHours: Number(avgResult[0]?.value ?? 0),
      slaCompliancePercent: compliancePercent,
    };
  });

  // GET /by-priority
  app.get('/by-priority', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const user = (request as any).user;
    const tenantId = user.tenantId;

    const rows = await db
      .select({
        priority: incidents.calculatedPriority,
        count: count(),
      })
      .from(workItems)
      .innerJoin(incidents, eq(incidents.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          sql`${workItems.state} NOT IN ('resolved', 'closed')`,
        ),
      )
      .groupBy(incidents.calculatedPriority)
      .orderBy(incidents.calculatedPriority);

    return {
      data: rows.map((r: { priority: string; count: number }) => ({
        priority: String(r.priority),
        count: Number(r.count),
      })),
    };
  });

  // GET /by-category
  app.get('/by-category', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const user = (request as any).user;
    const tenantId = user.tenantId;

    const rows = await db
      .select({
        category: sql<string>`COALESCE(${workItems.categoryId}, 'Other')`,
        count: count(),
      })
      .from(workItems)
      .innerJoin(incidents, eq(incidents.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          sql`${workItems.state} NOT IN ('resolved', 'closed')`,
        ),
      )
      .groupBy(sql`COALESCE(${workItems.categoryId}, 'Other')`)
      .orderBy(sql`count DESC`);

    return {
      data: rows.map((r: { category: string; count: number }) => ({
        category: String(r.category),
        count: Number(r.count),
      })),
    };
  });

  // GET /mttr-trend
  app.get('/mttr-trend', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const user = (request as any).user;
    const tenantId = user.tenantId;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const rows = await db
      .select({
        date: sql<string>`DATE(${workItems.resolvedAt})`,
        hours: sql<number>`AVG(EXTRACT(EPOCH FROM (${workItems.resolvedAt} - ${workItems.createdAt})) / 3600)`,
      })
      .from(workItems)
      .innerJoin(incidents, eq(incidents.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          isNotNull(workItems.resolvedAt),
          gte(workItems.resolvedAt, sevenDaysAgo),
        ),
      )
      .groupBy(sql`DATE(${workItems.resolvedAt})`)
      .orderBy(sql`DATE(${workItems.resolvedAt})`);

    return {
      data: rows.map((r: { date: string; hours: number | null }) => ({
        date: String(r.date),
        hours: Number(r.hours ?? 0),
      })),
    };
  });

  // GET /sla-compliance
  app.get('/sla-compliance', {
    preHandler: [requirePermission('read', 'work_items')],
  }, async (request) => {
    const user = (request as any).user;
    const tenantId = user.tenantId;

    const totalResult = await db
      .select({ value: count() })
      .from(slaRecords)
      .innerJoin(workItems, eq(slaRecords.workItemId, workItems.id))
      .where(eq(workItems.tenantId, tenantId));

    const breachedResult = await db
      .select({ value: count() })
      .from(slaRecords)
      .innerJoin(workItems, eq(slaRecords.workItemId, workItems.id))
      .where(
        and(
          eq(workItems.tenantId, tenantId),
          sql`(${slaRecords.responseBreach} = true OR ${slaRecords.resolutionBreach} = true)`,
        ),
      );

    const total = Number(totalResult[0]?.value ?? 0);
    const breached = Number(breachedResult[0]?.value ?? 0);
    const met = total - breached;

    return { met, breached, total };
  });
}
