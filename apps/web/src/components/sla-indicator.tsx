import { cn } from '@openflow/ui';

interface SLAIndicatorProps {
  state: string;
  createdAt: string;
  resolvedAt?: string | null;
  className?: string;
}

export function SLAIndicator({ state, createdAt, resolvedAt, className }: SLAIndicatorProps) {
  const isResolved = state === 'resolved' || state === 'closed';
  const start = new Date(createdAt);
  const end = resolvedAt ? new Date(resolvedAt) : new Date();
  const minutes = Math.round((end.getTime() - start.getTime()) / 60_000);

  let label: string;
  if (minutes < 60) label = `${minutes}m`;
  else if (minutes < 1440) label = `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  else label = `${Math.floor(minutes / 1440)}d`;

  return (
    <span className={cn(
      'text-xs font-medium',
      isResolved ? 'text-green-600 dark:text-green-400' : minutes > 480 ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400',
      className,
    )}>
      {isResolved ? `Resolved in ${label}` : `Open ${label}`}
    </span>
  );
}
