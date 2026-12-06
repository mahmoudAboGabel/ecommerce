"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "U";

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    setBusy(true);
    await signOut();
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="grid size-9 place-items-center rounded-lg bg-[#e3eadf] text-xs font-bold text-[#27472f] hover:bg-[#d6e2d2]"
      >
        {initials(user?.fullName)}
      </button>

      {open && (
        <div role="menu" className="absolute end-0 top-11 z-50 w-64 overflow-hidden rounded-xl border border-line bg-white shadow-lg">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">{user?.fullName}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
            {user?.role && (
              <span className="mt-2 inline-block rounded-md border border-[#cfd3cb] px-2 py-0.5 text-[11px] font-medium text-ink">
                {user.role}
              </span>
            )}
          </div>
          <button
            role="menuitem"
            onClick={handleLogout}
            disabled={busy}
            className="flex w-full items-center gap-2.5 px-4 py-3 text-start text-sm font-medium text-danger hover:bg-red-50 disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />} Log out
          </button>
        </div>
      )}
    </div>
  );
}