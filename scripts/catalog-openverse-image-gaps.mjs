import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const data = JSON.parse(await readFile(resolve(root, "database/cham_viet_destination_profiles_102.json"), "utf8"));
const auditPath = resolve(root, "database/imports/openverse_image_gaps.json");
const aliases = {
  "vn-05-d01": "Independence Palace Reunification Palace Ho Chi Minh City",
  "vn-06-d03": "Con Son orchard Can Tho Vietnam",
  "vn-08-d03": "Co To Island Vietnam",
  "vn-09-d03": "Tay Yen Tu pagoda Bac Giang",
  "vn-10-d03": "Pac Bo historical site Cao Bang",
  "vn-11-d01": "Dien Bien Phu battlefield Vietnam",
  "vn-11-d02": "Pha Din Pass Dien Bien",
  "vn-11-d03": "Pa Khoang Lake Dien Bien",
  "vn-12-d01": "Dong Loc Junction memorial Ha Tinh",
  "vn-12-d02": "Thien Cam Beach Ha Tinh",
  "vn-12-d03": "Ke Go Lake Ha Tinh",
  "vn-13-d01": "Pu Ta Leng mountain Lai Chau",
  "vn-13-d02": "Sin Ho plateau Lai Chau",
  "vn-13-d03": "Pusamcap caves Lai Chau",
  "vn-16-d01": "Moc Chau plateau Vietnam",
  "vn-17-d02": "Pu Luong nature reserve Thanh Hoa",
  "vn-18-d03": "Na Hang Lake Tuyen Quang",
  "vn-22-d01": "Pho Hien historic site Hung Yen",
  "vn-22-d02": "Keo Pagoda Thai Binh Vietnam",
  "vn-22-d03": "Dong Chau Beach Thai Binh Vietnam",
  "vn-24-d03": "Hien Luong Bridge Ben Hai River",
  "vn-25-d02": "Sa Huynh Beach Quang Ngai",
  "vn-28-d03": "Phu Quy Island Vietnam",
  "vn-29-d01": "Buon Don village Dak Lak Vietnam",
  "vn-30-d03": "Dau Tieng Lake Vietnam",
  "vn-31-d01": "An Binh island Vinh Long Vietnam",
  "vn-31-d03": "Con Phung Island Ben Tre",
  "vn-32-d02": "Sa Dec flower village Vietnam",
  "vn-32-d03": "Cai Be floating market Vietnam",
  "vn-33-d01": "Cape Ca Mau Vietnam landmark",
  "vn-33-d02": "U Minh Ha National Park Ca Mau",
};
const stop = new Set("vietnam province city island islands national park mountain mountains lake river temple pagoda village beach waterfall falls cave bay complex site the of and at in to khu quan dao quoc gia thac quan the di tich danh thang du lich viet nam nature reserve historical memorial floating market".split(/\s+/));
const normalize = (text) => text.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
const words = (text) => normalize(text).split(/\s+/).filter((word) => word.length > 1 && !stop.has(word));
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const profiles = data.destination_profiles.filter((profile) => profile.image_urls.length === 0);
const results = [];
for (const [i, profile] of profiles.entries()) {
  const query = aliases[profile.id] ?? `${profile.name} ${profile.province_name} Vietnam`;
  const url = new URL("https://api.openverse.org/v1/images/");
  url.search = new URLSearchParams({ q: query, license: "cc0,by,by-sa,pdm", page_size: "10" });
  let response;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    response = await fetch(url, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
    if (response.status !== 429) break;
    await pause([5000, 10000, 20000, 30000][attempt]);
  }
  let entries = [];
  if (response.ok) {
    const payload = await response.json();
    const dest = new Set(words(profile.name));
    const alias = words(query);
    entries = payload.results.map((item) => {
      const title = new Set(words(item.title ?? ""));
      const matchedDest = [...dest].filter((word) => title.has(word)).length;
      const matchedAlias = alias.filter((word) => title.has(word)).length;
      const score = Math.max(dest.size ? matchedDest / dest.size : 0, alias.length ? matchedAlias / alias.length : 0);
      return { id: item.id, title: item.title, creator: item.creator, creator_url: item.creator_url, license: item.license, license_version: item.license_version, license_url: item.license_url, attribution: item.attribution, thumbnail: item.thumbnail, url: item.url, source: item.source, foreign_landing_url: item.foreign_landing_url, width: item.width, height: item.height, score, matchedDest, matchedAlias };
    }).filter((item) => Math.max(item.matchedDest, item.matchedAlias) >= 2 && item.score >= 0.45 && item.creator && item.license_url)
      .sort((a, b) => b.score - a.score || (b.width * b.height) - (a.width * a.height));
  }
  const excluded = (item) => {
    const title = normalize(item.title);
    if (profile.id === "vn-22-d01" && title.includes("ta hien")) return true;
    if (profile.id === "vn-28-d03" && /fan|company|cong ty|quat/.test(title)) return true;
    if (profile.id === "vn-29-d01" && /hunt|hunting/.test(title)) return true;
    if (profile.id === "vn-32-d03" && /stone|rock|gravel/.test(title)) return true;
    return false;
  };
  const pick = entries.find((item) => !excluded(item)) ?? null;
  results.push({ destination_id: profile.id, destination: profile.name, query, pick, candidates: entries.slice(0, 5) });
  await writeFile(auditPath, `${JSON.stringify({ source: "Openverse API", researched_at: new Date().toISOString(), results }, null, 2)}\n`, "utf8");
  console.log(`${i + 1}/${profiles.length} ${profile.id} ${pick ? `${pick.title} (${pick.license} ${pick.license_version})` : "NO HIGH-CONFIDENCE MATCH"}`);
  await pause(750);
}
