import { useState, useEffect, useCallback } from 'react';
import { IncidentQueue } from '../components/incident-queue.js';
import { TicketDetail } from '../components/ticket-detail.js';

export function IncidentsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Keyboard shortcut placeholder for future extensions
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    // Future keyboard shortcuts can be added here
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex h-full">
      {/* Queue Panel - left side */}
      <div className="w-96 shrink-0">
        <IncidentQueue selectedId={selectedId} onSelect={setSelectedId} />
      </div>

      {/* Detail Panel - right side */}
      <div className="flex-1">
        {selectedId ? (
          <TicketDetail incidentId={selectedId} />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <div className="text-center">
              <p className="text-lg">Select an incident</p>
              <p className="mt-1 text-sm">Use <kbd className="rounded border border-slate-300 px-1.5 py-0.5 text-xs dark:border-slate-600">j</kbd>/<kbd className="rounded border border-slate-300 px-1.5 py-0.5 text-xs dark:border-slate-600">k</kbd> to navigate, <kbd className="rounded border border-slate-300 px-1.5 py-0.5 text-xs dark:border-slate-600">Enter</kbd> to open</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
