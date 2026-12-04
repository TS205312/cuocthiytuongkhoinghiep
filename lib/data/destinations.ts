import seedDatasetRaw from "../../database/cham_viet_destination_profiles_102.json";
import { distanceKm } from "../geo";

export type TranslationTargetKey = "en" | "ko" | "ja" | "zh-CN";
export type TranslationEntryStatus = "pending" | "draft" | "approved";

export type DestinationTranslationEntry = {
  status: TranslationEntryStatus;
  name: string | null;
  short_description: string | null;
  story: string | null;
  address_text: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
};

export type DestinationDataStatus =
  | "draft_needs_local_verification"
  | "pending_review"
  | "approved"
  | "rejected"
  | "archived";

export type CoordinatesStatus = "not_verified" | "verified";

export type ImageAttribution = {
  url: string;
  copyright: string;
  source: string;
  uploaded_at?: string;
  author?: string;
  license_name?: string;
  license_url?: string;
  image_role?: "cover" | "gallery";
  alt_text?: string;
  accessed_at?: string;
};

export type AdministrativeUnit = {
  id: string;
  name: string;
  admin_type: "thanh-pho" | "tinh";
  region: string;
  profile_status: string;
  description: string;
  destination_count: number;
  legacy_names_for_search: string[];
};

export type DestinationProfile = {
  id: string;
  seed_id: string | null;
  slug: string;
  name: string;
  province_id: string;
  province_name: string;
  region: string;
  category: string;
  type: string;
  tag: string;
  short_description: string;
  story: string | null;
  experiences: string[];
  nearby_shops: string[];
  nearby_events: string[];
  address_text: string | null;
  latitude: number | null;
  longitude: number | null;
  opening_hours: string | null;
  ticket_price: string | null;
  official_website: string | null;
  phone: string | null;
  image_urls: string[];
  image_attributions: ImageAttribution[];
  qr_code_url: string | null;
  rating: string | null;
  data_status: DestinationDataStatus;
  coordinates_status: CoordinatesStatus;
  coordinate_source: string | null;
  source_note: string;
  search_keywords: string[];
  legacy_names_for_search: string[];
  translation_targets: TranslationTargetKey[];
  translation_status: string;
  translations: Record<TranslationTargetKey, DestinationTranslationEntry>;
  source_status: string;
};

export type LegacyPlaceInput = {
  id: string;
  name: string;
  type: string;
  tag: string;
  description: string;
  story: string;
  address: string;
  hours: string;
  price: string;
  lat: number;
  lng: number;
  locationVerified: boolean;
  image: string;
  image_attribution?: Omit<ImageAttribution, "url">;
  rating: string;
};

export type SeedDataset = {
  dataset_name: string;
  dataset_version: string;
  generated_date: string;
  coverage: string;
  administrative_units: AdministrativeUnit[];
  destination_profiles: {
    id: string;
    slug: string;
    name: string;
    province_id: string;
    province_name: string;
    region: string;
    category: string;
    short_description: string;
    experiences: string[];
    nearby_shops: string[];
    nearby_events: string[];
    address_text: string | null;
    latitude: number | null;
    longitude: number | null;
    opening_hours: string | null;
    ticket_price: string | null;
    official_website: string | null;
    image_urls: string[];
    image_attributions?: ImageAttribution[];
    qr_code_url: string | null;
    data_status: DestinationDataStatus;
    source_note: string;
    search_keywords: string[];
    translation_targets: TranslationTargetKey[];
    translation_status: string;
    coordinates_status: CoordinatesStatus;
    source_status: string;
  }[];
};

export type DeduplicationMatch = {
  seedId: string;
  seedName: string;
  matchedExistingId: string;
  matchedExistingName: string;
  reason: "id" | "name" | "verified_location";
};

export type MergeReport = {
  unitsImported: number;
  seedProfilesProcessed: number;
  existingPreserved: number;
  insertedDraftProfiles: number;
  deduplicatedCount: number;
  deduplicatedRecords: DeduplicationMatch[];
  missingFieldsSummary: {
    missingCoordinates: number;
    missingAddress: number;
    missingOpeningHours: number;
    missingTicketPrice: number;
    missingWebsite: number;
    missingPhone: number;
    missingImages: number;
    missingQrCode: number;
    pendingTranslationProfiles: number;
  };
};

export const DESTINATION_DATA_STATUS_LABELS: Record<
  DestinationDataStatus,
  { vi: string; en: string }
> = {
  draft_needs_local_verification: {
    vi: "Đang cập nhật/Chờ xác minh",
    en: "Updating / Pending verification",
  },
  pending_review: {
    vi: "Chờ quản trị viên duyệt",
    en: "Pending admin review",
  },
  approved: {
    vi: "Đã xác minh & công khai",
    en: "Approved & published",
  },
  rejected: {
    vi: "Từ chối công khai",
    en: "Rejected",
  },
  archived: {
    vi: "Đã lưu trữ",
    en: "Archived",
  },
};

export const seedDataset = seedDatasetRaw as SeedDataset;

export const LEGACY_PLACE_PROVINCE_MAP: Record<string, string> = {
  "imperial-city": "vn-03",
  "thien-mu": "vn-03",
  "dong-ba": "vn-03",
  "conical-village": "vn-03",
  "bun-bo-hue": "vn-03",
  "silk-store": "vn-03",
  "ho-hoan-kiem": "vn-01",
  "van-mieu": "vn-01",
  "ben-thanh": "vn-05",
  "nha-tho-duc-ba": "vn-05",
  "pho-co-hoi-an": "vn-04",
  "ba-na-hills": "vn-04",
  "ngu-hanh-son": "vn-04",
  "vinh-ha-long": "vn-08",
  "sa-pa": "vn-19",
  "cho-noi-cai-rang": "vn-06",
  "da-lat": "vn-28",
  "phu-quoc": "vn-34",
  "co-do-hoa-lu": "vn-23",
  "phong-nha": "vn-24",
};

const HUE_TRANSLATED_EXISTING_IDS = new Set([
  "imperial-city",
  "thien-mu",
  "dong-ba",
  "conical-village",
  "bun-bo-hue",
  "silk-store",
]);

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeNameForDedup(name: string): string {
  const base = normalizeSearchText(name);
  return base
    .replace(/^(dao|danh thang|khu di tich|quan the)\s+/i, "")
    .trim();
}

export function mapCategoryToUiType(category: string): string {
  const norm = normalizeSearchText(category);
  if (norm.includes("am thuc")) return "Ẩm thực";
  if (norm.includes("lang nghe") || norm.includes("nong nghiep"))
    return "Làng nghề";
  if (norm.includes("cua hang")) return "Cửa hàng";
  if (
    norm.includes("thien nhien") ||
    norm.includes("bien") ||
    norm.includes("nui") ||
    norm.includes("sinh thai") ||
    norm.includes("dia chat") ||
    norm.includes("canh quan") ||
    norm.includes("nang luong")
  ) {
    return "Thiên nhiên";
  }
  if (
    norm.includes("van hoa") ||
    norm.includes("cong dong") ||
    norm.includes("song nuoc") ||
    norm.includes("do thi") ||
    norm.includes("cung duong")
  ) {
    return "Văn hóa & Cộng đồng";
  }
  return "Di sản";
}

export function emptyPendingTranslations(): Record<
  TranslationTargetKey,
  DestinationTranslationEntry
> {
  return {
    en: {
      status: "pending",
      name: null,
      short_description: null,
      story: null,
      address_text: null,
    },
    ko: {
      status: "pending",
      name: null,
      short_description: null,
      story: null,
      address_text: null,
    },
    ja: {
      status: "pending",
      name: null,
      short_description: null,
      story: null,
      address_text: null,
    },
    "zh-CN": {
      status: "pending",
      name: null,
      short_description: null,
      story: null,
      address_text: null,
    },
  };
}

export function computeTranslationStatus(
  translations: Record<TranslationTargetKey, DestinationTranslationEntry>,
  targets: TranslationTargetKey[] = ["en", "ko", "ja", "zh-CN"],
): string {
  const approvedCount = targets.filter(
    (loc) =>
      translations[loc]?.status === "approved" &&
      Boolean(translations[loc]?.name) &&
      Boolean(translations[loc]?.short_description),
  ).length;
  if (approvedCount === 0) return "vi_only_translation_pending";
  if (approvedCount < targets.length) return "partial_translations_approved";
  return "all_target_translations_approved";
}

export function approvedLanguageCount(profile: DestinationProfile): number {
  const approvedTargets = profile.translation_targets.filter(
    (loc) => profile.translations[loc]?.status === "approved",
  ).length;
  return 1 + approvedTargets;
}

export function isPublicApprovedDestination(
  profile: DestinationProfile,
): boolean {
  return profile.data_status === "approved";
}

export function convertLegacyPlaceToProfile(
  place: LegacyPlaceInput,
  unitById: Map<string, AdministrativeUnit>,
): DestinationProfile {
  const provinceId = LEGACY_PLACE_PROVINCE_MAP[place.id] ?? "vn-03";
  const unit = unitById.get(provinceId);
  const provinceName = unit?.name ?? "Huế";
  const region = unit?.region ?? "Bắc Trung Bộ";
  const legacyNames = unit?.legacy_names_for_search ?? ["Thừa Thiên Huế"];
  const isVerified = Boolean(place.locationVerified);
  const hasRealAddress =
    place.address &&
    !place.address.toLowerCase().includes("chưa có cửa hàng");
  const translations = emptyPendingTranslations();
  if (HUE_TRANSLATED_EXISTING_IDS.has(place.id)) {
    for (const loc of ["en", "ko", "ja", "zh-CN"] as const) {
      translations[loc] = {
        status: "approved",
        name: place.name,
        short_description: place.description,
        story: place.story,
        address_text: hasRealAddress ? place.address : null,
      };
    }
  }

  return {
    id: place.id,
    seed_id: null,
    slug: place.id,
    name: place.name,
    province_id: provinceId,
    province_name: provinceName,
    region,
    category: place.tag || place.type,
    type: place.type,
    tag: place.tag,
    short_description: place.description,
    story: place.story || null,
    experiences: [],
    nearby_shops: [],
    nearby_events: [],
    address_text: hasRealAddress ? place.address : null,
    latitude: isVerified ? place.lat : null,
    longitude: isVerified ? place.lng : null,
    opening_hours: null,
    ticket_price: null,
    official_website: null,
    phone: null,
    image_urls: place.image ? [place.image] : [],
    image_attributions: place.image
      ? [{
          url: place.image,
          ...place.image_attribution,
          copyright: place.image_attribution?.copyright ?? (place.image.startsWith("/images/hue/") ? "T? li?u Ch?m Vi?t Hu? (xem IMAGE_SOURCES.json)" : "?nh ??a ?i?m c? gi?y ph?p ?? ki?m tra"),
          source: place.image_attribution?.source ?? (place.image.startsWith("/images/hue/") ? "local:/images/hue/IMAGE_SOURCES.json" : "legacy_seed"),
        }]
      : [],
    qr_code_url: isVerified ? `/?place=${place.id}` : null,
    rating: null,
    data_status: isVerified ? "approved" : "draft_needs_local_verification",
    coordinates_status: isVerified ? "verified" : "not_verified",
    coordinate_source: isVerified
      ? "OpenStreetMap / Vietnam Tourism / existing verified Chạm Việt seed"
      : null,
    source_note: isVerified
      ? "Hồ sơ hiện có đã xác minh tọa độ; giờ mở cửa và giá vé để trống cho đến khi xác nhận nguồn chính thức."
      : "Hồ sơ khởi tạo Huế cần xác minh địa phương trước khi công khai.",
    search_keywords: [place.name, provinceName, place.type, ...legacyNames],
    legacy_names_for_search: legacyNames,
    translation_targets: ["en", "ko", "ja", "zh-CN"],
    translation_status: HUE_TRANSLATED_EXISTING_IDS.has(place.id)
      ? "all_target_translations_approved"
      : "vi_only_translation_pending",
    translations,
    source_status: isVerified
      ? "verified_existing_record"
      : "needs_local_or_official_source",
  };
}

export function mergeDestinationDatasets(
  existingPlaces: LegacyPlaceInput[],
  dataset: SeedDataset = seedDataset,
): {
  administrativeUnits: AdministrativeUnit[];
  profiles: DestinationProfile[];
  report: MergeReport;
} {
  const administrativeUnits = dataset.administrative_units.map((u) => ({
    ...u,
    legacy_names_for_search: [...u.legacy_names_for_search],
  }));
  const unitById = new Map(administrativeUnits.map((u) => [u.id, u]));

  const profiles: DestinationProfile[] = existingPlaces.map((place) =>
    convertLegacyPlaceToProfile(place, unitById),
  );

  const deduplicatedRecords: DeduplicationMatch[] = [];
  let insertedDraftProfiles = 0;

  for (const seed of dataset.destination_profiles) {
    const unit = unitById.get(seed.province_id);
    const seedNormName = normalizeNameForDedup(seed.name);

    const matchById = profiles.find(
      (p) => p.id === seed.id || p.slug === seed.slug,
    );
    const matchByName = profiles.find(
      (p) =>
        p.province_id === seed.province_id &&
        normalizeNameForDedup(p.name) === seedNormName,
    );
    const matchByLocation =
      seed.coordinates_status === "verified" &&
      seed.latitude !== null &&
      seed.longitude !== null
        ? profiles.find(
            (p) =>
              p.coordinates_status === "verified" &&
              p.latitude !== null &&
              p.longitude !== null &&
              p.province_id === seed.province_id &&
              distanceKm(
                [p.latitude, p.longitude],
                [seed.latitude!, seed.longitude!],
              ) <= 0.15,
          )
        : undefined;

    const matched = matchById ?? matchByName ?? matchByLocation;
    if (matched) {
      const reason: DeduplicationMatch["reason"] = matchById
        ? "id"
        : matchByName
          ? "name"
          : "verified_location";
      // Merge non-destructive search keywords & seed_id without overwriting verified Hue/existing fields.
      if (!matched.seed_id) matched.seed_id = seed.id;
      const keywordSet = new Set([
        ...matched.search_keywords,
        ...seed.search_keywords,
        ...(unit?.legacy_names_for_search ?? []),
      ]);
      matched.search_keywords = [...keywordSet];
      deduplicatedRecords.push({
        seedId: seed.id,
        seedName: seed.name,
        matchedExistingId: matched.id,
        matchedExistingName: matched.name,
        reason,
      });
      continue;
    }

    const legacyNames = unit?.legacy_names_for_search ?? [seed.province_name];
    const keywordSet = new Set([
      ...seed.search_keywords,
      seed.name,
      seed.province_name,
      seed.region,
      seed.category,
      ...legacyNames,
    ]);

    profiles.push({
      id: seed.id,
      seed_id: seed.id,
      slug: seed.slug,
      name: seed.name,
      province_id: seed.province_id,
      province_name: seed.province_name,
      region: seed.region,
      category: seed.category,
      type: mapCategoryToUiType(seed.category),
      tag: seed.category,
      short_description: seed.short_description,
      story: null,
      experiences: [...seed.experiences],
      nearby_shops: [...seed.nearby_shops],
      nearby_events: [...seed.nearby_events],
      address_text: seed.address_text,
      latitude: seed.latitude,
      longitude: seed.longitude,
      opening_hours: seed.opening_hours,
      ticket_price: seed.ticket_price,
      official_website: seed.official_website,
      phone: null,
      image_urls: [...seed.image_urls],
      image_attributions: [...(seed.image_attributions ?? [])],
      qr_code_url: seed.qr_code_url,
      rating: null,
      data_status: seed.data_status,
      coordinates_status: seed.coordinates_status,
      coordinate_source: null,
      source_note: seed.source_note,
      search_keywords: [...keywordSet],
      legacy_names_for_search: legacyNames,
      translation_targets: [...seed.translation_targets],
      translation_status: seed.translation_status,
      translations: emptyPendingTranslations(),
      source_status: seed.source_status,
    });
    insertedDraftProfiles += 1;
  }

  const missingFieldsSummary = {
    missingCoordinates: profiles.filter(
      (p) => p.latitude === null || p.longitude === null,
    ).length,
    missingAddress: profiles.filter((p) => !p.address_text).length,
    missingOpeningHours: profiles.filter((p) => !p.opening_hours).length,
    missingTicketPrice: profiles.filter((p) => !p.ticket_price).length,
    missingWebsite: profiles.filter((p) => !p.official_website).length,
    missingPhone: profiles.filter((p) => !p.phone).length,
    missingImages: profiles.filter((p) => p.image_urls.length === 0).length,
    missingQrCode: profiles.filter((p) => !p.qr_code_url).length,
    pendingTranslationProfiles: profiles.filter(
      (p) => p.translation_status !== "all_target_translations_approved",
    ).length,
  };

  return {
    administrativeUnits,
    profiles,
    report: {
      unitsImported: administrativeUnits.length,
      seedProfilesProcessed: dataset.destination_profiles.length,
      existingPreserved: existingPlaces.length,
      insertedDraftProfiles,
      deduplicatedCount: deduplicatedRecords.length,
      deduplicatedRecords,
      missingFieldsSummary,
    },
  };
}

export function getRegionsFromUnits(units: AdministrativeUnit[]): string[] {
  return [...new Set(units.map((u) => u.region))];
}

export function filterAdministrativeUnits(
  units: AdministrativeUnit[],
  filters: { region?: string; query?: string },
): AdministrativeUnit[] {
  const normQuery = filters.query ? normalizeSearchText(filters.query) : "";
  return units.filter((u) => {
    if (filters.region && filters.region !== "Tất cả" && u.region !== filters.region)
      return false;
    if (!normQuery) return true;
    const haystack = normalizeSearchText(
      [u.name, u.region, u.id, ...u.legacy_names_for_search].join(" "),
    );
    return haystack.includes(normQuery);
  });
}

export type DestinationFilterOptions = {
  region?: string;
  provinceId?: string;
  category?: string;
  query?: string;
  center?: [number, number] | null;
  radiusKm?: number;
  includeDrafts?: boolean;
};

export function filterDestinations(
  profiles: DestinationProfile[],
  units: AdministrativeUnit[],
  options: DestinationFilterOptions = {},
): DestinationProfile[] {
  const unitById = new Map(units.map((u) => [u.id, u]));
  const normQuery = options.query ? normalizeSearchText(options.query) : "";

  const filtered = profiles.filter((p) => {
    if (!options.includeDrafts && !isPublicApprovedDestination(p)) return false;
    if (
      options.region &&
      options.region !== "Tất cả" &&
      p.region !== options.region
    ) {
      return false;
    }
    if (
      options.provinceId &&
      options.provinceId !== "all" &&
      p.province_id !== options.provinceId
    ) {
      return false;
    }
    if (
      options.category &&
      options.category !== "Tất cả" &&
      p.type !== options.category &&
      p.category !== options.category
    ) {
      return false;
    }
    if (
      options.center &&
      typeof options.radiusKm === "number" &&
      options.radiusKm > 0
    ) {
      if (
        p.coordinates_status !== "verified" ||
        p.latitude === null ||
        p.longitude === null
      ) {
        return false;
      }
      if (
        distanceKm(options.center, [p.latitude, p.longitude]) > options.radiusKm
      ) {
        return false;
      }
    }
    if (!normQuery) return true;
    const unit = unitById.get(p.province_id);
    const haystack = normalizeSearchText(
      [
        p.id,
        p.name,
        p.short_description,
        p.category,
        p.type,
        p.province_name,
        p.region,
        p.address_text ?? "",
        ...p.search_keywords,
        ...p.legacy_names_for_search,
        ...(unit?.legacy_names_for_search ?? []),
      ].join(" "),
    );
    return haystack.includes(normQuery);
  });

  if (options.center) {
    const center = options.center;
    return [...filtered].sort((a, b) => {
      const da =
        a.coordinates_status === "verified" &&
        a.latitude !== null &&
        a.longitude !== null
          ? distanceKm(center, [a.latitude, a.longitude])
          : Number.POSITIVE_INFINITY;
      const db =
        b.coordinates_status === "verified" &&
        b.latitude !== null &&
        b.longitude !== null
          ? distanceKm(center, [b.latitude, b.longitude])
          : Number.POSITIVE_INFINITY;
      return da - db;
    });
  }

  return filtered;
}
