import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api.js';

interface ReportSummary {
  openIncidents: number;
  resolvedThisWeek: number;
  avgResolutionHours: number;
  slaCompliancePercent: number;
}

interface PriorityBreakdown {
  data: { priority: string; count: number }[];
}

interface CategoryBreakdown {
  data: { category: string; count: number }[];
}

interface MTTRTrend {
  data: { date: string; hours: number }[];
}

interface SLACompliance {
  met: number;
  breached: number;
  total: number;
}

export function useReportSummary() {
  return useQuery({
    queryKey: ['reports', 'summary'],
    queryFn: () => api.get<ReportSummary>('/reports/summary'),
  });
}

export function useReportByPriority() {
  return useQuery({
    queryKey: ['reports', 'by-priority'],
    queryFn: () => api.get<PriorityBreakdown>('/reports/by-priority'),
  });
}

export function useReportByCategory() {
  return useQuery({
    queryKey: ['reports', 'by-category'],
    queryFn: () => api.get<CategoryBreakdown>('/reports/by-category'),
  });
}

export function useMTTRTrend() {
  return useQuery({
    queryKey: ['reports', 'mttr-trend'],
    queryFn: () => api.get<MTTRTrend>('/reports/mttr-trend'),
  });
}

export function useSLACompliance() {
  return useQuery({
    queryKey: ['reports', 'sla-compliance'],
    queryFn: () => api.get<SLACompliance>('/reports/sla-compliance'),
  });
}
