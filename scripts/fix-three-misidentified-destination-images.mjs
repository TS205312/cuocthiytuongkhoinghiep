import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const dataPath = resolve(root, "database/cham_viet_destination_profiles_102.json");
const auditPath = resolve(root, "database/imports/openverse_image_corrections.json");
const data = JSON.parse(await readFile(dataPath, "utf8"));
const localDate = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const fixes = [
  { id: "vn-05-d02", query: "Cu Chi tunnels entrance Vietnam", match: /tunnel entrance/i },
  { id: "vn-28-d01", query: "Dalat market Vietnam", match: /dalat market/i },
  { id: "vn-08-d03", query: "Co To island beach Vietnam", match: /sunset at co to island/i },
];
const audit = [];
await mkdir(resolve(root, "public/images/destinations"), { recursive: true });
for (const fix of fixes) {
  const profile = data.destination_profiles.find((item) => item.id === fix.id);
  const url = new URL("https://api.openverse.org/v1/images/");
  url.search = new URLSearchParams({ q: fix.query, license: "cc0,by,by-sa,pdm", page_size: "10" });
  const response = await fetch(url, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!response.ok) throw new Error(`Openverse search failed for ${fix.id}: ${response.status}`);
  const payload = await response.json();
  const candidate = payload.results.find((item) => fix.match.test(item.title ?? "") && item.creator && item.license_url);
  if (!candidate) throw new Error(`No exact licensed candidate for ${fix.id}`);
  let imageResponse = await fetch(candidate.thumbnail, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!imageResponse.ok) imageResponse = await fetch(candidate.url, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!imageResponse.ok) throw new Error(`Image download failed for ${fix.id}: ${imageResponse.status}`);
  const bytes = Buffer.from(await imageResponse.arrayBuffer());
  const ext = bytes[0] === 0xff && bytes[1] === 0xd8 ? "jpg" : bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? "png" : null;
  if (!ext || bytes.length < 10_000) throw new Error(`Invalid image file for ${fix.id}`);
  const asset = `/images/destinations/${fix.id}.${ext}`;
  await writeFile(resolve(root, "public", asset.slice(1)), bytes);
  const license = candidate.license === "cc0" || candidate.license === "pdm" ? candidate.license.toUpperCase() : `CC ${candidate.license.toUpperCase()} ${candidate.license_version}`;
  profile.image_urls = [asset];
  profile.image_attributions = [{ url: asset, copyright: candidate.attribution, source: candidate.foreign_landing_url, author: candidate.creator, license_name: license, license_url: candidate.license_url, image_role: "cover", alt_text: `${profile.name}, ${profile.province_name}, Việt Nam`, accessed_at: localDate() }];
  audit.push({ destination_id: fix.id, title: candidate.title, creator: candidate.creator, license, license_url: candidate.license_url, source: candidate.foreign_landing_url, asset });
  console.log(`${fix.id}: ${candidate.title} (${license})`);
}
await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
await writeFile(auditPath, `${JSON.stringify(audit, null, 2)}\n`, "utf8");
