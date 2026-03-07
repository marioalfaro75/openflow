import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';

interface CI {
  id: string;
  name: string;
  className: string;
  category: string;
  status: string;
  ownerId: string | null;
  attributes: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface CIRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  createdAt: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useCIs(params?: { page?: number; search?: string; className?: string }) {
  const sp = new URLSearchParams();
  if (params?.page) sp.set('page', String(params.page));
  if (params?.search) sp.set('search', params.search);
  if (params?.className) sp.set('className', params.className);
  const qs = sp.toString();

  return useQuery({
    queryKey: ['cmdb', params],
    queryFn: () => api.get<PaginatedResponse<CI>>(`/cmdb${qs ? `?${qs}` : ''}`),
  });
}

export function useCI(id: string | null) {
  return useQuery({
    queryKey: ['ci', id],
    queryFn: () => api.get<CI>(`/cmdb/${id}`),
    enabled: !!id,
  });
}

export function useCIRelationships(id: string | null) {
  return useQuery({
    queryKey: ['ci-relationships', id],
    queryFn: () => api.get<CIRelationship[]>(`/cmdb/${id}/relationships`),
    enabled: !!id,
  });
}

export function useCreateCI() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post('/cmdb', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['cmdb'] });
    },
  });
}
