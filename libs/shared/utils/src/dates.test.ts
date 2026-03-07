import { describe, it, expect } from 'vitest';
import { addMinutes, minutesBetween, isOverdue, formatDuration } from './dates.js';

describe('date utils', () => {
  describe('addMinutes', () => {
    it('adds minutes to date', () => {
      const date = new Date('2024-01-01T00:00:00Z');
      const result = addMinutes(date, 30);
      expect(result.toISOString()).toBe('2024-01-01T00:30:00.000Z');
    });
  });

  describe('minutesBetween', () => {
    it('calculates minutes between dates', () => {
      const start = new Date('2024-01-01T00:00:00Z');
      const end = new Date('2024-01-01T01:30:00Z');
      expect(minutesBetween(start, end)).toBe(90);
    });
  });

  describe('isOverdue', () => {
    it('returns true when past deadline', () => {
      const deadline = new Date('2024-01-01T00:00:00Z');
      const now = new Date('2024-01-02T00:00:00Z');
      expect(isOverdue(deadline, now)).toBe(true);
    });
    it('returns false when before deadline', () => {
      const deadline = new Date('2024-01-02T00:00:00Z');
      const now = new Date('2024-01-01T00:00:00Z');
      expect(isOverdue(deadline, now)).toBe(false);
    });
  });

  describe('formatDuration', () => {
    it('formats minutes', () => {
      expect(formatDuration(45)).toBe('45m');
    });
    it('formats hours', () => {
      expect(formatDuration(120)).toBe('2h');
    });
    it('formats hours and minutes', () => {
      expect(formatDuration(90)).toBe('1h 30m');
    });
    it('formats days', () => {
      expect(formatDuration(1440)).toBe('1d');
    });
  });
});
