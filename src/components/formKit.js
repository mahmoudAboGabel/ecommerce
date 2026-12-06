"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const inputCls =
  "h-11 w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-faint disabled:opacity-60";

export function Field({ label, id, error, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, error, autoComplete, disabled }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputCls} pe-11 ${error ? "border-danger" : "border-line"}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 end-0 grid w-11 place-items-center text-muted hover:text-ink"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function Alert({ tone = "error", children }) {
  const isError = tone === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${
        isError ? "border-[#f0c4be] bg-[#fbe6e3] text-[#a52d20]" : "border-[#c4d6c0] bg-[#dfe9dc] text-[#1f4b30]"
      }`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}

export function SubmitButton({ loading, children, className = "w-full" }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-hover disabled:opacity-70 ${className}`}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}