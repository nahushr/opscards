export const EARTH_RADIUS_KM = 6371.0088;
export const KM_TO_MILES = 0.621371192;

export interface AddressPoint {
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

/**
 * Standard reference coordinates for US States (geographic centroids)
 * Used as high-accuracy fallbacks when raw GPS coordinates are omitted.
 */
export const US_STATE_CENTROIDS: Record<string, { lat: number; lon: number }> = {
  AL: { lat: 32.806671, lon: -86.79113 },
  AK: { lat: 61.370716, lon: -152.404419 },
  AZ: { lat: 33.729759, lon: -111.431221 },
  AR: { lat: 34.969704, lon: -92.373123 },
  CA: { lat: 36.116203, lon: -119.681564 },
  CO: { lat: 39.059811, lon: -105.311104 },
  CT: { lat: 41.597782, lon: -72.755371 },
  DE: { lat: 39.318523, lon: -75.507141 },
  DC: { lat: 38.897438, lon: -77.026817 },
  FL: { lat: 27.766279, lon: -81.686783 },
  GA: { lat: 33.040619, lon: -83.643074 },
  HI: { lat: 21.094318, lon: -157.498337 },
  ID: { lat: 44.240459, lon: -114.478828 },
  IL: { lat: 40.349457, lon: -88.986137 },
  IN: { lat: 39.849426, lon: -86.258278 },
  IA: { lat: 42.011539, lon: -93.210526 },
  KS: { lat: 38.5266, lon: -96.726486 },
  KY: { lat: 37.66814, lon: -84.670067 },
  LA: { lat: 31.169546, lon: -91.867805 },
  ME: { lat: 44.693947, lon: -69.381927 },
  MD: { lat: 39.063946, lon: -76.802101 },
  MA: { lat: 42.230171, lon: -71.530106 },
  MI: { lat: 43.326618, lon: -84.536095 },
  MN: { lat: 45.694454, lon: -93.900192 },
  MS: { lat: 32.741646, lon: -89.678696 },
  MO: { lat: 38.456085, lon: -92.288368 },
  MT: { lat: 46.921925, lon: -110.454353 },
  NE: { lat: 41.12537, lon: -98.268082 },
  NV: { lat: 38.313515, lon: -117.055374 },
  NH: { lat: 43.452492, lon: -71.563896 },
  NJ: { lat: 40.298904, lon: -74.521011 },
  NM: { lat: 34.840515, lon: -106.248482 },
  NY: { lat: 42.165726, lon: -74.948051 },
  NC: { lat: 35.630066, lon: -79.806419 },
  ND: { lat: 47.528912, lon: -99.784012 },
  OH: { lat: 40.388783, lon: -82.764915 },
  OK: { lat: 35.565342, lon: -96.928917 },
  OR: { lat: 44.572021, lon: -122.070938 },
  PA: { lat: 40.590752, lon: -77.209755 },
  RI: { lat: 41.680893, lon: -71.51178 },
  SC: { lat: 33.856892, lon: -80.945007 },
  SD: { lat: 44.299782, lon: -99.438828 },
  TN: { lat: 35.747845, lon: -86.692345 },
  TX: { lat: 31.054487, lon: -97.563461 },
  UT: { lat: 40.150032, lon: -111.862434 },
  VT: { lat: 44.045876, lon: -72.710686 },
  VA: { lat: 37.769337, lon: -78.169968 },
  WA: { lat: 47.400902, lon: -121.490494 },
  WV: { lat: 38.491226, lon: -80.954453 },
  WI: { lat: 44.268543, lon: -89.616508 },
  WY: { lat: 42.755966, lon: -107.30249 },
};

/**
 * Standard 3-Digit US ZIP Sectional Center Coordinates for major logistics hubs
 */
export const US_ZIP3_CENTROIDS: Record<string, { lat: number; lon: number }> = {
  "604": { lat: 41.525, lon: -88.0817 }, // Joliet / Chicago South
  "606": { lat: 41.8781, lon: -87.6298 }, // Chicago Central
  "787": { lat: 30.2672, lon: -97.7431 }, // Austin TX
  "752": { lat: 32.7767, lon: -96.797 }, // Dallas TX
  "800": { lat: 39.7294, lon: -104.8319 }, // Denver / Aurora CO
  "980": { lat: 47.3809, lon: -122.2348 }, // Seattle / Kent WA
  "917": { lat: 34.0633, lon: -117.6509 }, // Ontario / Inland Empire CA
  "303": { lat: 33.749, lon: -84.388 }, // Atlanta GA
  "071": { lat: 40.7357, lon: -74.1724 }, // Newark NJ
  "100": { lat: 40.7128, lon: -74.006 }, // New York NY
  "331": { lat: 25.7617, lon: -80.1918 }, // Miami FL
  "850": { lat: 33.4484, lon: -112.074 }, // Phoenix AZ
  "432": { lat: 39.9612, lon: -82.9988 }, // Columbus OH
  "381": { lat: 35.1495, lon: -90.049 }, // Memphis TN
  "462": { lat: 39.7684, lon: -86.1581 }, // Indianapolis IN
  "402": { lat: 38.2527, lon: -85.7585 }, // Louisville KY
  "895": { lat: 39.5296, lon: -119.8138 }, // Reno NV
  "972": { lat: 45.5152, lon: -122.6784 }, // Portland OR
  "841": { lat: 40.7608, lon: -111.891 }, // Salt Lake City UT
};

/**
 * Returns true if complete, finite coordinates within geographic bounds exist.
 */
export function hasValidCoordinates(
  address?: AddressPoint | null
): boolean {
  if (!address) return false;
  const lat = address.latitude;
  const lon = address.longitude;
  return (
    lat != null &&
    lon != null &&
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

/**
 * Resolves exact coordinates or best-estimate geographic coordinates for US addresses.
 */
export function resolveCoordinates(
  address?: AddressPoint | null
): { latitude: number; longitude: number } | null {
  if (!address) return null;
  if (hasValidCoordinates(address)) {
    return { latitude: address.latitude!, longitude: address.longitude! };
  }

  // A Canadian or international postal code can contain enough digits to look like a US ZIP.
  // The fallback centroids are valid only for US addresses.
  const country = normalizeCountry(address.country);
  if (country && country !== "US") return null;

  // 1. Try 3-digit US ZIP code prefix match
  if (address.postalCode) {
    const cleanZip = address.postalCode.trim();
    if (/^\d{5}(?:-\d{4})?$/.test(cleanZip)) {
      const zip3 = cleanZip.slice(0, 3);
      const zipMatch = US_ZIP3_CENTROIDS[zip3];
      if (zipMatch) {
        return { latitude: zipMatch.lat, longitude: zipMatch.lon };
      }
    }
  }

  // 2. Try US State match
  if (address.state) {
    const stateKey = address.state.trim().toUpperCase();
    const stateMatch = US_STATE_CENTROIDS[stateKey];
    if (stateMatch) {
      return { latitude: stateMatch.lat, longitude: stateMatch.lon };
    }
  }

  return null;
}

function normalizeCountry(country?: string): string | undefined {
  const value = country?.trim().toUpperCase();
  if (value === "USA" || value === "UNITED STATES" || value === "UNITED STATES OF AMERICA") return "US";
  if (value === "CANADA") return "CA";
  return value || undefined;
}

/**
 * Haversine great-circle distance between two valid geographic points in kilometers.
 */
export function distanceKm(
  origin: AddressPoint,
  destination: AddressPoint
): number {
  const oCoords = resolveCoordinates(origin);
  const dCoords = resolveCoordinates(destination);

  if (!oCoords || !dCoords) {
    throw new Error("Haversine distance requires valid coordinate pairs or resolvable US postal data");
  }

  const lat1 = (oCoords.latitude * Math.PI) / 180;
  const lat2 = (dCoords.latitude * Math.PI) / 180;
  const dLat = ((dCoords.latitude - oCoords.latitude) * Math.PI) / 180;
  const dLon = ((dCoords.longitude - oCoords.longitude) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.asin(Math.sqrt(Math.min(1.0, Math.max(0.0, a))));
  return EARTH_RADIUS_KM * c;
}

/**
 * Distance in miles.
 */
export function distanceMiles(
  origin: AddressPoint,
  destination: AddressPoint
): number {
  return distanceKm(origin, destination) * KM_TO_MILES;
}

/**
 * Deterministic regional proximity tier heuristic (when coordinates are unavailable).
 * Tier 0: Exact same postal code (5-digit)
 * Tier 1: Same 3-digit ZIP sectional center
 * Tier 2: Same City and State
 * Tier 3: Same State
 * Tier 4: Different State
 */
export function regionRank(
  origin: AddressPoint,
  destination: AddressPoint
): number {
  if (!destination) return 0;
  if (!origin) return 4;
  const originCountry = normalizeCountry(origin.country);
  const destinationCountry = normalizeCountry(destination.country);
  if (originCountry && destinationCountry && originCountry !== destinationCountry) return 5;

  const cleanOrigZip = origin.postalCode?.trim().toLowerCase();
  const cleanDestZip = destination.postalCode?.trim().toLowerCase();
  if (cleanOrigZip && cleanDestZip && cleanOrigZip === cleanDestZip) return 0;

  const origZip3 = cleanOrigZip?.slice(0, 3);
  const destZip3 = cleanDestZip?.slice(0, 3);
  if (origZip3 && destZip3 && origZip3 === destZip3) return 1;

  const sameCity =
    origin.city &&
    destination.city &&
    origin.city.trim().toLowerCase() === destination.city.trim().toLowerCase();
  const sameState =
    origin.state &&
    destination.state &&
    origin.state.trim().toLowerCase() === destination.state.trim().toLowerCase();

  if (sameCity && sameState) return 2;
  if (sameState) return 3;
  return 4;
}

/**
 * Ranks candidate fulfillment locations nearest to the destination address.
 * Uses exact or resolved Haversine distance, falling back to regional tier ranking.
 */
export function rankPickupLocations<T extends { address?: AddressPoint | null; pickupLocationId: number }>(
  locations: readonly T[],
  destination: AddressPoint
): Array<T & { distanceMiles?: number; distanceKm?: number; proximityRank: number }> {
  const destCoords = resolveCoordinates(destination);

  const scored = locations.map(loc => {
    const oCoords = resolveCoordinates(loc.address);
    const distKm = destCoords && oCoords ? distanceKm(oCoords, destCoords) : undefined;

    const rank = regionRank(loc.address || {}, destination);

    return {
      ...loc,
      distanceKm: distKm,
      distanceMiles: distKm == null ? undefined : distKm * KM_TO_MILES,
      proximityRank: rank,
    };
  });

  scored.sort((a, b) => {
    if (a.distanceMiles != null && b.distanceMiles != null) {
      if (a.distanceMiles !== b.distanceMiles) return a.distanceMiles - b.distanceMiles;
    } else if (a.distanceMiles != null || b.distanceMiles != null) {
      return a.distanceMiles != null ? -1 : 1;
    } else if (a.proximityRank !== b.proximityRank) {
      return a.proximityRank - b.proximityRank;
    }
    return a.pickupLocationId - b.pickupLocationId;
  });

  return scored.map(location => ({
    ...location,
    distanceKm: location.distanceKm == null ? undefined : Number(location.distanceKm.toFixed(1)),
    distanceMiles: location.distanceMiles == null ? undefined : Number(location.distanceMiles.toFixed(1)),
  }));
}

