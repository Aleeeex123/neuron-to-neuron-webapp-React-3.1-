import { create } from 'zustand';
import { apiClient } from '../api/client';
import type { LoginResponse, RegisterRequest } from '../types';

interface AuthStore {
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => {
  // Вход и регистрация заканчиваются одинаково
  const saveToken = (token: string) => {
    localStorage.setItem('token', token);
    set({ token, isAuthenticated: true });
  };

  return {
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    login: async (email, password) => {
      const response = await apiClient.post<LoginResponse>('/auth/login', { email, password });
      saveToken(response.data.access_token);
    },
    register: async (data) => {
      const response = await apiClient.post<LoginResponse>('/auth/register', data);
      saveToken(response.data.access_token);
    },
    logout: () => {
      localStorage.removeItem('token');
      set({ token: null, isAuthenticated: false });
    },
  };
});