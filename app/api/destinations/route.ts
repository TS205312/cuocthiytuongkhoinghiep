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
      const dbApproved = (profilesRes.data as Record<string, unknown>[]).map(
        (r) => mapDbRowToProfile(r, unitById),
      );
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
