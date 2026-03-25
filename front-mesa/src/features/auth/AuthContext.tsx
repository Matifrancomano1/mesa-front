import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '@/api/services';
import { tokenStorage } from '@/api/client';
import type { UsuarioResumenDto, LoginRequest } from '@/types';

interface AuthState {
  user: UsuarioResumenDto | null;
  authorities: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasFunction: (fn: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function parseToken(token: string): { user: UsuarioResumenDto | null; authorities: string[] } {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const authorities: string[] = payload.authorities ?? payload.roles ?? [];
    const user: UsuarioResumenDto = {
      id: payload.sub ? Number(payload.sub) : 0,
      username: payload.username ?? payload.sub ?? '',
      nombreCompleto: payload.nombreCompleto ?? payload.username ?? '',
    };
    return { user, authorities };
  } catch {
    return { user: null, authorities: [] };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    authorities: [],
    isAuthenticated: false,
    isLoading: true,
  });

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = tokenStorage.getAccess();
    if (token) {
      const { user, authorities } = parseToken(token);
      if (user) {
        setState({ user, authorities, isAuthenticated: true, isLoading: false });
        return;
      }
    }
    setState(s => ({ ...s, isLoading: false }));
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const data = await authApi.login(credentials);
    tokenStorage.set(data.accessToken, data.refreshToken);
    const { user, authorities } = parseToken(data.accessToken);
    setState({ user: user ?? data.usuario, authorities, isAuthenticated: true, isLoading: false });
  }, []);

  const logout = useCallback(async () => {
    const refresh = tokenStorage.getRefresh();
    if (refresh) {
      try { await authApi.logout({ refreshToken: refresh }); } catch { /* ignore */ }
    }
    tokenStorage.clear();
    setState({ user: null, authorities: [], isAuthenticated: false, isLoading: false });
  }, []);

  const hasRole = useCallback(
    (role: string) => state.authorities.includes(role),
    [state.authorities],
  );

  const hasFunction = useCallback(
    (fn: string) => state.authorities.includes(fn),
    [state.authorities],
  );

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole, hasFunction }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
