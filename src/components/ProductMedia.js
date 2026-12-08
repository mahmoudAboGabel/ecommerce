"use client";
// Media manager for an existing product. Talks to PUT /api/Product/UpdateProductMedia (UpdateProductMediaDto).
import { useState } from "react";
import { ExternalLink, Film, ImagePlus, Loader2, Star, Trash2, Undo2, Video, X } from "lucide-react";
import { ENDPOINTS, putFormData, imageUrl } from "@/app/Apiconfig";

const toItems = (arr, mainUrl) =>
  (Array.isArray(arr) ? arr : []).map((x) =>
    typeof x === "string"
      ? { id: null, url: x, isMain: !!mainUrl && x === mainUrl }
      : { id: x.id ?? x.imageId ?? x.videoId ?? null, url: x.url ?? x.imageUrl ?? x.videoUrl ?? x.vedioUrl ?? "", isMain: !!x.isMain });

// Accepts either [{id,url,isMain}] (preferred) or plain url strings (no ids -> read-only except adding).
export function readMedia(p) {
  return {
    images: toItems(p.images ?? p.productImages ?? p.imageUrl, p.mainImage),
    videos: toItems(p.videos ?? p.vedios ?? p.productVideos ?? p.vedioUrl, null),
  };
}

const isFile = (u) => /\.(mp4|webm|mov|m4v)$/i.test(u);
const btn = "inline-flex items-center gap-1 rounded-md border border-[#e1e1d8] bg-white px-2 py-1 text-[11px] font-medium hover:bg-gray-50 disabled:opacity-50";

export default function ProductMedia({ product, onSaved }) {
  const { images, videos } = readMedia(product);
  const [delImg, setDelImg] = useState([]), [delVid, setDelVid] = useState([]);
  const [mainImg, setMainImg] = useState(null), [mainVid, setMainVid] = useState(null);
  const [newImg, setNewImg] = useState([]), [newVid, setNewVid] = useState([]);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [ok, setOk] = useState("");

  const needIds = [...images, ...videos].some((m) => m.id == null);
  const toggle = (set) => (id) => set((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleImg = toggle(setDelImg), toggleVid = toggle(setDelVid);
  const changed = delImg.length || delVid.length || mainImg != null || mainVid != null || newImg.length || newVid.length;

  const effMain = (items, picked) => picked ?? items.find((m) => m.isMain)?.id ?? null;
  const curImg = effMain(images, mainImg), curVid = effMain(videos, mainVid);

  async function save() {
    setErr(""); setOk(""); setBusy(true);
    const fd = new FormData();
    fd.append("ProductId", product.id);
    newImg.forEach((f) => fd.append("ImageFiles", f));
    newVid.forEach((f) => fd.append("VideoFiles", f));
    delImg.forEach((id) => fd.append("ImageIdsToDelete", id));
    delVid.forEach((id) => fd.append("VideoIdsToDelete", id));
    if (mainImg != null) fd.append("MainImageId", mainImg);
    if (mainVid != null) fd.append("MainVideoId", mainVid);
    try {
      await putFormData(ENDPOINTS.productMedia, fd);
      setDelImg([]); setDelVid([]); setMainImg(null); setMainVid(null); setNewImg([]); setNewVid([]);
      setOk("Media updated.");
      onSaved?.();
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }

  const pickFiles = (set) => (e) => { set((s) => [...s, ...e.target.files]); e.target.value = ""; };
  const Pending = ({ files, set }) => files.length > 0 && (
    <div className="mt-2 flex flex-wrap gap-2">
      {files.map((f, i) => (
        <span key={i} className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-800">
          {f.name}<button type="button" aria-label="Remove file" onClick={() => set((s) => s.filter((_, j) => j !== i))}><X size={12} /></button>
        </span>))}
    </div>);

  return (
    <div className="space-y-5">
      {needIds && (
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          The API didn’t return media ids for this product, so delete / set-main are disabled. Adding new files still works.
        </p>)}

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-sm font-semibold">Images <span className="font-normal text-gray-500">({images.length})</span></h4>
          <label className={`${btn} cursor-pointer`}><ImagePlus size={13} />Add images
            <input type="file" multiple accept="image/*" hidden onChange={pickFiles(setNewImg)} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((m, i) => {
            const removed = delImg.includes(m.id), main = !removed && m.id != null && m.id === curImg;
            return (
              <div key={m.id ?? m.url + i} className={`overflow-hidden rounded-lg border bg-white ${main ? "border-[#14532d]" : "border-[#e1e1d8]"} ${removed ? "opacity-50" : ""}`}>
                <div className="relative">
                  {imageUrl(m.url) ? <img src={imageUrl(m.url)} alt="" className="h-28 w-full object-cover" /> : <div className="h-28 bg-gray-100" />}
                  {main && <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded bg-[#14532d] px-1.5 py-0.5 text-[10px] font-semibold text-white"><Star size={10} />Main</span>}
                  {removed && <span className="absolute inset-0 grid place-items-center bg-white/60 text-xs font-semibold text-rose-700">Will be deleted</span>}
                </div>
                <div className="flex gap-1.5 p-2">
                  {!main && !removed && <button type="button" className={btn} disabled={m.id == null || busy} onClick={() => setMainImg(m.id)}><Star size={12} />Set main</button>}
                  <button type="button" className={`${btn} ms-auto ${removed ? "" : "text-rose-700"}`} disabled={m.id == null || busy}
                    onClick={() => { toggleImg(m.id); if (mainImg === m.id) setMainImg(null); }}>
                    {removed ? <><Undo2 size={12} />Undo</> : <Trash2 size={12} />}
                  </button>
                </div>
              </div>);
          })}
          {!images.length && <p className="col-span-full text-sm text-gray-500">No images yet.</p>}
        </div>
        <Pending files={newImg} set={setNewImg} />
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-sm font-semibold">Videos <span className="font-normal text-gray-500">({videos.length})</span></h4>
          <label className={`${btn} cursor-pointer`}><Video size={13} />Add videos
            <input type="file" multiple accept="video/*" hidden onChange={pickFiles(setNewVid)} /></label>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {videos.map((m, i) => {
            const removed = delVid.includes(m.id), main = !removed && m.id != null && m.id === curVid;
            return (
              <div key={m.id ?? m.url + i} className={`overflow-hidden rounded-lg border bg-white ${main ? "border-[#14532d]" : "border-[#e1e1d8]"} ${removed ? "opacity-50" : ""}`}>
                <div className="relative">
                  {isFile(m.url)
                    ? <video src={imageUrl(m.url)} muted preload="metadata" controls className="h-28 w-full bg-black object-cover" />
                    : <a href={m.url} target="_blank" rel="noreferrer" className="grid h-28 place-items-center bg-gray-100 text-xs text-gray-600"><span className="flex items-center gap-1"><Film size={16} />Open video<ExternalLink size={12} /></span></a>}
                  {main && <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded bg-[#14532d] px-1.5 py-0.5 text-[10px] font-semibold text-white"><Star size={10} />Main</span>}
                </div>
                <div className="flex gap-1.5 p-2">
                  {!main && !removed && <button type="button" className={btn} disabled={m.id == null || busy} onClick={() => setMainVid(m.id)}><Star size={12} />Set main</button>}
                  <button type="button" className={`${btn} ms-auto ${removed ? "" : "text-rose-700"}`} disabled={m.id == null || busy}
                    onClick={() => { toggleVid(m.id); if (mainVid === m.id) setMainVid(null); }}>
                    {removed ? <><Undo2 size={12} />Undo</> : <Trash2 size={12} />}
                  </button>
                </div>
              </div>);
          })}
          {!videos.length && <p className="col-span-full text-sm text-gray-500">No videos yet.</p>}
        </div>
        <Pending files={newVid} set={setNewVid} />
      </section>

      {err && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
      {ok && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{ok}</p>}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">Customer reviews: {product.reviewsCount ?? 0} · Average rating: {product.averageRating ?? 0} / 5</p>
        <button type="button" onClick={save} disabled={!changed || busy}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#0d3b26] px-4 text-sm font-semibold text-[#0d3b26] hover:bg-emerald-50 disabled:opacity-40">
          {busy && <Loader2 size={14} className="animate-spin" />}Apply media changes
        </button>
      </div>
    </div>);
}