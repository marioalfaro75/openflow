import { useState } from 'react';
import {
  Input, Badge,
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from '@openflow/ui';
import { useCIs, useCI, useCIRelationships } from '../hooks/use-cmdb.js';

export function CMDBPage() {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState('');
  const { data } = useCIs({ search: search || undefined, className: classFilter || undefined });
  const { data: selectedCI } = useCI(selectedId);
  const { data: relationships } = useCIRelationships(selectedId);

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="w-96 shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800">
        <div className="p-3 space-y-2 border-b border-slate-200 dark:border-slate-800">
          <Input
            placeholder="Search CIs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 text-sm"
          />
          <Select value={classFilter} onValueChange={(v) => setClassFilter(v === 'all' ? '' : v)}>
            <SelectTrigger className="h-7 text-xs">
              <SelectValue placeholder="All Classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              <SelectItem value="Server">Server</SelectItem>
              <SelectItem value="Database">Database</SelectItem>
              <SelectItem value="Application">Application</SelectItem>
              <SelectItem value="Network">Network</SelectItem>
              <SelectItem value="Storage">Storage</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 overflow-auto">
          {data?.data.map((ci) => (
            <button
              key={ci.id}
              onClick={() => setSelectedId(ci.id)}
              className={`w-full px-3 py-2.5 text-left border-b border-slate-100 dark:border-slate-800/50 ${
                selectedId === ci.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/50'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
              }`}
            >
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {ci.name}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary">{ci.className}</Badge>
                <Badge variant={ci.status === 'active' ? 'success' : 'secondary'}>
                  {ci.status}
                </Badge>
              </div>
            </button>
          ))}
          {data?.data.length === 0 && (
            <div className="p-4 text-sm text-slate-400 text-center">No CIs found</div>
          )}
        </div>
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-auto">
        {selectedCI ? (
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {selectedCI.name}
              </h2>
              <Badge variant="secondary">{selectedCI.className}</Badge>
              <Badge variant={selectedCI.status === 'active' ? 'success' : 'secondary'}>
                {selectedCI.status}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-xs text-slate-400">Category</div>
                <div className="text-sm capitalize">{selectedCI.category}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Owner</div>
                <div className="text-sm">{selectedCI.ownerId?.slice(0, 8) || 'Unassigned'}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Created</div>
                <div className="text-sm">{new Date(selectedCI.createdAt).toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Updated</div>
                <div className="text-sm">{new Date(selectedCI.updatedAt).toLocaleString()}</div>
              </div>
            </div>
            {selectedCI.attributes && Object.keys(selectedCI.attributes).length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Attributes
                </h3>
                <div className="rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden">
                  {Object.entries(selectedCI.attributes).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <div className="w-40 shrink-0 bg-slate-50 dark:bg-slate-800/50 px-3 py-2 text-xs font-medium text-slate-500">
                        {key}
                      </div>
                      <div className="px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
                        {String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {relationships && relationships.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Relationships
                </h3>
                <div className="space-y-2">
                  {relationships.map((rel) => (
                    <div
                      key={rel.id}
                      className="flex items-center gap-2 rounded border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm"
                    >
                      <span className="text-slate-500">
                        {rel.sourceId === selectedCI.id ? '\u2192' : '\u2190'}
                      </span>
                      <Badge variant="outline">{rel.type.replace('_', ' ')}</Badge>
                      <span className="text-slate-700 dark:text-slate-300 font-mono text-xs">
                        {rel.sourceId === selectedCI.id
                          ? rel.targetId.slice(0, 8)
                          : rel.sourceId.slice(0, 8)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            Select a configuration item
          </div>
        )}
      </div>
    </div>
  );
}
