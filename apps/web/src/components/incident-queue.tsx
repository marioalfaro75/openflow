import { useState, useCallback, useEffect } from 'react';
import { Input, Select, SelectTrigger, SelectContent, SelectItem, SelectValue, cn } from '@openflow/ui';
import { useIncidents } from '../hooks/use-incidents.js';
import { StatusBadge } from './status-badge.js';
import { PriorityBadge } from './priority-badge.js';

interface IncidentQueueProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function IncidentQueue({ selectedId, onSelect }: IncidentQueueProps) {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [focusIndex, setFocusIndex] = useState(0);

  const { data, isLoading } = useIncidents({
    page,
    pageSize: 50,
    search: search || undefined,
    state: stateFilter || undefined,
    priority: priorityFilter || undefined,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const incidents = data?.data || [];

  // Keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === 'j' || e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusIndex((i) => Math.min(i + 1, incidents.length - 1));
    } else if (e.key === 'k' || e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (incidents[focusIndex]) onSelect(incidents[focusIndex].id);
    }
  }, [incidents, focusIndex, onSelect]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex h-full flex-col border-r border-slate-200 dark:border-slate-800">
      {/* Filters */}
      <div className="space-y-2 border-b border-slate-200 p-3 dark:border-slate-800">
        <Input
          placeholder="Search incidents..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="h-8 text-sm"
        />
        <div className="flex gap-2">
          <Select value={stateFilter} onValueChange={(v) => { setStateFilter(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="h-7 text-xs flex-1">
              <SelectValue placeholder="State" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={(v) => { setPriorityFilter(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="h-7 text-xs flex-1">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Count */}
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>{data?.total ?? 0} incidents</span>
        {data && data.totalPages > 1 && (
          <span>Page {data.page} of {data.totalPages}</span>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center p-8 text-sm text-slate-400">Loading...</div>
        ) : incidents.length === 0 ? (
          <div className="flex items-center justify-center p-8 text-sm text-slate-400">No incidents found</div>
        ) : (
          incidents.map((inc, i) => (
            <button
              key={inc.id}
              onClick={() => onSelect(inc.id)}
              className={cn(
                'w-full border-b border-slate-100 px-3 py-2.5 text-left transition-colors dark:border-slate-800/50',
                selectedId === inc.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/50'
                  : focusIndex === i
                    ? 'bg-slate-50 dark:bg-slate-800/50'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/30',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">{inc.number}</span>
                <PriorityBadge priority={inc.priority} />
              </div>
              <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-2">{inc.title}</div>
              <div className="mt-1.5 flex items-center gap-2">
                <StatusBadge state={inc.state} />
                {inc.majorIncident && <span className="text-xs font-semibold text-red-600">MAJOR</span>}
                <span className="ml-auto text-xs text-slate-400">
                  {new Date(inc.createdAt).toLocaleDateString()}
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 px-3 py-2 dark:border-slate-800">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="text-xs text-slate-500 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:text-slate-100"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            disabled={page >= data.totalPages}
            className="text-xs text-slate-500 hover:text-slate-900 disabled:opacity-30 dark:text-slate-400 dark:hover:text-slate-100"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
