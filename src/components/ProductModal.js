"use client";
// Add / Edit product modal. Field names match the backend Add_UpdateProductDto exactly.
import { useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { ENDPOINTS, getJSON, postFormData, putFormData, qs, slugify, imageUrl } from "@/app/Apiconfig";
import { mock } from "@/lib/data";
import ProductMedia from "./ProductMedia";
import { useApi } from "./ui";

const field = "h-11 w-full rounded-lg border border-[#e1e1d8] bg-[#f7f7f1] px-3 text-sm text-[#0b1f15] outline-none focus:border-[#14532d] disabled:opacity-60";
const label = "mb-1.5 block text-xs font-semibold text-[#0b1f15]";

const byName = (list, name) => list.find((x) => x.name?.toLowerCase() === String(name ?? "").toLowerCase())?.id;
// Keep an id only if it really exists in the list (e.g. the brand wasn't deleted).
const pick = (id, list) => (id !== "" && id != null && list.some((x) => String(x.id) === String(id)) ? String(id) : "");
const unwrap = (d) => (d && typeof d === "object" ? d.value ?? d.data ?? d : null);

function Row({ id, text, children }) {
  return (<div><label htmlFor={id} className={label}>{text}</label>{children}</div>);
}
// Module-level on purpose: a component defined inside another one is remounted on every render.
function SelectField({ id, text, value, onChange, items, disabled }) {
  return (
    <Row id={id} text={text}>
      <select id={id} value={value} onChange={onChange} disabled={disabled} className={field}>
        <option value="">Select…</option>
        {items.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </Row>);
}

export default function ProductModal({ product = {}, onClose, onSaved, onMediaSaved, onDelete }) {
  const isEdit = !!product.id;
  const brands = useApi(() => getJSON(ENDPOINTS.brands), mock.brands, []);
  const colors = useApi(() => getJSON(ENDPOINTS.colors), mock.colors, []);
  const sizes = useApi(() => getJSON(ENDPOINTS.sizes), mock.sizes, []);
  const cats = useApi(() => getJSON(ENDPOINTS.categories), mock.categories, []);
  const subs = useApi(() => getJSON(ENDPOINTS.subCategories), mock.subCategories, []);
  // The list rows may not carry every id; the detail endpoint (GET /api/Product/{slug}) usually does.
  const detail = useApi(() => (isEdit && product.slug ? getJSON(`${ENDPOINTS.products}/${encodeURIComponent(product.slug)}`) : Promise.resolve(null)), null, [product.id]);
  const p = { ...product, ...(unwrap(detail.data) || {}) };

  // `form` holds only what the user changed; everything else falls back to the product being edited.
  const [form, setForm] = useState({});
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));

  const v = (k, init = "") => form[k] ?? init ?? "";
  const pname = product.productName ?? product.name;
  const name = v("name", pname);
  const slug = form.slug ?? (isEdit ? p.slug ?? "" : slugify(name));
  const price = v("price", p.price);
  const purchase = v("purchasePrice", p.purchasePrice);
  const stock = v("stock", p.stockQuantity);
  const brandId = pick(v("brandId", p.brandId ?? byName(brands.list, p.brandName)), brands.list);
  const colorId = pick(v("colorId", p.colorId ?? byName(colors.list, p.colorName)), colors.list);
  const sizeId = pick(v("sizeId", p.sizeId ?? byName(sizes.list, p.sizeName)), sizes.list);
  const categoryId = pick(v("categoryId", p.categoryId ?? byName(cats.list, p.categoryName)), cats.list);
  const subOptions = subs.list.filter((s) => !s.categoryId || String(s.categoryId) === String(categoryId));
  const subCategoryId = pick(v("subCategoryId", p.subCategoryId ?? byName(subs.list, p.subcategoryName)), subOptions);

  const missing = [
    !String(name).trim() && "Product name",
    !(Number(price) > 0) && "Price",
    !sizeId && "Size", !brandId && "Brand", !colorId && "Color", !categoryId && "Category", !subCategoryId && "Subcategory",
  ].filter(Boolean);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (missing.length) { setErr(`Please fill: ${missing.join(", ")}`); return; }
    setErr(""); setBusy(true);
    const fd = new FormData();
    fd.append("Name", String(name).trim());
    fd.append("Description", v("description", p.description));
    fd.append("Slug", slug || slugify(name));
    fd.append("Price", price);
    fd.append("PurchasePrice", purchase || 0);
    fd.append("StockQuantity", stock || 0);
    fd.append("SizeId", sizeId);
    fd.append("ColorId", colorId);
    fd.append("BrandId", brandId);
    fd.append("CategoryId", categoryId);
    fd.append("SubCategoryId", subCategoryId);
    if (!isEdit) { // UpdateProductAsync ignores files; media on existing products goes through UpdateProductMedia
      images.forEach((f) => fd.append("ImageFiles", f));
      videos.forEach((f) => fd.append("VideoFiles", f));
    }
    try {
      if (isEdit) await putFormData(ENDPOINTS.products + qs({ Id: product.id }), fd);
      else await postFormData(ENDPOINTS.products, fd);
      onSaved?.();
    } catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => !busy && onClose()}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-[#fafaf5] p-6 shadow-xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0b1f15]">{isEdit ? "Product details" : "Add product"}</h2>
            <p className="mt-0.5 text-sm text-gray-500">{isEdit ? p.slug ?? "" : "Manage your clothing and footwear assortment."}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {err && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Row id="p-name" text="Product name"><input id="p-name" className={field} value={name} onChange={set("name")} disabled={busy} required /></Row>
          <Row id="p-slug" text="Slug"><input id="p-slug" className={field} value={slug} onChange={set("slug")} placeholder="auto from name" disabled={busy} /></Row>
          <Row id="p-price" text="Price"><input id="p-price" type="number" step="0.01" min="0" className={field} value={price} onChange={set("price")} disabled={busy} required /></Row>
          <Row id="p-purchase" text="Purchase price"><input id="p-purchase" type="number" step="0.01" min="0" className={field} value={purchase} onChange={set("purchasePrice")} disabled={busy} /></Row>
          <Row id="p-stock" text="Stock quantity"><input id="p-stock" type="number" min="0" className={field} value={stock} onChange={set("stock")} disabled={busy} /></Row>
          <SelectField id="p-size" text="Size" value={sizeId} onChange={set("sizeId")} items={sizes.list} disabled={busy} />
          <SelectField id="p-brand" text="Brand" value={brandId} onChange={set("brandId")} items={brands.list} disabled={busy} />
          <SelectField id="p-color" text="Color" value={colorId} onChange={set("colorId")} items={colors.list} disabled={busy} />
          <SelectField id="p-cat" text="Category" value={categoryId} disabled={busy} items={cats.list}
            onChange={(e) => setForm((s) => ({ ...s, categoryId: e.target.value, subCategoryId: "" }))} />
          <SelectField id="p-sub" text="Subcategory" value={subCategoryId} onChange={set("subCategoryId")} items={subOptions} disabled={busy} />
        </div>

        <div className="mt-4">
          <Row id="p-desc" text="Description">
            <textarea id="p-desc" rows={3} className={`${field} h-auto py-2`} value={v("description", p.description)} onChange={set("description")} disabled={busy} />
          </Row>
        </div>

        <div className="mt-5 border-t border-[#e1e1d8] pt-4">
          <div className="mb-2 flex justify-between text-sm font-semibold"><span>Media &amp; reviews</span></div>
          {isEdit ? (
            <ProductMedia product={p} onSaved={() => { detail.reload(); onMediaSaved?.(); }} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Row id="p-img" text="Images"><input id="p-img" type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className={`${field} py-2`} /></Row>
              <Row id="p-vid" text="Videos (optional)"><input id="p-vid" type="file" multiple accept="video/*" onChange={(e) => setVideos([...e.target.files])} className={`${field} py-2`} /></Row>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {isEdit ? (
            <button type="button" onClick={onDelete} disabled={busy} className="inline-flex items-center gap-2 text-sm font-medium text-rose-700 disabled:opacity-60">
              <Trash2 size={16} />Delete
            </button>) : <span />}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} disabled={busy} className="h-10 rounded-lg border border-[#e1e1d8] bg-white px-5 text-sm font-medium">Cancel</button>
            <button type="submit" disabled={busy}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0d3b26] px-5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-50">
              {busy && <Loader2 size={15} className="animate-spin" />}Save changes
            </button>
          </div>
        </div>
      </form>
    </div>);
}