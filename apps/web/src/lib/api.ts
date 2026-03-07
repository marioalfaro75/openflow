import { createApiClient } from '@openflow/api-client';
import { useAuthStore } from '../stores/auth.js';

export const api = createApiClient({
  baseUrl: '/api/v1',
  getToken: () => useAuthStore.getState().accessToken,
  onUnauthorized: () => {
    useAuthStore.getState().logout();
    window.location.href = '/login';
  },
});
