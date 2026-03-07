import { eq, and } from 'drizzle-orm';
import { workflowDefinitions, workflowExecutions, workItems, workItemComments } from '@openflow/db';
import type { Database } from '@openflow/db';
import { NotificationService } from '@openflow/notification-service';

interface WorkflowTriggerData {
  tenantId: string;
  entityType: string;
  entityId: string;
  event: string;
  data: Record<string, unknown>;
}

export class WorkflowExecutor {
  private notificationService: NotificationService;

  constructor(private db: Database) {
    this.notificationService = new NotificationService(db);
  }

  async evaluate(trigger: WorkflowTriggerData): Promise<void> {
    // Find matching active workflows
    const workflows = await this.db
      .select()
      .from(workflowDefinitions)
      .where(
        and(
          eq(workflowDefinitions.tenantId, trigger.tenantId),
          eq(workflowDefinitions.isActive, true),
        ),
      );

    for (const wf of workflows) {
      const wfTrigger = wf.trigger as { event: string; entityType: string };
      if (wfTrigger.event !== trigger.event || wfTrigger.entityType !== trigger.entityType) continue;

      // Evaluate conditions
      const conditions = (wf.conditions || []) as Array<{
        field: string;
        operator: string;
        value: unknown;
      }>;
      if (!this.evaluateConditions(conditions, trigger.data)) continue;

      // Execute actions
      const actions = (wf.actions || []) as Array<{
        type: string;
        params: Record<string, unknown>;
      }>;
      let actionsExecuted = 0;
      let error: string | undefined;

      try {
        for (const action of actions) {
          await this.executeAction(action, trigger);
          actionsExecuted++;
        }
      } catch (err) {
        error = (err as Error).message;
      }

      // Log execution
      await this.db.insert(workflowExecutions).values({
        workflowId: wf.id,
        entityType: trigger.entityType,
        entityId: trigger.entityId,
        status: error ? 'failure' : 'success',
        actionsExecuted,
        error,
      });
    }
  }

  private evaluateConditions(
    conditions: Array<{ field: string; operator: string; value: unknown }>,
    data: Record<string, unknown>,
  ): boolean {
    for (const cond of conditions) {
      const fieldValue = data[cond.field];
      switch (cond.operator) {
        case 'equals':
          if (fieldValue !== cond.value) return false;
          break;
        case 'not_equals':
          if (fieldValue === cond.value) return false;
          break;
        case 'contains':
          if (typeof fieldValue !== 'string' || !fieldValue.includes(String(cond.value)))
            return false;
          break;
        case 'in':
          if (!Array.isArray(cond.value) || !cond.value.includes(fieldValue)) return false;
          break;
        case 'gt':
          if (typeof fieldValue !== 'number' || fieldValue <= Number(cond.value)) return false;
          break;
        case 'lt':
          if (typeof fieldValue !== 'number' || fieldValue >= Number(cond.value)) return false;
          break;
      }
    }
    return true;
  }

  private async executeAction(
    action: { type: string; params: Record<string, unknown> },
    trigger: WorkflowTriggerData,
  ): Promise<void> {
    switch (action.type) {
      case 'set_field': {
        const { field, value } = action.params;
        await this.db
          .update(workItems)
          .set({ [field as string]: value, updatedAt: new Date() } as any)
          .where(eq(workItems.id, trigger.entityId));
        break;
      }
      case 'assign': {
        const { assigneeId, assignmentGroupId } = action.params;
        const updates: Record<string, unknown> = { updatedAt: new Date() };
        if (assigneeId) updates['assigneeId'] = assigneeId;
        if (assignmentGroupId) updates['assignmentGroupId'] = assignmentGroupId;
        await this.db
          .update(workItems)
          .set(updates as any)
          .where(eq(workItems.id, trigger.entityId));
        break;
      }
      case 'notify': {
        const { userId, title, body } = action.params;
        if (userId) {
          await this.notificationService.create({
            tenantId: trigger.tenantId,
            userId: userId as string,
            title: (title as string) || 'Workflow Notification',
            body: (body as string) || 'A workflow action triggered this notification.',
            channel: 'in_app',
          });
        }
        break;
      }
      case 'add_comment': {
        const { body, isInternal } = action.params;
        await this.db.insert(workItemComments).values({
          workItemId: trigger.entityId,
          authorId: 'system',
          body: (body as string) || 'Automated comment from workflow.',
          isInternal: (isInternal as boolean) ?? true,
        });
        break;
      }
      case 'change_state': {
        const { state } = action.params;
        const updates: Record<string, unknown> = { state, updatedAt: new Date() };
        if (state === 'resolved') updates['resolvedAt'] = new Date();
        if (state === 'closed') updates['closedAt'] = new Date();
        await this.db
          .update(workItems)
          .set(updates as any)
          .where(eq(workItems.id, trigger.entityId));
        break;
      }
    }
  }
}
