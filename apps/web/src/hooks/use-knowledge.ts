import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';

interface Article {
  id: string;
  number: string;
  title: string;
  body: string;
  categoryId: string | null;
  authorId: string;
  status: string;
  viewCount: number;
  helpfulCount: number;
  tags: string[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useArticles(params?: { page?: number; search?: string; status?: string }) {
  const sp = new URLSearchParams();
  if (params?.page) sp.set('page', String(params.page));
  if (params?.search) sp.set('search', params.search);
  if (params?.status) sp.set('status', params.status);
  const qs = sp.toString();

  return useQuery({
    queryKey: ['articles', params],
    queryFn: () => api.get<PaginatedResponse<Article>>(`/knowledge${qs ? `?${qs}` : ''}`),
  });
}

export function useArticle(id: string | null) {
  return useQuery({
    queryKey: ['article', id],
    queryFn: () => api.get<Article>(`/knowledge/${id}`),
    enabled: !!id,
  });
}

export function useCreateArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post('/knowledge', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['articles'] });
    },
  });
}

export function useUpdateArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: unknown }) =>
      api.patch(`/knowledge/${id}`, data),
    onSuccess: (_, { id }) => {
      void qc.invalidateQueries({ queryKey: ['articles'] });
      void qc.invalidateQueries({ queryKey: ['article', id] });
    },
  });
}
