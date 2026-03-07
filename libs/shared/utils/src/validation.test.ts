import { describe, it, expect } from 'vitest';
import { emailSchema, passwordSchema, paginationSchema, loginSchema, slugSchema } from './validation.js';

describe('validation schemas', () => {
  describe('emailSchema', () => {
    it('accepts valid emails', () => {
      expect(emailSchema.parse('user@example.com')).toBe('user@example.com');
    });
    it('rejects invalid emails', () => {
      expect(() => emailSchema.parse('not-an-email')).toThrow();
    });
  });

  describe('passwordSchema', () => {
    it('accepts valid passwords', () => {
      expect(passwordSchema.parse('securepass123')).toBe('securepass123');
    });
    it('rejects short passwords', () => {
      expect(() => passwordSchema.parse('short')).toThrow();
    });
  });

  describe('slugSchema', () => {
    it('accepts valid slugs', () => {
      expect(slugSchema.parse('my-tenant')).toBe('my-tenant');
    });
    it('rejects uppercase', () => {
      expect(() => slugSchema.parse('MyTenant')).toThrow();
    });
  });

  describe('paginationSchema', () => {
    it('applies defaults', () => {
      const result = paginationSchema.parse({});
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(20);
      expect(result.sortOrder).toBe('asc');
    });
    it('coerces string numbers', () => {
      const result = paginationSchema.parse({ page: '3', pageSize: '50' });
      expect(result.page).toBe(3);
      expect(result.pageSize).toBe(50);
    });
    it('rejects page size > 100', () => {
      expect(() => paginationSchema.parse({ pageSize: 200 })).toThrow();
    });
  });

  describe('loginSchema', () => {
    it('validates login input', () => {
      const result = loginSchema.parse({ email: 'admin@openflow.dev', password: 'password123' });
      expect(result.email).toBe('admin@openflow.dev');
    });
  });
});
