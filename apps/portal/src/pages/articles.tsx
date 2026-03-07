import { useState } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { Input, Badge } from '@openflow/ui';
import { useArticles } from '../hooks/use-portal.js';

export function ArticlesPage() {
  const searchParams = useSearch({ strict: false }) as { q?: string };
  const [search, setSearch] = useState(searchParams?.q ?? '');
  const { data, isLoading } = useArticles({ search: search || undefined });
  const articles = data?.data ?? [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      <h1 className="text-2xl font-semibold text-slate-900">Knowledge Base</h1>
      <p className="mt-1 text-sm text-slate-500">
        Browse articles and find answers to common questions.
      </p>

      {/* Search */}
      <div className="mt-4 relative">
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles..."
          className="pl-9"
        />
      </div>

      {/* Articles list */}
      {isLoading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg border border-slate-200 bg-slate-100" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="mt-12 text-center">
          <ArticleEmptyIcon className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-3 text-sm font-medium text-slate-900">No articles found</h3>
          <p className="mt-1 text-sm text-slate-500">
            {search ? 'Try adjusting your search terms.' : 'No published articles available yet.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {articles.map((article) => (
            <Link
              key={article.id}
              to="/articles/$articleId"
              params={{ articleId: article.id }}
              className="block rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{article.title}</p>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                    {article.body.slice(0, 100)}
                    {article.body.length > 100 ? '...' : ''}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {article.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                    <span className="text-xs text-slate-400">{article.viewCount} views</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
  );
}

function ArticleEmptyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}
