'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, adminApi, sessionStore } from './api';
import type { AuthUser, LoginPayload } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (payload: {
    name?: string;
    phone?: string;
    currency?: string;
    avatar?: string | null;
    dateOfBirth?: string | null;
  }) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hasToken, setHasToken] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const token = sessionStore.getAccessToken();
    if (!token) {
      setUser(null);
      setHasToken(false);
      setIsLoading(false);
      return;
    }

    setHasToken(true);
    const cached = sessionStore.getUser();
    if (cached) setUser(cached);

    try {
      const me = await adminApi.getMe();
      if (me.role.toLowerCase() !== 'admin') {
        sessionStore.clear();
        setUser(null);
        setHasToken(false);
      } else {
        sessionStore.updateUser(me);
        setUser(me);
        setHasToken(true);
      }
    } catch {
      sessionStore.clear();
      setUser(null);
      setHasToken(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload) => {
    const { user: signedInUser, accessToken, refreshToken } =
      await adminApi.adminLogin(payload);

    if (signedInUser.role.toLowerCase() !== 'admin') {
      sessionStore.clear();
      throw new ApiError(
        'Admin privileges are required to access this portal.',
        403,
      );
    }

    sessionStore.saveSession({
      accessToken,
      refreshToken,
      user: signedInUser,
      rememberMe: payload.rememberMe,
    });
    setUser(signedInUser);
    setHasToken(true);
  }, []);

  const logout = useCallback(async () => {
    await adminApi.logout();
    queryClient.clear();
    setUser(null);
    setHasToken(false);
  }, [queryClient]);

  const updateProfile = useCallback(
    async (payload: {
      name?: string;
      phone?: string;
      currency?: string;
      avatar?: string | null;
      dateOfBirth?: string | null;
    }) => {
      const { user: updated, msg } = await adminApi.updateProfile(payload);
      setUser(updated);
      return msg;
    },
    [],
  );

  const isAuthenticated =
    Boolean(user) &&
    user!.role.toLowerCase() === 'admin' &&
    hasToken;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
