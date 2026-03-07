import { describe, it, expect } from 'vitest';
import { generateSlug, generateNumber } from './slugs.js';

describe('slug utils', () => {
  describe('generateSlug', () => {
    it('converts to lowercase slug', () => {
      expect(generateSlug('My Tenant Name')).toBe('my-tenant-name');
    });
    it('removes special characters', () => {
      expect(generateSlug('Hello, World!')).toBe('hello-world');
    });
    it('trims leading/trailing hyphens', () => {
      expect(generateSlug(' -hello- ')).toBe('hello');
    });
  });

  describe('generateNumber', () => {
    it('generates padded number', () => {
      expect(generateNumber('INC', 42)).toBe('INC0000042');
    });
    it('respects pad length', () => {
      expect(generateNumber('KB', 1, 5)).toBe('KB00001');
    });
  });
});
