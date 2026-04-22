import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string | null;
  role: 'admin' | 'user' | 'guest';
  avatarUrl: string | null;
  settings?: {
    theme: string;
    language: string;
    editorSettings: Record<string, unknown>;
    notificationSettings: Record<string, boolean>;
  };
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { email: string; username: string; password: string; fullName?: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  clearError: () => void;
}

export const useAuth = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isLoading: true,
        isAuthenticated: false,
        error: null,

        login: async (email, password) => {
          set({ isLoading: true, error: null });

          try {
            const response = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
              set({ error: data.error, isLoading: false });
              return false;
            }

            set({
              user: data.user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            return true;
          } catch (error) {
            set({
              error: 'Failed to connect to server',
              isLoading: false,
            });
            return false;
          }
        },

        register: async ({ email, username, password, fullName }) => {
          set({ isLoading: true, error: null });

          try {
            const response = await fetch('/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, username, password, fullName }),
            });

            const data = await response.json();

            if (!response.ok) {
              set({ error: data.error, isLoading: false });
              return false;
            }

            // Auto login after registration
            return get().login(email, password);
          } catch (error) {
            set({
              error: 'Failed to connect to server',
              isLoading: false,
            });
            return false;
          }
        },

        logout: async () => {
          try {
            await fetch('/api/auth/logout', { method: 'POST' });
          } catch (error) {
            console.error('Logout error:', error);
          }

          set({
            user: null,
            isAuthenticated: false,
            error: null,
          });
        },

        checkSession: async () => {
          set({ isLoading: true });

          try {
            const response = await fetch('/api/auth/session');
            const data = await response.json();

            if (data.user) {
              set({
                user: data.user,
                isAuthenticated: true,
                isLoading: false,
              });
            } else {
              set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
              });
            }
          } catch (error) {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        },

        clearError: () => {
          set({ error: null });
        },
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    { name: 'auth' }
  )
);
