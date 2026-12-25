const EARTH_RADIUS_M = 6371000;
const toRad = (deg) => (deg * Math.PI) / 180;

// Haversine formula: distance in meters between two points on the globe.
export function distanceMeters(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

// A square around a point, used to narrow the database query before
// measuring exact distances. 1 degree of latitude is about 111 km.
export function boundingBox({ lat, lng }, radius) {
  const dLat = radius / 111000;
  const dLng = radius / (111000 * Math.max(Math.cos(toRad(lat)), 0.01));
  return {
    lat: { $gte: lat - dLat, $lte: lat + dLat },
    lng: { $gte: lng - dLng, $lte: lng + dLng },
  };
}
