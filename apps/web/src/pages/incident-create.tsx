import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Input, Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@openflow/ui';
import { api } from '../lib/api.js';

export function IncidentCreatePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    description: '',
    urgency: 'medium',
    impact: 'medium',
    categoryId: '',
    majorIncident: false,
  });

  const create = useMutation({
    mutationFn: (data: typeof form) => api.post('/incidents', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['incidents'] });
      navigate({ to: '/incidents' });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    create.mutate(form);
  }

  const updateField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Create Incident</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Report a new incident for the service desk team.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {create.isError && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300">
            {(create.error as Error).message || 'Failed to create incident'}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Title *</label>
          <Input
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="Brief summary of the issue"
            required
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Detailed description of the issue, steps to reproduce, etc."
            rows={6}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Urgency</label>
            <Select value={form.urgency} onValueChange={(v) => updateField('urgency', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Impact</label>
            <Select value={form.impact} onValueChange={(v) => updateField('impact', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
          <Select value={form.categoryId} onValueChange={(v) => updateField('categoryId', v)}>
            <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="hardware">Hardware</SelectItem>
              <SelectItem value="software">Software</SelectItem>
              <SelectItem value="network">Network</SelectItem>
              <SelectItem value="security">Security</SelectItem>
              <SelectItem value="email">Email &amp; Collaboration</SelectItem>
              <SelectItem value="database">Database</SelectItem>
              <SelectItem value="cloud">Cloud Services</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="majorIncident"
            checked={form.majorIncident}
            onChange={(e) => updateField('majorIncident', e.target.checked)}
            className="rounded border-slate-300"
          />
          <label htmlFor="majorIncident" className="text-sm text-slate-700 dark:text-slate-300">Major Incident</label>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={create.isPending || !form.title.trim()}>
            {create.isPending ? 'Creating...' : 'Create Incident'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: '/incidents' })}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
