import { Badge, type BadgeProps } from '@openflow/ui';

const STATE_VARIANTS: Record<string, BadgeProps['variant']> = {
  new: 'default',
  in_progress: 'warning',
  on_hold: 'secondary',
  resolved: 'success',
  closed: 'secondary',
  cancelled: 'secondary',
};

const STATE_LABELS: Record<string, string> = {
  new: 'New',
  in_progress: 'In Progress',
  on_hold: 'On Hold',
  resolved: 'Resolved',
  closed: 'Closed',
  cancelled: 'Cancelled',
};

export function StatusBadge({ state }: { state: string }) {
  return <Badge variant={STATE_VARIANTS[state] || 'secondary'}>{STATE_LABELS[state] || state}</Badge>;
}
