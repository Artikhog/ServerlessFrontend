import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AuthState } from '@/types';
import { authApi } from '@/lib/mockApi';
import { toast } from 'sonner';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'serverless_auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Check for stored auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.user) {
            setState({
              user: parsed.user,
              isAuthenticated: true,
              isLoading: false,
            });
            return;
          }
        }
        
        // Try to get current user from API
        const user = await authApi.getCurrentUser();
        if (user) {
          setState({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user }));
        } else {
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } catch {
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const user = await authApi.login(email, password);
      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user }));
      toast.success('Успешный вход в систему');
    } catch (error) {
      toast.error('Ошибка входа', {
        description: error instanceof Error ? error.message : 'Неверные учетные данные',
      });
      throw error;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const user = await authApi.register(name, email, password);
      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user }));
      toast.success('Регистрация успешна');
    } catch (error) {
      toast.error('Ошибка регистрации', {
        description: error instanceof Error ? error.message : 'Не удалось зарегистрироваться',
      });
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
    localStorage.removeItem(AUTH_STORAGE_KEY);
    toast.info('Вы вышли из системы');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
