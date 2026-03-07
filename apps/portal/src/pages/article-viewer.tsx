import { useState } from 'react';
import { useParams, Link } from '@tanstack/react-router';
import { Badge, Button } from '@openflow/ui';
import { useArticle, useMarkHelpful } from '../hooks/use-portal.js';

export function ArticleViewerPage() {
  const { articleId } = useParams({ from: '/articles/$articleId' as never });
  const { data: article, isLoading } = useArticle(articleId);
  const markHelpful = useMarkHelpful(articleId);
  const [markedHelpful, setMarkedHelpful] = useState(false);

  function handleMarkHelpful() {
    markHelpful.mutate(undefined, {
      onSuccess: () => setMarkedHelpful(true),
    });
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-8 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-64 w-full animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10 text-center">
        <p className="text-slate-500">Article not found.</p>
        <Link to="/articles" className="mt-2 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700">
          Back to articles
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Back link */}
      <Link
        to="/articles"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        Back to articles
      </Link>

      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {article.tags.map((tag) => (
            <Badge key={tag} variant="outline">{tag}</Badge>
          ))}
        </div>
        <h1 className="mt-2 text-xl font-semibold text-slate-900 sm:text-2xl">{article.title}</h1>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
          {article.publishedAt && (
            <span>Published {new Date(article.publishedAt).toLocaleDateString()}</span>
          )}
          <span>{article.viewCount} views</span>
          <span>{article.helpfulCount} found helpful</span>
        </div>
      </div>

      {/* Content */}
      <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
        {article.body}
      </div>

      {/* Was this helpful? */}
      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-4 text-center">
        {markedHelpful ? (
          <div className="flex items-center justify-center gap-2 text-green-600">
            <CheckIcon className="h-5 w-5" />
            <span className="text-sm font-medium">Thanks for your feedback!</span>
          </div>
        ) : (
          <div>
            <p className="text-sm text-slate-600">Was this article helpful?</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={handleMarkHelpful}
              disabled={markHelpful.isPending}
            >
              <ThumbsUpIcon className="mr-1.5 h-4 w-4" />
              {markHelpful.isPending ? 'Submitting...' : 'Yes, this helped'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
    </svg>
  );
}

function ThumbsUpIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V3a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m7.594-9.252a4.5 4.5 0 0 0-3.09-1.378L5.904 6.75H5.25a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25h.498" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}
