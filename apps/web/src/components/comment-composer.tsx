import { useState } from 'react';
import { Button } from '@openflow/ui';
import { useAddComment } from '../hooks/use-incidents.js';

export function CommentComposer({ incidentId }: { incidentId: string }) {
  const [body, setBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const addComment = useAddComment();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    await addComment.mutateAsync({ id: incidentId, body, isInternal });
    setBody('');
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3 dark:border-slate-800">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a comment..."
        rows={3}
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
      />
      <div className="mt-2 flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs text-slate-500">
          <input
            type="checkbox"
            checked={isInternal}
            onChange={(e) => setIsInternal(e.target.checked)}
            className="rounded border-slate-300"
          />
          Internal note
        </label>
        <Button type="submit" size="sm" disabled={!body.trim() || addComment.isPending}>
          {addComment.isPending ? 'Sending...' : 'Comment'}
        </Button>
      </div>
    </form>
  );
}
