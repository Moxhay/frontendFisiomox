'use client';

import { createContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type {
  User,
  LoginRequest,
  RegisterRequest,
  RegisterPhysioRequest,
  AuthContextType,
} from '@/types/auth';
import { apiAuth } from '@/lib/api';

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const response = await apiAuth.getMe();
      if (response.data) {
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (data: LoginRequest) => {
    const response = await apiAuth.login(data);
    if (response.error) {
      const message = response.error.messages?.join(', ') || response.error.message;
      throw new Error(message || 'Login failed');
    }
    setUser(response.data);
    return response.data;
  };

  const register = async (data: RegisterRequest) => {
    const response = await apiAuth.register(data);
    if (response.error) {
      const message = response.error.messages?.join(', ') || response.error.message;
      throw new Error(message || 'Registration failed');
    }
    setUser(response.data);
  };

  const registerPhysio = async (data: RegisterPhysioRequest) => {
    const response = await apiAuth.registerPhysio(data);
    if (response.error) {
      const message = response.error.messages?.join(', ') || response.error.message;
      throw new Error(message || 'Registration failed');
    }
    setUser(response.data);
  };

  const logout = async () => {
    await apiAuth.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, registerPhysio, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
