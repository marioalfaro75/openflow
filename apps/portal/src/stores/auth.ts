import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PortalUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
}

interface PortalAuthState {
  accessToken: string | null;
  user: PortalUser | null;
  isAuthenticated: boolean;
  setAuth: (data: { accessToken: string; user: PortalUser }) => void;
  logout: () => void;
}

export const usePortalAuthStore = create<PortalAuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      isAuthenticated: false,
      setAuth: (data) =>
        set({
          accessToken: data.accessToken,
          user: data.user,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          accessToken: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'openflow-portal-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
