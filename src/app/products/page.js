"use client";
import { useMemo, useState } from "react";
import { Pencil, Trash2, Plus, Search, Package, Boxes, Heart, TrendingUp } from "lucide-react";
import { ENDPOINTS, getJSON, putJSON, deleteRequest, qs, imageUrl } from "../Apiconfig";
import ProductModal from "@/components/ProductModal";
import { mock } from "@/lib/data";
import { Btn, Card, Input, Notice, PageHeader, Select, StatCard, Switch, Table, egp, useApi } from "@/components/ui";

export default function Products() {
  const { list, offline, reload } = useApi(() => getJSON(ENDPOINTS.products), mock.products, []);
  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [brand, setBrand] = useState("");
  const [edit, setEdit] = useState(null), [err, setErr] = useState("");
  const rows = useMemo(() => list.filter((p) => p.productName?.toLowerCase().includes(q.toLowerCase()) && (!cat || p.categoryName === cat) && (!brand || p.brandName === brand)), [list, q, cat, brand]);
  const uniq = (k) => [...new Set(list.map((p) => p[k]).filter(Boolean))];
  const avg = list.length ? (list.reduce((s, p) => s + (p.averageRating || 0), 0) / list.length).toFixed(1) : "0";
  const low = list.filter((p) => p.stockQuantity <= 10).length;
  const inventoryValue = list.reduce((s, p) => s + (p.purchasePrice || 0) * (p.stockQuantity || 0), 0); // was a hardcoded 86420

  const toggle = async (p) => { try { await putJSON(ENDPOINTS.productState + qs({ Id: p.id, Active: !p.isActive }), null); reload(); } catch (x) { setErr(x.message); } };
  const del = async (p) => { if (!confirm(`Delete ${p.productName}?`)) return false; try { await deleteRequest(ENDPOINTS.products + qs({ id: p.id })); reload(); return true; } catch (x) { setErr(x.message); return false; } };
  return (<>
    <PageHeader title="Product catalog" subtitle="Manage your clothing and footwear assortment."
      action={<Btn onClick={() => { setErr(""); setEdit({}); }}><Plus size={16} />Add product</Btn>} />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={Package} label="Active products" value={String(list.filter((p) => p.isActive).length).padStart(2, "0")} />
      <StatCard icon={Boxes} label="Stock needs attention" value={String(low).padStart(2, "0")} />
      <StatCard icon={Heart} label="Average rating" value={`${avg} / 5`} />
      <StatCard icon={TrendingUp} label="Inventory value" value={egp(inventoryValue)} />
    </div>
    <Card className="mt-4">
      <Notice offline={offline} error={err} />
      <div className="flex flex-wrap gap-3 p-5">
        <div className="relative min-w-60 flex-1">
          <Search size={15} className="absolute start-3 top-3 text-gray-400" />
          <Input className="ps-9" placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{uniq("categoryName").map((c) => <option key={c}>{c}</option>)}</Select>
        <Select value={brand} onChange={(e) => setBrand(e.target.value)}><option value="">All brands</option>{uniq("brandName").map((c) => <option key={c}>{c}</option>)}</Select>
      </div>
      <Table cols={["Product", "Category","purchasePrice", "Price", "Stock", "Average rating", "Active", "Actions"]}>
        {rows.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                {imageUrl(p.mainImage) ? <img src={imageUrl(p.mainImage)} alt="" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded bg-gray-100" />}
                <div><div className="font-medium">{p.productName}</div><div className="text-xs text-gray-400">{p.description}</div></div>
              </div>
            </td>
            <td className="px-4"><div>{p.categoryName}</div><div className="text-xs text-gray-400">{p.brandName}</div></td>
            <td className="px-4 font-medium">{egp(p.purchasePrice)}</td>
            <td className="px-4 font-medium">{egp(p.price)}</td>
            <td className={`px-4 ${p.stockQuantity <= 10 ? "text-rose-700" : ""}`}>{p.stockQuantity} units left</td>
            <td className="px-4">★ {p.averageRating} ({p.reviewsCount})</td>
            <td className="px-4"><Switch checked={!!p.isActive} onChange={() => toggle(p)} /></td>
            <td className="px-4">
              <div className="flex gap-3">
                <button aria-label="Edit product" onClick={() => { setErr(""); setEdit(p); }}><Pencil size={16} /></button>
                <button aria-label="Delete product" onClick={() => del(p)}><Trash2 size={16} /></button>
              </div>
            </td>
          </tr>))}
      </Table>
      <p className="p-4 text-xs text-gray-500">Showing {rows.length} of {list.length} products</p>
    </Card>
    {edit && (
      <ProductModal key={edit.id ?? "new"} product={list.find((x) => x.id === edit.id) ?? edit} onClose={() => setEdit(null)}
        onSaved={() => { setEdit(null); reload(); }} onMediaSaved={reload}
        onDelete={async () => { if (await del(edit)) setEdit(null); }} />)}
  </>);
}