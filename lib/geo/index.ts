export type Coordinates = [latitude: number, longitude: number];
/** Great-circle distance between latitude/longitude pairs in kilometres. */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const radians = Math.PI / 180,
    latDelta = (b[0] - a[0]) * radians,
    lonDelta = (b[1] - a[1]) * radians;
  const h =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(a[0] * radians) *
      Math.cos(b[0] * radians) *
      Math.sin(lonDelta / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
