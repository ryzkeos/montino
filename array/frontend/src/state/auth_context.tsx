import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { auth_api } from '../services/api';
import { set_unauthorized_handler } from '../services/api_client';
import type { User } from '../types/api';

interface AuthApi {
  user: User | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  update_user: (user: User) => void;
}

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, set_user] = useState<User | null>(null);
  const [ready, set_ready] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    auth_api
      .me(controller.signal)
      .then((result) => set_user(result.user))
      .catch(() => set_user(null))
      .finally(() => {
        if (!controller.signal.aborted) set_ready(true);
      });
    set_unauthorized_handler(() => set_user(null));
    return () => {
      controller.abort();
      set_unauthorized_handler(null);
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await auth_api.login(username, password);
    set_user(result.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await auth_api.logout();
    } finally {
      set_user(null);
    }
  }, []);

  const update_user = useCallback((next: User) => set_user(next), []);

  const value = useMemo(() => ({ user, ready, login, logout, update_user }), [user, ready, login, logout, update_user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function use_auth(): AuthApi {
  const value = useContext(AuthContext);
  if (!value) throw new Error('auth_provider_missing');
  return value;
}
