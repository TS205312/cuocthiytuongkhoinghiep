import {
  administrativeUnits,
  destinationProfiles,
  LEGACY_PLACE_PROVINCE_MAP,
  normalizeSearchText,
  places,
  type EventItem,
} from "@/lib/data";

const OFFICIAL_EVENTS_URL = "https://vietnam.travel/vi/event/";
const USER_AGENT = "ChamVietEvents/1.0 (+official event calendar reader)";

export const dynamic = "force-dynamic";

function decodeHtml(value: string): string {
  return value
    .replace(/&#x([\da-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, decimal: string) =>
      String.fromCodePoint(Number.parseInt(decimal, 10)),
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function textFromHtml(value: string): string {
  return decodeHtml(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function classText(block: string, className: string): string {
  const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = block.match(
    new RegExp(
      `<[^>]+class=["'][^"']*\\b${escaped}\\b[^"']*["'][^>]*>([\\s\\S]*?)<\\/[^>]+>`,
      "i",
    ),
  );
  return match ? textFromHtml(match[1]) : "";
}

function collectEvents(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(collectEvents);
  if (!value || typeof value !== "object") return [];
  const object = value as Record<string, unknown>;
  const types = Array.isArray(object["@type"])
    ? object["@type"]
    : [object["@type"]];
  const current = types.some(
    (type) => typeof type === "string" && /event/i.test(type),
  )
    ? [object]
    : [];
  return [
    ...current,
    ...Object.values(object).flatMap((entry) =>
      entry && typeof entry === "object" ? collectEvents(entry) : [],
    ),
  ];
}

function provinceAliases(provinceId: string): string[] {
  const unit = administrativeUnits.find((item) => item.id === provinceId);
  if (!unit) return [];
  const profileAliases = destinationProfiles
    .filter((profile) => profile.province_id === provinceId)
    .map((profile) => profile.name);
  const legacyAliases = places
    .filter((place) => LEGACY_PLACE_PROVINCE_MAP[place.id] === provinceId)
    .map((place) => place.name);
  return [unit.name, ...unit.legacy_names_for_search, ...profileAliases, ...legacyAliases]
    .map(normalizeSearchText)
    .filter((alias) => alias.length >= 4);
}

function allProvinceAliases(): Map<string, string[]> {
  return new Map(administrativeUnits.map((unit) => [
    unit.id,
    provinceAliases(unit.id),
  ]));
}

function identifyProvince(value: string, aliasesByProvince: Map<string, string[]>): string {
  const normalized = normalizeSearchText(value);
  for (const [provinceId, aliases] of aliasesByProvince) {
    if (aliases.some((alias) => normalized.includes(alias))) return provinceId;
  }
  return "unknown";
}

function isInProvince(searchableText: string, aliases: string[]): boolean {
  const normalized = normalizeSearchText(searchableText);
  return aliases.some((alias) => normalized.includes(alias));
}

async function eventDetails(url: string): Promise<Record<string, unknown> | null> {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) return null;
  const html = await response.text();
  const scripts = html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const script of scripts) {
    try {
      const events = collectEvents(JSON.parse(script[1]));
      const event = events.find(
        (candidate) => candidate.startDate && candidate.endDate,
      );
      if (event) return event;
    } catch {
      continue;
    }
  }
  return null;
}

function eventLocation(event: Record<string, unknown>, listPlace: string): string {
  const location = event.location;
  if (typeof location === "string")
    return /^(vietnam|viet nam)$/i.test(normalizeSearchText(location))
      ? listPlace
      : location;
  if (location && typeof location === "object") {
    const object = location as Record<string, unknown>;
    if (typeof object.name === "string" && !/^(vietnam|viet nam)$/i.test(normalizeSearchText(object.name)))
      return object.name;
    const address = object.address;
    if (typeof address === "string") return address;
    if (address && typeof address === "object") {
      const addressObject = address as Record<string, unknown>;
      return [addressObject.streetAddress, addressObject.addressLocality, addressObject.addressRegion]
        .filter((part): part is string => typeof part === "string")
        .join(", ") || listPlace;
    }
  }
  return listPlace;
}

export async function GET(request: Request) {
  const provinceId = new URL(request.url).searchParams.get("provinceId");
  if (provinceId && !administrativeUnits.some((unit) => unit.id === provinceId)) {
    return Response.json({ events: [], source: OFFICIAL_EVENTS_URL, scope: "local" });
  }

  try {
    async function fetchList(url: string) {
      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
        cache: "no-store",
        signal: AbortSignal.timeout(9000),
      });
      if (!response.ok) throw new Error(`Official event page returned ${response.status}`);
      return response.text();
    }
    const html = await fetchList(OFFICIAL_EVENTS_URL);
    const maxPage = Math.max(
      1,
      ...[...html.matchAll(/[?&]page=(\d+)/g)].map((match) => Number(match[1]) || 1),
    );
    const pageHtml = [html];
    for (let page = 2; page <= Math.min(maxPage, 8); page += 1) {
      pageHtml.push(await fetchList(`${OFFICIAL_EVENTS_URL}?page=${page}`));
    }
    const aliases = provinceId ? provinceAliases(provinceId) : [];
    const aliasesByProvince = allProvinceAliases();
    const cards = [...new Set(pageHtml.flatMap((page) => [...page.matchAll(
      /<a\b(?=[^>]*class=["'][^"']*\bevl-card\b[^"']*["'])[^>]*>([\s\S]*?)<\/a>/gi,
    )].map((match) => {
      const tag = match[0].slice(0, match[0].indexOf(">") + 1);
      const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
      const title = classText(match[1], "evl-card__title");
      const place = classText(match[1], "evl-card__place");
      return href && title
        ? { href: new URL(decodeHtml(href), OFFICIAL_EVENTS_URL).toString(), title, place }
        : null;
    }).filter((card): card is { href: string; title: string; place: string } => Boolean(card))))]
      .filter((card, index, all) => all.findIndex((item) => item.href === card.href) === index);
    const enriched = (await Promise.all(
      cards.map(async (card) => {
        try {
          const event = await eventDetails(card.href);
          if (!event) return null;
          const start = typeof event.startDate === "string" ? event.startDate : "";
          const end = typeof event.endDate === "string" ? event.endDate : "";
          if (!start || !end) return null;
          const location = eventLocation(event, card.place);
          const eventName = typeof event.name === "string" ? event.name : card.title;
          const description = typeof event.description === "string" ? event.description : "";
          const province = identifyProvince(`${card.place} ${location} ${eventName} ${description}`, aliasesByProvince);
          const resolvedLocation = location || card.place || administrativeUnits.find((unit) => unit.id === province)?.name || "Vietnam";
          const slug = new URL(card.href).pathname.split("/").filter(Boolean).at(-1) ?? card.title;
          const imageValue = event.image;
          const image = typeof imageValue === "string"
            ? imageValue
            : Array.isArray(imageValue) && typeof imageValue[0] === "string"
              ? imageValue[0]
              : imageValue && typeof imageValue === "object" && typeof (imageValue as Record<string, unknown>).url === "string"
                ? String((imageValue as Record<string, unknown>).url)
                : "";
          const status = String(event.eventStatus ?? "");
          if (/cancel/i.test(status)) return null;
          const result: EventItem = {
            id: `vietnam-tourism-${slug}`,
            province_id: province,
            name: eventName,
            venue: resolvedLocation,
            address: resolvedLocation,
            start,
            end,
            description,
            image,
            verified: true,
            schedule_status: /postpon|reschedul/i.test(status) ? "planned" : "confirmed",
            source_name: "Cục Du lịch Quốc gia Việt Nam – Vietnam Tourism",
            source_url: card.href,
          };
          return { result, cardSearch: `${card.title} ${card.place} ${location} ${description}` };
        } catch {
          return null;
        }
      }),
    )).filter((event): event is { result: EventItem; cardSearch: string } => Boolean(event));

    const allEvents = enriched
      .map(({ result }) => result)
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    if (!provinceId) {
      return Response.json({
        events: allEvents,
        source: OFFICIAL_EVENTS_URL,
        sourceMode: "live",
        scope: "all",
      });
    }

    const currentYear = Number(
      new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()),
    );
    const allThisYear = enriched
      .map(({ result }) => result)
      .filter((event) => {
        const startYear = Number(event.start.slice(0, 4));
        const endYear = Number(event.end.slice(0, 4));
        return startYear === currentYear || endYear === currentYear;
      });
    const local = enriched
      .filter(({ result, cardSearch }) =>
        result.province_id === provinceId || isInProvince(cardSearch, aliases),
      )
      .map(({ result }) => result)
      .filter((event) => new Date(event.end).getTime() >= Date.now())
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

    if (local.length > 0) {
      return Response.json({
        events: local,
        source: OFFICIAL_EVENTS_URL,
        sourceMode: "live",
        scope: "local",
        year: currentYear,
      });
    }

    const yearEvents = allThisYear.sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    );
    return Response.json({
      events: yearEvents,
      source: OFFICIAL_EVENTS_URL,
      sourceMode: "live",
      scope: "year",
      year: currentYear,
    });
  } catch {
    return Response.json(
      {
        events: [],
        source: OFFICIAL_EVENTS_URL,
        sourceMode: "unavailable",
        scope: provinceId ? "local" : "all",
      },
      { status: 200 },
    );
  }
}
