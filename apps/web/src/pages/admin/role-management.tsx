import { useState } from 'react';
import { Badge } from '@openflow/ui';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@openflow/ui';
import { Button } from '@openflow/ui';
import { useRoles, type Role } from '../../hooks/use-admin.js';

export function RoleManagementPage() {
  const { data: roles, isLoading } = useRoles();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Role Management
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          View system roles and their permissions. Roles are managed at the system level.
        </p>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && (!roles || roles.length === 0) && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <ShieldIconLarge className="h-10 w-10 mb-3" />
          <p className="text-sm">No roles configured</p>
          <p className="mt-1 text-xs">Roles are created during system setup</p>
        </div>
      )}

      {/* Roles list */}
      {!isLoading && roles && roles.length > 0 && (
        <div className="space-y-3">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role)}
              className="w-full rounded-lg border border-slate-200 bg-white p-5 text-left shadow-sm transition-colors hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShieldIconSmall className="h-5 w-5 text-indigo-500" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {role.name}
                    </h3>
                    {role.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {role.description}
                      </p>
                    )}
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px]">
                  {role.permissions?.length ?? 0} permission{(role.permissions?.length ?? 0) !== 1 ? 's' : ''}
                </Badge>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Role detail dialog */}
      {selectedRole && (
        <Dialog open onOpenChange={(open) => { if (!open) setSelectedRole(null); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldIconSmall className="h-5 w-5 text-indigo-500" />
                {selectedRole.name}
              </DialogTitle>
              <DialogDescription>
                {selectedRole.description || 'No description available'}
              </DialogDescription>
            </DialogHeader>

            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Permissions
              </div>
              {selectedRole.permissions && selectedRole.permissions.length > 0 ? (
                <div className="rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden max-h-64 overflow-y-auto">
                  {selectedRole.permissions.map((perm) => (
                    <div
                      key={perm}
                      className="flex items-center gap-2 border-b border-slate-100 px-3 py-2 last:border-0 dark:border-slate-800"
                    >
                      <CheckIcon className="h-3.5 w-3.5 text-green-500 shrink-0" />
                      <span className="text-sm text-slate-700 dark:text-slate-300 font-mono text-xs">
                        {perm}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No permissions assigned</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2">
              <div>
                <span className="block text-slate-400">Created</span>
                {new Date(selectedRole.createdAt).toLocaleDateString()}
              </div>
              <div>
                <span className="block text-slate-400">Updated</span>
                {new Date(selectedRole.updatedAt).toLocaleDateString()}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedRole(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ── Icons ────────────────────────────────────────────────────────────────────

function ShieldIconLarge({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    </svg>
  );
}

function ShieldIconSmall({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );
}
