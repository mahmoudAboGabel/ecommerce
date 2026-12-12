"use client";
import { useState } from "react";
import { Pencil, Trash2, Plus, Tag, Sparkles, CheckCircle2 } from "lucide-react";
import { ENDPOINTS, getJSON, putJSON, putFormData, deleteRequest, qs } from "../Apiconfig";
import { mock } from "@/lib/data";
import { TYPE_FALLBACK, couponPayload, ruleText } from "@/lib/discountRules";
import CouponModal from "@/components/promotions/CouponModal";
import DiscountModal from "@/components/promotions/DiscountModal";
import { Btn, Card, Input, Notice, PageHeader, Select, StatCard, Switch, Table, egp, fmtDate, useApi } from "@/components/ui";

const pad = (n) => String(n).padStart(2, "0");
const lbl = "mb-1 block text-xs font-semibold text-gray-700";

export default function Promotions() {
  const coupons = useApi(() => getJSON(ENDPOINTS.coupons), mock.coupons, []);
  const discounts = useApi(() => getJSON(ENDPOINTS.discounts), [], []);
  const rules = useApi(() => getJSON(ENDPOINTS.discountRules), [], []);
  const products = useApi(() => getJSON(ENDPOINTS.products), mock.products, []);
  const types = useApi(() => getJSON(ENDPOINTS.discountTypes), [], []);
  const [couponEdit, setCouponEdit] = useState(null);
  const [discEdit, setDiscEdit] = useState(null);
  const [err, setErr] = useState("");
  const [sub, setSub] = useState(2500);
  const [code, setCode] = useState(null); // null = not touched -> first active coupon

  /* ── coupon preview ── */
  const sel = code ?? coupons.list.find((c) => c.isActive)?.code ?? "";
  const picked = coupons.list.find((c) => c.code === sel);
  const rawOff = picked ? (picked.isPercentage ? (sub * picked.discountValue) / 100 : picked.discountValue) : 0;
  const off = Math.min(Math.max(rawOff, 0), sub); // a discount can't exceed the order total

  /* ── discount types (API, with a safe fallback) ── */
  const typeList = (() => {
    const t = types.list
      .map((x) => ({ id: x.id ?? x.discountTypeId, name: x.name ?? x.discountType ?? x.discountTypeName ?? x.typeName }))
      .filter((x) => x.id != null && x.name);
    return t.length ? t : TYPE_FALLBACK;
  })();

  /* ── coupons ── */
  const usagePct = (c) => (c.maxUsage > 0 ? Math.min(100, ((c.userUsed || 0) / c.maxUsage) * 100) : 0);
  async function toggleCoupon(c) {
    setErr("");
    try { await putJSON(ENDPOINTS.coupons + qs({ Id: c.id }), couponPayload(c, { isActive: !c.isActive })); coupons.reload(); }
    catch (x) { setErr(x.message); }
  }
  async function delCoupon(c) {
    if (!confirm(`Delete coupon ${c.code}?`)) return;
    setErr("");
    try { await deleteRequest(ENDPOINTS.coupons + qs({ Id: c.id })); coupons.reload(); }
    catch (x) { setErr(x.status === 400 ? `${x.message} — deactivate it instead.` : x.message); }
  }

  /* ── discounts (+ their rules) ── */
  const rulesOf = (d) => (d.id == null ? [] : rules.list.filter((r) => String(r.discountId) === String(d.id)));
  async function toggleDiscount(d) {
    setErr("");
    const fd = new FormData();
    fd.append("Name", d.name);
    fd.append("slug", d.slug);
    fd.append("DiscountTypeId", d.discountTypeId);
    fd.append("DiscountImage", d.discountImage ?? "");
    fd.append("StartDate", d.startDate);
    fd.append("EndDate", d.endDate);
    fd.append("IsActive", !d.isActive);
    try { await putFormData(`${ENDPOINTS.discounts}/${d.id}`, fd); discounts.reload(); }
    catch (x) { setErr(x.message); }
  }
  async function delDiscount(d) {
    if (!confirm(`Delete “${d.name}”? Its rules must be removed first.`)) return;
    setErr("");
    try { await deleteRequest(`${ENDPOINTS.discounts}/${d.id}`); discounts.reload(); rules.reload(); products.reload(); }
    catch (x) { setErr(x.message); }
  }
  const noDiscId = !discounts.offline && discounts.list.some((d) => d.id == null);
  const noRuleId = !rules.offline && rules.list.some((r) => r.id == null);

  return (<>
    <nav className="mb-2 text-xs text-gray-500"><span className="font-medium text-gray-700">Threadline Store</span> <span className="mx-1">/</span> <span className="font-medium text-gray-700">Promotions</span></nav>
    <PageHeader title="Promotions & coupons" subtitle="Manage offers, coupon codes and pricing rules." />
    <Notice offline={coupons.offline} error={err} />
    {(noDiscId || noRuleId) && (
      <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
        The API doesn’t return an <code>id</code> for {[noDiscId && "discounts", noRuleId && "discount rules"].filter(Boolean).join(" and ")} yet,
        so linking rules to promotions, editing and deleting are disabled. Add <code>Id</code> to those response DTOs.
      </p>)}

    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard icon={Tag} label="Coupons" value={pad(coupons.list.length)} />
      <StatCard icon={Sparkles} label="Discount rules" value={pad(discounts.list.length)} />
      <StatCard icon={CheckCircle2} label="Active" value={pad(coupons.list.filter((c) => c.isActive).length + discounts.list.filter((d) => d.isActive).length)} />
    </div>

    <Card className="mt-4 p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">Coupon preview</h3>
          <p className="mb-4 text-xs text-gray-500">Preview how a code changes an order total.</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f6efe2] text-[#b7791f]"><Sparkles size={16} /></span>
      </div>
      <div className="grid items-end gap-3 md:grid-cols-[1fr_1.2fr_1.2fr_9rem]">
        <div>
          <label className={lbl}>Test subtotal</label>
          <div className="relative">
            <span className="pointer-events-none absolute start-3 top-2.5 text-[11px] text-gray-400">EGP</span>
            <Input type="number" min="0" className="ps-11" value={sub} onChange={(e) => setSub(+e.target.value)} />
          </div>
        </div>
        <div>
          <label className={lbl}>Coupon code</label>
          <Select className="w-full" value={sel} onChange={(e) => setCode(e.target.value)}>
            <option value="">No coupon selected</option>
            {coupons.list.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.isPercentage ? `${c.discountValue}%` : `${c.discountValue} EGP`}</option>)}
          </Select>
        </div>
        <div className="rounded-lg bg-[#f1f4ee] p-3">
          <div className="text-[11px] text-gray-500">Discount preview</div>
          <b className="text-sm text-emerald-800">− {egp(off)}</b>
        </div>
        <div className="rounded-lg border border-[#e5e7eb] p-3">
          <div className="text-[11px] text-gray-500">Order total</div>
          <b className="text-sm">{egp(sub - off)}</b>
        </div>
      </div>
    </Card>

    {/* ───── Coupons ───── */}
    <Card className="mt-4">
      <div className="flex items-center justify-between p-5">
        <h3 className="font-semibold">Coupons</h3>
        <Btn onClick={() => setCouponEdit({})}><Plus size={16} />Create coupon</Btn>
      </div>
      <Table cols={["Coupon code", "Discount", "Usage", "Expires", "Status", "Actions"]}>
        {coupons.list.map((c) => (
          <tr key={c.id}>
            <td className="px-4 py-3"><code className="rounded border border-dashed border-gray-300 bg-[#f8faf9] px-2 py-1 text-xs font-bold">{c.code}</code></td>
            <td className="px-4">
              <span className="font-medium">{c.isPercentage ? `${c.discountValue}%` : `${c.discountValue} EGP`}</span>
              <span className="ms-1.5 text-[11px] text-gray-500">{c.isPercentage ? "Percentage" : "Fixed amount"}</span>
            </td>
            <td className="px-4">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-48 rounded bg-gray-100"><div className="h-full rounded bg-[#14532d]" style={{ width: `${usagePct(c)}%` }} /></div>
                <span className="text-[11px] text-gray-500">{c.userUsed ?? 0}/{c.maxUsage}</span>
              </div>
            </td>
            <td className={`px-4 text-xs ${c.expiryDate && new Date(c.expiryDate) < new Date() ? "text-rose-700" : "text-gray-500"}`}>{fmtDate(c.expiryDate)}</td>
            <td className="px-4"><Switch checked={!!c.isActive} onChange={() => toggleCoupon(c)} /></td>
            <td className="px-4">
              <div className="flex gap-3 text-gray-600">
                <button aria-label="Edit coupon" onClick={() => setCouponEdit(c)}><Pencil size={16} /></button>
                <button aria-label="Delete coupon" onClick={() => delCoupon(c)}><Trash2 size={16} /></button>
              </div>
            </td>
          </tr>))}
        {!coupons.list.length && <tr><td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">No coupons yet.</td></tr>}
      </Table>
    </Card>

    {/* ───── Discount rules (promotions + their rules) ───── */}
    <Card className="mt-4">
      <div className="flex items-center justify-between p-5">
        <h3 className="font-semibold">Discount rules</h3>
        <Btn variant="ghost" onClick={() => setDiscEdit({})}><Plus size={16} />Create discount</Btn>
      </div>
      <Table cols={["Promotion", "Applies to", "Discount", "Validity", "Status", "Actions"]}>
        {discounts.list.map((d, i) => {
          const rs = rulesOf(d), noId = d.id == null;
          const names = rs.map((r) => r.buyProductName).filter(Boolean);
          return (
            <tr key={d.id ?? `${d.name}-${i}`}>
              <td className="px-4 py-3 font-semibold">{d.name}</td>
              <td className="px-4 text-gray-600">
                {names.length ? <>{names.slice(0, 2).join(" · ")}{names.length > 2 && <span className="ms-1 text-xs text-gray-400">+{names.length - 2}</span>}</> : <span className="text-gray-400">—</span>}
              </td>
              <td className="px-4 font-semibold">
                {rs.length ? <>{ruleText(d.discountTypeId, rs[0])}{rs.length > 1 && <span className="ms-1 text-xs font-normal text-gray-400">+{rs.length - 1} more</span>}</> : <span className="font-normal text-gray-400">—</span>}
              </td>
              <td className="px-4 text-[11px] text-gray-500">{fmtDate(d.startDate)} — {fmtDate(d.endDate)}</td>
              <td className="px-4"><span className={noId ? "pointer-events-none opacity-50" : ""}><Switch checked={!!d.isActive} onChange={() => toggleDiscount(d)} /></span></td>
              <td className="px-4">
                <div className="flex gap-3 text-gray-600">
                  <button aria-label="Edit discount" disabled={noId} className="disabled:opacity-40" title={noId ? "API didn’t return the discount id" : ""} onClick={() => setDiscEdit(d)}><Pencil size={16} /></button>
                  <button aria-label="Delete discount" disabled={noId} className="disabled:opacity-40" onClick={() => delDiscount(d)}><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>);
        })}
        {!discounts.list.length && <tr><td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">No discounts yet.</td></tr>}
      </Table>
    </Card>

    {couponEdit && (
      <CouponModal key={couponEdit.id ?? "new"} coupon={couponEdit} onClose={() => setCouponEdit(null)}
        onSaved={() => { setCouponEdit(null); coupons.reload(); }} />)}
    {discEdit && (
      <DiscountModal key={discEdit.id ?? "new"} types={typeList} products={products.list} rules={rules.list}
        discount={discounts.list.find((d) => d.id != null && d.id === discEdit.id) ?? discEdit}
        onClose={() => setDiscEdit(null)}
        onSaved={() => { setDiscEdit(null); discounts.reload(); }}
        onRulesChanged={() => { rules.reload(); products.reload(); }} />)}
  </>);
}