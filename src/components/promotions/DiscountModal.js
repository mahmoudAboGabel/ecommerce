"use client";
// Create / edit a Discount (the offer) and manage its Discount Rules (the per-product details).
import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { ENDPOINTS, postFormData, putFormData, postJSON, putJSON, deleteRequest, imageUrl } from "@/app/Apiconfig";
import { BOGO, PERCENT, productName, ruleText, rulePayload, validateRule } from "@/lib/discountRules";
import { Badge } from "@/components/ui";
import { ErrorBox, ModalShell, Row, field } from "./kit";

const dt = (val, orig, time) => (orig && orig.slice(0, 10) === val ? orig : `${val}${time}`);

/* ───────── One rule (add / edit) ───────── */
function RuleForm({ discount, products, rule, onCancel, onSaved }) {
  const typeId = Number(discount.discountTypeId), bogo = typeId === BOGO;
  const [f, setF] = useState({
    buyProductId: rule?.buyProductId ?? "", buyQuantity: rule?.buyQuantity ?? 1,
    giftProductId: rule?.giftProductId || "", giftQuantity: rule?.giftQuantity || 1,
    discountValue: rule?.discountValue || "", description: rule?.description ?? "", isActive: rule?.isActive ?? true,
  });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  // a product can only belong to one discount (editing: its own discount is fine)
  const blocked = (p) => p.discountName && (rule ? p.id !== rule.buyProductId && p.discountName !== discount.name : true);

  async function save() {
    const msg = validateRule(f, { typeId, products, discountName: discount.name, rule });
    if (msg) return setErr(msg);
    setErr(""); setBusy(true);
    const payload = rulePayload(f, typeId, discount.id);
    try {
      if (rule?.id != null) await putJSON(`${ENDPOINTS.discountRules}/${rule.id}`, payload);
      else await postJSON(ENDPOINTS.discountRules, payload);
      onSaved();
    } catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <div className="rounded-lg border border-[#d8dccf] bg-white p-4">
      <h5 className="mb-3 text-sm font-semibold">{rule ? "Edit rule" : "New rule"}</h5>
      <ErrorBox>{err}</ErrorBox>
      <div className="grid gap-3 sm:grid-cols-2">
        <Row id="r-buy" text="Buy product" className="sm:col-span-2">
          <select id="r-buy" className={field} value={f.buyProductId} onChange={set("buyProductId")} disabled={busy}>
            <option value="">Select…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id} disabled={!!blocked(p)}>
                {productName(p)} · {p.stockQuantity} in stock{blocked(p) ? ` · in “${p.discountName}”` : ""}
              </option>))}
          </select>
        </Row>
        <Row id="r-bq" text="Buy quantity"><input id="r-bq" type="number" min="1" className={field} value={f.buyQuantity} onChange={set("buyQuantity")} disabled={busy} /></Row>
        {bogo ? (<>
          <Row id="r-gq" text="Gift quantity"><input id="r-gq" type="number" min="1" className={field} value={f.giftQuantity} onChange={set("giftQuantity")} disabled={busy} /></Row>
          <Row id="r-gift" text="Gift product" className="sm:col-span-2">
            <select id="r-gift" className={field} value={f.giftProductId} onChange={set("giftProductId")} disabled={busy}>
              <option value="">Select…</option>
              {products.filter((p) => String(p.id) !== String(f.buyProductId)).map((p) => (
                <option key={p.id} value={p.id}>{productName(p)} · {p.stockQuantity} in stock</option>))}
            </select>
          </Row>
        </>) : (
          <Row id="r-val" text={Number(typeId) === PERCENT ? "Discount value (%)" : "Discount value"}>
            <input id="r-val" type="number" min="0" step="0.01" className={field} value={f.discountValue} onChange={set("discountValue")} disabled={busy} />
          </Row>)}
        <Row id="r-desc" text="Description" className="sm:col-span-2"><input id="r-desc" className={field} value={f.description} onChange={set("description")} disabled={busy} /></Row>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.isActive} onChange={set("isActive")} disabled={busy} />Active</label>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={busy} className="h-9 rounded-lg border border-[#e1e1d8] bg-white px-4 text-sm font-medium">Cancel</button>
        <button type="button" onClick={save} disabled={busy} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0d3b26] px-4 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-50">
          {busy && <Loader2 size={14} className="animate-spin" />}Save rule
        </button>
      </div>
    </div>);
}

/* ───────── The discount + its rules ───────── */
export default function DiscountModal({ discount = {}, rules = [], products = [], types, onClose, onSaved, onRulesChanged }) {
  const isEdit = discount.id != null;
  const [f, setF] = useState({
    name: discount.name ?? "", typeId: discount.discountTypeId ?? "", start: discount.startDate?.slice(0, 10) ?? "",
    end: discount.endDate?.slice(0, 10) ?? "", isActive: discount.isActive ?? true, file: null,
  });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const [rf, setRf] = useState(null); // null | { rule? }
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const mine = rules.filter((r) => String(r.discountId) === String(discount.id));
  const typeChanged = isEdit && mine.length > 0 && f.typeId !== "" && (Number(f.typeId) === BOGO) !== (Number(discount.discountTypeId) === BOGO);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (!f.name.trim()) return setErr("Enter a promotion name.");
    if (!f.typeId) return setErr("Choose a discount type.");
    if (!f.start || !f.end) return setErr("Choose start and end dates.");
    if (f.end < f.start) return setErr("End date must be after the start date.");
    if (!isEdit && !f.file) return setErr("Choose an image for the promotion.");
    setErr(""); setBusy(true);
    const fd = new FormData();
    fd.append("Name", f.name.trim());
    fd.append("DiscountTypeId", f.typeId);
    fd.append("StartDate", dt(f.start, discount.startDate, "T00:00:00"));
    fd.append("EndDate", dt(f.end, discount.endDate, "T23:59:59"));
    fd.append("IsActive", f.isActive);
    if (isEdit) fd.append("DiscountImage", discount.discountImage ?? "");
    if (f.file) fd.append("FileImage", f.file);
    try {
      if (isEdit) await putFormData(`${ENDPOINTS.discounts}/${discount.id}`, fd);
      else await postFormData(ENDPOINTS.discounts, fd);
      onSaved();
    } catch (x) { setErr(x.message); setBusy(false); }
  }

  async function delRule(r) {
    if (!confirm("Delete this rule?")) return;
    try { await deleteRequest(`${ENDPOINTS.discountRules}/${r.id}`); setErr(""); onRulesChanged(); }
    catch (x) { setErr(x.message); }
  }

  return (
    <ModalShell wide title={isEdit ? "Edit discount" : "Create discount"} busy={busy} onClose={onClose}
      subtitle={isEdit ? "The promotion itself, and the rules that say what it applies to." : "Save the promotion first, then add its rules."}>
      <form onSubmit={submit}>
        <ErrorBox>{err}</ErrorBox>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row id="d-name" text="Promotion name"><input id="d-name" className={field} value={f.name} onChange={set("name")} disabled={busy} /></Row>
          <Row id="d-type" text="Type">
            <select id="d-type" className={field} value={f.typeId} onChange={set("typeId")} disabled={busy}>
              <option value="">Select…</option>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Row>
          <Row id="d-start" text="Starts"><input id="d-start" type="date" className={field} value={f.start} onChange={set("start")} disabled={busy} /></Row>
          <Row id="d-end" text="Ends"><input id="d-end" type="date" className={field} value={f.end} onChange={set("end")} disabled={busy} /></Row>
          <Row id="d-img" text={isEdit ? "Image (leave empty to keep current)" : "Image"} className="sm:col-span-2">
            <div className="flex items-center gap-3">
              {isEdit && imageUrl(discount.discountImage) && <img src={imageUrl(discount.discountImage)} alt="" className="h-11 w-11 rounded object-cover" />}
              <input id="d-img" type="file" accept="image/*" className={`${field} py-2`} disabled={busy} onChange={(e) => setF((s) => ({ ...s, file: e.target.files?.[0] ?? null }))} />
            </div>
          </Row>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.isActive} onChange={set("isActive")} disabled={busy} />Active</label>
        {typeChanged && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Switching between BOGO and a regular type makes this promotion’s existing rules invalid — update or delete them after saving.</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="h-10 rounded-lg border border-[#e1e1d8] bg-white px-5 text-sm font-medium">Cancel</button>
          <button type="submit" disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0d3b26] px-5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-50">
            {busy && <Loader2 size={15} className="animate-spin" />}Save changes
          </button>
        </div>
      </form>

      {isEdit && (
        <section className="mt-6 border-t border-[#e1e1d8] pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold">Rules <span className="font-normal text-gray-500">({mine.length})</span></h4>
            <button type="button" disabled={!!rf} onClick={() => setRf({})}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e1e1d8] bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50 disabled:opacity-50"><Plus size={13} />Add rule</button>
          </div>
          <div className="space-y-2">
            {mine.map((r, i) => (
              rf?.rule === r ? null : (
                <div key={r.id ?? i} className="flex items-center gap-3 rounded-lg border border-[#e1e1d8] bg-white p-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{r.buyProductName} × {r.buyQuantity}</div>
                    <div className="text-xs text-gray-600">{ruleText(discount.discountTypeId, r)}</div>
                    {r.description && <div className="truncate text-xs text-gray-400">{r.description}</div>}
                  </div>
                  <Badge tone={r.isActive ? "green" : "gray"}>{r.isActive ? "Active" : "Inactive"}</Badge>
                  <button type="button" aria-label="Edit rule" disabled={r.id == null || !!rf} title={r.id == null ? "API didn’t return the rule id" : ""} onClick={() => setRf({ rule: r })} className="disabled:opacity-40"><Pencil size={15} /></button>
                  <button type="button" aria-label="Delete rule" disabled={r.id == null || !!rf} onClick={() => delRule(r)} className="text-rose-700 disabled:opacity-40"><Trash2 size={15} /></button>
                </div>)))}
            {!mine.length && !rf && <p className="text-sm text-gray-500">No rules yet — add one to choose which product this promotion applies to.</p>}
            {rf && <RuleForm key={rf.rule?.id ?? "new"} discount={discount} products={products} rule={rf.rule}
              onCancel={() => setRf(null)} onSaved={() => { setRf(null); onRulesChanged(); }} />}
          </div>
        </section>)}
    </ModalShell>);
}