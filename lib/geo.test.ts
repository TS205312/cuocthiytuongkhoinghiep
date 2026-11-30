import { describe, expect, it } from "vitest";
import { distanceKm } from "./geo";

describe("distanceKm", () => {
  it("returns zero for the same point", () =>
    expect(distanceKm([16.47, 107.58], [16.47, 107.58])).toBe(0));
  it("calculates a one-degree equatorial arc", () =>
    expect(distanceKm([0, 0], [0, 1])).toBeCloseTo(111.195, 2));
  it("is symmetric", () =>
    expect(distanceKm([16.45, 107.54], [16.47, 107.58])).toBeCloseTo(
      distanceKm([16.47, 107.58], [16.45, 107.54]),
      8,
    ));
  it("rejects neither hemisphere nor date-line coordinates", () =>
    expect(distanceKm([0, 179.5], [0, -179.5])).toBeCloseTo(111.2, 0));
});
