"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User, UserRole } from "@/lib/types";
import {
  AUTH_STORAGE_KEY,
  ROLE_USERS,
  canAccessPath,
} from "@/lib/auth";

interface AuthState {
  user: User | null;
  role: UserRole | null;
  isReady: boolean;
  login: (role: UserRole) => void;
  logout: () => void;
  canAccess: (pathname: string) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { role: UserRole };
        if (parsed.role && ROLE_USERS[parsed.role]) {
          setUser(ROLE_USERS[parsed.role]);
        }
      }
    } catch {
      // ignore
    }
    setIsReady(true);
  }, []);

  const login = useCallback((role: UserRole) => {
    const next = ROLE_USERS[role];
    setUser(next);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ role }));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const canAccess = useCallback(
    (pathname: string) => {
      if (!user) return false;
      return canAccessPath(user.role, pathname);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      isReady,
      login,
      logout,
      canAccess,
    }),
    [user, isReady, login, logout, canAccess]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
