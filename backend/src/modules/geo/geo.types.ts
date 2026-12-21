export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeocodedPlace {
  displayName: string;
  lat: number;
  lng: number;
  provider: string;
}

export interface GeocodingProvider {
  geocode(query: string): Promise<GeocodedPlace | null>;
}

export interface RouteEstimate {
  distanceKm: number;
  durationMinutes: number;
  provider: string;
}

export interface RoutingProvider {
  estimateRoute(from: Coordinates, to: Coordinates): Promise<RouteEstimate | null>;
}

/** Haversine great-circle distance in kilometers (fallback / pre-PostGIS helper). */
export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 100) / 100;
}
