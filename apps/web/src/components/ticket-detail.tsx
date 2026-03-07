import { useIncident, useTransitionIncident } from '../hooks/use-incidents.js';
import { StatusBadge } from './status-badge.js';
import { PriorityBadge } from './priority-badge.js';
import { SLAIndicator } from './sla-indicator.js';
import { ActivityStream } from './activity-stream.js';
import { CommentComposer } from './comment-composer.js';
import { Button, Tabs, TabsList, TabsTrigger, TabsContent } from '@openflow/ui';

const TRANSITIONS: Record<string, string[]> = {
  new: ['in_progress', 'cancelled'],
  in_progress: ['on_hold', 'resolved', 'cancelled'],
  on_hold: ['in_progress'],
  resolved: ['closed', 'in_progress'],
  closed: ['in_progress'],
};

const STATE_LABELS: Record<string, string> = {
  in_progress: 'Start Work',
  on_hold: 'Put On Hold',
  resolved: 'Resolve',
  closed: 'Close',
  cancelled: 'Cancel',
};

export function TicketDetail({ incidentId }: { incidentId: string }) {
  const { data: incident, isLoading } = useIncident(incidentId);
  const transition = useTransitionIncident();

  if (isLoading) return <div className="flex items-center justify-center h-full text-slate-400">Loading...</div>;
  if (!incident) return <div className="flex items-center justify-center h-full text-slate-400">Incident not found</div>;

  const availableTransitions = TRANSITIONS[incident.state] || [];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm text-slate-400">{incident.number}</span>
          <StatusBadge state={incident.state} />
          <PriorityBadge priority={incident.priority} />
          {incident.majorIncident && <span className="text-xs font-bold text-red-600">MAJOR INCIDENT</span>}
          <SLAIndicator state={incident.state} createdAt={incident.createdAt} resolvedAt={incident.resolvedAt} className="ml-auto" />
        </div>
        <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">{incident.title}</h2>

        {/* Actions */}
        <div className="mt-3 flex gap-2">
          {availableTransitions.map((state) => (
            <Button
              key={state}
              size="sm"
              variant={state === 'resolved' || state === 'closed' ? 'default' : 'outline'}
              onClick={() => transition.mutate({ id: incidentId, state })}
              disabled={transition.isPending}
            >
              {STATE_LABELS[state] || state}
            </Button>
          ))}
        </div>
      </div>

      {/* Body split: details + sidebar */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <Tabs defaultValue="activity" className="flex flex-1 flex-col">
            <TabsList className="mx-4 mt-3 w-fit">
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="description">Description</TabsTrigger>
            </TabsList>

            <TabsContent value="activity" className="flex-1 overflow-auto">
              <ActivityStream incidentId={incidentId} />
            </TabsContent>

            <TabsContent value="description" className="flex-1 overflow-auto p-4">
              <div className="prose prose-sm dark:prose-invert max-w-none text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {incident.description || 'No description provided.'}
              </div>
            </TabsContent>
          </Tabs>

          {/* Comment composer */}
          <CommentComposer incidentId={incidentId} />
        </div>

        {/* Properties sidebar */}
        <aside className="w-64 shrink-0 overflow-auto border-l border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
          <h3 className="text-xs font-semibold uppercase text-slate-400 mb-3">Properties</h3>
          <div className="space-y-3">
            <PropertyRow label="State" value={incident.state} />
            <PropertyRow label="Priority" value={incident.priority} />
            <PropertyRow label="Urgency" value={incident.urgency} />
            <PropertyRow label="Impact" value={incident.impact} />
            <PropertyRow label="Category" value={incident.categoryId || '\u2014'} />
            <PropertyRow label="Assignee" value={incident.assigneeId?.slice(0, 8) || 'Unassigned'} />
            <PropertyRow label="Reporter" value={incident.reporterId?.slice(0, 8) || '\u2014'} />
            <PropertyRow label="Created" value={new Date(incident.createdAt).toLocaleString()} />
            <PropertyRow label="Updated" value={new Date(incident.updatedAt).toLocaleString()} />
            {incident.resolvedAt && <PropertyRow label="Resolved" value={new Date(incident.resolvedAt).toLocaleString()} />}
            {incident.closedAt && <PropertyRow label="Closed" value={new Date(incident.closedAt).toLocaleString()} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

function PropertyRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-400">{label}</div>
      <div className="text-sm text-slate-700 dark:text-slate-300 capitalize">{value}</div>
    </div>
  );
}
