"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ENDPOINTS, postJSON, putJSON, qs, slugify } from "@/app/Apiconfig";
import { ErrorBox, ModalShell, Row, field } from "./kit";

export default function CouponModal({ coupon = {}, onClose, onSaved }) {
  const isEdit = !!coupon.id;
  const [f, setF] = useState({
    code: coupon.code ?? "", slug: coupon.slug ?? "", description: coupon.description ?? "",
    discountValue: coupon.discountValue ?? "", isPercentage: coupon.isPercentage ?? true,
    maxUsage: coupon.maxUsage ?? "", expiry: coupon.expiryDate?.slice(0, 10) ?? "", isActive: coupon.isActive ?? true,
  });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const value = Number(f.discountValue), max = Number(f.maxUsage);
    if (!f.code.trim()) return setErr("Enter a coupon code.");
    if (!(value > 0)) return setErr("Discount value must be greater than zero.");
    if (f.isPercentage === true && value > 100) return setErr("A percentage coupon can't exceed 100%.");
    if (!(max > 0)) return setErr("Max usage must be greater than zero.");
    if (!f.expiry) return setErr("Choose an expiry date.");
    setErr(""); setBusy(true);
    const body = {
      code: f.code.trim(), slug: f.slug.trim() || slugify(f.code), description: f.description.trim(),
      discountValue: value, maxUsage: max, isPercentage: f.isPercentage === true || f.isPercentage === "true",
      isActive: f.isActive,
      // keep the original timestamp if the date wasn't touched
      expiryDate: coupon.expiryDate && coupon.expiryDate.slice(0, 10) === f.expiry ? coupon.expiryDate : `${f.expiry}T23:59:59`,
    };
    try {
      if (isEdit) await putJSON(ENDPOINTS.coupons + qs({ Id: coupon.id }), body);
      else await postJSON(ENDPOINTS.coupons, body);
      onSaved();
    } catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <ModalShell title={isEdit ? "Edit coupon" : "Create coupon"} subtitle="Coupon codes customers enter at checkout." onClose={onClose} busy={busy}>
      <form onSubmit={submit}>
        <ErrorBox>{err}</ErrorBox>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row id="c-code" text="Code"><input id="c-code" className={field} value={f.code} onChange={set("code")} disabled={busy} /></Row>
          <Row id="c-slug" text="Slug"><input id="c-slug" className={field} value={f.slug} onChange={set("slug")} placeholder="auto from code" disabled={busy} /></Row>
          <Row id="c-type" text="Type">
            <select id="c-type" className={field} disabled={busy} value={String(f.isPercentage)} onChange={(e) => setF((s) => ({ ...s, isPercentage: e.target.value === "true" }))}>
              <option value="true">Percentage</option>
              <option value="false">Fixed amount (EGP)</option>
            </select>
          </Row>
          <Row id="c-val" text={f.isPercentage === true ? "Value (%)" : "Value (EGP)"}>
            <input id="c-val" type="number" min="0" step="0.01" className={field} value={f.discountValue} onChange={set("discountValue")} disabled={busy} />
          </Row>
          <Row id="c-max" text="Max usage"><input id="c-max" type="number" min="1" className={field} value={f.maxUsage} onChange={set("maxUsage")} disabled={busy} /></Row>
          <Row id="c-exp" text="Expires"><input id="c-exp" type="date" className={field} value={f.expiry} onChange={set("expiry")} disabled={busy} /></Row>
          <Row id="c-desc" text="Description" className="sm:col-span-2">
            <input id="c-desc" className={field} value={f.description} onChange={set("description")} disabled={busy} />
          </Row>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.isActive} onChange={set("isActive")} disabled={busy} />Active</label>
        {isEdit && <p className="mt-3 text-xs text-gray-500">Used {coupon.userUsed ?? 0} of {coupon.maxUsage} times.</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="h-10 rounded-lg border border-[#e1e1d8] bg-white px-5 text-sm font-medium">Cancel</button>
          <button type="submit" disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0d3b26] px-5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-50">
            {busy && <Loader2 size={15} className="animate-spin" />}Save
          </button>
        </div>
      </form>
    </ModalShell>);
}