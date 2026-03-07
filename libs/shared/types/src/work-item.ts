import type { Priority, WorkItemState, WorkItemType } from '@openflow/constants';

export interface WorkItem {
  id: string;
  tenantId: string;
  number: string;
  type: WorkItemType;
  title: string;
  description: string;
  state: WorkItemState;
  priority: Priority;
  categoryId?: string;
  assigneeId?: string;
  assignmentGroupId?: string;
  reporterId: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  closedAt?: Date;
}

export interface WorkItemComment {
  id: string;
  workItemId: string;
  authorId: string;
  body: string;
  isInternal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkItemCreateInput {
  title: string;
  description: string;
  type: WorkItemType;
  priority?: Priority;
  categoryId?: string;
  assigneeId?: string;
  assignmentGroupId?: string;
  configurationItemId?: string;
}
