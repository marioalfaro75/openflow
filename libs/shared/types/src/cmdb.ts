export interface ConfigurationItem {
  id: string;
  tenantId: string;
  name: string;
  className: string;
  category: string;
  status: 'active' | 'inactive' | 'retired' | 'maintenance';
  ownerId?: string;
  attributes: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CIRelationship {
  id: string;
  tenantId: string;
  sourceId: string;
  targetId: string;
  type: 'depends_on' | 'used_by' | 'runs_on' | 'connected_to' | 'part_of';
  createdAt: Date;
}
