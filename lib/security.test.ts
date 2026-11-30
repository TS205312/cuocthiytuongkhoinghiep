import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./security";

describe("safeRedirectPath", () => {
  const origin = "https://chamviet.example";
  it("accepts same-origin paths and query strings", () => {
    expect(safeRedirectPath("/reset-password?from=email", origin)).toBe(
      "/reset-password?from=email",
    );
  });
  it("rejects absolute and protocol-relative destinations", () => {
    expect(safeRedirectPath("https://evil.example", origin)).toBe("/");
    expect(safeRedirectPath("//evil.example", origin)).toBe("/");
  });
  it("rejects backslash-based authority confusion", () => {
    expect(safeRedirectPath("/\\evil.example", origin)).toBe("/");
    expect(safeRedirectPath("\\\\evil.example", origin)).toBe("/");
  });
});
