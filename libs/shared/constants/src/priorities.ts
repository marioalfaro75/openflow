export const PRIORITIES = ['critical', 'high', 'medium', 'low'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const URGENCIES = ['critical', 'high', 'medium', 'low'] as const;
export type Urgency = (typeof URGENCIES)[number];

export const IMPACTS = ['critical', 'high', 'medium', 'low'] as const;
export type Impact = (typeof IMPACTS)[number];

export const PRIORITY_MATRIX: Record<Urgency, Record<Impact, Priority>> = {
  critical: { critical: 'critical', high: 'critical', medium: 'high', low: 'high' },
  high: { critical: 'critical', high: 'high', medium: 'high', low: 'medium' },
  medium: { critical: 'high', high: 'high', medium: 'medium', low: 'low' },
  low: { critical: 'high', high: 'medium', medium: 'low', low: 'low' },
};

export function calculatePriority(urgency: Urgency, impact: Impact): Priority {
  return PRIORITY_MATRIX[urgency][impact];
}
