import { useState } from 'react';
import { Input, Button, Badge } from '@openflow/ui';
import {
  useArticles,
  useArticle,
  useCreateArticle,
  useUpdateArticle,
} from '../hooks/use-knowledge.js';

export function KnowledgePage() {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const { data } = useArticles({ search: search || undefined });
  const { data: selectedArticle } = useArticle(selectedId);
  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle();

  const [form, setForm] = useState({ title: '', body: '', categoryId: '', tags: '' });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    createArticle.mutate(
      {
        title: form.title,
        body: form.body,
        categoryId: form.categoryId || undefined,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
      },
      {
        onSuccess: () => {
          setCreating(false);
          setForm({ title: '', body: '', categoryId: '', tags: '' });
        },
      },
    );
  }

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="w-96 shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800">
        <div className="p-3 space-y-2 border-b border-slate-200 dark:border-slate-800">
          <Input
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 text-sm"
          />
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => {
              setCreating(true);
              setSelectedId(null);
            }}
          >
            New Article
          </Button>
        </div>
        <div className="flex-1 overflow-auto">
          {data?.data.map((article) => (
            <button
              key={article.id}
              onClick={() => {
                setSelectedId(article.id);
                setCreating(false);
              }}
              className={`w-full px-3 py-2.5 text-left border-b border-slate-100 dark:border-slate-800/50 ${
                selectedId === article.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/50'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-400">{article.number}</span>
                <Badge
                  variant={
                    article.status === 'published'
                      ? 'success'
                      : article.status === 'draft'
                        ? 'warning'
                        : 'secondary'
                  }
                >
                  {article.status}
                </Badge>
              </div>
              <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
                {article.title}
              </div>
              <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                <span>{article.viewCount} views</span>
                <span>{article.helpfulCount} helpful</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail / Create */}
      <div className="flex-1 overflow-auto">
        {creating ? (
          <div className="max-w-2xl mx-auto p-6">
            <h2 className="text-xl font-semibold mb-4">Create Article</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Title
                </label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Body
                </label>
                <textarea
                  value={form.body}
                  onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                  rows={12}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Tags (comma-separated)
                </label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                  className="mt-1"
                  placeholder="vpn, network"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createArticle.isPending}>
                  Create
                </Button>
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        ) : selectedArticle ? (
          <div className="max-w-3xl mx-auto p-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-sm text-slate-400">{selectedArticle.number}</span>
              <Badge variant={selectedArticle.status === 'published' ? 'success' : 'warning'}>
                {selectedArticle.status}
              </Badge>
            </div>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {selectedArticle.title}
            </h2>
            <div className="mt-2 flex items-center gap-4 text-sm text-slate-500">
              <span>{selectedArticle.viewCount} views</span>
              <span>{selectedArticle.helpfulCount} helpful</span>
              {selectedArticle.publishedAt && (
                <span>Published {new Date(selectedArticle.publishedAt).toLocaleDateString()}</span>
              )}
            </div>
            {selectedArticle.tags.length > 0 && (
              <div className="mt-3 flex gap-1.5">
                {selectedArticle.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            <div className="mt-6 prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
              {selectedArticle.body}
            </div>
            {selectedArticle.status === 'draft' && (
              <div className="mt-6">
                <Button
                  size="sm"
                  onClick={() =>
                    updateArticle.mutate({ id: selectedArticle.id, status: 'published' })
                  }
                >
                  Publish
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            Select an article or create a new one
          </div>
        )}
      </div>
    </div>
  );
}
