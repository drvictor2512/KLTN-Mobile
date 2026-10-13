import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { onSessionExpired } from '@/lib/api/session-events';
import { tokenStorage } from '@/lib/api/token-storage';

import { getCurrentUser } from './auth-api';
import type { AuthResponse, CurrentUser } from './types';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export interface AuthContextValue {
  status: AuthStatus;
  user: CurrentUser | null;
  startSession: (response: AuthResponse) => Promise<void>;
  endSession: () => Promise<void>;
  retrySession: () => Promise<void>;
  updateUser: (updatedUser: CurrentUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<CurrentUser | null>(null);

  // Reads storage first and only touches state after the `await` resolves,
  // so the mount-time effect below never calls `setState` synchronously.
  const loadCurrentUser = useCallback(async () => {
    const tokens = await tokenStorage.read();

    if (!tokens) {
      setUser(null);
      setStatus('unauthenticated');
      return;
    }

    try {
      const sessionUser = await getCurrentUser();
      setUser(sessionUser);
      setStatus('authenticated');
    } catch {
      setUser(null);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void loadCurrentUser();
  }, [loadCurrentUser]);

  const retrySession = useCallback(async () => {
    setStatus('loading');
    await loadCurrentUser();
  }, [loadCurrentUser]);

  const endSession = useCallback(async () => {
    await tokenStorage.clear();
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  useEffect(() => onSessionExpired(endSession), [endSession]);

  const startSession = useCallback(async (response: AuthResponse) => {
    await tokenStorage.write({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      accessTokenExpiresAt: response.accessTokenExpiresAt,
      refreshTokenExpiresAt: response.refreshTokenExpiresAt,
    });
    setUser(response.user);
    setStatus('authenticated');
  }, []);

  const updateUser = useCallback((updatedUser: CurrentUser) => {
    // Ignore responses from an account that has logged out or been replaced.
    setUser(current => current?.id === updatedUser.id ? updatedUser : current);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      startSession,
      endSession,
      retrySession,
      updateUser,
    }),
    [status, user, startSession, endSession, retrySession, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }

  return context;
}

