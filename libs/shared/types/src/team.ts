export interface Team {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  managerId?: string;
  memberIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Group {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  memberIds: string[];
  createdAt: Date;
  updatedAt: Date;
}
