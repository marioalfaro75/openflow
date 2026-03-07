export interface Role {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  permissions: Permission[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Permission {
  id: string;
  resource: string;
  action: PermissionAction;
}

export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage';
