import { createApiClient } from '@openflow/api-client';
import { usePortalAuthStore } from '../stores/auth.js';

export const api = createApiClient({
  baseUrl: '/api/v1',
  getToken: () => usePortalAuthStore.getState().accessToken,
  onUnauthorized: () => {
    usePortalAuthStore.getState().logout();
    window.location.href = '/login';
  },
});
