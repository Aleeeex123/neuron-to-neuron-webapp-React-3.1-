import { create } from 'zustand';
import { apiClient } from '../api/client';
import type { LoginResponse } from '../types';

interface AuthStore {
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  login: async (email, password) => {
    const response = await apiClient.post<LoginResponse>('/auth/login', { email, password });
    localStorage.setItem('token', response.data.access_token);
    set({ token: response.data.access_token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, isAuthenticated: false });
  },
}));