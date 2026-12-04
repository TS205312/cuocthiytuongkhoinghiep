import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const dataPath = resolve(root, "database/cham_viet_destination_profiles_102.json");
const auditPath = resolve(root, "database/imports/commons_image_research_results.json");
const assetDir = resolve(root, "public/images/destinations");
const data = JSON.parse(await readFile(dataPath, "utf8"));
const aliases = {
  "vn-01-d01": ["Hanoi Old Quarter"],
  "vn-01-d02": ["Temple of Literature Hanoi"],
  "vn-01-d03": ["Bat Trang pottery village"],
  "vn-02-d01": ["Cat Ba Island"],
  "vn-02-d03": ["Con Son Kiep Bac"],
  "vn-03-d01": ["Imperial City of Hue"],
  "vn-03-d02": ["Tomb of Tu Duc Hue", "Tomb of Khai Dinh Hue"],
  "vn-03-d03": ["Thien Mu Pagoda"],
  "vn-04-d01": ["Hoi An Ancient Town"],
  "vn-04-d02": ["My Son Sanctuary Vietnam"],
  "vn-04-d03": ["Marble Mountains Da Nang"],
  "vn-05-d01": ["Independence Palace Ho Chi Minh City"],
  "vn-05-d02": ["Cu Chi Tunnels"],
  "vn-06-d01": ["Cai Rang floating market"],
  "vn-07-d01": ["Cat Tien National Park"],
  "vn-08-d01": ["Ha Long Bay"],
  "vn-08-d02": ["Yen Tu Mountain Vietnam"],
  "vn-09-d01": ["Quan Ho folk songs Bac Ninh"],
  "vn-10-d01": ["Ban Gioc Waterfall"],
  "vn-10-d02": ["Nguom Ngao Cave"],
  "vn-10-d03": ["Pac Bo historical site"],
  "vn-11-d01": ["Dien Bien Phu battlefield"],
  "vn-12-d01": ["Dong Loc T-junction memorial"],
  "vn-13-d01": ["Pu Ta Leng mountain"],
  "vn-14-d02": ["Tam Thanh Pagoda cave Lang Son"],
  "vn-15-d02": ["Pu Mat National Park"],
  "vn-16-d01": ["Moc Chau plateau"],
  "vn-17-d01": ["Ho Dynasty Citadel"],
  "vn-18-d01": ["Dong Van Karst Plateau"],
  "vn-18-d02": ["Ha Giang Loop Vietnam"],
  "vn-19-d01": ["Sa Pa Vietnam"],
  "vn-19-d02": ["Fansipan mountain"],
  "vn-19-d03": ["Mu Cang Chai rice terraces"],
  "vn-20-d01": ["Ba Be Lake"],
  "vn-21-d01": ["Hung Kings Temple Phu Tho"],
  "vn-21-d02": ["Mai Chau Vietnam"],
  "vn-21-d03": ["Tam Dao National Park"],
  "vn-23-d01": ["Trang An Scenic Landscape Complex"],
  "vn-23-d02": ["Tam Coc Bich Dong"],
  "vn-23-d03": ["Phat Diem Cathedral"],
  "vn-24-d01": ["Phong Nha Ke Bang National Park"],
  "vn-24-d02": ["Vinh Moc Tunnels"],
  "vn-25-d01": ["Ly Son Island"],
  "vn-25-d03": ["Mang Den Vietnam"],
  "vn-26-d01": ["Ky Co Beach Quy Nhon"],
  "vn-26-d02": ["Eo Gio Quy Nhon"],
  "vn-26-d03": ["T'Nung Lake Pleiku"],
  "vn-27-d03": ["Po Klong Garai Cham towers"],
  "vn-28-d01": ["Da Lat Vietnam"],
  "vn-28-d02": ["Mui Ne Vietnam"],
  "vn-29-d02": ["Dray Nur Waterfall"],
  "vn-29-d03": ["Ganh Da Dia basalt columns"],
  "vn-30-d01": ["Ba Den Mountain"],
  "vn-30-d02": ["Cao Dai Holy See Tay Ninh"],
  "vn-31-d02": ["Ba Om Pond"],
  "vn-32-d01": ["Tram Chim National Park"],
  "vn-32-d02": ["Sa Dec flower village"],
  "vn-32-d03": ["Cai Be floating market"],
  "vn-33-d02": ["U Minh Ha National Park"],
  "vn-33-d03": ["Bac Lieu wind farm"],
  "vn-34-d01": ["Phu Quoc island"],
  "vn-34-d02": ["Tra Su cajuput forest"],
  "vn-34-d03": ["Ba Chua Xu Temple Sam Mountain"],
  "vn-05-d01": ["Independence Palace Reunification Palace Ho Chi Minh City"],
  "vn-09-d01": ["Quan Ho folk songs Bac Ninh"],
  "vn-09-d03": ["Tay Yen Tu pagoda Bac Giang"],
  "vn-10-d03": ["Pac Bo historical site Cao Bang"],
  "vn-11-d01": ["Dien Bien Phu battlefield Vietnam"],
  "vn-11-d02": ["Pha Din Pass Dien Bien"],
  "vn-11-d03": ["Pa Khoang Lake Dien Bien"],
  "vn-12-d01": ["Dong Loc Junction memorial Ha Tinh"],
  "vn-12-d02": ["Thien Cam Beach Ha Tinh"],
  "vn-12-d03": ["Ke Go Lake Ha Tinh"],
  "vn-13-d01": ["Pu Ta Leng mountain Lai Chau"],
  "vn-13-d02": ["Sin Ho plateau Lai Chau"],
  "vn-13-d03": ["Pusamcap caves Lai Chau"],
  "vn-14-d02": ["Tam Thanh cave Lang Son"],
  "vn-17-d02": ["Pu Luong nature reserve Thanh Hoa"],
  "vn-18-d03": ["Na Hang Lake Tuyen Quang"],
  "vn-22-d01": ["Pho Hien historic site Hung Yen"],
  "vn-22-d02": ["Keo Pagoda Thai Binh Vietnam"],
  "vn-22-d03": ["Dong Chau Beach Thai Binh Vietnam"],
  "vn-24-d03": ["Hien Luong Bridge Ben Hai River"],
  "vn-25-d02": ["Sa Huynh Beach Quang Ngai"],
  "vn-27-d02": ["Vinh Hy Bay Vietnam"],
  "vn-30-d03": ["Dau Tieng Lake Vietnam"],
  "vn-31-d03": ["Con Phung Island Ben Tre"],
  "vn-32-d02": ["Sa Dec flower village Vietnam"],
  "vn-33-d02": ["U Minh Ha National Park Ca Mau"],
  "vn-33-d03": ["Bac Lieu wind farm Vietnam"],
  "vn-08-d03": ["Co To Island Vietnam"],
  "vn-16-d01": ["Moc Chau plateau Vietnam"],
  "vn-19-d03": ["Mu Cang Chai rice terraces Vietnam"],
  "vn-28-d03": ["Phu Quy Island Vietnam"],
  "vn-31-d01": ["An Binh island Vinh Long Vietnam"],
  "vn-33-d01": ["Cape Ca Mau Vietnam landmark"],
  "vn-06-d03": ["Con Son orchard Can Tho Vietnam"],
  "vn-29-d01": ["Buon Don village Dak Lak Vietnam"],
};
const stop = new Set(["vietnam", "province", "city", "island", "islands", "national", "park", "mountain", "mountains", "lake", "river", "temple", "pagoda", "village", "beach", "waterfall", "falls", "cave", "bay", "complex", "site", "the", "of", "and", "at", "in", "to", "khu", "the", "di", "tich", "danh", "thang", "du", "lich", "viet", "nam"]);
const norm = (s) => s.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
const tokens = (s) => norm(s).split(/\s+/).filter((x) => x.length > 1 && !stop.has(x));
const stripHtml = (s = "") => s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const allowed = (license = "") => /CC0|Public domain|CC BY(?:-SA)?(?:\s|$)/i.test(license) && !/NC|ND/i.test(license);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const localDate = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
const results = [];
const fillGaps = process.argv.includes("--fill-gaps");
if (fillGaps) {
  try { results.push(...JSON.parse(await readFile(auditPath, "utf8")).results); } catch { /* fresh run */ }
}
const existingResult = new Map(results.map((item) => [item.destination_id, item]));
const forceRefresh = new Set(["vn-08-d03", "vn-16-d01", "vn-19-d03", "vn-22-d01", "vn-28-d03", "vn-31-d01", "vn-33-d01", "vn-06-d03", "vn-29-d01"]);

async function commonsSearch(query) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({ action: "query", format: "json", generator: "search", gsrsearch: query, gsrnamespace: "6", gsrlimit: "10", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "1280" }).toString();
  let response;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    response = await fetch(url, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0 (open-license destination image catalog)" } });
    if (response.status !== 429) break;
    const pause = [15_000, 30_000, 60_000][attempt] ?? 60_000;
    console.warn(`Wikimedia rate limited; waiting ${pause / 1000}s before retry`);
    await sleep(pause);
  }
  if (!response.ok) throw new Error(`Commons API ${response.status}`);
  const json = await response.json();
  return Object.values(json.query?.pages ?? {});
}

for (const profile of data.destination_profiles) {
  const old = existingResult.get(profile.id);
  if (fillGaps && old?.pick && !forceRefresh.has(profile.id)) continue;
  if (old) results.splice(results.indexOf(old), 1);
  const query = aliases[profile.id]?.[0] ?? `${profile.name} ${profile.province_name}`;
  const queries = [query];
  const seen = new Set();
  const candidates = [];
  for (const query of queries) {
    try {
      for (const page of await commonsSearch(query)) {
        if (seen.has(page.pageid)) continue;
        seen.add(page.pageid);
        const info = page.imageinfo?.[0];
        if (!info?.thumburl) continue;
        const meta = info.extmetadata ?? {};
        const license = stripHtml(meta.LicenseShortName?.value ?? meta.License?.value ?? "");
        if (!allowed(license)) continue;
        const need = new Set(tokens(profile.name));
        const titleTokens = new Set(tokens(page.title.replace(/^File:/i, "")));
        const overlap = [...need].filter((t) => titleTokens.has(t)).length;
        const score = need.size ? overlap / need.size : 0;
        const aliasMatch = Boolean(aliases[profile.id]?.some((a) => {
          const aliasTokens = tokens(a);
          const matched = aliasTokens.filter((t) => titleTokens.has(t)).length;
          return norm(page.title).includes(norm(a)) || (matched >= 2 && matched / Math.max(1, aliasTokens.length) >= 0.65);
        }));
        const confidence = aliasMatch ? Math.max(score, 0.75) : score;
        candidates.push({
          title: page.title, pageid: page.pageid, query, confidence,
          thumburl: info.thumburl, descriptionurl: info.descriptionurl,
          author: stripHtml(meta.Artist?.value ?? ""), license,
          licenseUrl: meta.LicenseUrl?.value ?? "", credit: stripHtml(meta.Attribution?.value ?? ""),
          sourceDescription: stripHtml(meta.ImageDescription?.value ?? ""),
          width: info.width, height: info.height,
        });
      }
    } catch (error) {
      console.warn(`Search failed ${profile.id} (${query}): ${error.message}`);
    }
    await sleep(1_600);
  }
  candidates.sort((a, b) => b.confidence - a.confidence || b.width * b.height - a.width * a.height);
  const excludedTitle = (title) => {
    const t = norm(title);
    if (profile.id === "vn-08-d03" && t.includes("lynk")) return true;
    if (profile.id === "vn-19-d03" && t.includes("khau pha pass")) return true;
    if (profile.id === "vn-22-d01" && t.includes("worcester")) return true;
    if (profile.id === "vn-28-d03" && t.includes("quyt phu quy")) return true;
    if (profile.id === "vn-31-d01" && t.includes("thanh binh")) return true;
    if (profile.id === "vn-33-d01" && (t.includes(".svg") || t.includes(" map"))) return true;
    if (profile.id === "vn-06-d03" && /mon an|lunch|food/.test(t)) return true;
    if (profile.category && !/ẩm thực|culinary|food/i.test(profile.category) && /mon an|lunch|food|restaurant/.test(t)) return true;
    return false;
  };
  const pick = candidates.find((c) => c.confidence >= 0.75 && c.author && c.licenseUrl && !excludedTitle(c.title));
  results.push({ destination_id: profile.id, destination: profile.name, province: profile.province_name, pick: pick ?? null, candidates: candidates.slice(0, 5) });
  console.log(`${results.length}/102 ${profile.id} ${pick ? `${pick.title} (${pick.license})` : "NO HIGH-CONFIDENCE LICENSED MATCH"}`);
  await writeFile(auditPath, JSON.stringify({ researched_at: new Date().toISOString(), source: "Wikimedia Commons API", results }, null, 2), "utf8");
  await sleep(1_000);
}
await mkdir(dirname(auditPath), { recursive: true });
await writeFile(auditPath, JSON.stringify({ researched_at: new Date().toISOString(), source: "Wikimedia Commons API", results }, null, 2), "utf8");

if (!process.argv.includes("--download")) process.exit(0);
await mkdir(assetDir, { recursive: true });
for (const result of results) {
  if (!result.pick) continue;
  const profile = data.destination_profiles.find((p) => p.id === result.destination_id);
  const asset = `/images/destinations/${result.destination_id}.jpg`;
  const file = resolve(root, "public", asset.slice(1));
  const response = await fetch(result.pick.thumburl, { headers: { "User-Agent": "ChamVietDestinationMedia/1.0" } });
  if (!response.ok) { console.warn(`Download failed ${result.destination_id}: ${response.status}`); continue; }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 10_000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) { console.warn(`Not a JPEG ${result.destination_id}`); continue; }
  await writeFile(file, bytes);
  profile.image_urls = [asset];
  profile.image_attributions = [{
    url: asset, copyright: result.pick.credit || `${result.pick.author} (${result.pick.license})`,
    source: result.pick.descriptionurl, author: result.pick.author,
    license_name: result.pick.license, license_url: result.pick.licenseUrl,
    image_role: "cover", alt_text: `${profile.name}, ${profile.province_name}, Vietnam`,
    accessed_at: localDate(),
  }];
  console.log(`Downloaded ${result.destination_id} (${(bytes.length / 1024).toFixed(0)} KB)`);
}
await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
