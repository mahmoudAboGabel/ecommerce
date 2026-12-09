"use client";

import { Loader2, LockKeyhole, LogOut, Shirt } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import AuthScreen from "@/components/AuthScreen";

function Splash() {
  return (
    <div role="status" aria-live="polite" className="grid min-h-screen place-items-center bg-canvas">
      <div className="flex flex-col items-center gap-4">
        <div className="grid size-12 place-items-center rounded-xl bg-gold text-sidebar">
          <Shirt className="size-6" aria-hidden />
        </div>
        <Loader2 className="size-5 animate-spin text-muted" aria-hidden />
        <span className="sr-only">Loading</span>
      </div>
    </div>
  );
}

function ForbiddenScreen({ onSignOut }) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4 py-10">
      <section
        role="alert"
        className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm"
      >
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-red-50 text-red-600">
          <LockKeyhole className="size-8" aria-hidden />
        </div>
        <p className="mt-6 text-sm font-semibold tracking-widest text-red-600">403 · FORBIDDEN</p>
        <h1 className="mt-2 text-2xl font-bold text-ink">Access denied</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Your account is signed in, but it doesn't have Administrator permissions.
          Please contact your system administrator if you need access.
        </p>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-sidebar px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </section>
    </main>
  );
}

// غير مسجل → شاشة الدخول | مستخدم عادي → 403 | أدمن → صفحات لوحة التحكم
export default function AuthGate({ children }) {
  const { status, signOut } = useAuth();

  if (status === "loading") return <Splash />;
  if (status === "unauthenticated") return <AuthScreen />;
  if (status === "forbidden") return <ForbiddenScreen onSignOut={signOut} />;
  return children;
}
