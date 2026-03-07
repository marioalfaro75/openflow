import { useState } from 'react';
import {
  Input, Badge, Button,
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from '@openflow/ui';
import {
  useTeams, useTeam, useCreateTeam, useUpdateTeam, useDeleteTeam,
  useUsers, type Team,
} from '../../hooks/use-admin.js';

export function TeamManagementPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data, isLoading } = useTeams({ search: search || undefined, page, pageSize: 20 });

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {data?.total !== undefined ? `${data.total} teams` : 'Loading...'}
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <PlusIcon className="h-4 w-4 mr-1.5" />
          New Team
        </Button>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Search teams..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* Grid */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-5 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-700 mb-2" />
              <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700 mb-3" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && data?.data.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <GroupIconLarge className="h-10 w-10 mb-3" />
          <p className="text-sm">No teams found</p>
          {search ? (
            <p className="mt-1 text-xs">Try adjusting your search query</p>
          ) : (
            <p className="mt-1 text-xs">Create your first team to get started</p>
          )}
        </div>
      )}

      {!isLoading && data && data.data.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((team) => (
            <button
              key={team.id}
              onClick={() => setSelectedTeamId(team.id)}
              className="rounded-lg border border-slate-200 bg-white p-5 text-left shadow-sm transition-colors hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="flex items-center gap-2 mb-1">
                <GroupIconSmall className="h-4 w-4 text-indigo-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {team.name}
                </h3>
              </div>
              {team.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">
                  {team.description}
                </p>
              )}
              {!team.description && <div className="mb-3" />}
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="text-[10px]">
                  {team.memberCount ?? 0} member{(team.memberCount ?? 0) !== 1 ? 's' : ''}
                </Badge>
                {team.managerId && (
                  <Badge variant="outline" className="text-[10px]">
                    Has manager
                  </Badge>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Page {data.page} of {data.totalPages}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create Dialog */}
      {showCreate && (
        <CreateTeamDialog onClose={() => setShowCreate(false)} />
      )}

      {/* Detail Dialog */}
      {selectedTeamId && (
        <TeamDetailDialog
          teamId={selectedTeamId}
          onClose={() => setSelectedTeamId(null)}
        />
      )}
    </div>
  );
}

// ── Create Team Dialog ───────────────────────────────────────────────────────

function CreateTeamDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const createTeam = useCreateTeam();

  const handleCreate = () => {
    if (!name.trim()) return;
    createTeam.mutate(
      { name: name.trim(), description: description.trim() || undefined },
      { onSuccess: () => onClose() },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Team</DialogTitle>
          <DialogDescription>
            Add a new team to your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Team Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Platform Engineering"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the team..."
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!name.trim() || createTeam.isPending}>
            {createTeam.isPending ? 'Creating...' : 'Create Team'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Team Detail Dialog ───────────────────────────────────────────────────────

function TeamDetailDialog({ teamId, onClose }: { teamId: string; onClose: () => void }) {
  const { data: team, isLoading } = useTeam(teamId);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [managerId, setManagerId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();
  const { data: usersData } = useUsers({ pageSize: 100 });

  const startEdit = (t: Team) => {
    setName(t.name);
    setDescription(t.description || '');
    setManagerId(t.managerId || '');
    setEditing(true);
  };

  const handleSave = () => {
    updateTeam.mutate(
      {
        id: teamId,
        name: name.trim(),
        description: description.trim(),
        managerId: managerId || null,
      },
      { onSuccess: () => setEditing(false) },
    );
  };

  const handleDelete = () => {
    deleteTeam.mutate(teamId, { onSuccess: () => onClose() });
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-lg">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          </div>
        )}

        {team && !editing && (
          <>
            <DialogHeader>
              <DialogTitle>{team.name}</DialogTitle>
              <DialogDescription>
                {team.description || 'No description'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Team info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-400 mb-0.5">Members</div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {team.memberCount ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-0.5">Created</div>
                  <div className="text-sm text-slate-700 dark:text-slate-300">
                    {new Date(team.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Members list */}
              {team.members && team.members.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Members
                  </div>
                  <div className="space-y-1 max-h-48 overflow-auto rounded border border-slate-200 dark:border-slate-700">
                    {team.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between px-3 py-2 border-b border-slate-100 last:border-0 dark:border-slate-800"
                      >
                        <div>
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {member.displayName || `${member.firstName} ${member.lastName}`}
                          </div>
                          <div className="text-xs text-slate-400">{member.email}</div>
                        </div>
                        {member.userId === team.managerId && (
                          <Badge variant="default" className="text-[10px]">Manager</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <div className="flex w-full items-center justify-between">
                <Button
                  variant="outline"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={onClose}>Close</Button>
                  <Button onClick={() => startEdit(team)}>Edit</Button>
                </div>
              </div>
            </DialogFooter>
          </>
        )}

        {team && editing && (
          <>
            <DialogHeader>
              <DialogTitle>Edit Team</DialogTitle>
              <DialogDescription>Update team details.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Team Name
                </label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Team Manager
                </label>
                <Select value={managerId} onValueChange={(v) => setManagerId(v === 'none' ? '' : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a manager..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No manager</SelectItem>
                    {usersData?.data.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.displayName || `${u.firstName} ${u.lastName}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={!name.trim() || updateTeam.isPending}>
                {updateTeam.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </>
        )}

        {/* Delete confirmation */}
        {confirmDelete && (
          <Dialog open onOpenChange={(open) => { if (!open) setConfirmDelete(false); }}>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Delete Team</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete "{team?.name}"? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteTeam.isPending}
                >
                  {deleteTeam.isPending ? 'Deleting...' : 'Delete Team'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Icons ────────────────────────────────────────────────────────────────────

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function GroupIconLarge({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
    </svg>
  );
}

function GroupIconSmall({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
    </svg>
  );
}
