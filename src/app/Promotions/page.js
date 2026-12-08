"use client";
import { useState } from "react";
import { Pencil, Trash2, Plus, Tag, Sparkles, CheckCircle2 } from "lucide-react";
import { ENDPOINTS, getJSON, postJSON, putJSON, deleteRequest, qs, slugify } from "../Apiconfig";
import { mock } from "@/lib/data";
import { BOGO } from "@/lib/discountRules";
import { Btn, Card, Input, Modal, Notice, PageHeader, Select, StatCard, Switch, Table, egp, fmtDate, useApi } from "@/components/ui";

const pad = (n) => String(n).padStart(2, "0");

export default function Promotions() {
  const coupons = useApi(() => getJSON(ENDPOINTS.coupons), mock.coupons, []);
  const rules = useApi(() => getJSON(ENDPOINTS.discountRules), [], []);
  const discounts = useApi(() => getJSON(ENDPOINTS.discounts), [], []);
  const [tab, setTab] = useState("coupons");
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState("");
  const [sub, setSub] = useState(2500);
  const [code, setCode] = useState("");

  const picked = coupons.list.find((c) => c.code === code);
  const rawOff = picked ? (picked.isPercentage ? (sub * picked.discountValue) / 100 : picked.discountValue) : 0;
  const off = Math.min(Math.max(rawOff, 0), sub); // a discount can't exceed the order total

  async function saveCoupon(e) {
    e.preventDefault(); setErr("");
    const f = Object.fromEntries(new FormData(e.target));
    const body = { ...edit, ...f, discountValue: +f.discountValue, maxUsage: +f.maxUsage, isPercentage: f.isPercentage === "true" };
    try {
      if (edit.id) await putJSON(ENDPOINTS.coupons + qs({ Id: edit.id }), body);
      else await postJSON(ENDPOINTS.coupons, body);
      setEdit(null); coupons.reload();
    } catch (x) { setErr(x.message); }
  }
  async function delCoupon(c) {
    try { await deleteRequest(ENDPOINTS.coupons + qs({ Id: c.id })); coupons.reload(); }
    catch (x) { setErr(x.status === 400 ? "This coupon is linked to orders and can’t be deleted — deactivate it instead." : x.message); }
  }
  async function toggle(c) {
    try { await putJSON(ENDPOINTS.coupons + qs({ Id: c.id }), { ...c, isActive: !c.isActive }); coupons.reload(); }
    catch (x) { setErr(x.message); }
  }
  async function delRow(url, r) {
    try { await deleteRequest(`${url}/${r.id}`); rules.reload(); discounts.reload(); }
    catch (x) { setErr(x.message); }
  }
  const usagePct = (c) => (c.maxUsage > 0 ? Math.min(100, ((c.userUsed || 0) / c.maxUsage) * 100) : 0);

  return (<>
    <PageHeader title="Promotions & coupons" subtitle="Manage offers, coupon codes and pricing rules." />
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard icon={Tag} label="Coupons" value={pad(coupons.list.length)} />
      <StatCard icon={Sparkles} label="Discount rules" value={pad(rules.list.length)} />
      <StatCard icon={CheckCircle2} label="Active" value={pad(coupons.list.filter((c) => c.isActive).length)} />
    </div>
    <Card className="mt-4 p-5">
      <h3 className="font-semibold">Coupon preview</h3>
      <p className="mb-3 text-xs text-gray-500">Preview how a code changes an order total.</p>
      <div className="grid gap-3 md:grid-cols-4">
        <Input type="number" value={sub} onChange={(e) => setSub(+e.target.value)} />
        <Select value={code} onChange={(e) => setCode(e.target.value)}>
          <option value="">No coupon selected</option>
          {coupons.list.map((c) => <option key={c.id}>{c.code}</option>)}
        </Select>
        <div className="rounded-lg bg-gray-50 p-2 text-sm">Discount preview<br /><b className="text-emerald-700">−{egp(off)}</b></div>
        <div className="rounded-lg border p-2 text-sm">Order total<br /><b>{egp(sub - off)}</b></div>
      </div>
    </Card>
    <div className="mt-4 flex gap-2">
      {["coupons", "discounts", "rules"].map((t) => (
        <Btn key={t} variant={tab === t ? "primary" : "ghost"} onClick={() => setTab(t)}>
          {t === "rules" ? "Discount rules" : t[0].toUpperCase() + t.slice(1)}
        </Btn>))}
    </div>
    <Card className="mt-3">
      <Notice offline={coupons.offline} error={err} />
      {tab === "coupons" && <>
        <div className="flex justify-between p-5">
          <h3 className="font-semibold">Coupons</h3>
          <Btn onClick={() => setEdit({})}><Plus size={16} />Create coupon</Btn>
        </div>
        <Table cols={["Coupon code", "Discount", "Usage", "Expires", "Status", "Actions"]}>
          {coupons.list.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3"><code className="rounded border border-dashed px-2 py-1 text-xs font-bold">{c.code}</code></td>
              <td className="px-4 font-medium">{c.isPercentage ? `${c.discountValue}%` : `${c.discountValue} EGP`}</td>
              <td className="px-4">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-40 rounded bg-gray-100"><div className="h-full rounded bg-[#14532d]" style={{ width: `${usagePct(c)}%` }} /></div>
                  <span className="text-xs text-gray-500">{c.userUsed}/{c.maxUsage}</span>
                </div>
              </td>
              <td className="px-4 text-xs">{fmtDate(c.expiryDate)}</td>
              <td className="px-4"><Switch checked={!!c.isActive} onChange={() => toggle(c)} /></td>
              <td className="px-4">
                <div className="flex gap-3">
                  <button aria-label="Edit coupon" onClick={() => setEdit(c)}><Pencil size={16} /></button>
                  <button aria-label="Delete coupon" onClick={() => delCoupon(c)}><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>))}
        </Table>
      </>}
      {tab === "discounts" && (
        <Table cols={["Name", "Slug", "Type", "Value", "Actions"]}>
          {discounts.list.map((d) => (
            <tr key={d.id}>
              <td className="px-4 py-3">{d.name}</td>
              <td className="px-4">{d.slug || slugify(d.name)}</td>
              <td className="px-4">{d.discountTypeName}</td>
              <td className="px-4">{d.discountValue}</td>
              <td className="px-4"><button aria-label="Delete discount" onClick={() => delRow(ENDPOINTS.discounts, d)}><Trash2 size={16} /></button></td>
            </tr>))}
        </Table>)}
      {tab === "rules" && (
        <Table cols={["Rule", "Type", "Value", "Gift", "Actions"]}>
          {rules.list.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3">{r.name ?? `#${r.id}`}</td>
              <td className="px-4">{Number(r.discountTypeId) === BOGO ? "BOGO" : "Discount"}</td>
              <td className="px-4">{r.discountValue}</td>
              <td className="px-4">{r.giftProductId ? `${r.giftQuantity}× #${r.giftProductId}` : "—"}</td>
              <td className="px-4"><button aria-label="Delete rule" onClick={() => delRow(ENDPOINTS.discountRules, r)}><Trash2 size={16} /></button></td>
            </tr>))}
        </Table>)}
    </Card>
    {edit && (
      <Modal title={edit.id ? "Edit coupon" : "Create coupon"} onClose={() => setEdit(null)}>
        <form onSubmit={saveCoupon} className="space-y-3">
          <Input name="code" placeholder="CODE" defaultValue={edit.code} required />
          <Input name="discountValue" type="number" placeholder="Value" defaultValue={edit.discountValue} required />
          <Select name="isPercentage" defaultValue={String(edit.isPercentage ?? true)}>
            <option value="true">Percentage</option>
            <option value="false">Fixed amount</option>
          </Select>
          <Input name="maxUsage" type="number" placeholder="Max usage" defaultValue={edit.maxUsage} />
          <Input name="expiryDate" type="date" defaultValue={edit.expiryDate?.slice(0, 10)} />
          <div className="flex justify-end gap-2">
            <Btn type="button" variant="ghost" onClick={() => setEdit(null)}>Cancel</Btn>
            <Btn type="submit">Save</Btn>
          </div>
        </form>
      </Modal>)}
  </>);
}