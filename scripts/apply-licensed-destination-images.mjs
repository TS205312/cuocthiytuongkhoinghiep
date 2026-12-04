import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const auditPath = resolve(root, "database/imports/commons_image_research_results.json");
const dataPath = resolve(root, "database/cham_viet_destination_profiles_102.json");
const assetDir = resolve(root, "public/images/destinations");
const audit = JSON.parse(await readFile(auditPath, "utf8"));
const dataset = JSON.parse(await readFile(dataPath, "utf8"));
const localDate = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
// These candidate file names describe a different place or only a neighboring site.
const reject = new Map([
  ["vn-08-d03", "Commons candidate was a Lynk & Co car, not Cô Tô."],
  ["vn-16-d01", "The candidate showed an unspecified point between Sơn La and Mộc Châu."],
  ["vn-22-d01", "Commons candidate was Tạ Hiện Street in Hà Nội, not Phố Hiến."],
  ["vn-28-d03", "Commons candidate was a fan company named An Phú Quý, not Phú Quý Island."],
  ["vn-29-d01", "Candidate depicted an annual hunting ceremony; excluded as an unsuitable and unverified destination image."],
  ["vn-33-d01", "Only a map illustration was found; no licensed destination photograph was verified."],
  ["vn-32-d03", "Commons file was mislabeled as the Cái Bè floating market; the downloaded image shows a close-up of stones, so it was removed."],
]);
const selected = audit.results.filter((result) => result.pick && !reject.has(result.destination_id));
const pageIds = selected.map((result) => result.pick.pageid);
if (new Set(pageIds).size !== pageIds.length) throw new Error("A Commons file was selected for more than one destination.");
await mkdir(assetDir, { recursive: true });
let downloaded = 0;
const failed = [];
for (const result of selected) {
  const profile = dataset.destination_profiles.find((item) => item.id === result.destination_id);
  const response = await fetch(result.pick.thumburl, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!response.ok) { failed.push(`${result.destination_id}: HTTP ${response.status}`); continue; }
  const bytes = Buffer.from(await response.arrayBuffer());
  let ext;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) ext = "jpg";
  else if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ext = "png";
  else if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") ext = "webp";
  if (!ext || bytes.length < 10_000) { failed.push(`${result.destination_id}: unsupported or invalid thumbnail`); continue; }
  const asset = `/images/destinations/${result.destination_id}.${ext}`;
  await writeFile(resolve(root, "public", asset.slice(1)), bytes);
  profile.image_urls = [asset];
  profile.image_attributions = [{
    url: asset,
    copyright: result.pick.credit || `${result.pick.author} (${result.pick.license})`,
    source: result.pick.descriptionurl,
    author: result.pick.author,
    license_name: result.pick.license,
    license_url: result.pick.licenseUrl,
    image_role: "cover",
    alt_text: `${profile.name}, ${profile.province_name}, Việt Nam`,
    accessed_at: localDate(),
  }];
  result.applied_asset = asset;
  downloaded += 1;
  console.log(`${downloaded}: ${result.destination_id} ${asset} · ${result.pick.license}`);
}
for (const result of audit.results) {
  if (reject.has(result.destination_id)) {
    result.pick = null;
    result.review_note = reject.get(result.destination_id);
    const profile = dataset.destination_profiles.find((item) => item.id === result.destination_id);
    if (profile) { profile.image_urls = []; profile.image_attributions = []; }
  }
}
const appliedIds = new Set(dataset.destination_profiles.filter((item) => item.image_urls.length).map((item) => item.id));
const missing = dataset.destination_profiles.filter((item) => !appliedIds.has(item.id)).map((item) => item.id);
await writeFile(dataPath, `${JSON.stringify(dataset, null, 2)}\n`, "utf8");
await writeFile(auditPath, `${JSON.stringify(audit, null, 2)}\n`, "utf8");
console.log(`Applied ${downloaded} licensed covers. Still missing ${missing.length}: ${missing.join(", ")}`);
if (failed.length) console.warn(failed.join("\n"));
