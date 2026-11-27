import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "../services/api";
import { auth_service } from "../services/auth_service";
import type { User } from "../types";

interface AuthApi {
  user: User | null;
  loading: boolean;
  can_edit: boolean;
  is_admin: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  set_user: (user: User) => void;
}

const AuthContext = createContext<AuthApi | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, set_user] = useState<User | null>(null);
  const [loading, set_loading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    auth_service
      .me(controller.signal)
      .then((result) => set_user(result.user))
      .catch((error: unknown) => {
        if (!(error instanceof ApiError) || error.status !== 401) set_user(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) set_loading(false);
      });
    return () => controller.abort();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await auth_service.login(email, password);
    set_user(result.user);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const result = await auth_service.signup(name, email, password);
    set_user(result.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await auth_service.logout();
    } finally {
      set_user(null);
    }
  }, []);

  const value = useMemo<AuthApi>(
    () => ({
      user,
      loading,
      can_edit: user?.role === "admin" || user?.role === "writer",
      is_admin: user?.role === "admin",
      login,
      signup,
      logout,
      set_user,
    }),
    [user, loading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const use_auth = (): AuthApi => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("use_auth needs AuthProvider");
  return context;
};
