import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const data = JSON.parse(await readFile(resolve(root, "database/cham_viet_destination_profiles_102.json"), "utf8"));
const commons = JSON.parse(await readFile(resolve(root, "database/imports/commons_image_research_results.json"), "utf8"));
const openverse = JSON.parse(await readFile(resolve(root, "database/imports/openverse_image_gaps.json"), "utf8"));
const corrections = JSON.parse(await readFile(resolve(root, "database/imports/openverse_image_corrections.json"), "utf8"));
const commonsById = new Map(commons.results.map((item) => [item.destination_id, item]));
const openverseById = new Map(openverse.results.map((item) => [item.destination_id, item]));
for (const item of corrections) openverseById.set(item.destination_id, { destination_id: item.destination_id, pick: item });
const esc = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
const headers = ["destination_id", "destination", "province", "profile_status", "image_status", "image_url", "source_page", "author", "license_name", "license_url", "accessed_at", "review_note"];
const rows = data.destination_profiles.map((profile) => {
  const attribution = profile.image_attributions?.[0];
  const source = attribution?.source ?? "";
  const c = commonsById.get(profile.id);
  const o = openverseById.get(profile.id);
  const note = attribution ? "" : c?.review_note ?? (o?.pick ? `Candidate not used after review: ${o.pick.title}` : "No exact licensed image verified; profile left without image.");
  return [profile.id, profile.name, profile.province_name, profile.data_status, attribution ? "license_checked_local_asset" : "missing", profile.image_urls[0] ?? "", source, attribution?.author ?? "", attribution?.license_name ?? "", attribution?.license_url ?? "", attribution?.accessed_at ?? "", note];
});
const csv = [headers, ...rows].map((row) => row.map(esc).join(",")).join("\r\n");
await writeFile(resolve(root, "database/imports/cham_viet_image_manifest_102_progress.csv"), `\ufeff${csv}\r\n`, "utf8");
console.log(`Wrote progress for ${rows.length} destinations; ${rows.filter((r) => r[4] === "license_checked_local_asset").length} have sourced images, ${rows.filter((r) => r[4] === "missing").length} remain missing.`);
