import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { seedDataset } from "./data";

const root = process.cwd();
const referenced = JSON.parse(readFileSync(resolve(root, "database/imports/cham_viet_destination_profiles_102_with_image_references.json"), "utf8")) as {
  destination_profiles: Array<{ id: string; image_references: Array<{ role: string; direct_image_url: string | null }> }>;
};
const manifestIds = readFileSync(resolve(root, "database/imports/cham_viet_image_manifest_102_destinations.csv"), "utf8")
  .trim().split(/\r?\n/).slice(1).map((line) => line.split(",", 1)[0]);

describe("destination image research references", () => {
  it("maps each of the 102 reference rows to the same destination id", () => {
    const profileIds = seedDataset.destination_profiles.map((p) => p.id).sort();
    expect(referenced.destination_profiles).toHaveLength(102);
    expect(new Set(referenced.destination_profiles.map((p) => p.id)).size).toBe(102);
    expect(new Set(manifestIds).size).toBe(102);
    expect(manifestIds.sort()).toEqual(profileIds);
    expect(referenced.destination_profiles.map((p) => p.id).sort()).toEqual(profileIds);
  });

  it("keeps search references separate and checks every published image has rights metadata", () => {
    expect(referenced.destination_profiles.every((p) => p.image_references.length >= 3)).toBe(true);
    const withImages = seedDataset.destination_profiles.filter((p) => p.image_urls.length > 0);
    expect(withImages.every((p) => p.image_attributions?.[0]?.license_name && p.image_attributions[0].license_url && p.image_attributions[0].source)).toBe(true);
    expect(withImages.every((p) => p.image_urls.every((url) => url.startsWith("/images/destinations/")))).toBe(true);
  });
});
