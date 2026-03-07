import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';

interface IncidentListItem {
  id: string;
  number: string;
  title: string;
  state: string;
  priority: string;
  assigneeId: string | null;
  reporterId: string;
  urgency: string;
  impact: string;
  majorIncident: boolean;
  createdAt: string;
  updatedAt: string;
}

interface IncidentDetail extends IncidentListItem {
  description: string;
  categoryId: string | null;
  assignmentGroupId: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  incidentId: string;
  calculatedPriority: string;
  configurationItemId: string | null;
  resolutionNotes: string | null;
  slaDefinitionId: string | null;
}

interface Comment {
  id: string;
  workItemId: string;
  authorId: string;
  body: string;
  isInternal: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuditEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  userId: string;
  changes: Record<string, { old: unknown; new: unknown }>;
  timestamp: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function useIncidents(params?: {
  page?: number;
  pageSize?: number;
  state?: string;
  priority?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize));
  if (params?.state) searchParams.set('state', params.state);
  if (params?.priority) searchParams.set('priority', params.priority);
  if (params?.search) searchParams.set('search', params.search);
  if (params?.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params?.sortOrder) searchParams.set('sortOrder', params.sortOrder);
  const qs = searchParams.toString();

  return useQuery({
    queryKey: ['incidents', params],
    queryFn: () => api.get<PaginatedResponse<IncidentListItem>>(`/incidents${qs ? `?${qs}` : ''}`),
  });
}

export function useIncident(id: string | null) {
  return useQuery({
    queryKey: ['incident', id],
    queryFn: () => api.get<IncidentDetail>(`/incidents/${id}`),
    enabled: !!id,
  });
}

export function useIncidentComments(id: string | null) {
  return useQuery({
    queryKey: ['incident-comments', id],
    queryFn: () => api.get<Comment[]>(`/incidents/${id}/comments`),
    enabled: !!id,
  });
}

export function useIncidentAudit(id: string | null) {
  return useQuery({
    queryKey: ['incident-audit', id],
    queryFn: () => api.get<AuditEntry[]>(`/incidents/${id}/audit`),
    enabled: !!id,
  });
}

export function useTransitionIncident() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, state, resolutionNotes }: { id: string; state: string; resolutionNotes?: string }) =>
      api.post(`/incidents/${id}/transition`, { state, resolutionNotes }),
    onSuccess: (_, { id }) => {
      void qc.invalidateQueries({ queryKey: ['incidents'] });
      void qc.invalidateQueries({ queryKey: ['incident', id] });
      void qc.invalidateQueries({ queryKey: ['incident-audit', id] });
    },
  });
}

export function useUpdateIncident() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: unknown }) =>
      api.patch(`/incidents/${id}`, data),
    onSuccess: (_, { id }) => {
      void qc.invalidateQueries({ queryKey: ['incidents'] });
      void qc.invalidateQueries({ queryKey: ['incident', id] });
    },
  });
}

export function useAddComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body, isInternal }: { id: string; body: string; isInternal?: boolean }) =>
      api.post(`/incidents/${id}/comments`, { body, isInternal }),
    onSuccess: (_, { id }) => {
      void qc.invalidateQueries({ queryKey: ['incident-comments', id] });
    },
  });
}
