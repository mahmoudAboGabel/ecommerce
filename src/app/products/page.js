"use client";
import { useMemo, useState } from "react";
import { Pencil, Trash2, Plus, Search, Package, Boxes, Heart, TrendingUp } from "lucide-react";
import { ENDPOINTS, getJSON, postFormData, putFormData, putJSON, deleteRequest, qs, imageUrl, slugify } from "../Apiconfig";
import { mock } from "@/lib/data";
import { Btn, Card, Input, Modal, Notice, PageHeader, Select, StatCard, Switch, Table, egp, useApi } from "@/components/ui";

export default function Products() {
  const { list, offline, reload } = useApi(() => getJSON(ENDPOINTS.products), mock.products, []);
  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [brand, setBrand] = useState("");
  const [edit, setEdit] = useState(null), [err, setErr] = useState("");
  const rows = useMemo(() => list.filter((p) => p.name?.toLowerCase().includes(q.toLowerCase()) && (!cat || p.categoryName === cat) && (!brand || p.brandName === brand)), [list, q, cat, brand]);
  const uniq = (k) => [...new Set(list.map((p) => p[k]).filter(Boolean))];
  const avg = list.length ? (list.reduce((s, p) => s + (p.averageRating || 0), 0) / list.length).toFixed(1) : "0";
  const low = list.filter((p) => p.stockQuantity <= 10).length;

  async function save(e) {
    e.preventDefault(); setErr("");
    const fd = new FormData(e.target);
    if (!fd.get("Slug")) fd.set("Slug", slugify(fd.get("Name")));
    try { edit.id ? await putFormData(ENDPOINTS.products + qs({ Id: edit.id }), fd) : await postFormData(ENDPOINTS.products, fd); setEdit(null); reload(); } catch (x) { setErr(x.message); }
  }
  const toggle = async (p) => { try { await putJSON(ENDPOINTS.productState + qs({ Id: p.id, Active: !p.isActive }), null); reload(); } catch (x) { setErr(x.message); } };
  const del = async (p) => { if (!confirm(`Delete ${p.name}?`)) return; try { await deleteRequest(ENDPOINTS.products + qs({ id: p.id })); reload(); } catch (x) { setErr(x.message); } };
  // Media: PUT /api/Product/UpdateProductMedia (multipart); detail: GET /api/Product/{slug}
  const updateMedia = async (fd) => putFormData(ENDPOINTS.productMedia, fd);

  return (<>
    <PageHeader title="Product catalog" subtitle="Manage your clothing and footwear assortment." action={<Btn
      onClick={()=> setEdit({})}>
      <Plus size={16} />Add product</Btn>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="active products" value={String(list.filter((p)=> p.isActive).length).padStart(2,
          "0")} />
          <StatCard icon={Boxes} label="Stock needs attention" value={String(low).padStart(2, "0" )} />
          <StatCard icon={Heart} label="Average rating" value={`${avg} / 5`} />
          <StatCard icon={TrendingUp} label="Revenue overview" value={egp(86420)} />
      </div>
      <Card className="mt-4">
        <Notice offline={offline} error={err} />
        <div className="flex flex-wrap gap-3 p-5">
          <div className="relative min-w-60 flex-1">
            <Search size={15} className="absolute start-3 top-3 text-gray-400" /><Input className="ps-9"
              placeholder="Search products..." value={q} onChange={(e)=> setQ(e.target.value)} /></div>
          <Select value={cat} onChange={(e)=> setCat(e.target.value)}><option value="">All categories</option>
            {uniq("categoryName").map((c) => <option key={c}>{c}</option>)}</Select>
          <Select value={brand} onChange={(e)=> setBrand(e.target.value)}><option value="">All brands</option>
            {uniq("brandName").map((c) => <option key={c}>{c}</option>)}</Select>
          <Select>
            <option>All sizes</option>
          </Select><Select>
            <option>All colors</option>
          </Select>
        </div>
        <Table cols={["Product", "Category" , "Price" , "Stock" , "Average rating" , "Active" , "Actions" ]}>
          {rows.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">{imageUrl(p.mainImage) ? <img src={imageUrl(p.mainImage)} alt=""
                  className="h-10 w-10 rounded object-cover" /> :
                <div className="h-10 w-10 rounded bg-gray-100" />}
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-400">{p.sku}</div>
                </div>
              </div>
            </td>
            <td className="px-4">
              <div>{p.categoryName}</div>
              <div className="text-xs text-gray-400">{p.brandName}</div>
            </td>
            <td className="px-4 font-medium">{egp(p.price)}</td>
            <td className={`px-4 ${p.stockQuantity <=10 ? "text-rose-700" : "" }`}>{p.stockQuantity} units left</td>
            <td className="px-4">★ {p.averageRating} ({p.reviewsCount})</td>
            <td className="px-4">
              <Switch checked={!!p.isActive} onChange={()=> toggle(p)} />
            </td>
            <td className="px-4">
              <div className="flex gap-3"><button onClick={()=> setEdit(p)}>
                  <Pencil size={16} /></button><button onClick={()=> del(p)}>
                  <Trash2 size={16} /></button></div>
            </td>
          </tr>))}</Table>
        <p className="p-4 text-xs text-gray-500">Showing {rows.length} of {list.length} products</p>
      </Card>
      {edit && <Modal title={edit.id ? "Edit product" : "Add product" } onClose={()=> setEdit(null)}>
        <form onSubmit={save} className="space-y-3">
          <Input name="Name" placeholder="Name" defaultValue={edit.name} required />
          <Input name="Slug" placeholder="Slug (auto from name)" defaultValue={edit.slug} />
          <Input name="Price" type="number" step="0.01" placeholder="Price" defaultValue={edit.price} required />
          <Input name="StockQuantity" type="number" placeholder="Stock" defaultValue={edit.stockQuantity} />
          <Input name="Description" placeholder="Description" defaultValue={edit.description} />
          <Input name="Images" type="file" multiple accept="image/*" />
          {err && <p className="text-sm text-rose-700">{err}</p>}
          <div className="flex justify-end gap-2">
            <Btn type="button" variant="ghost" onClick={()=> setEdit(null)}>Cancel</Btn>
            <Btn type="submit">Save</Btn>
          </div>
        </form>
      </Modal>}
  </>);
}