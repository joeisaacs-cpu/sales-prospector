/**
 * Haversine distance between two lat/lng pairs.
 * Returns distance in miles by default.
 */
const EARTH_RADIUS_MI = 3958.8;
const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * @param {number} lat1
 * @param {number} lng1
 * @param {number} lat2
 * @param {number} lng2
 * @param {'mi'|'km'} unit
 * @returns {number}
 */
export function haversineDistance(lat1, lng1, lat2, lng2, unit = 'mi') {
  const R = unit === 'km' ? EARTH_RADIUS_KM : EARTH_RADIUS_MI;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Returns a formatted distance string like "0.8 mi" or "12.3 mi"
 */
export function formatDistance(lat1, lng1, lat2, lng2) {
  const d = haversineDistance(lat1, lng1, lat2, lng2);
  if (d < 0.1) return `${Math.round(d * 5280)} ft`;
  return `${d.toFixed(1)} mi`;
}
