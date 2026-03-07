export interface WorkflowDefinition {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  trigger: WorkflowTrigger;
  conditions: WorkflowCondition[];
  actions: WorkflowAction[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkflowTrigger {
  event: 'on_create' | 'on_update' | 'on_state_change';
  entityType: string;
}

export interface WorkflowCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'in' | 'gt' | 'lt';
  value: unknown;
}

export interface WorkflowAction {
  type: 'set_field' | 'assign' | 'notify' | 'add_comment' | 'change_state';
  params: Record<string, unknown>;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  entityType: string;
  entityId: string;
  status: 'success' | 'failure';
  actionsExecuted: number;
  error?: string;
  executedAt: Date;
}
