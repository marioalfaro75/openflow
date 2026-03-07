import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import { usePortalAuthStore } from '../stores/auth.js';

interface Incident {
  id: string;
  number: string;
  title: string;
  description: string;
  state: string;
  priority: string;
  category: string | null;
  reporterId: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface Comment {
  id: string;
  body: string;
  authorId: string;
  authorName: string;
  internal: boolean;
  createdAt: string;
}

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

// --- Ticket hooks ---

export function useMyTickets(params?: { page?: number }) {
  const user = usePortalAuthStore((s) => s.user);
  const sp = new URLSearchParams();
  if (params?.page) sp.set('page', String(params.page));
  if (user?.id) sp.set('reporterId', user.id);
  const qs = sp.toString();

  return useQuery({
    queryKey: ['portal-tickets', user?.id, params],
    queryFn: () => api.get<PaginatedResponse<Incident>>(`/incidents${qs ? `?${qs}` : ''}`),
    enabled: !!user?.id,
  });
}

export function useTicketDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['portal-ticket', id],
    queryFn: () => api.get<Incident>(`/incidents/${id}`),
    enabled: !!id,
  });
}

export function useTicketComments(id: string | undefined) {
  return useQuery({
    queryKey: ['portal-ticket-comments', id],
    queryFn: () => api.get<Comment[]>(`/incidents/${id}/comments`),
    enabled: !!id,
  });
}

export function useSubmitRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      title: string;
      description: string;
      category?: string;
      priority?: string;
    }) => api.post<Incident>('/incidents', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['portal-tickets'] });
    },
  });
}

export function useAddTicketComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ incidentId, body }: { incidentId: string; body: string }) =>
      api.post(`/incidents/${incidentId}/comments`, { body, internal: false }),
    onSuccess: (_, { incidentId }) => {
      void qc.invalidateQueries({ queryKey: ['portal-ticket-comments', incidentId] });
    },
  });
}

// --- Knowledge base hooks ---

export function useArticles(params?: { search?: string; page?: number }) {
  const sp = new URLSearchParams();
  sp.set('status', 'published');
  if (params?.search) sp.set('search', params.search);
  if (params?.page) sp.set('page', String(params.page));
  const qs = sp.toString();

  return useQuery({
    queryKey: ['portal-articles', params],
    queryFn: () => api.get<PaginatedResponse<Article>>(`/knowledge${qs ? `?${qs}` : ''}`),
  });
}

export function useArticle(id: string | undefined) {
  return useQuery({
    queryKey: ['portal-article', id],
    queryFn: () => api.get<Article>(`/knowledge/${id}`),
    enabled: !!id,
  });
}

export function useMarkHelpful(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(`/knowledge/${id}/helpful`, {}),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['portal-article', id] });
      void qc.invalidateQueries({ queryKey: ['portal-articles'] });
    },
  });
}
