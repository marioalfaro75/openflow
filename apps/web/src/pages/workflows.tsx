import { useState } from 'react';
import {
  Button,
  Badge,
  Input,
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@openflow/ui';
import {
  useWorkflows,
  useWorkflow,
  useWorkflowExecutions,
  useCreateWorkflow,
  useUpdateWorkflow,
  useDeleteWorkflow,
} from '../hooks/use-workflows.js';

export function WorkflowsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const { data: workflows } = useWorkflows();
  const { data: selected } = useWorkflow(selectedId);
  const { data: executions } = useWorkflowExecutions(selectedId);
  const createWf = useCreateWorkflow();
  const updateWf = useUpdateWorkflow();
  const deleteWf = useDeleteWorkflow();

  const [form, setForm] = useState({
    name: '',
    description: '',
    triggerEvent: 'on_create',
    triggerEntity: 'incident',
    actions: [
      { type: 'notify', params: { userId: '', title: '', body: '' } },
    ] as Array<{ type: string; params: Record<string, unknown> }>,
    conditions: [] as Array<{ field: string; operator: string; value: string }>,
    isActive: true,
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createWf.mutate(
      {
        name: form.name,
        description: form.description || undefined,
        trigger: { event: form.triggerEvent, entityType: form.triggerEntity },
        conditions: form.conditions.length > 0 ? form.conditions : undefined,
        actions: form.actions,
        isActive: form.isActive,
      },
      {
        onSuccess: () => {
          setCreating(false);
          resetForm();
        },
      },
    );
  }

  function resetForm() {
    setForm({
      name: '',
      description: '',
      triggerEvent: 'on_create',
      triggerEntity: 'incident',
      actions: [{ type: 'notify', params: { userId: '', title: '', body: '' } }],
      conditions: [],
      isActive: true,
    });
  }

  function addAction() {
    setForm((f) => ({
      ...f,
      actions: [...f.actions, { type: 'set_field', params: { field: '', value: '' } }],
    }));
  }

  function updateAction(
    index: number,
    updates: Partial<{ type: string; params: Record<string, unknown> }>,
  ) {
    setForm((f) => ({
      ...f,
      actions: f.actions.map((a, i) => (i === index ? { ...a, ...updates } : a)),
    }));
  }

  function removeAction(index: number) {
    setForm((f) => ({
      ...f,
      actions: f.actions.filter((_, i) => i !== index),
    }));
  }

  function addCondition() {
    setForm((f) => ({
      ...f,
      conditions: [...f.conditions, { field: 'priority', operator: 'equals', value: '' }],
    }));
  }

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="w-80 shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800">
        <div className="p-3 border-b border-slate-200 dark:border-slate-800">
          <Button
            size="sm"
            className="w-full"
            onClick={() => {
              setCreating(true);
              setSelectedId(null);
              resetForm();
            }}
          >
            New Workflow
          </Button>
        </div>
        <div className="flex-1 overflow-auto">
          {workflows?.data.map((wf) => (
            <button
              key={wf.id}
              onClick={() => {
                setSelectedId(wf.id);
                setCreating(false);
              }}
              className={`w-full px-3 py-3 text-left border-b border-slate-100 dark:border-slate-800/50 ${
                selectedId === wf.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/50'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100 flex-1">
                  {wf.name}
                </span>
                <Badge variant={wf.isActive ? 'success' : 'secondary'}>
                  {wf.isActive ? 'Active' : 'Disabled'}
                </Badge>
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Trigger: {wf.trigger.event} on {wf.trigger.entityType}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail / Create */}
      <div className="flex-1 overflow-auto">
        {creating ? (
          <div className="max-w-2xl mx-auto p-6">
            <h2 className="text-xl font-semibold mb-4">Create Workflow</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Trigger Event</label>
                  <Select
                    value={form.triggerEvent}
                    onValueChange={(v) => setForm((f) => ({ ...f, triggerEvent: v }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="on_create">On Create</SelectItem>
                      <SelectItem value="on_update">On Update</SelectItem>
                      <SelectItem value="on_state_change">On State Change</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Entity Type</label>
                  <Select
                    value={form.triggerEntity}
                    onValueChange={(v) => setForm((f) => ({ ...f, triggerEntity: v }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="incident">Incident</SelectItem>
                      <SelectItem value="service_request">Service Request</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Conditions */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Conditions</label>
                  <Button type="button" size="sm" variant="outline" onClick={addCondition}>
                    Add
                  </Button>
                </div>
                {form.conditions.map((cond, i) => (
                  <div key={i} className="flex gap-2 mt-2 items-center">
                    <Input
                      value={cond.field}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          conditions: f.conditions.map((c, j) =>
                            j === i ? { ...c, field: e.target.value } : c,
                          ),
                        }))
                      }
                      placeholder="Field"
                      className="flex-1"
                    />
                    <Select
                      value={cond.operator}
                      onValueChange={(v) =>
                        setForm((f) => ({
                          ...f,
                          conditions: f.conditions.map((c, j) =>
                            j === i ? { ...c, operator: v } : c,
                          ),
                        }))
                      }
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equals">Equals</SelectItem>
                        <SelectItem value="not_equals">Not Equals</SelectItem>
                        <SelectItem value="contains">Contains</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      value={cond.value}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          conditions: f.conditions.map((c, j) =>
                            j === i ? { ...c, value: e.target.value } : c,
                          ),
                        }))
                      }
                      placeholder="Value"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          conditions: f.conditions.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      X
                    </Button>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Actions</label>
                  <Button type="button" size="sm" variant="outline" onClick={addAction}>
                    Add
                  </Button>
                </div>
                {form.actions.map((action, i) => (
                  <div
                    key={i}
                    className="mt-2 rounded border border-slate-200 dark:border-slate-700 p-3"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Select
                        value={action.type}
                        onValueChange={(v) => updateAction(i, { type: v, params: {} })}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="set_field">Set Field</SelectItem>
                          <SelectItem value="assign">Assign</SelectItem>
                          <SelectItem value="notify">Notify</SelectItem>
                          <SelectItem value="add_comment">Add Comment</SelectItem>
                          <SelectItem value="change_state">Change State</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button type="button" size="sm" variant="ghost" onClick={() => removeAction(i)}>
                        Remove
                      </Button>
                    </div>
                    {action.type === 'set_field' && (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Field name"
                          value={String(action.params.field || '')}
                          onChange={(e) =>
                            updateAction(i, {
                              params: { ...action.params, field: e.target.value },
                            })
                          }
                        />
                        <Input
                          placeholder="Value"
                          value={String(action.params.value || '')}
                          onChange={(e) =>
                            updateAction(i, {
                              params: { ...action.params, value: e.target.value },
                            })
                          }
                        />
                      </div>
                    )}
                    {action.type === 'assign' && (
                      <Input
                        placeholder="Assignee User ID"
                        value={String(action.params.assigneeId || '')}
                        onChange={(e) =>
                          updateAction(i, {
                            params: { ...action.params, assigneeId: e.target.value },
                          })
                        }
                      />
                    )}
                    {action.type === 'notify' && (
                      <div className="space-y-2">
                        <Input
                          placeholder="User ID"
                          value={String(action.params.userId || '')}
                          onChange={(e) =>
                            updateAction(i, {
                              params: { ...action.params, userId: e.target.value },
                            })
                          }
                        />
                        <Input
                          placeholder="Title"
                          value={String(action.params.title || '')}
                          onChange={(e) =>
                            updateAction(i, {
                              params: { ...action.params, title: e.target.value },
                            })
                          }
                        />
                        <Input
                          placeholder="Body"
                          value={String(action.params.body || '')}
                          onChange={(e) =>
                            updateAction(i, {
                              params: { ...action.params, body: e.target.value },
                            })
                          }
                        />
                      </div>
                    )}
                    {action.type === 'add_comment' && (
                      <Input
                        placeholder="Comment text"
                        value={String(action.params.body || '')}
                        onChange={(e) =>
                          updateAction(i, {
                            params: { ...action.params, body: e.target.value },
                          })
                        }
                      />
                    )}
                    {action.type === 'change_state' && (
                      <Select
                        value={String(action.params.state || '')}
                        onValueChange={(v) =>
                          updateAction(i, { params: { ...action.params, state: v } })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Target state" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="on_hold">On Hold</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                <label className="text-sm">Enable workflow</label>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={createWf.isPending}>
                  Create
                </Button>
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        ) : selected ? (
          <div className="max-w-2xl mx-auto p-6">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-xl font-semibold flex-1">{selected.name}</h2>
              <Badge variant={selected.isActive ? 'success' : 'secondary'}>
                {selected.isActive ? 'Active' : 'Disabled'}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  updateWf.mutate({ id: selected.id, isActive: !selected.isActive })
                }
              >
                {selected.isActive ? 'Disable' : 'Enable'}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  deleteWf.mutate(selected.id);
                  setSelectedId(null);
                }}
              >
                Delete
              </Button>
            </div>
            {selected.description && (
              <p className="text-sm text-slate-500 mb-4">{selected.description}</p>
            )}
            <div className="space-y-3 mb-6">
              <div>
                <span className="text-xs text-slate-400">Trigger:</span>{' '}
                <Badge variant="outline">{selected.trigger.event}</Badge> on{' '}
                <Badge variant="outline">{selected.trigger.entityType}</Badge>
              </div>
              <div>
                <span className="text-xs text-slate-400">Conditions:</span>{' '}
                {selected.conditions.length === 0 ? (
                  <span className="text-sm text-slate-400">None</span>
                ) : (
                  selected.conditions.map((c, i) => (
                    <Badge key={i} variant="secondary" className="ml-1">
                      {c.field} {c.operator} {String(c.value)}
                    </Badge>
                  ))
                )}
              </div>
              <div>
                <span className="text-xs text-slate-400">
                  Actions ({selected.actions.length}):
                </span>
                {selected.actions.map((a, i) => (
                  <div
                    key={i}
                    className="mt-1 text-sm text-slate-700 dark:text-slate-300 ml-4"
                  >
                    &bull; {a.type}: {JSON.stringify(a.params)}
                  </div>
                ))}
              </div>
            </div>
            {executions && executions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-2">Recent Executions</h3>
                <div className="space-y-1">
                  {executions.map((ex) => (
                    <div key={ex.id} className="flex items-center gap-2 text-sm py-1">
                      <Badge variant={ex.status === 'success' ? 'success' : 'destructive'}>
                        {ex.status}
                      </Badge>
                      <span className="text-slate-500">{ex.actionsExecuted} actions</span>
                      {ex.error && <span className="text-red-500 text-xs">{ex.error}</span>}
                      <span className="ml-auto text-xs text-slate-400">
                        {new Date(ex.executedAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            Select a workflow or create a new one
          </div>
        )}
      </div>
    </div>
  );
}
