import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button, Input } from '@openflow/ui';
import { useSubmitRequest } from '../hooks/use-portal.js';

const CATEGORIES = [
  { value: '', label: 'Select a category...' },
  { value: 'hardware', label: 'Hardware' },
  { value: 'software', label: 'Software' },
  { value: 'network', label: 'Network' },
  { value: 'access', label: 'Access' },
  { value: 'other', label: 'Other' },
];

const URGENCY_LEVELS = [
  { value: 'low', label: 'Low', description: 'Minor inconvenience, workaround available' },
  { value: 'medium', label: 'Medium', description: 'Impacts productivity but can wait' },
  { value: 'high', label: 'High', description: 'Significantly impacts work' },
  { value: 'critical', label: 'Critical', description: 'Complete work stoppage' },
];

export function SubmitRequestPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const navigate = useNavigate();
  const submitRequest = useSubmitRequest();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitRequest.mutate(
      {
        title,
        description,
        category: category || undefined,
        priority,
      },
      {
        onSuccess: (data) => {
          navigate({ to: '/tickets/$ticketId', params: { ticketId: data.id } });
        },
      },
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Submit a Request</h1>
        <p className="mt-1 text-sm text-slate-500">
          Describe your issue and our team will assist you as soon as possible.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium text-slate-700">
            Title <span className="text-red-500">*</span>
          </label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief summary of your issue"
            required
            autoFocus
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium text-slate-700">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Please describe the issue in detail. Include any error messages, steps to reproduce, and what you were trying to do."
            required
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Category */}
        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Urgency */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Urgency</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {URGENCY_LEVELS.map((level) => (
              <button
                key={level.value}
                type="button"
                onClick={() => setPriority(level.value)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  priority === level.value
                    ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className={`text-sm font-medium ${
                  priority === level.value ? 'text-indigo-700' : 'text-slate-900'
                }`}>
                  {level.label}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 hidden sm:block">{level.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={submitRequest.isPending}>
            {submitRequest.isPending ? 'Submitting...' : 'Submit Request'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: '/' })}
          >
            Cancel
          </Button>
        </div>

        {submitRequest.isError && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {submitRequest.error instanceof Error
              ? submitRequest.error.message
              : 'Failed to submit request. Please try again.'}
          </div>
        )}
      </form>
    </div>
  );
}
