import { eq, and, desc, sql, ilike, type SQL, asc } from 'drizzle-orm';
import { workItems, incidents, workItemComments, auditLog, slaDefinitions, slaRecords } from '@openflow/db';
import type { Database } from '@openflow/db';
import { calculatePriority, type Urgency, type Impact, type WorkItemState } from '@openflow/constants';
import { publish, SUBJECTS, type WorkItemEvent } from '@openflow/messaging';
import { validateTransition, getNextNumber } from './helpers.js';

export interface CreateIncidentInput {
  tenantId: string;
  title: string;
  description?: string;
  urgency?: Urgency;
  impact?: Impact;
  categoryId?: string;
  assigneeId?: string;
  assignmentGroupId?: string;
  configurationItemId?: string;
  reporterId: string;
  majorIncident?: boolean;
}

export interface UpdateIncidentInput {
  title?: string;
  description?: string;
  urgency?: Urgency;
  impact?: Impact;
  categoryId?: string;
  assigneeId?: string;
  assignmentGroupId?: string;
  configurationItemId?: string;
  majorIncident?: boolean;
}

export class IncidentService {
  constructor(private db: Database) {}

  async list(params: {
    tenantId: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
    state?: string;
    priority?: string;
    assigneeId?: string;
  }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const offset = (page - 1) * pageSize;

    const conditions: SQL[] = [eq(workItems.tenantId, params.tenantId), eq(workItems.type, 'incident')];

    if (params.state) conditions.push(eq(workItems.state, params.state));
    if (params.priority) conditions.push(eq(workItems.priority, params.priority));
    if (params.assigneeId) conditions.push(eq(workItems.assigneeId, params.assigneeId));
    if (params.search) {
      conditions.push(sql`(${ilike(workItems.title, `%${params.search}%`)} OR ${ilike(workItems.number, `%${params.search}%`)})`);
    }

    const where = and(...conditions);

    let orderBy: SQL = desc(workItems.createdAt);
    if (params.sortBy) {
      const col = (workItems as any)[params.sortBy];
      if (col) orderBy = params.sortOrder === 'asc' ? asc(col) : desc(col);
    }

    const [data, countResult] = await Promise.all([
      this.db
        .select({
          id: workItems.id,
          number: workItems.number,
          title: workItems.title,
          state: workItems.state,
          priority: workItems.priority,
          categoryId: workItems.categoryId,
          assigneeId: workItems.assigneeId,
          reporterId: workItems.reporterId,
          createdAt: workItems.createdAt,
          updatedAt: workItems.updatedAt,
          resolvedAt: workItems.resolvedAt,
          urgency: incidents.urgency,
          impact: incidents.impact,
          majorIncident: incidents.majorIncident,
          configurationItemId: incidents.configurationItemId,
        })
        .from(workItems)
        .innerJoin(incidents, eq(workItems.id, incidents.workItemId))
        .where(where)
        .orderBy(orderBy)
        .limit(pageSize)
        .offset(offset),
      this.db.select({ count: sql<number>`count(*)` }).from(workItems).innerJoin(incidents, eq(workItems.id, incidents.workItemId)).where(where),
    ]);

    const total = Number(countResult[0]?.count || 0);
    return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async getById(workItemId: string, tenantId: string) {
    const result = await this.db
      .select({
        id: workItems.id,
        number: workItems.number,
        title: workItems.title,
        description: workItems.description,
        state: workItems.state,
        priority: workItems.priority,
        categoryId: workItems.categoryId,
        assigneeId: workItems.assigneeId,
        assignmentGroupId: workItems.assignmentGroupId,
        reporterId: workItems.reporterId,
        createdAt: workItems.createdAt,
        updatedAt: workItems.updatedAt,
        resolvedAt: workItems.resolvedAt,
        closedAt: workItems.closedAt,
        incidentId: incidents.id,
        urgency: incidents.urgency,
        impact: incidents.impact,
        calculatedPriority: incidents.calculatedPriority,
        majorIncident: incidents.majorIncident,
        configurationItemId: incidents.configurationItemId,
        resolutionNotes: incidents.resolutionNotes,
        slaDefinitionId: incidents.slaDefinitionId,
      })
      .from(workItems)
      .innerJoin(incidents, eq(workItems.id, incidents.workItemId))
      .where(and(eq(workItems.id, workItemId), eq(workItems.tenantId, tenantId)))
      .limit(1);

    return result[0] || null;
  }

  async create(input: CreateIncidentInput) {
    const urgency = input.urgency || 'medium';
    const impact = input.impact || 'medium';
    const priority = calculatePriority(urgency as Urgency, impact as Impact);

    const number = await getNextNumber(this.db, input.tenantId, 'incident', 'INC');

    // Create work item
    const [workItem] = await this.db.insert(workItems).values({
      tenantId: input.tenantId,
      number,
      type: 'incident',
      title: input.title,
      description: input.description || '',
      state: 'new',
      priority,
      categoryId: input.categoryId,
      assigneeId: input.assigneeId,
      assignmentGroupId: input.assignmentGroupId,
      reporterId: input.reporterId,
    }).returning();

    // Find matching SLA definition
    const [slaDef] = await this.db
      .select()
      .from(slaDefinitions)
      .where(and(eq(slaDefinitions.tenantId, input.tenantId), eq(slaDefinitions.priority, priority), eq(slaDefinitions.isActive, true)))
      .limit(1);

    // Create incident record
    const [incident] = await this.db.insert(incidents).values({
      workItemId: workItem.id,
      urgency,
      impact,
      calculatedPriority: priority,
      configurationItemId: input.configurationItemId,
      slaDefinitionId: slaDef?.id,
      majorIncident: input.majorIncident || false,
    }).returning();

    // Create SLA record if definition found
    if (slaDef) {
      const now = new Date();
      await this.db.insert(slaRecords).values({
        workItemId: workItem.id,
        slaDefinitionId: slaDef.id,
        responseDeadline: new Date(now.getTime() + slaDef.responseTimeMinutes * 60_000),
        resolutionDeadline: new Date(now.getTime() + slaDef.resolutionTimeMinutes * 60_000),
      });
    }

    // Audit log
    await this.db.insert(auditLog).values({
      tenantId: input.tenantId,
      entityType: 'incident',
      entityId: workItem.id,
      action: 'create',
      userId: input.reporterId,
      changes: { created: { old: null, new: { number, title: input.title, priority } } },
    });

    // Publish event
    try {
      await publish<WorkItemEvent>(SUBJECTS.WORK_ITEM_CREATED, {
        tenantId: input.tenantId,
        workItemId: workItem.id,
        type: 'incident',
        userId: input.reporterId,
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Non-critical — don't fail incident creation if messaging is down
    }

    return { ...workItem, ...incident };
  }

  async update(workItemId: string, tenantId: string, userId: string, input: UpdateIncidentInput) {
    const existing = await this.getById(workItemId, tenantId);
    if (!existing) return null;

    const changes: Record<string, { old: unknown; new: unknown }> = {};
    const workItemUpdates: Record<string, unknown> = { updatedAt: new Date() };
    const incidentUpdates: Record<string, unknown> = {};

    if (input.title !== undefined && input.title !== existing.title) {
      changes.title = { old: existing.title, new: input.title };
      workItemUpdates.title = input.title;
    }
    if (input.description !== undefined && input.description !== existing.description) {
      changes.description = { old: existing.description, new: input.description };
      workItemUpdates.description = input.description;
    }
    if (input.categoryId !== undefined) { workItemUpdates.categoryId = input.categoryId; }
    if (input.assigneeId !== undefined) {
      changes.assigneeId = { old: existing.assigneeId, new: input.assigneeId };
      workItemUpdates.assigneeId = input.assigneeId;
    }
    if (input.assignmentGroupId !== undefined) { workItemUpdates.assignmentGroupId = input.assignmentGroupId; }

    // Recalculate priority if urgency or impact changed
    if (input.urgency !== undefined || input.impact !== undefined) {
      const newUrgency = (input.urgency || existing.urgency) as Urgency;
      const newImpact = (input.impact || existing.impact) as Impact;
      const newPriority = calculatePriority(newUrgency, newImpact);

      if (input.urgency) { incidentUpdates.urgency = input.urgency; changes.urgency = { old: existing.urgency, new: input.urgency }; }
      if (input.impact) { incidentUpdates.impact = input.impact; changes.impact = { old: existing.impact, new: input.impact }; }
      incidentUpdates.calculatedPriority = newPriority;
      workItemUpdates.priority = newPriority;
    }

    if (input.configurationItemId !== undefined) { incidentUpdates.configurationItemId = input.configurationItemId; }
    if (input.majorIncident !== undefined) { incidentUpdates.majorIncident = input.majorIncident; }

    if (Object.keys(workItemUpdates).length > 1) {
      await this.db.update(workItems).set(workItemUpdates as any).where(eq(workItems.id, workItemId));
    }
    if (Object.keys(incidentUpdates).length > 0) {
      await this.db.update(incidents).set(incidentUpdates as any).where(eq(incidents.workItemId, workItemId));
    }

    if (Object.keys(changes).length > 0) {
      await this.db.insert(auditLog).values({
        tenantId, entityType: 'incident', entityId: workItemId, action: 'update', userId, changes,
      });

      try {
        await publish<WorkItemEvent>(SUBJECTS.WORK_ITEM_UPDATED, {
          tenantId, workItemId, type: 'incident', userId, changes, timestamp: new Date().toISOString(),
        });
      } catch {}
    }

    return this.getById(workItemId, tenantId);
  }

  async transition(workItemId: string, tenantId: string, userId: string, newState: WorkItemState, resolutionNotes?: string) {
    const existing = await this.getById(workItemId, tenantId);
    if (!existing) return null;

    validateTransition(existing.state as WorkItemState, newState);

    const updates: Record<string, unknown> = { state: newState, updatedAt: new Date() };
    if (newState === 'resolved') {
      updates.resolvedAt = new Date();
      // Mark SLA record as resolved
      await this.db
        .update(slaRecords)
        .set({ resolvedAt: new Date() })
        .where(eq(slaRecords.workItemId, workItemId));
    }
    if (newState === 'closed') { updates.closedAt = new Date(); }
    if (newState === 'in_progress' && existing.state === 'new') {
      // Mark SLA response
      await this.db
        .update(slaRecords)
        .set({ respondedAt: new Date() })
        .where(and(eq(slaRecords.workItemId, workItemId), sql`${slaRecords.respondedAt} IS NULL`));
    }

    await this.db.update(workItems).set(updates as any).where(eq(workItems.id, workItemId));

    if (resolutionNotes) {
      await this.db.update(incidents).set({ resolutionNotes }).where(eq(incidents.workItemId, workItemId));
    }

    await this.db.insert(auditLog).values({
      tenantId, entityType: 'incident', entityId: workItemId, action: 'state_change', userId,
      changes: { state: { old: existing.state, new: newState } },
    });

    try {
      await publish<WorkItemEvent>(SUBJECTS.WORK_ITEM_UPDATED, {
        tenantId, workItemId, type: 'incident', userId,
        changes: { state: { old: existing.state, new: newState } },
        timestamp: new Date().toISOString(),
      });
    } catch {}

    return this.getById(workItemId, tenantId);
  }

  async addComment(workItemId: string, tenantId: string, userId: string, body: string, isInternal = false) {
    // Verify the incident exists
    const existing = await this.getById(workItemId, tenantId);
    if (!existing) return null;

    const [comment] = await this.db.insert(workItemComments).values({
      workItemId, authorId: userId, body, isInternal,
    }).returning();

    return comment;
  }

  async getComments(workItemId: string, tenantId: string) {
    // Verify access
    const existing = await this.getById(workItemId, tenantId);
    if (!existing) return null;

    return this.db
      .select()
      .from(workItemComments)
      .where(eq(workItemComments.workItemId, workItemId))
      .orderBy(desc(workItemComments.createdAt));
  }

  async getAuditLog(workItemId: string, tenantId: string) {
    return this.db
      .select()
      .from(auditLog)
      .where(and(eq(auditLog.entityId, workItemId), eq(auditLog.tenantId, tenantId)))
      .orderBy(desc(auditLog.timestamp));
  }
}
