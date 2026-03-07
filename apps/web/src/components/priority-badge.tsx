import { Badge, type BadgeProps } from '@openflow/ui';

const PRIORITY_VARIANTS: Record<string, BadgeProps['variant']> = {
  critical: 'destructive',
  high: 'warning',
  medium: 'default',
  low: 'secondary',
};

const PRIORITY_LABELS: Record<string, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge variant={PRIORITY_VARIANTS[priority] || 'secondary'}>{PRIORITY_LABELS[priority] || priority}</Badge>;
}
