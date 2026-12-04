import { describe, expect, it } from "vitest";
import {
  administrativeUnits,
  approvedLanguageCount,
  computeTranslationStatus,
  destinationMergeReport,
  destinationProfiles,
  filterAdministrativeUnits,
  filterDestinations,
  places,
  regions,
  seedDataset,
} from "./data";
import { resolveDestinationField } from "./i18n";

describe("national destination expansion (34 units, 102 seed profiles)", () => {
  it("loads all 34 administrative units and 102 seed profiles", () => {
    expect(seedDataset.administrative_units).toHaveLength(34);
    expect(seedDataset.destination_profiles).toHaveLength(102);
    expect(administrativeUnits).toHaveLength(34);
    expect(regions.length).toBeGreaterThanOrEqual(6);
  });

  it("preserves all existing Hue records and deduplicates overlapping seed records", () => {
    for (const existing of places) {
      const found = destinationProfiles.find((p) => p.id === existing.id);
      expect(found).toBeDefined();
      expect(found?.name).toBe(existing.name);
    }

    expect(destinationMergeReport.unitsImported).toBe(34);
    expect(destinationMergeReport.seedProfilesProcessed).toBe(102);
    expect(destinationMergeReport.existingPreserved).toBe(places.length);
    expect(destinationMergeReport.deduplicatedCount).toBeGreaterThan(0);
    expect(
      destinationMergeReport.insertedDraftProfiles +
        destinationMergeReport.deduplicatedCount,
    ).toBe(102);

    // Hue existing verified records retain verified coordinates and local images
    const imperialCity = destinationProfiles.find(
      (p) => p.id === "imperial-city",
    );
    expect(imperialCity?.data_status).toBe("approved");
    expect(imperialCity?.coordinates_status).toBe("verified");
    expect(imperialCity?.image_urls).toContain("/images/hue/imperial-city.jpg");
    expect(imperialCity?.seed_id).toBe("vn-03-d01");
  });

  it("never exposes draft_needs_local_verification profiles in public queries", () => {
    const publicResults = filterDestinations(
      destinationProfiles,
      administrativeUnits,
      { includeDrafts: false },
    );
    expect(
      publicResults.every((p) => p.data_status === "approved"),
    ).toBe(true);
    expect(publicResults.some((p) => p.id === "vn-10-d01")).toBe(false);

    const adminResults = filterDestinations(
      destinationProfiles,
      administrativeUnits,
      { includeDrafts: true },
    );
    const banGioc = adminResults.find((p) => p.id === "vn-10-d01");
    expect(banGioc?.data_status).toBe("draft_needs_local_verification");
    expect(banGioc?.source_status).toBe("needs_local_or_official_source");
  });

  it("does not fabricate coordinates, address, hours, ticket price, website, or photos on drafts", () => {
    const draft = destinationProfiles.find((p) => p.id === "vn-18-d01");
    expect(draft).toBeDefined();
    expect(draft?.latitude).toBeNull();
    expect(draft?.longitude).toBeNull();
    expect(draft?.address_text).toBeNull();
    expect(draft?.opening_hours).toBeNull();
    expect(draft?.ticket_price).toBeNull();
    expect(draft?.official_website).toBeNull();
    expect(draft?.phone).toBeNull();
    expect(draft?.image_urls).toHaveLength(1);
    expect(draft?.image_attributions[0]?.license_name).toBeTruthy();
    expect(draft?.image_attributions[0]?.source).toContain("commons.wikimedia.org");
    expect(draft?.qr_code_url).toBeNull();
    expect(draft?.rating).toBeNull();
    expect(draft?.coordinates_status).toBe("not_verified");
  });

  it("only exposes locally stored destination images with recorded source and license", () => {
    const seededImages = seedDataset.destination_profiles.filter((p) => p.image_urls.length > 0);
    expect(seededImages.length).toBeGreaterThan(0);
    expect(seededImages.every((p) => p.image_urls[0].startsWith("/images/destinations/"))).toBe(true);
    expect(seededImages.every((p) => p.image_attributions?.[0]?.author && p.image_attributions[0].license_name && p.image_attributions[0].license_url && p.image_attributions[0].source)).toBe(true);
  });

  it("searches administrative units and approved destinations by legacy province names", () => {
    const haGiangUnits = filterAdministrativeUnits(administrativeUnits, {
      query: "Hà Giang",
    });
    expect(haGiangUnits.map((u) => u.id)).toContain("vn-18");

    const quangNamDests = filterDestinations(
      destinationProfiles,
      administrativeUnits,
      { query: "Quảng Nam", includeDrafts: false },
    );
    expect(quangNamDests.some((p) => p.id === "pho-co-hoi-an")).toBe(true);

    const kienGiangDests = filterDestinations(
      destinationProfiles,
      administrativeUnits,
      { query: "kien giang", includeDrafts: false },
    );
    expect(kienGiangDests.some((p) => p.id === "phu-quoc")).toBe(true);

    const thHueDests = filterDestinations(
      destinationProfiles,
      administrativeUnits,
      { query: "Thừa Thiên Huế", includeDrafts: false },
    );
    expect(thHueDests.some((p) => p.id === "imperial-city")).toBe(true);
  });

  it("marks EN/KO/JA/ZH-CN translations as pending until translated and approved", () => {
    const draft = destinationProfiles.find((p) => p.id === "vn-01-d01")!;
    expect(draft.translation_targets).toEqual(["en", "ko", "ja", "zh-CN"]);
    expect(draft.translation_status).toBe("vi_only_translation_pending");
    expect(approvedLanguageCount(draft)).toBe(1);
    expect(draft.translations.en.status).toBe("pending");
    expect(draft.translations.ko.status).toBe("pending");
    expect(draft.translations.ja.status).toBe("pending");
    expect(draft.translations["zh-CN"].status).toBe("pending");

    const resolvedEn = resolveDestinationField("en", draft, "description");
    expect(resolvedEn.pending).toBe(true);
    expect(resolvedEn.text).toBe(draft.short_description);

    const nextTranslations = {
      ...draft.translations,
      en: {
        status: "approved" as const,
        name: "Hanoi Old Quarter",
        short_description: "Historic craft and merchant streets around Hoan Kiem Lake.",
        story: null,
        address_text: null,
      },
    };
    expect(computeTranslationStatus(nextTranslations)).toBe(
      "partial_translations_approved",
    );
  });
});
