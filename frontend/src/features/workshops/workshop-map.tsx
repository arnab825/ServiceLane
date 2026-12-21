'use client';

import * as React from 'react';
import Link from 'next/link';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowRight, LocateFixed, MapPin } from 'lucide-react';
import type { PublicWorkshop } from '@/lib/public-data';
import { Button } from '@/components/ui/button';

interface WorkshopMapProps {
  workshops: readonly PublicWorkshop[];
}

export function WorkshopMap({ workshops }: WorkshopMapProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const [selected, setSelected] = React.useState<PublicWorkshop | null>(workshops[0] ?? null);
  const [locError, setLocError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const first = workshops[0];
    const center: [number, number] = first ? [first.lng, first.lat] : [77.5946, 12.9716];

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '&copy; OpenStreetMap contributors',
          },
        },
        layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }],
      },
      center,
      zoom: workshops.length === 1 ? 12 : 5.2,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    if (workshops.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      workshops.forEach((shop) => bounds.extend([shop.lng, shop.lat]));
      map.fitBounds(bounds, { padding: 72, maxZoom: 12, duration: 0 });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [workshops]);

  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const markers = workshops.map((shop) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', shop.name);
      el.className = 'cursor-pointer border-0 bg-transparent p-0';
      el.innerHTML =
        '<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;border:2px solid #fff;background:#1D5EFF;box-shadow:0 4px 12px rgba(29,94,255,0.4);transition:transform 150ms ease"><span style="width:8px;height:8px;border-radius:9999px;background:#fff;display:block"></span></span>';
      el.addEventListener('click', () => {
        setSelected(shop);
        map.flyTo({ center: [shop.lng, shop.lat], zoom: 12, essential: true });
      });

      return new maplibregl.Marker({ element: el }).setLngLat([shop.lng, shop.lat]).addTo(map);
    });

    return () => {
      markers.forEach((m) => m.remove());
    };
  }, [workshops]);

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported in this browser.');
      return;
    }
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        mapRef.current?.flyTo({
          center: [pos.coords.longitude, pos.coords.latitude],
          zoom: 11,
          essential: true,
        });
      },
      () => {
        setLocError('Location permission denied. Select a city manually above.');
      },
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-foreground-muted">
          Open-source MapLibre GL JS + OpenStreetMap tiles (configurable for production hosting).
        </p>
        <Button variant="outline" size="sm" onClick={handleLocateMe}>
          <LocateFixed className="h-3.5 w-3.5" />
          Use My Location
        </Button>
      </div>
      {locError && <p className="text-xs text-status-attention-fg">{locError}</p>}

      <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted">
        <div ref={containerRef} className="h-full w-full" />
        {selected && (
          <div className="absolute bottom-3 left-3 right-3 max-w-sm rounded-xl border border-border bg-surface/95 p-4 shadow-[var(--shadow-float)] backdrop-blur-sm">
            <p className="font-display text-sm font-semibold text-foreground">{selected.name}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-foreground-secondary">
              <MapPin className="h-3 w-3 text-accent" />
              {selected.area}, {selected.city} · Demo listing
            </p>
            <Link
              href={`/workshops/${selected.slug}`}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              View workshop details
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
