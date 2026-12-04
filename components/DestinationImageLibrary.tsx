"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { AdministrativeUnit, DestinationProfile } from "@/lib/data";

type Media = {
  image_id: string; destination_id: string; image_url: string; image_role: "cover" | "gallery";
  alt_text: string; source_url: string | null; author: string | null; license_name: string | null;
  license_url: string | null; attribution_text: string | null; review_status: string; position: number;
};
type ImageReference = { role: string; query: string; google_images_search: string; commons_search: string; openverse_search: string; direct_image_url: string | null; source_page: string | null; status: string };

export default function DestinationImageLibrary({ profiles, units, onToast }: {
  profiles: DestinationProfile[]; units: AdministrativeUnit[]; onToast: (message: string) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const [provinceId, setProvinceId] = useState("all");
  const [query, setQuery] = useState("");
  const [reviewFilter, setReviewFilter] = useState("all");
  const [imageStateFilter, setImageStateFilter] = useState("all");
  const [media, setMedia] = useState<Media[]>([]);
  const [allMedia, setAllMedia] = useState<Media[]>([]);
  const [references, setReferences] = useState<ImageReference[]>([]);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ imageRole: "cover", altText: "", sourceUrl: "", author: "", licenseName: "", licenseUrl: "" });
  const filteredProfiles = useMemo(() => profiles.filter((p) => {
    if (provinceId !== "all" && p.province_id !== provinceId) return false;
    if (!`${p.name} ${p.id}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())) return false;
    const items = allMedia.filter((m) => m.destination_id === p.id);
    if (imageStateFilter === "none" && (p.image_urls.length || items.some((m) => m.review_status === "approved"))) return false;
    if (imageStateFilter === "has" && !(p.image_urls.length || items.some((m) => m.review_status === "approved"))) return false;
    if (["approved", "pending_review"].includes(imageStateFilter) && !items.some((m) => m.review_status === imageStateFilter)) return false;
    return true;
  }), [profiles, provinceId, query, allMedia, imageStateFilter]);
  const totals = { destinations: profiles.length, covers: profiles.filter((p) => p.image_urls.length > 0).length, complete: profiles.filter((p) => p.image_urls.length >= 3).length, empty: profiles.filter((p) => p.image_urls.length === 0).length, pending: allMedia.filter((m) => m.review_status === "pending_review").length, approved: allMedia.filter((m) => m.review_status === "approved").length, rejected: allMedia.filter((m) => m.review_status === "rejected").length };

  useEffect(() => {
    void fetch("/api/admin/destination-media").then((res) => res.json()).then((data) => setAllMedia(data.media ?? [])).catch(() => undefined);
  }, []);

  async function loadMedia(id = destinationId) {
    if (!id) { setMedia([]); return; }
    const res = await fetch(`/api/admin/destination-media?destination_id=${encodeURIComponent(id)}`);
    const data = await res.json();
    if (res.ok) { setMedia(data.media ?? []); const allRes = await fetch("/api/admin/destination-media"); const allData = await allRes.json(); setAllMedia(allData.media ?? []); } else onToast(data.error ?? "Could not load images.");
  }
  async function loadReferences(id: string) {
    if (!id) { setReferences([]); return; }
    const res = await fetch(`/api/admin/destination-image-references?destination_id=${encodeURIComponent(id)}`);
    const data = await res.json(); setReferences(res.ok ? data.image_references ?? [] : []);
  }
  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!destinationId || !file) return onToast("Select a destination and image first.");
    setBusy(true);
    const fd = new FormData();
    fd.set("destinationId", destinationId); fd.set("file", file);
    for (const [key, value] of Object.entries(form)) fd.set(key, value);
    const res = await fetch("/api/admin/destination-media", { method: "POST", body: fd });
    const data = await res.json(); setBusy(false);
    if (!res.ok) return onToast(data.error ?? "Upload failed.");
    setFile(null); setForm((v) => ({ ...v, altText: "", sourceUrl: "", author: "", licenseName: "", licenseUrl: "" }));
    await loadMedia(); onToast(data.media.review_status === "pending_review" ? "Image uploaded and queued for rights review." : "Image uploaded; license information is incomplete, so it needs a license check.");
  }
  async function update(item: Media, patch: Record<string, unknown>) {
    const res = await fetch("/api/admin/destination-media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image_id: item.image_id, ...patch }) });
    const data = await res.json();
    if (!res.ok) return onToast(data.error ?? "Could not update image.");
    await loadMedia(); onToast("Image record updated.");
  }
  async function remove(item: Media) {
    if (!window.confirm("Delete this image and its storage object?")) return;
    const res = await fetch(`/api/admin/destination-media?image_id=${encodeURIComponent(item.image_id)}`, { method: "DELETE" });
    const data = await res.json(); if (!res.ok) return onToast(data.error ?? "Delete failed.");
    await loadMedia(); onToast("Image deleted.");
  }
  function exportCsv() {
    const rows = profiles.map((p) => [p.id, p.name, p.province_name, p.image_urls.length, p.image_urls.length >= 3 ? "complete" : p.image_urls.length ? "incomplete" : "no approved images"]);
    const csv = [ ["destination_id", "destination", "province", "approved_image_count", "completion"], ...rows ].map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" })); link.download = "cham-viet-destination-image-progress.csv"; link.click(); URL.revokeObjectURL(link.href);
  }
  return <section className="profile-panel" style={{ marginTop: 16 }}>
    <div className="section-head"><div><h3>Thư viện hình ảnh CHẠM VIỆT</h3><p className="subtle">Candidate links are research references. Uploaded images stay private to the public catalog until rights and destination match are reviewed.</p></div><button className="btn-outline" type="button" onClick={exportCsv}>Export progress CSV</button></div>
    <div className="dashboard-kpis" style={{ padding: 0, marginBottom: 14 }}>
      {[["Destinations", totals.destinations],["With cover", totals.covers],["3+ approved images", totals.complete],["No approved images", totals.empty],["Pending review", totals.pending],["Approved images", totals.approved],["Rejected images", totals.rejected]].map(([label, value]) => <div className="kpi" key={label}><small>{label}</small><strong>{value}</strong></div>)}
    </div>
    <div className="admin-filters"><input placeholder="Search destination" value={query} onChange={(e) => setQuery(e.target.value)} /><select value={provinceId} onChange={(e) => setProvinceId(e.target.value)}><option value="all">All provinces / cities</option>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select><select value={imageStateFilter} onChange={(e) => setImageStateFilter(e.target.value)}><option value="all">All image coverage</option><option value="has">Has approved images</option><option value="none">No approved images</option><option value="approved">Has image awaiting decision</option><option value="pending_review">Pending rights review</option></select><select value={destinationId} onChange={(e) => { setDestinationId(e.target.value); void loadMedia(e.target.value); void loadReferences(e.target.value); }}><option value="">Choose destination profile</option>{filteredProfiles.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.province_name} · {p.id}</option>)}</select><select value={reviewFilter} onChange={(e) => setReviewFilter(e.target.value)}><option value="all">All review states</option><option value="pending_review">Pending review</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="needs_license_check">Needs license check</option></select></div>
    {destinationId && <>
      <div className="admin-subform" style={{ marginTop: 12 }}><strong>Research references · {destinationId}</strong><p className="subtle">Search results and candidate image URLs need individual destination and license checks.</p>{references.map((reference, index) => <div key={`${reference.role}-${index}`} style={{ padding: "6px 0", borderBottom: "1px solid #eadfce" }}><b>{reference.role}</b> · {reference.query}<div className="admin-actions-row"><a className="btn-outline" href={reference.commons_search} target="_blank" rel="noreferrer">Wikimedia Commons</a><a className="btn-outline" href={reference.openverse_search} target="_blank" rel="noreferrer">Openverse</a><a className="btn-outline" href={reference.google_images_search} target="_blank" rel="noreferrer">Google Images</a>{reference.source_page && <a className="btn-outline" href={reference.source_page} target="_blank" rel="noreferrer">Candidate source page</a>}{reference.direct_image_url && <a className="btn-outline" href={reference.direct_image_url} target="_blank" rel="noreferrer">Unreviewed candidate URL</a>}</div></div>)}</div>
      <form onSubmit={upload} className="admin-subform" style={{ display: "grid", gap: 8, margin: "12px 0" }}>
        <h4>Add image for {profiles.find((p) => p.id === destinationId)?.name} <small>({destinationId})</small></h4>
        <div className="admin-grid-2"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /><select value={form.imageRole} onChange={(e) => setForm({ ...form, imageRole: e.target.value })}><option value="cover">Cover</option><option value="gallery">Gallery</option></select><input placeholder="Alt text" required value={form.altText} onChange={(e) => setForm({ ...form, altText: e.target.value })} /><input placeholder="Author / rights holder" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /><input placeholder="Source page URL" type="url" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} /><input placeholder="License name (e.g. CC BY 4.0)" value={form.licenseName} onChange={(e) => setForm({ ...form, licenseName: e.target.value })} /><input placeholder="License URL" type="url" value={form.licenseUrl} onChange={(e) => setForm({ ...form, licenseUrl: e.target.value })} /></div>
        <button className="btn-primary" disabled={busy} type="submit">{busy ? "Uploading…" : "Upload to review queue"}</button>
      </form>
      <div style={{ display: "grid", gap: 10 }}>{media.filter((m) => reviewFilter === "all" || m.review_status === reviewFilter).map((item) => <article className="admin-dest-card" key={item.image_id} style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 12 }}><Image src={item.image_url} alt={item.alt_text} width={240} height={180} unoptimized style={{ width: 120, height: 90, objectFit: "cover", borderRadius: 8 }} /><div><strong>{item.image_role} · {item.review_status}</strong><p className="subtle">{item.alt_text} · {item.attribution_text ?? "Attribution missing"}</p>{item.source_url && <a href={item.source_url} target="_blank" rel="noreferrer">Source page</a>} {item.license_url && <a href={item.license_url} target="_blank" rel="noreferrer">License</a>}<div className="admin-actions-row">{item.review_status !== "approved" && <button className="btn-primary" type="button" onClick={() => void update(item, { review_status: "approved" })} disabled={!item.source_url || !item.author || !item.license_name || !item.license_url}>Approve rights</button>}<button className="btn-outline" type="button" onClick={() => void update(item, { review_status: "needs_license_check" })}>Needs license check</button><button className="btn-outline" type="button" onClick={() => void update(item, { review_status: "rejected" })}>Reject</button><button className="btn-outline" type="button" onClick={() => void remove(item)}>Delete image</button></div></div></article>)}</div>
    </>}
  </section>;
}
