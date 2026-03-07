export interface AuditEntry {
  id: string;
  tenantId: string;
  entityType: string;
  entityId: string;
  action: 'create' | 'update' | 'delete' | 'state_change';
  userId: string;
  changes: Record<string, { old: unknown; new: unknown }>;
  timestamp: Date;
}
