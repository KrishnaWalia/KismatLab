// Geographic helpers (JS side). Radius filtering itself happens in SQL via earthdistance.
const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

/** Haversine distance in km — used for display/validation alongside SQL earth_distance. */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** True spherical midpoint (average of 3-D unit vectors). */
export function geoMidpoint(lat1, lng1, lat2, lng2) {
  const p1 = [toRad(lat1), toRad(lng1)];
  const p2 = [toRad(lat2), toRad(lng2)];
  const x = Math.cos(p1[0]) * Math.cos(p1[1]) + Math.cos(p2[0]) * Math.cos(p2[1]);
  const y = Math.cos(p1[0]) * Math.sin(p1[1]) + Math.cos(p2[0]) * Math.sin(p2[1]);
  const z = Math.sin(p1[0]) + Math.sin(p2[0]);
  return {
    latitude: +toDeg(Math.atan2(z, Math.sqrt(x * x + y * y))).toFixed(5),
    longitude: +toDeg(Math.atan2(y, x)).toFixed(5),
  };
}
