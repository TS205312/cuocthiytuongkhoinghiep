import { describe, expect, it } from "vitest";
import { eventText, placeText, productText, t, type Locale } from "./i18n";
const locales: Locale[] = ["vi", "en", "ko", "ja", "zh"];

describe("localization data", () => {
  it("provides localized navigation and product safety labels in all supported languages", () => {
    for (const locale of locales) {
      expect(t(locale, "home")).not.toBe("home");
      expect(t(locale, "sampleCatalog")).not.toBe("sampleCatalog");
      expect(t(locale, "locationUnverified")).not.toBe("locationUnverified");
    }
  });
  it("uses translated narratives and does not invent a shop address", () => {
    for (const locale of locales) {
      const description = placeText(
        locale,
        "imperial-city",
        "description",
        "Vietnamese description",
      );
      if (locale !== "vi")
        expect(description).not.toBe("Vietnamese description");
      expect(placeText(locale, "silk-store", "address", "street address")).toBe(
        t(locale, "locationUnverified"),
      );
    }
  });
  it("labels unverified events in the selected language", () => {
    expect(
      eventText("ja", "ao-dai-festival", "description", "fallback"),
    ).toContain("確認");
    expect(eventText("zh", "vietnam-fair", "date", "fallback")).toContain(
      "日程",
    );
  });
  it("localizes sample listings while retaining provenance warnings", () => {
    expect(productText("ko", "non-la", "description", "fallback")).toContain(
      "확인",
    );
    expect(productText("en", "tea", "origin", "fallback")).toContain(
      "Unverified",
    );
  });
});
