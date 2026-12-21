import { Injectable, Logger } from '@nestjs/common';
import type { Coordinates, GeocodedPlace, GeocodingProvider, RouteEstimate, RoutingProvider } from './geo.types';

/**
 * Replaceable Nominatim geocoding adapter.
 * Respects usage policies via configurable base URL (supports self-hosted instances)
 * and explicit User-Agent header.
 */
@Injectable()
export class NominatimGeocodingProvider implements GeocodingProvider {
  private readonly logger = new Logger(NominatimGeocodingProvider.name);
  private readonly baseUrl =
    process.env.GEOCODING_BASE_URL ?? 'https://nominatim.openstreetmap.org';
  private readonly userAgent =
    process.env.GEOCODING_USER_AGENT ?? 'ServiceLane/0.1 (contact@servicelane.local)';

  async geocode(query: string): Promise<GeocodedPlace | null> {
    const trimmed = query.trim();
    if (!trimmed) return null;

    try {
      const url = new URL('/search', this.baseUrl);
      url.searchParams.set('q', trimmed);
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('limit', '1');

      const response = await fetch(url.toString(), {
        headers: { 'User-Agent': this.userAgent },
      });
      if (!response.ok) return null;

      const rows = (await response.json()) as Array<{
        display_name: string;
        lat: string;
        lon: string;
      }>;
      const first = rows[0];
      if (!first) return null;

      return {
        displayName: first.display_name,
        lat: Number(first.lat),
        lng: Number(first.lon),
        provider: 'nominatim',
      };
    } catch (err) {
      this.logger.warn(`Geocoding failed: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  }
}

/**
 * Replaceable OSRM-compatible routing adapter.
 * Configure ROUTING_BASE_URL to point at a self-hosted OSRM/Valhalla server in production.
 */
@Injectable()
export class OsrmRoutingProvider implements RoutingProvider {
  private readonly logger = new Logger(OsrmRoutingProvider.name);
  private readonly baseUrl = process.env.ROUTING_BASE_URL ?? '';

  async estimateRoute(from: Coordinates, to: Coordinates): Promise<RouteEstimate | null> {
    if (!this.baseUrl) return null;
    try {
      const url = `${this.baseUrl.replace(/\/$/, '')}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`;
      const response = await fetch(url);
      if (!response.ok) return null;
      const data = (await response.json()) as {
        routes?: Array<{ distance: number; duration: number }>;
      };
      const route = data.routes?.[0];
      if (!route) return null;
      return {
        distanceKm: Math.round((route.distance / 1000) * 100) / 100,
        durationMinutes: Math.max(1, Math.round(route.duration / 60)),
        provider: 'osrm',
      };
    } catch (err) {
      this.logger.warn(`Routing failed: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  }
}
