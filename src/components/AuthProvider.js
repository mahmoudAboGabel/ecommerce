"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearTokens, fetchMe, getTokens, isAdmin, login, logout } from "@/lib/auth";

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export default function AuthProvider({ children }) {
  // loading | authenticated | unauthenticated | forbidden
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  // عند فتح الموقع: تحقق من صلاحية الجلسة والدور من الـ API.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!getTokens()?.accessToken) {
        setStatus("unauthenticated");
        return;
      }

      try {
        const me = await fetchMe();
        if (cancelled) return;

        setUser(me);
        setStatus(isAdmin(me) ? "authenticated" : "forbidden");
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) clearTokens();
        setUser(null);
        setStatus(err.status === 403 ? "forbidden" : "unauthenticated");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // انتهاء الجلسة بسبب فشل تجديد التوكن.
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

    try {
      // بعض أنظمة الدخول تعيد بيانات المستخدم مع login،
      // ولو لم تُرجع الدور نستعلم عنه من /me.
      const currentUser = session.user ?? await fetchMe();
      setUser(currentUser);

      if (!isAdmin(currentUser)) {
        setStatus("forbidden");
        return { forbidden: true };
      }

      setStatus("authenticated");
      return { forbidden: false };
    } catch (err) {
      if (err.status === 403) {
        setUser(null);
        setStatus("forbidden");
      }
      throw err;
    }
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo(
    () => ({ status, user, signIn, signOut }),
    [status, user, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
