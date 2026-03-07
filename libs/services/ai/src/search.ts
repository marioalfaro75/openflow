export interface SearchResult {
  id: string;
  title: string;
  type: 'incident' | 'article' | 'ci';
  score: number;
  snippet: string;
}

/** Stub - returns mock search results. In production, would use embeddings + vector search. */
export async function semanticSearch(
  query: string,
  _options?: { types?: string[]; limit?: number },
): Promise<SearchResult[]> {
  return [
    {
      id: 'mock-1',
      title: `Result for "${query}"`,
      type: 'article',
      score: 0.92,
      snippet: `This article contains information related to "${query}". This is a mock result from the AI search service.`,
    },
    {
      id: 'mock-2',
      title: `Similar incident: ${query}`,
      type: 'incident',
      score: 0.85,
      snippet: `A previous incident was found matching "${query}". This is a mock result.`,
    },
  ];
}
