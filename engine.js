const radians = degrees => degrees * Math.PI / 180;

export function distanceKm(from, to) {
  const dLat = radians(to.lat - from.lat);
  const dLon = radians(to.lon - from.lon);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(from.lat)) *
    Math.cos(radians(to.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export function rankPlaces(places, origin, category, radius) {
  return places
    .filter(place => place.id !== origin.excludeId && (category === "All places" || place.category === category))
    .map(place => ({ ...place, distance: distanceKm(origin, place) }))
    .filter(place => place.distance <= radius)
    .sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name));
}

export function isCoordinate(lat, lon) {
  return Number.isFinite(lat) && Number.isFinite(lon) &&
    Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

export function parseCoordinates(text) {
  const match = text.match(/^([-+]?(?:\d+(?:\.\d*)?|\.\d+))\s*,\s*([-+]?(?:\d+(?:\.\d*)?|\.\d+))$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lon = Number(match[2]);
  if (!isCoordinate(lat, lon)) return null;
  return { lat, lon, name: `${lat.toFixed(3)}, ${lon.toFixed(3)}` };
}

export function formatDistance(km) {
  if (km < 0.05) return "< 0.1 km";
  return `${km < 100 ? km.toFixed(1) : Math.round(km)} km`;
}
