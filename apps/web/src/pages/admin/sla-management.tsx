import { useState } from 'react';
import {
  Input, Badge, Button,
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from '@openflow/ui';
import {
  useSLADefinitions, useCreateSLA, useUpdateSLA, useDeleteSLA,
  type SLADefinition,
} from '../../hooks/use-admin.js';

const PRIORITIES = [
  { value: 'P1', label: 'P1 - Critical' },
  { value: 'P2', label: 'P2 - High' },
  { value: 'P3', label: 'P3 - Medium' },
  { value: 'P4', label: 'P4 - Low' },
];

export function SLAManagementPage() {
  const { data: slaDefinitions, isLoading } = useSLADefinitions();
  const [showCreate, setShowCreate] = useState(false);
  const [editingSLA, setEditingSLA] = useState<SLADefinition | null>(null);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            SLA Policies
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Define response and resolution targets for each priority level.
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <PlusIcon className="h-4 w-4 mr-1.5" />
          New Policy
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-[1fr_100px_140px_140px_90px_60px] gap-4 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
          <div>Name</div>
          <div>Priority</div>
          <div>Response Target</div>
          <div>Resolution Target</div>
          <div>Status</div>
          <div></div>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="space-y-0">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_100px_140px_140px_90px_60px] gap-4 border-b border-slate-100 px-4 py-3 dark:border-slate-800/50">
                <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-12 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-14 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-8 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        )}

        {/* Data rows */}
        {!isLoading && slaDefinitions?.map((sla) => (
          <div
            key={sla.id}
            className="grid grid-cols-[1fr_100px_140px_140px_90px_60px] gap-4 border-b border-slate-100 px-4 py-3 text-sm dark:border-slate-800/50"
          >
            <div>
              <div className="font-medium text-slate-900 dark:text-slate-100">
                {sla.name}
              </div>
              {sla.description && (
                <div className="text-xs text-slate-400 mt-0.5 truncate">
                  {sla.description}
                </div>
              )}
            </div>
            <div>
              <PriorityBadge priority={sla.priority} />
            </div>
            <div className="text-slate-700 dark:text-slate-300">
              {formatMinutes(sla.responseTimeMinutes)}
            </div>
            <div className="text-slate-700 dark:text-slate-300">
              {formatMinutes(sla.resolutionTimeMinutes)}
            </div>
            <div>
              <Badge variant={sla.active ? 'success' : 'secondary'}>
                {sla.active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="flex items-center justify-end">
              <button
                onClick={() => setEditingSLA(sla)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                aria-label={`Edit ${sla.name}`}
              >
                <EditIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {/* Empty state */}
        {!isLoading && (!slaDefinitions || slaDefinitions.length === 0) && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <ClockIconLarge className="h-10 w-10 mb-3" />
            <p className="text-sm">No SLA policies defined</p>
            <p className="mt-1 text-xs">Create your first policy to start tracking SLA compliance</p>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      {showCreate && (
        <SLAFormDialog
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* Edit Dialog */}
      {editingSLA && (
        <SLAFormDialog
          sla={editingSLA}
          onClose={() => setEditingSLA(null)}
        />
      )}
    </div>
  );
}

// ── SLA Form Dialog (Create / Edit) ─────────────────────────────────────────

function SLAFormDialog({ sla, onClose }: { sla?: SLADefinition; onClose: () => void }) {
  const isEdit = !!sla;
  const [name, setName] = useState(sla?.name ?? '');
  const [description, setDescription] = useState(sla?.description ?? '');
  const [priority, setPriority] = useState(sla?.priority ?? '');
  const [responseMinutes, setResponseMinutes] = useState(String(sla?.responseTimeMinutes ?? ''));
  const [resolutionMinutes, setResolutionMinutes] = useState(String(sla?.resolutionTimeMinutes ?? ''));
  const [active, setActive] = useState(sla?.active ?? true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const createSLA = useCreateSLA();
  const updateSLA = useUpdateSLA();
  const deleteSLA = useDeleteSLA();

  const canSave = name.trim() && priority && responseMinutes && resolutionMinutes;

  const handleSave = () => {
    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      priority,
      responseTimeMinutes: Number(responseMinutes),
      resolutionTimeMinutes: Number(resolutionMinutes),
      active,
    };

    if (isEdit) {
      updateSLA.mutate({ id: sla.id, ...payload }, { onSuccess: () => onClose() });
    } else {
      createSLA.mutate(payload, { onSuccess: () => onClose() });
    }
  };

  const handleDelete = () => {
    if (sla) {
      deleteSLA.mutate(sla.id, { onSuccess: () => onClose() });
    }
  };

  const isPending = createSLA.isPending || updateSLA.isPending;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit SLA Policy' : 'New SLA Policy'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the SLA policy targets and configuration.'
              : 'Define response and resolution time targets for a priority level.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Critical Response SLA"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Priority
            </label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue placeholder="Select priority..." />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Response Target (min)
              </label>
              <Input
                type="number"
                min="1"
                value={responseMinutes}
                onChange={(e) => setResponseMinutes(e.target.value)}
                placeholder="e.g. 15"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Resolution Target (min)
              </label>
              <Input
                type="number"
                min="1"
                value={resolutionMinutes}
                onChange={(e) => setResolutionMinutes(e.target.value)}
                placeholder="e.g. 240"
              />
            </div>
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Active
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => setActive(!active)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                active ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                  active ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <DialogFooter>
          <div className="flex w-full items-center justify-between">
            {isEdit ? (
              <Button
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSave} disabled={!canSave || isPending}>
                {isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Policy'}
              </Button>
            </div>
          </div>
        </DialogFooter>

        {/* Delete confirmation */}
        {confirmDelete && (
          <Dialog open onOpenChange={(open) => { if (!open) setConfirmDelete(false); }}>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Delete SLA Policy</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete "{sla?.name}"? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteSLA.isPending}
                >
                  {deleteSLA.isPending ? 'Deleting...' : 'Delete Policy'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}m`;
}

function PriorityBadge({ priority }: { priority: string }) {
  const variant =
    priority === 'P1' ? 'destructive'
      : priority === 'P2' ? 'warning'
        : priority === 'P3' ? 'default'
          : 'secondary';
  return <Badge variant={variant}>{priority}</Badge>;
}

// ── Icons ────────────────────────────────────────────────────────────────────

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function EditIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
  );
}

function ClockIconLarge({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}
