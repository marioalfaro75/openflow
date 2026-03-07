import { describe, it, expect } from 'vitest';
import { can, hasRole, type AuthContext } from './rbac.js';

const adminContext: AuthContext = {
  userId: '1',
  tenantId: 't1',
  email: 'admin@test.com',
  roles: ['admin'],
  permissions: [{ resource: '*', action: 'manage' }],
};

const agentContext: AuthContext = {
  userId: '2',
  tenantId: 't1',
  email: 'agent@test.com',
  roles: ['agent'],
  permissions: [
    { resource: 'work_items', action: 'create' },
    { resource: 'work_items', action: 'read' },
    { resource: 'work_items', action: 'update' },
    { resource: 'knowledge_articles', action: 'read' },
  ],
};

const employeeContext: AuthContext = {
  userId: '3',
  tenantId: 't1',
  email: 'user@test.com',
  roles: ['employee'],
  permissions: [
    { resource: 'work_items', action: 'create' },
    { resource: 'work_items', action: 'read' },
    { resource: 'knowledge_articles', action: 'read' },
  ],
};

describe('RBAC', () => {
  describe('can', () => {
    it('admin can do anything', () => {
      expect(can(adminContext, 'create', 'work_items')).toBe(true);
      expect(can(adminContext, 'delete', 'users')).toBe(true);
      expect(can(adminContext, 'manage', 'anything')).toBe(true);
    });

    it('agent can CRUD work items', () => {
      expect(can(agentContext, 'create', 'work_items')).toBe(true);
      expect(can(agentContext, 'read', 'work_items')).toBe(true);
      expect(can(agentContext, 'update', 'work_items')).toBe(true);
    });

    it('agent cannot delete work items', () => {
      expect(can(agentContext, 'delete', 'work_items')).toBe(false);
    });

    it('agent can read KB articles', () => {
      expect(can(agentContext, 'read', 'knowledge_articles')).toBe(true);
    });

    it('agent cannot manage users', () => {
      expect(can(agentContext, 'create', 'users')).toBe(false);
    });

    it('employee can create and read work items', () => {
      expect(can(employeeContext, 'create', 'work_items')).toBe(true);
      expect(can(employeeContext, 'read', 'work_items')).toBe(true);
    });

    it('employee cannot update work items', () => {
      expect(can(employeeContext, 'update', 'work_items')).toBe(false);
    });
  });

  describe('hasRole', () => {
    it('correctly checks roles', () => {
      expect(hasRole(adminContext, 'admin')).toBe(true);
      expect(hasRole(adminContext, 'agent')).toBe(false);
      expect(hasRole(agentContext, 'agent')).toBe(true);
    });
  });
});
