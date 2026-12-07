"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { loadStoredUser, piLogin, piLogout } from "@/lib/pi";
import type { PiUser } from "@/lib/types";

interface AuthCtx {
  user: PiUser | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({ user: null, loading: true, login: async () => {}, logout: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PiUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(loadStoredUser());
    setLoading(false);
  }, []);

  const login = useCallback(async () => {
    const u = await piLogin();
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    piLogout();
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
