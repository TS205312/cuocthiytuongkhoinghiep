import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const dataPath = resolve(root, "database/cham_viet_destination_profiles_102.json");
const auditPath = resolve(root, "database/imports/openverse_image_gaps.json");
const data = JSON.parse(await readFile(dataPath, "utf8"));
const localDate = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const audit = JSON.parse(await readFile(auditPath, "utf8"));
const assetDir = resolve(root, "public/images/destinations");
await mkdir(assetDir, { recursive: true });
let applied = 0;
const excluded = new Set(["vn-16-d01"]);
for (const result of audit.results) {
  if (!result.pick || excluded.has(result.destination_id)) continue;
  const profile = data.destination_profiles.find((item) => item.id === result.destination_id);
  if (!profile || profile.image_urls.length) continue;
  let response = await fetch(result.pick.thumbnail, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!response.ok && result.pick.url) response = await fetch(result.pick.url, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!response.ok) { console.warn(`${profile.id}: image HTTP ${response.status}`); continue; }
  const bytes = Buffer.from(await response.arrayBuffer());
  let ext;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) ext = "jpg";
  else if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ext = "png";
  else if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") ext = "webp";
  if (!ext || bytes.length < 10_000) { console.warn(`${profile.id}: invalid thumbnail`); continue; }
  const asset = `/images/destinations/${profile.id}.${ext}`;
  await writeFile(resolve(root, "public", asset.slice(1)), bytes);
  const license = result.pick.license === "cc0" || result.pick.license === "pdm"
    ? result.pick.license.toUpperCase()
    : `CC ${result.pick.license.toUpperCase()} ${result.pick.license_version}`;
  profile.image_urls = [asset];
  profile.image_attributions = [{
    url: asset, copyright: result.pick.attribution,
    source: result.pick.foreign_landing_url, author: result.pick.creator,
    license_name: license, license_url: result.pick.license_url,
    image_role: "cover", alt_text: `${profile.name}, ${profile.province_name}, Việt Nam`,
    accessed_at: localDate(),
  }];
  result.applied_asset = asset;
  applied += 1;
  console.log(`${applied}: ${profile.id} · ${profile.name} · ${license}`);
}
await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
await writeFile(auditPath, `${JSON.stringify(audit, null, 2)}\n`, "utf8");
console.log(`Added ${applied} additional covers.`);
