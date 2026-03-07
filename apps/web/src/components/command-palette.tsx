import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Command } from 'cmdk';
import { useIncidents } from '../hooks/use-incidents.js';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const { data: incidents } = useIncidents({ search: search || undefined, pageSize: 10 });

  // Cmd+K / Ctrl+K to toggle
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSelect = useCallback((value: string) => {
    setOpen(false);
    setSearch('');
    if (value.startsWith('nav:')) {
      navigate({ to: value.replace('nav:', '') as any });
    } else if (value.startsWith('incident:')) {
      navigate({ to: '/incidents' });
    } else if (value === 'create-incident') {
      navigate({ to: '/incidents/new' });
    }
  }, [navigate]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <div className="fixed left-1/2 top-[20%] w-full max-w-lg -translate-x-1/2">
        <Command
          className="rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          shouldFilter={false}
        >
          <Command.Input
            value={search}
            onValueChange={setSearch}
            placeholder="Search incidents, navigate, or run actions..."
            className="w-full border-b border-slate-200 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-slate-400 dark:border-slate-700 dark:text-slate-100"
          />
          <Command.List className="max-h-80 overflow-auto p-2">
            <Command.Empty className="p-4 text-center text-sm text-slate-400">No results found</Command.Empty>

            {/* Quick actions */}
            <Command.Group heading="Actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-slate-400">
              <CommandItem value="create-incident" onSelect={handleSelect}>
                <PlusIcon className="mr-2 h-4 w-4" />
                Create new incident
              </CommandItem>
            </Command.Group>

            {/* Navigation */}
            <Command.Group heading="Navigate" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-slate-400">
              <CommandItem value="nav:/" onSelect={handleSelect}>Dashboard</CommandItem>
              <CommandItem value="nav:/incidents" onSelect={handleSelect}>Incidents</CommandItem>
              <CommandItem value="nav:/cmdb" onSelect={handleSelect}>CMDB</CommandItem>
              <CommandItem value="nav:/knowledge" onSelect={handleSelect}>Knowledge Base</CommandItem>
            </Command.Group>

            {/* Search results */}
            {search && incidents?.data && incidents.data.length > 0 && (
              <Command.Group heading="Incidents" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-slate-400">
                {incidents.data.map((inc) => (
                  <CommandItem key={inc.id} value={`incident:${inc.id}`} onSelect={handleSelect}>
                    <span className="mr-2 font-mono text-xs text-slate-400">{inc.number}</span>
                    <span className="truncate">{inc.title}</span>
                    <span className="ml-auto text-xs text-slate-400 capitalize">{inc.state}</span>
                  </CommandItem>
                ))}
              </Command.Group>
            )}
          </Command.List>

          <div className="border-t border-slate-200 px-4 py-2 text-xs text-slate-400 dark:border-slate-700">
            <kbd className="rounded border border-slate-300 px-1 dark:border-slate-600">&#8593;&#8595;</kbd> Navigate
            <kbd className="ml-3 rounded border border-slate-300 px-1 dark:border-slate-600">&#8629;</kbd> Select
            <kbd className="ml-3 rounded border border-slate-300 px-1 dark:border-slate-600">Esc</kbd> Close
          </div>
        </Command>
      </div>
    </div>
  );
}

function CommandItem({ children, value, onSelect }: { children: React.ReactNode; value: string; onSelect: (value: string) => void }) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex cursor-default items-center rounded-md px-2 py-1.5 text-sm text-slate-700 aria-selected:bg-indigo-50 aria-selected:text-indigo-900 dark:text-slate-300 dark:aria-selected:bg-indigo-950 dark:aria-selected:text-indigo-200"
    >
      {children}
    </Command.Item>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>;
}
