import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';

// ── Types ────────────────────────────────────────────────────────────────────

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  roles?: Role[];
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  managerId: string | null;
  memberCount?: number;
  members?: TeamMember[];
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
}

export interface SLADefinition {
  id: string;
  name: string;
  description: string;
  priority: string;
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Users ────────────────────────────────────────────────────────────────────

export function useUsers(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize));
  if (params?.search) searchParams.set('search', params.search);
  const qs = searchParams.toString();

  return useQuery({
    queryKey: ['users', params],
    queryFn: () => api.get<PaginatedResponse<User>>(`/users${qs ? `?${qs}` : ''}`),
  });
}

export function useUser(id: string | null) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => api.get<User>(`/users/${id}`),
    enabled: !!id,
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: unknown }) =>
      api.patch(`/users/${id}`, data),
    onSuccess: (_, { id }) => {
      void qc.invalidateQueries({ queryKey: ['users'] });
      void qc.invalidateQueries({ queryKey: ['user', id] });
    },
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      displayName: string;
      roleIds?: string[];
    }) => api.post('/users', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

// ── Teams ────────────────────────────────────────────────────────────────────

export function useTeams(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.pageSize) searchParams.set('pageSize', String(params.pageSize));
  if (params?.search) searchParams.set('search', params.search);
  const qs = searchParams.toString();

  return useQuery({
    queryKey: ['teams', params],
    queryFn: () => api.get<PaginatedResponse<Team>>(`/teams${qs ? `?${qs}` : ''}`),
  });
}

export function useTeam(id: string | null) {
  return useQuery({
    queryKey: ['team', id],
    queryFn: () => api.get<Team>(`/teams/${id}`),
    enabled: !!id,
  });
}

export function useCreateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; description?: string }) =>
      api.post('/teams', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['teams'] });
    },
  });
}

export function useUpdateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: unknown }) =>
      api.patch(`/teams/${id}`, data),
    onSuccess: (_, { id }) => {
      void qc.invalidateQueries({ queryKey: ['teams'] });
      void qc.invalidateQueries({ queryKey: ['team', id] });
    },
  });
}

export function useDeleteTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/teams/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['teams'] });
    },
  });
}

// ── Roles ────────────────────────────────────────────────────────────────────

export function useRoles() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get<Role[]>('/roles'),
  });
}

// ── SLA Definitions ──────────────────────────────────────────────────────────

export function useSLADefinitions() {
  return useQuery({
    queryKey: ['sla-definitions'],
    queryFn: () => api.get<SLADefinition[]>('/sla-definitions'),
  });
}

export function useCreateSLA() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      description?: string;
      priority: string;
      responseTimeMinutes: number;
      resolutionTimeMinutes: number;
      active?: boolean;
    }) => api.post('/sla-definitions', data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sla-definitions'] });
    },
  });
}

export function useUpdateSLA() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: unknown }) =>
      api.patch(`/sla-definitions/${id}`, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sla-definitions'] });
    },
  });
}

export function useDeleteSLA() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/sla-definitions/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sla-definitions'] });
    },
  });
}
