"use client";
import { useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { ENDPOINTS, getJSON, postJSON, putJSON, postFormData, putFormData, deleteRequest, qs, slugify } from "../Apiconfig";
import { mock } from "@/lib/data";
import { Btn, Card, Input, Notice, PageHeader, Switch, Table, useApi } from "@/components/ui";

// Per-resource config: list/create/update/delete shapes follow the backend contract.
const RES = {
  Brands: { url: ENDPOINTS.brands, mock: mock.brands, slug: true, form: true, del: (r) => `${ENDPOINTS.brands}/${r.id}`, upd: () => ENDPOINTS.brands },
  Categories: { url: ENDPOINTS.categories, mock: mock.categories, slug: true, upd: (r) => `${ENDPOINTS.categories}/${r.id}`,
    del: (r) => ENDPOINTS.categories + qs({ Id: r.id, ExistProduct: false, ExistSubCategory: false, ExistdeleteSubcat: false }) },
  SubCategories: { url: ENDPOINTS.subCategories, mock: mock.subCategories, slug: true, upd: () => ENDPOINTS.subCategoryActive, del: (r) => `${ENDPOINTS.subCategories}/${r.id}` },
  Sizes: { url: ENDPOINTS.sizes, mock: mock.sizes, upd: (r) => `${ENDPOINTS.sizes}/${r.id}`, del: (r) => `${ENDPOINTS.sizes}/${r.id}` },
  Colors: { url: ENDPOINTS.colors, mock: mock.colors, upd: (r) => `${ENDPOINTS.colors}/${r.id}`, del: (r) => `${ENDPOINTS.colors}/${r.id}` },
  Cities: { url: ENDPOINTS.cities, mock: mock.cities, upd: (r) => `${ENDPOINTS.cities}/${r.id}`, del: (r) => `${ENDPOINTS.cities}/${r.id}?Exist=false` },
};

function Section({ name, cfg }) {
  const { list, offline, reload } = useApi(() => getJSON(cfg.url), cfg.mock, [name]);
  const [form, setForm] = useState({ name: "", slug: "", description: "" }), [editId, setEditId] = useState(null), [err, setErr] = useState("");
  const slug = form.slug || slugify(form.name);

  async function save(e) {
    e.preventDefault(); 
    setErr("");
    try {
      const body = { Name: form.name, name: form.name, Slug: slug, slug, Description: form.description, IsActive: true, ...(editId ? { Id: editId, id: editId } : {}) };
      if (cfg.form) 
        { 
          const fd = new FormData(); 
          Object.entries({ Name: form.name, Description: form.description, Slug: slug, IsActive: true, ...(editId ? { Id: editId } : {}) }).forEach(([k, v]) => fd.append(k, v)); 
          if (form.file) 
            fd.append("ImageFile", form.file); 
          editId ? await putFormData(cfg.upd(), fd) : await postFormData(cfg.url, fd); 
        }
      else editId ? await putJSON(cfg.upd({ id: editId }), body) : 
      await postJSON(cfg.url, body);
      setForm({ name: "", slug: "", description: "" }); 
      setEditId(null); 
      reload();
    } catch (x) { setErr(x.message); }
  }
  async function del(r) { if (!confirm(`Delete ${r.name}? Linked products/subcategories may block this.`)) return; try { await deleteRequest(cfg.del(r)); reload(); } catch (x) { setErr(x.message); } }

  return (<Card className="mt-4"><Notice offline={offline} error={err} />
    <form onSubmit={save} className="flex flex-wrap gap-3 p-5">
      <Input className="max-w-56" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      {cfg.slug && <Input className="max-w-56" placeholder={`Slug: ${slugify(form.name) || "auto"}`} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />}
      {cfg.form && <Input className="max-w-56" type="file" accept="image/*" onChange={(e) => setForm({ ...form, file: e.target.files[0] })} />}
      <Btn type="submit">
        <Plus size={16} />
          {editId ? "Update" : "Add"}
      </Btn>
    </form>
    <Table cols={["Name", ...(cfg.slug ? ["Slug"] : []),"Description", "Actions" ]}>{list.map((r) => (
      <tr key={r.id}>
        <td className="px-4 py-3">{r.name}</td>
        {cfg.slug && <td className="px-4 text-gray-500">{r.slug}</td>}
        <td className="px-4 text-gray-500">{r.description}</td>
        <td className="px-4">
      <div className="flex gap-3">
        <button onClick={()=> { setEditId(r.id); setForm({ name: r.name, slug: r.slug || "",
          description: r.description || "" }); }}>
          <Pencil size={16} />
        </button>
        <button onClick={()=> del(r)}>
          <Trash2 size={16} />
        </button>
      </div>
    </td>
  </tr>))}</Table>
</Card>);
}

export default function Settings() {
  const [tab, setTab] = useState("Brands");
  return (<>
    <PageHeader title="Settings" subtitle="Manage brands, categories, sizes, colors and shipping cities." />
    <div className="flex flex-wrap gap-2">{Object.keys(RES).map((t) => <Btn key={t} variant={tab === t ? "primary" : "ghost"} onClick={() => setTab(t)}>{t}</Btn>)}</div>
    <Section key={tab} name={tab} cfg={RES[tab]} />
  </>);
}