import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const placesFile = resolve(root, "lib/data/index.ts");
const seedFile = resolve(root, "database/cham_viet_destination_profiles_102.json");
const assetRoot = resolve(root, "public/images/destinations");
const seed = JSON.parse(await readFile(seedFile, "utf8"));
let source = await readFile(placesFile, "utf8");
await mkdir(assetRoot, { recursive: true });

const newPhotos = [
  { id: "ho-hoan-kiem", query: "Hoan Kiem Lake Hanoi", match: /Hoan Kiem Lake - Hanoi/i },
  { id: "nha-tho-duc-ba", query: "Notre Dame Cathedral Ho Chi Minh City Vietnam", match: /Notre Dame Cathedral, Ho Chi Minh City, Vietnam \(/i },
  { id: "ben-thanh", query: "Ben Thanh Market Ho Chi Minh City", match: /Produce in Ben Thanh Market/i },
  { id: "ba-na-hills", query: "Ba Na Hills Golden Bridge Vietnam", match: /The Golden Bridge, Ba Na Hills, Vietnam/i },
  { id: "co-do-hoa-lu", query: "Hoa Lu Ancient Capital Ninh Binh Vietnam", match: /Main Gate, Hoa Lu/i },
];

async function licensedOpenversePhoto(item) {
  const endpoint = new URL("https://api.openverse.org/v1/images/");
  endpoint.search = new URLSearchParams({ q: item.query, license: "cc0,by,by-sa,pdm", page_size: "10" });
  const response = await fetch(endpoint, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!response.ok) throw new Error(`Openverse failed for ${item.id}: HTTP ${response.status}`);
  const candidates = (await response.json()).results;
  const photo = candidates.find((candidate) => item.match.test(candidate.title ?? "") && candidate.creator && candidate.license_url);
  if (!photo) throw new Error(`No exact image with a reusable license for ${item.id}`);
  let imageResponse = await fetch(photo.thumbnail, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!imageResponse.ok) imageResponse = await fetch(photo.url, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!imageResponse.ok) throw new Error(`Download failed for ${item.id}: HTTP ${imageResponse.status}`);
  const bytes = Buffer.from(await imageResponse.arrayBuffer());
  const ext = bytes[0] === 0xff && bytes[1] === 0xd8 ? "jpg" : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png" : null;
  if (!ext || bytes.length < 10_000) throw new Error(`Invalid file for ${item.id}`);
  const asset = `/images/destinations/legacy-${item.id}.${ext}`;
  await writeFile(resolve(root, "public", asset.slice(1)), bytes);
  const license = photo.license === "cc0" || photo.license === "pdm" ? photo.license.toUpperCase() : `CC ${photo.license.toUpperCase()} ${photo.license_version}`;
  return { asset, attribution: {
    copyright: photo.attribution, source: photo.foreign_landing_url, author: photo.creator,
    license_name: license, license_url: photo.license_url, image_role: "cover",
    alt_text: `${item.query.replace(/ Vietnam$/, "")}, Việt Nam`,
    accessed_at: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()),
  }, title: photo.title };
}

const bySeedName = new Map(seed.destination_profiles.map((profile) => [profile.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), profile]));
const mapping = {
  "conical-village": null,
  "bun-bo-hue": null,
  "silk-store": null,
  "ho-hoan-kiem": "openverse:ho-hoan-kiem",
  "van-mieu": "vn-01-d02",
  "ben-thanh": "openverse:ben-thanh",
  "nha-tho-duc-ba": "openverse:nha-tho-duc-ba",
  "pho-co-hoi-an": "vn-04-d01",
  "ba-na-hills": "openverse:ba-na-hills",
  "ngu-hanh-son": "vn-04-d03",
  "vinh-ha-long": "vn-08-d01",
  "sa-pa": "vn-19-d01",
  "cho-noi-cai-rang": "vn-06-d01",
  "da-lat": "vn-28-d01",
  "phu-quoc": "vn-34-d01",
  "co-do-hoa-lu": "openverse:co-do-hoa-lu",
  "phong-nha": "vn-24-d01",
};
const openverse = new Map();
for (const item of newPhotos) {
  const photo = await licensedOpenversePhoto(item);
  openverse.set(item.id, photo);
  console.log(`${item.id}: ${photo.title}`);
}

for (const [id, sourceId] of Object.entries(mapping)) {
  const entryStart = source.indexOf(`id: "${id}"`);
  if (entryStart < 0) throw new Error(`Place id not found: ${id}`);
  const entryEnd = source.indexOf("\n  },", entryStart);
  const block = source.slice(entryStart, entryEnd);
  let image = "";
  let attribution = null;
  if (sourceId?.startsWith("openverse:")) {
    const photo = openverse.get(sourceId.slice("openverse:".length));
    image = photo.asset;
    attribution = photo.attribution;
  } else if (sourceId) {
    const sourceProfile = seed.destination_profiles.find((profile) => profile.id === sourceId);
    if (!sourceProfile?.image_urls?.length || !sourceProfile.image_attributions?.length) throw new Error(`No licensed seed image for ${id} → ${sourceId}`);
    image = sourceProfile.image_urls[0];
    const { url, ...rest } = sourceProfile.image_attributions[0];
    attribution = rest;
  }
  const imageField = `image: ${JSON.stringify(image)},\n    image_attribution: ${attribution ? JSON.stringify(attribution) : "undefined"},`;
  const replaced = block.replace(/image:\s*(?:\n\s*)?"[^"]*",/, imageField);
  if (replaced === block) throw new Error(`Could not replace image for ${id}`);
  source = source.slice(0, entryStart) + replaced + source.slice(entryEnd);
  console.log(`${id}: ${image || "no verified image; fallback placeholder"}`);
}
await writeFile(placesFile, source, "utf8");
