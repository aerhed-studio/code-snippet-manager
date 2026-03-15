import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState } from '../types/index';
import { LOCAL_STORAGE_KEYS } from '../lib/constants';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      clearAuth: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (updates) => set((state) => ({ user: state.user ? { ...state.user, ...updates } : null })),
    }),
    { name: LOCAL_STORAGE_KEYS.USER }
  )
);
