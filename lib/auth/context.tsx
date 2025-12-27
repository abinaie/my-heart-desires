/**
 * Authentication context provider
 */

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import * as authAPI from '../api/auth';
import { getAuthToken, deleteAuthToken } from './storage';
import type { User, Workspace } from '@/types/models';
import type { LoginRequest, SignupRequest } from '@/types/api';

interface AuthContextType {
  user: User | null;
  workspace: Workspace | null;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  signup: (data: SignupRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await getAuthToken();
      if (token) {
        const data = await authAPI.getCurrentUser();
        setUser(data.user);
        setWorkspace(data.workspace);
      }
    } catch (error) {
      console.error('Load user error:', error);
      // Token might be invalid or expired, clear it
      await deleteAuthToken();
      setUser(null);
      setWorkspace(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginRequest) => {
    const response = await authAPI.login(credentials);
    setUser(response.user);
    setWorkspace(response.workspace);
  };

  const signup = async (data: SignupRequest) => {
    const response = await authAPI.signup(data);
    setUser(response.user);
    setWorkspace(response.workspace);
  };

  const logout = async () => {
    await authAPI.logout();
    setUser(null);
    setWorkspace(null);
  };

  const refreshUser = async () => {
    try {
      const data = await authAPI.getCurrentUser();
      setUser(data.user);
      setWorkspace(data.workspace);
    } catch (error) {
      console.error('Refresh user error:', error);
      // Token invalid, logout
      await logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        workspace,
        isLoading,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
