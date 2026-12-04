import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
import {
  administrativeUnits as seedUnits,
  destinationProfiles as seedProfiles,
  emptyPendingTranslations,
  filterAdministrativeUnits,
  filterDestinations,
  getRegionsFromUnits,
  mapCategoryToUiType,
  type AdministrativeUnit,
  type DestinationProfile,
} from "@/lib/data";

export const dynamic = "force-dynamic";

function mapDbRowToProfile(
  row: Record<string, unknown>,
  unitById: Map<string, AdministrativeUnit>,
): DestinationProfile {
  const provinceId = String(row.province_id ?? "");
  const unit = unitById.get(provinceId);
  const category = String(row.category ?? "Di sản");
  const legacy = unit?.legacy_names_for_search ?? [];
  const imageUrls = Array.isArray(row.image_urls)
    ? (row.image_urls as string[])
    : [];
  const imageAttributions = Array.isArray(row.image_attributions)
    ? (row.image_attributions as DestinationProfile["image_attributions"])
    : [];
  const translations =
    row.translations && typeof row.translations === "object"
      ? (row.translations as DestinationProfile["translations"])
      : emptyPendingTranslations();

  return {
    id: String(row.id),
    seed_id: row.seed_id ? String(row.seed_id) : null,
    slug: String(row.slug),
    name: String(row.name),
    province_id: provinceId,
    province_name: String(row.province_name ?? unit?.name ?? ""),
    region: String(row.region ?? unit?.region ?? ""),
    category,
    type: mapCategoryToUiType(category),
    tag: category,
    short_description: String(row.short_description ?? ""),
    story: row.story ? String(row.story) : null,
    experiences: Array.isArray(row.experiences)
      ? (row.experiences as string[])
      : [],
    nearby_shops: Array.isArray(row.nearby_shops)
      ? (row.nearby_shops as string[])
      : [],
    nearby_events: Array.isArray(row.nearby_events)
      ? (row.nearby_events as string[])
      : [],
    address_text: row.address_text ? String(row.address_text) : null,
    latitude: typeof row.latitude === "number" ? row.latitude : null,
    longitude: typeof row.longitude === "number" ? row.longitude : null,
    opening_hours: row.opening_hours ? String(row.opening_hours) : null,
    ticket_price: row.ticket_price ? String(row.ticket_price) : null,
    official_website: row.official_website
      ? String(row.official_website)
      : null,
    phone: row.phone ? String(row.phone) : null,
    image_urls: imageUrls,
    image_attributions: imageAttributions,
    qr_code_url: row.qr_code_url ? String(row.qr_code_url) : null,
    rating: null,
    data_status:
      (row.data_status as DestinationProfile["data_status"]) ??
      "draft_needs_local_verification",
    coordinates_status:
      (row.coordinates_status as DestinationProfile["coordinates_status"]) ??
      "not_verified",
    coordinate_source: row.coordinate_source
      ? String(row.coordinate_source)
      : null,
    source_note: String(row.source_note ?? ""),
    search_keywords: Array.isArray(row.search_keywords)
      ? (row.search_keywords as string[])
      : [],
    legacy_names_for_search: legacy,
    translation_targets: Array.isArray(row.translation_targets)
      ? (row.translation_targets as DestinationProfile["translation_targets"])
      : ["en", "ko", "ja", "zh-CN"],
    translation_status: String(
      row.translation_status ?? "vi_only_translation_pending",
    ),
    translations,
    source_status: String(
      row.source_status ?? "needs_local_or_official_source",
    ),
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") ?? undefined;
  const provinceId = searchParams.get("province_id") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const query = searchParams.get("q") ?? undefined;
  const latRaw = searchParams.get("lat");
  const lngRaw = searchParams.get("lng");
  const radiusRaw = searchParams.get("radiusKm");

  const lat = latRaw !== null ? Number(latRaw) : null;
  const lng = lngRaw !== null ? Number(lngRaw) : null;
  const center: [number, number] | null =
    lat !== null &&
    lng !== null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
      ? [lat, lng]
      : null;
  const radiusKm =
    radiusRaw !== null && Number.isFinite(Number(radiusRaw))
      ? Number(radiusRaw)
      : undefined;

  let units: AdministrativeUnit[] = seedUnits;
  let allProfiles: DestinationProfile[] = seedProfiles;
  let configured = false;

  const supabase = await userSupabase();
  if (supabase) {
    configured = true;
    const [unitsRes, profilesRes] = await Promise.all([
      supabase
        .from("administrative_units")
        .select("*")
        .order("id", { ascending: true }),
      supabase
        .from("destination_profiles")
        .select("*")
        .eq("data_status", "approved")
        .order("province_id", { ascending: true }),
    ]);

    if (!unitsRes.error && unitsRes.data?.length) {
      units = unitsRes.data as AdministrativeUnit[];
    }
    if (!profilesRes.error && profilesRes.data) {
      const unitById = new Map(units.map((u) => [u.id, u]));
      const rawProfiles = profilesRes.data as Record<string, unknown>[];
      const ids = rawProfiles.map((r) => String(r.id));
      const mediaRes = ids.length
        ? await supabase.from("destination_media").select("destination_id,image_url,image_role,position,alt_text,attribution_text,source_url,license_name,license_url").in("destination_id", ids).eq("review_status", "approved").order("image_role", { ascending: true }).order("position")
        : { data: [], error: null };
      const mediaByDestination = new Map<string, Array<{
        destination_id: string; image_url: string; image_role: string; position: number;
        alt_text: string; attribution_text: string | null; source_url: string | null;
        license_name: string | null; license_url: string | null;
      }>>();
      for (const item of mediaRes.data ?? []) {
        const rows = mediaByDestination.get(item.destination_id) ?? [];
        rows.push(item);
        mediaByDestination.set(item.destination_id, rows);
      }
      const dbApproved = rawProfiles.map(
        (r) => mapDbRowToProfile(r, unitById),
      );
      const localProfileBySeedId = new Map(seedProfiles.map((p) => [p.seed_id ?? p.id, p]));
      for (const profile of dbApproved) {
        const approvedMedia = mediaByDestination.get(profile.id);
        if (approvedMedia?.length) {
          profile.image_urls = approvedMedia.map((item) => item.image_url);
          profile.image_attributions = approvedMedia.map((item) => ({
            url: item.image_url,
            copyright: item.attribution_text ?? item.license_name ?? "",
            source: item.source_url ?? item.license_url ?? "",
          }));
        } else {
          const local = localProfileBySeedId.get(profile.seed_id ?? profile.id);
          const hasCuratedLocalImage = local?.image_attributions.some(
            (attribution) =>
              attribution.url.startsWith("/images/destinations/") &&
              Boolean(attribution.license_name && attribution.source),
          );
          if (local?.image_urls.length && hasCuratedLocalImage) {
            profile.image_urls = [...local.image_urls];
            profile.image_attributions = [...local.image_attributions];
          }
        }
      }
      if (dbApproved.length > 0) {
        allProfiles = dbApproved;
      }
    }
  }

  const filteredUnits = filterAdministrativeUnits(units, { region, query });
  const destinations = filterDestinations(allProfiles, units, {
    region,
    provinceId,
    category,
    query,
    center,
    radiusKm,
    includeDrafts: false,
  });

  return NextResponse.json({
    configured,
    regions: getRegionsFromUnits(units),
    administrativeUnits: filteredUnits,
    allAdministrativeUnits: units,
    destinations,
  });
}
