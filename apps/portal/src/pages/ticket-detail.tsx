import { useState } from 'react';
import { useParams, Link } from '@tanstack/react-router';
import { Button, Badge, Input } from '@openflow/ui';
import { useTicketDetail, useTicketComments, useAddTicketComment } from '../hooks/use-portal.js';

export function TicketDetailPage() {
  const { ticketId } = useParams({ from: '/tickets/$ticketId' as never });
  const { data: ticket, isLoading } = useTicketDetail(ticketId);
  const { data: comments } = useTicketComments(ticketId);
  const addComment = useAddTicketComment();
  const [commentText, setCommentText] = useState('');

  // Filter out internal comments (portal users should only see public comments)
  const publicComments = (comments ?? []).filter((c) => !c.internal);

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || !ticketId) return;
    addComment.mutate(
      { incidentId: ticketId, body: commentText.trim() },
      { onSuccess: () => setCommentText('') },
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="space-y-4">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-32 w-full animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10 text-center">
        <p className="text-slate-500">Ticket not found.</p>
        <Link to="/tickets" className="mt-2 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
          Back to tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Back link */}
      <Link
        to="/tickets"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        Back to tickets
      </Link>

      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm text-slate-400">{ticket.number}</span>
          <StateBadge state={ticket.state} />
          <PriorityBadge priority={ticket.priority} />
        </div>
        <h1 className="mt-2 text-xl font-semibold text-slate-900 sm:text-2xl">{ticket.title}</h1>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
          <span>Created {new Date(ticket.createdAt).toLocaleDateString()}</span>
          {ticket.category && <span>Category: {ticket.category}</span>}
          {ticket.resolvedAt && (
            <span>Resolved {new Date(ticket.resolvedAt).toLocaleDateString()}</span>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700">Description</h2>
        <div className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{ticket.description}</div>
      </div>

      {/* Activity Timeline */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Activity</h2>

        {publicComments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No activity yet.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {publicComments.map((comment) => (
              <div key={comment.id} className="relative flex gap-3">
                {/* Timeline line */}
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-medium text-indigo-700">
                    {comment.authorName
                      ? comment.authorName.split(' ').map((n) => n[0]).join('').slice(0, 2)
                      : '??'}
                  </div>
                  <div className="mt-1 w-px flex-1 bg-slate-200" />
                </div>
                {/* Comment content */}
                <div className="flex-1 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900">
                      {comment.authorName || 'Unknown'}
                    </span>
                    <time className="text-xs text-slate-400">
                      {new Date(comment.createdAt).toLocaleString()}
                    </time>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                    {comment.body}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Comment */}
      {ticket.state !== 'closed' && (
        <form onSubmit={handleAddComment} className="mt-6">
          <h3 className="text-sm font-medium text-slate-700">Add a comment</h3>
          <div className="mt-2 flex gap-2">
            <Input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1"
            />
            <Button type="submit" disabled={addComment.isPending || !commentText.trim()}>
              {addComment.isPending ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </form>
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

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
  );
}
