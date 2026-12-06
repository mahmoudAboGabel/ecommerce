"use client";

import { Loader2, Shirt } from "lucide-react";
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

// مسجل دخول → يدخل المنصة عادي | مش مسجل → شاشة Register + Login
export default function AuthGate({ children }) {
  const { status } = useAuth();
  if (status === "loading") return <Splash />;
  if (status === "unauthenticated") return <AuthScreen />;
  return children;
}