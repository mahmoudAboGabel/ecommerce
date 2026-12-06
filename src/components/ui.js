"use client";
// Shared UI primitives + data hook.
import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { toList } from "@/app/Apiconfig";

export const egp = (n) => `EGP ${Number(n || 0).toLocaleString("en-US")}`;
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");
export const initials = (n = "") => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// Loads from the API; falls back to mock data when unreachable.
export function useApi(fetcher, fallback, deps = []) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await fetcher()); setOffline(false); } catch { setData(fallback); setOffline(true); }
    setLoading(false);
  }, deps); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  return { data, list: toList(data), loading, offline, reload: load };
}

const TONES = {
  blue: "bg-sky-50 text-sky-700 border-sky-200", amber: "bg-amber-50 text-amber-700 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200", green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200", gray: "bg-gray-100 text-gray-600 border-gray-200",
};
const STATUS_TONE = { "new order": "blue", pending: "amber", processing: "amber", shipped: "slate", delivered: "green", succeeded: "green", paid: "green", cancelled: "rose", refunded: "rose", failed: "rose" };
export const Badge = ({ children, tone }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${TONES[tone || STATUS_TONE[String(children).toLowerCase()] || "gray"]}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />{children}
  </span>
);
export const Card = ({ className = "", children }) => <div className={`rounded-xl border border-[#e5e7eb] bg-white ${className}`}>{children}</div>;
export const StatCard = ({ label, value, hint, icon: Icon }) => (
  <Card className="p-5"><div className="flex justify-between text-sm text-gray-500"><span>{label}</span>{Icon && <Icon size={18} />}</div>
    <div className="mt-3 text-2xl font-semibold text-[#0d3b26]">{value}</div>{hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}</Card>
);
export const Avatar = ({ name }) => <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-50 text-xs font-medium text-[#14532d]">{initials(name)}</span>;
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold text-[#0b1f15]">{title}</h1>{subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}</div>{action}</div>
);
export const Btn = ({ variant = "primary", className = "", ...p }) => (
  <button {...p} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${variant === "primary" ? "bg-[#0d3b26] text-white hover:bg-[#14532d]" : variant === "danger" ? "border border-rose-200 text-rose-700 hover:bg-rose-50" : "border border-[#e5e7eb] bg-white hover:bg-gray-50"} ${className}`} />
);
export const Input = (p) => <input {...p} className={`w-full rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532d] ${p.className || ""}`} />;
export const Select = ({ children, ...p }) => <select {...p} className={`rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm ${p.className || ""}`}>{children}</select>;
export const Switch = ({ checked, onChange }) => (
  <button type="button" onClick={() => onChange(!checked)} className={`h-6 w-11 rounded-full p-0.5 transition ${checked ? "bg-[#14532d]" : "bg-gray-200"}`}>
    <span className={`block h-5 w-5 rounded-full bg-white transition ${checked ? "translate-x-5 rtl:-translate-x-5" : ""}`} /></button>
);
export const Table = ({ cols, children }) => (
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-[#f8faf9] text-start text-gray-500"><tr>
    {cols.map((c) => <th key={c} className="px-4 py-3 text-start font-medium">{c}</th>)}</tr></thead><tbody className="divide-y divide-[#e5e7eb]">{children}</tbody></table></div>
);
export const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
      <div className="mb-4 flex justify-between"><h2 className="text-lg font-semibold">{title}</h2><button onClick={onClose}><X size={18} /></button></div>{children}</div></div>
);
export const Notice = ({ offline, error }) => (error ? <p className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : offline ? <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">API unreachable — showing preview data.</p> : null);