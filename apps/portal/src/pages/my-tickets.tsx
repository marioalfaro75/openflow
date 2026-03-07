import { Link } from '@tanstack/react-router';
import { Badge } from '@openflow/ui';
import { useMyTickets } from '../hooks/use-portal.js';

export function MyTicketsPage() {
  const { data, isLoading } = useMyTickets();
  const tickets = data?.data ?? [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      <h1 className="text-2xl font-semibold text-slate-900">My Tickets</h1>
      <p className="mt-1 text-sm text-slate-500">Track the status of your submitted requests.</p>

      {isLoading ? (
        <div className="mt-8 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg border border-slate-200 bg-slate-100" />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="mt-12 text-center">
          <TicketEmptyIcon className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-3 text-sm font-medium text-slate-900">No tickets yet</h3>
          <p className="mt-1 text-sm text-slate-500">
            You haven't submitted any requests.
          </p>
          <Link to="/submit" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
            Submit your first request
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              to="/tickets/$ticketId"
              params={{ ticketId: ticket.id }}
              className="block rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{ticket.number}</span>
                    <StateBadge state={ticket.state} />
                    <PriorityBadge priority={ticket.priority} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-900">{ticket.title}</p>
                </div>
                <time className="shrink-0 text-xs text-slate-400">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </time>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StateBadge({ state }: { state: string }) {
  const variant = (() => {
    switch (state) {
      case 'new': return 'default' as const;
      case 'in_progress': return 'warning' as const;
      case 'on_hold': return 'secondary' as const;
      case 'resolved': return 'success' as const;
      case 'closed': return 'secondary' as const;
      default: return 'outline' as const;
    }
  })();
  const label = state.replace(/_/g, ' ');
  return <Badge variant={variant}>{label}</Badge>;
}

function PriorityBadge({ priority }: { priority: string }) {
  const variant = (() => {
    switch (priority) {
      case 'critical': return 'destructive' as const;
      case 'high': return 'warning' as const;
      case 'medium': return 'default' as const;
      case 'low': return 'secondary' as const;
      default: return 'outline' as const;
    }
  })();
  return <Badge variant={variant}>{priority}</Badge>;
}

function TicketEmptyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
    </svg>
  );
}
