"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearTokens, fetchMe, getTokens, login, logout } from "@/lib/auth";

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export default function AuthProvider({ children }) {
  // loading | authenticated | unauthenticated
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  // أول ما الموقع يفتح: نشوف فيه جلسة محفوظة ولا لأ
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!getTokens()?.accessToken) {
        setStatus("unauthenticated");
        return;
      }
      try {
        const me = await fetchMe();
        if (!cancelled) {
          setUser(me);
          setStatus("authenticated");
        }
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) clearTokens();
        setUser(null);
        setStatus("unauthenticated");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // الجلسة خلصت (فشل تجديد التوكن) من أي مكان في التطبيق
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setStatus("unauthenticated");
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const signIn = useCallback(async (email, password) => {
    const session = await login(email, password);
    setUser(session.user);
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo(() => ({ status, user, signIn, signOut }), [status, user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}