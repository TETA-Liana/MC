'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { api } from './api';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: Record<string, unknown>) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function refresh() {
    const token = Cookies.get('mamalink_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      Cookies.remove('mamalink_token');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password });
    Cookies.set('mamalink_token', data.token, { expires: 7 });
    setUser(data.user);
    return data.user as User;
  }

  async function register(payload: Record<string, unknown>) {
    const { data } = await api.post('/auth/register', payload);
    Cookies.set('mamalink_token', data.token, { expires: 7 });
    setUser(data.user);
    return data.user as User;
  }

  function logout() {
    Cookies.remove('mamalink_token');
    setUser(null);
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function dashboardPathForRole(role?: string) {
  if (role === 'MOTHER') return '/mother/dashboard';
  if (role === 'HOSPITAL') return '/hospital/dashboard';
  if (role === 'ADMIN') return '/admin/dashboard';
  return '/login';
}
