export const STREAMS = {
  WORK_ITEMS: 'WORK_ITEMS',
  NOTIFICATIONS: 'NOTIFICATIONS',
  WORKFLOWS: 'WORKFLOWS',
} as const;

export const SUBJECTS = {
  WORK_ITEM_CREATED: 'work_item.created',
  WORK_ITEM_UPDATED: 'work_item.updated',
  INCIDENT_ESCALATED: 'incident.escalated',
  NOTIFICATION_SEND: 'notification.send',
  WORKFLOW_TRIGGER: 'workflow.trigger',
  SLA_WARNING: 'sla.warning',
  SLA_BREACH: 'sla.breach',
} as const;

export interface WorkItemEvent {
  tenantId: string;
  workItemId: string;
  type: string;
  userId: string;
  changes?: Record<string, { old: unknown; new: unknown }>;
  timestamp: string;
}

export interface NotificationEvent {
  tenantId: string;
  userId: string;
  title: string;
  body: string;
  channel: 'in_app' | 'email' | 'both';
  actionUrl?: string;
}

export interface WorkflowTriggerEvent {
  tenantId: string;
  entityType: string;
  entityId: string;
  event: 'on_create' | 'on_update' | 'on_state_change';
  data: Record<string, unknown>;
}

export interface SLAEvent {
  tenantId: string;
  workItemId: string;
  slaRecordId: string;
  type: 'response' | 'resolution';
  deadline: string;
}
