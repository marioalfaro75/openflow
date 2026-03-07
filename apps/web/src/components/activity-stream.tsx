import { useIncidentComments, useIncidentAudit } from '../hooks/use-incidents.js';

interface ActivityStreamProps {
  incidentId: string;
}

export function ActivityStream({ incidentId }: ActivityStreamProps) {
  const { data: comments } = useIncidentComments(incidentId);
  const { data: audit } = useIncidentAudit(incidentId);

  // Merge comments and audit into a single timeline
  const entries = [
    ...(comments || []).map((c) => ({
      type: 'comment' as const,
      id: c.id,
      timestamp: c.createdAt,
      userId: c.authorId,
      body: c.body,
      isInternal: c.isInternal,
    })),
    ...(audit || []).map((a) => ({
      type: 'audit' as const,
      id: a.id,
      timestamp: a.timestamp,
      userId: a.userId,
      action: a.action,
      changes: a.changes,
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  if (entries.length === 0) {
    return <div className="p-4 text-sm text-slate-400">No activity yet</div>;
  }

  return (
    <div className="space-y-3 p-4">
      {entries.map((entry) => (
        <div key={entry.id} className="flex gap-3">
          <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-300 dark:bg-slate-600" />
          <div className="flex-1 min-w-0">
            {entry.type === 'comment' ? (
              <>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{entry.userId.slice(0, 8)}</span>
                  {entry.isInternal && <span className="rounded bg-amber-100 px-1 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">Internal</span>}
                  <span>{new Date(entry.timestamp).toLocaleString()}</span>
                </div>
                <div className="mt-1 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{entry.body}</div>
              </>
            ) : (
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-600 dark:text-slate-300">{entry.userId.slice(0, 8)}</span>
                {' '}{formatAuditAction(entry.action, entry.changes)}
                <span className="ml-2">{new Date(entry.timestamp).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function formatAuditAction(action: string, changes: Record<string, { old: unknown; new: unknown }>): string {
  if (action === 'create') return 'created this incident';
  if (action === 'state_change') {
    const stateChange = changes['state'];
    if (stateChange) return `changed state from ${String(stateChange.old)} to ${String(stateChange.new)}`;
  }
  if (action === 'update') {
    const fields = Object.keys(changes);
    return `updated ${fields.join(', ')}`;
  }
  return action;
}
