/**
 * Local leads service — filters pre-geocoded leads.json by distance
 * from a search center. Drop-in replacement for overpassService.js.
 */

import { haversineDistance } from '../utils/distance';

const RADIUS_MI = 5;

let _cache = null;

async function getLeads() {
  if (_cache) return _cache;
  const res = await fetch('/leads.json');
  if (!res.ok) throw new Error('Failed to load leads data');
  _cache = await res.json();
  return _cache;
}

/**
 * Returns all leads within RADIUS_MI of the given lat/lng.
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<Array>}
 */
export async function fetchBusinessesNear(lat, lng) {
  const leads = await getLeads();

  return leads
    .filter((lead) => {
      if (lead.lat == null || lead.lng == null) return false;
      return haversineDistance(lat, lng, lead.lat, lead.lng) <= RADIUS_MI;
    })
    .map((lead) => ({
      id:       lead.id,
      name:     lead.name,
      category: lead.category,
      lat:      lead.lat,
      lng:      lead.lng,
      address:  lead.address,
      phone:    lead.phone,
      website:  lead.website,
      tags: {
        contactFirst: lead.contactFirst,
        contactLast:  lead.contactLast,
        contactTitle: lead.contactTitle,
        contactEmail: lead.contactEmail,
        notes:        lead.notes,
        source:       lead.source,
        city:         lead.city,
        state:        lead.state,
        zip:          lead.zip,
      },
    }));
}
