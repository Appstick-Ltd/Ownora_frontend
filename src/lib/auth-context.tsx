import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, adminApi, sessionStore } from './api';
import type { AuthUser, LoginPayload } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => sessionStore.getUser());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const token = sessionStore.getAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const me = await adminApi.getMe();
      if (me.role.toLowerCase() !== 'admin') {
        sessionStore.clear();
        setUser(null);
      } else {
        sessionStore.updateUser(me);
        setUser(me);
      }
    } catch {
      sessionStore.clear();
      setUser(null);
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
      throw new ApiError('Admin privileges are required to access this portal.', 403);
    }

    sessionStore.saveSession({
      accessToken,
      refreshToken,
      user: signedInUser,
      rememberMe: payload.rememberMe,
    });
    setUser(signedInUser);
  }, []);

  const logout = useCallback(async () => {
    await adminApi.logout();
    setUser(null);
  }, []);

  const isAuthenticated =
    Boolean(user) &&
    user!.role.toLowerCase() === 'admin' &&
    Boolean(sessionStore.getAccessToken());

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isAuthenticated, login, logout, refreshUser }}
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
