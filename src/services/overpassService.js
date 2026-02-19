/**
 * Overpass API service — queries OSM for commercial refrigeration businesses
 * within a given radius of a lat/lng center point.
 *
 * To swap in Google Places API in production, replace this file with
 * placesService.js using VITE_GOOGLE_MAPS_API_KEY and the same return shape.
 *
 * Returned business objects:
 *   { id, name, category, lat, lng, address, phone, tags }
 */

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Search radius in meters (5 miles ≈ 8047 m)
const RADIUS_M = 8047;

/**
 * Category labels mapped from OSM tags.
 */
const CATEGORY_MAP = {
  'craft=brewery': 'Brewery',
  'craft=winery': 'Winery',
  'craft=distillery': 'Distillery',
  'amenity=food_bank': 'Food Bank',
  'shop=seafood': 'Seafood',
  'shop=butcher': 'Butcher / Meat',
  'shop=frozen_food': 'Frozen Food',
  'shop=florist': 'Florist / Wholesale',
  'industrial=cold_storage': 'Cold Storage',
  'industrial=food_processing': 'Food Processor',
  'industrial=slaughterhouse': 'Meat Processor',
  'landuse=industrial': 'Industrial',
  'man_made=storage_tank': 'Storage / Cold Chain',
};

function buildQuery(lat, lng) {
  const r = RADIUS_M;
  const around = `(around:${r},${lat},${lng})`;

  // Each union arm searches nodes, ways, and relations
  const arms = [
    `node[craft=brewery]${around};`,
    `way[craft=brewery]${around};`,
    `node[craft=winery]${around};`,
    `way[craft=winery]${around};`,
    `node[craft=distillery]${around};`,
    `way[craft=distillery]${around};`,
    `node[amenity=food_bank]${around};`,
    `way[amenity=food_bank]${around};`,
    `node[shop=seafood]${around};`,
    `way[shop=seafood]${around};`,
    `node[shop=butcher]${around};`,
    `way[shop=butcher]${around};`,
    `node[shop=frozen_food]${around};`,
    `way[shop=frozen_food]${around};`,
    `node[industrial=cold_storage]${around};`,
    `way[industrial=cold_storage]${around};`,
    `node[industrial=food_processing]${around};`,
    `way[industrial=food_processing]${around};`,
    `node[industrial=slaughterhouse]${around};`,
    `way[industrial=slaughterhouse]${around};`,
    // Wholesale florists often tagged this way
    `node[shop=florist][wholesale=yes]${around};`,
    `way[shop=florist][wholesale=yes]${around};`,
    // Named industrial land with relevant keywords (fallback)
    `way[landuse=industrial][name~"cold|meat|fish|brew|floral|freez|storage",i]${around};`,
  ];

  return `[out:json][timeout:30];
(
  ${arms.join('\n  ')}
);
out center tags;`;
}

function tagToCategory(tags) {
  if (tags.craft === 'brewery') return 'Brewery';
  if (tags.craft === 'winery') return 'Winery';
  if (tags.craft === 'distillery') return 'Distillery';
  if (tags.amenity === 'food_bank') return 'Food Bank';
  if (tags.shop === 'seafood') return 'Seafood';
  if (tags.shop === 'butcher') return 'Butcher / Meat';
  if (tags.shop === 'frozen_food') return 'Frozen Food';
  if (tags.shop === 'florist') return 'Florist / Wholesale';
  if (tags.industrial === 'cold_storage') return 'Cold Storage';
  if (tags.industrial === 'food_processing') return 'Food Processor';
  if (tags.industrial === 'slaughterhouse') return 'Meat Processor';
  if (tags.landuse === 'industrial') return 'Industrial';
  return 'Business';
}

function elementToLatlng(el) {
  if (el.type === 'node') return { lat: el.lat, lng: el.lon };
  if (el.center) return { lat: el.center.lat, lng: el.center.lon };
  return null;
}

function formatAddress(tags) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean);
  return parts.join(', ') || null;
}

/**
 * Fetch businesses near a lat/lng center.
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<Array>} normalized business objects
 */
export async function fetchBusinessesNear(lat, lng) {
  const query = buildQuery(lat, lng);

  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!res.ok) {
    throw new Error(`Overpass request failed: ${res.status}`);
  }

  const data = await res.json();
  const elements = data.elements || [];

  const businesses = elements
    .map((el) => {
      const pos = elementToLatlng(el);
      if (!pos) return null;

      const tags = el.tags || {};
      const name = tags.name || tags['addr:housename'] || 'Unnamed Business';

      return {
        id: `${el.type}-${el.id}`,
        name,
        category: tagToCategory(tags),
        lat: pos.lat,
        lng: pos.lng,
        address: formatAddress(tags),
        phone: tags.phone || tags['contact:phone'] || null,
        website: tags.website || tags['contact:website'] || null,
        tags,
      };
    })
    .filter(Boolean);

  // Deduplicate by name + approximate position
  const seen = new Set();
  return businesses.filter((b) => {
    const key = `${b.name}|${b.lat.toFixed(4)}|${b.lng.toFixed(4)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
