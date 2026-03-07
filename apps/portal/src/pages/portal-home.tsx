import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Button, Badge, Input } from '@openflow/ui';
import { useMyTickets, useArticles } from '../hooks/use-portal.js';

export function PortalHomePage() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { data: ticketsData } = useMyTickets();
  const { data: articlesData } = useArticles();

  const openTickets = (ticketsData?.data ?? [])
    .filter((t) => t.state !== 'resolved' && t.state !== 'closed')
    .slice(0, 3);
  const popularArticles = (articlesData?.data ?? []).slice(0, 5);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      navigate({ to: '/articles', search: { q: search.trim() } as never });
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Search bar */}
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">How can we help you?</h1>
        <form onSubmit={handleSearch} className="mt-4">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search knowledge base..."
              className="h-12 pl-10 text-base"
            />
          </div>
        </form>
      </div>

      {/* Submit a Request CTA */}
      <div className="mt-8 rounded-lg border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-indigo-900">Need help?</h2>
            <p className="mt-1 text-sm text-indigo-700">
              Submit a request and our support team will get back to you.
            </p>
          </div>
          <Link to="/submit">
            <Button className="w-full sm:w-auto">Submit a Request</Button>
          </Link>
        </div>
      </div>

      {/* My Open Tickets */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">My Open Tickets</h2>
          <Link to="/tickets" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all
          </Link>
        </div>

        {openTickets.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">You have no open tickets.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {openTickets.map((ticket) => (
              <Link
                key={ticket.id}
                to="/tickets/$ticketId"
                params={{ ticketId: ticket.id }}
                className="block rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400">{ticket.number}</span>
                      <StateBadge state={ticket.state} />
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-900">
                      {ticket.title}
                    </p>
                  </div>
                  <PriorityBadge priority={ticket.priority} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Popular Articles */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Popular Articles</h2>
          <Link to="/articles" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            Browse all
          </Link>
        </div>

        {popularArticles.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No articles available yet.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {popularArticles.map((article) => (
              <Link
                key={article.id}
                to="/articles/$articleId"
                params={{ articleId: article.id }}
                className="block rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
              >
                <p className="text-sm font-medium text-slate-900">{article.title}</p>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                  {article.body.slice(0, 100)}
                  {article.body.length > 100 ? '...' : ''}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                  <span>{article.viewCount} views</span>
                  <span>{article.helpfulCount} helpful</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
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

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
  );
}
