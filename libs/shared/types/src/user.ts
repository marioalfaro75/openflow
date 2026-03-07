export interface User {
  id: string;
  tenantId: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string;
  role: string;
  teamIds: string[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCreateInput {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role?: string;
  teamIds?: string[];
}

export interface UserUpdateInput {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  role?: string;
  teamIds?: string[];
  isActive?: boolean;
}
