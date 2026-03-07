import type { Priority } from '@openflow/constants';

export interface SLADefinition {
  id: string;
  tenantId: string;
  name: string;
  priority: Priority;
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SLARecord {
  id: string;
  workItemId: string;
  slaDefinitionId: string;
  responseDeadline: Date;
  resolutionDeadline: Date;
  respondedAt?: Date;
  resolvedAt?: Date;
  responseBreach: boolean;
  resolutionBreach: boolean;
  createdAt: Date;
}
