"use client";
import { X } from "lucide-react";

export const field = "h-11 w-full rounded-lg border border-[#e1e1d8] bg-[#f7f7f1] px-3 text-sm text-[#0b1f15] outline-none focus:border-[#14532d] disabled:opacity-60";
export const label = "mb-1.5 block text-xs font-semibold text-[#0b1f15]";

export const Row = ({ id, text, className = "", children }) => (
  <div className={className}><label htmlFor={id} className={label}>{text}</label>{children}</div>);

export const ErrorBox = ({ children }) =>
  children ? <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{children}</p> : null;

export function ModalShell({ title, subtitle, onClose, busy, wide, children }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => !busy && onClose()}>
      <div onClick={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full ${wide ? "max-w-3xl" : "max-w-lg"} overflow-y-auto rounded-xl bg-[#fafaf5] p-6 shadow-xl`}>
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0b1f15]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>);
}