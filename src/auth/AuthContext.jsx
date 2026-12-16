import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { registerUnauthorizedHandler } from '../api/client';
import { AUTH_STORAGE_KEY, ROLES } from '../utils/constants';
import { isJwtExpired } from '../utils/jwt';

const AuthContext = createContext(null);

function loadPersistedSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.role || !parsed?.user?.email) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    if (isJwtExpired(parsed.token)) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function getHomeRouteForRole(role) {
  if (role === ROLES.EDITOR) return '/editor';
  if (role === ROLES.AUTHOR) return '/author';
  return '/login';
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadPersistedSession());
  const [sessionNotice, setSessionNotice] = useState(null);

  const persistSession = useCallback((authResponse) => {
    const nextSession = {
      token: authResponse.token,
      user: {
        id: authResponse.id,
        name: authResponse.name,
        email: authResponse.email,
        role: authResponse.role,
      },
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    setSessionNotice(null);
    return nextSession;
  }, []);

  const logout = useCallback((notice = null) => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
    setSessionNotice(notice);
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout('Your session expired or became invalid. Please sign in again.');
    });
    return () => registerUnauthorizedHandler(null);
  }, [logout]);

  // Sync logout/login across browser tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === AUTH_STORAGE_KEY) {
        setSession(loadPersistedSession());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response = await authApi.login(credentials);
      return persistSession(response);
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await authApi.register(payload);
      return persistSession(response);
    },
    [persistSession]
  );

  const value = useMemo(
    () => ({
      token: session?.token || null,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.token && session?.user && !isJwtExpired(session.token)),
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      logout,
    }),
    [session, sessionNotice, clearSessionNotice, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
