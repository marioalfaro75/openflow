export interface AuthContext {
  userId: string;
  tenantId: string;
  email: string;
  roles: string[];
  permissions: Array<{ resource: string; action: string }>;
}

export function can(context: AuthContext, action: string, resource: string): boolean {
  return context.permissions.some(
    (p) =>
      (p.resource === '*' && p.action === 'manage') ||
      (p.resource === resource && (p.action === action || p.action === 'manage')) ||
      (p.resource === '*' && p.action === action),
  );
}

export function hasRole(context: AuthContext, role: string): boolean {
  return context.roles.includes(role);
}
