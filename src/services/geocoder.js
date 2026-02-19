/**
 * Nominatim geocoder — converts an address/city/ZIP string to {lat, lng}.
 * Free, no API key required. Rate limit: 1 req/sec per OSM policy.
 *
 * Swap this file for a Google Maps Geocoding implementation
 * (using VITE_GOOGLE_MAPS_API_KEY) to get richer results in production.
 */

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

export async function geocodeAddress(query) {
  if (!query || !query.trim()) {
    throw new Error('Address query is required');
  }

  const params = new URLSearchParams({
    q: query.trim(),
    format: 'json',
    limit: '1',
    addressdetails: '1',
  });

  const res = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: {
      // Nominatim requires a User-Agent per their usage policy
      'Accept-Language': 'en',
    },
  });

  if (!res.ok) {
    throw new Error(`Geocoding request failed: ${res.status}`);
  }

  const data = await res.json();

  if (!data || data.length === 0) {
    throw new Error(`No results found for "${query}"`);
  }

  const { lat, lon, display_name } = data[0];
  return {
    lat: parseFloat(lat),
    lng: parseFloat(lon),
    displayName: display_name,
  };
}
