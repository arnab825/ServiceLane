'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Clock, List, Map as MapIcon, MapPin, Search } from 'lucide-react';
import { DEMO_WORKSHOPS, SERVICE_CATEGORIES } from '@/lib/public-data';
import { DemoContentBanner, EmptyState, LoadingState } from '@/components/shared/async-states';

const WorkshopMap = dynamic(
  () => import('@/features/workshops/workshop-map').then((mod) => mod.WorkshopMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-border bg-surface-muted text-sm text-foreground-secondary">
        Loading interactive map...
      </div>
    ),
  },
);
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function WorkshopDiscoveryClient() {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = React.useState(paramsKey);
  const [query, setQuery] = React.useState(searchParams.get('q') ?? '');
  const [selectedService, setSelectedService] = React.useState(searchParams.get('service') ?? '');
  const [viewMode, setViewMode] = React.useState<'list' | 'map'>('list');
  const [isFiltering, setIsFiltering] = React.useState(false);

  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setQuery(searchParams.get('q') ?? '');
    setSelectedService(searchParams.get('service') ?? '');
  }

  function triggerTransition(next: () => void) {
    setIsFiltering(true);
    next();
    window.setTimeout(() => setIsFiltering(false), 180);
  }

  const filteredWorkshops = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEMO_WORKSHOPS.filter((shop) => {
      const matchesService = !selectedService || shop.services.includes(selectedService);
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.area.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        shop.specialties.some((s) => s.toLowerCase().includes(q));
      return matchesService && matchesQuery;
    });
  }, [query, selectedService]);

  return (
    <div className="space-y-6">
      <DemoContentBanner text="Demonstration workshop listings shown until live database discovery connects in Phases 04–05." />

      {/* Search & Category Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="grid gap-3 md:grid-cols-[1.5fr_auto]">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-foreground-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by city (Bengaluru, Pune, Mumbai), area, or workshop name"
              aria-label="Search workshops"
              className="pl-9"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              triggerTransition(() => {
                setQuery('');
                setSelectedService('');
              })
            }
            className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground-secondary transition-colors hover:border-border-strong hover:text-foreground"
          >
            Reset filters
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => triggerTransition(() => setSelectedService(''))}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                !selectedService
                  ? 'border-accent bg-accent-subtle text-accent'
                  : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
              )}
            >
              All Services
            </button>
            {SERVICE_CATEGORIES.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => triggerTransition(() => setSelectedService(category.slug))}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  selectedService === category.slug
                    ? 'border-accent bg-accent-subtle text-accent'
                    : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
                )}
              >
                {category.title}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium',
                viewMode === 'list' ? 'bg-accent text-accent-foreground' : 'text-foreground-secondary',
              )}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium',
                viewMode === 'map' ? 'bg-accent text-accent-foreground' : 'text-foreground-secondary',
              )}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Results State */}
      {isFiltering ? (
        <LoadingState rows={3} />
      ) : filteredWorkshops.length === 0 ? (
        <EmptyState
          title="No matching workshops found"
          description="Try clearing your search term or selecting a different service category. More cities and live PostGIS map search arrive in Phases 05 and 07."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery('');
            setSelectedService('');
          }}
        />
      ) : viewMode === 'map' ? (
        <WorkshopMap workshops={filteredWorkshops} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredWorkshops.map((shop) => (
            <article
              key={shop.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
                <Image
                  src={shop.image}
                  alt={shop.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-foreground">
                      {shop.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-foreground-secondary">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
                      {shop.area}, {shop.city}
                    </p>
                  </div>
                  <Badge variant="neutral" className="shrink-0">
                    Demo
                  </Badge>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
                  {shop.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {shop.specialties.slice(0, 2).map((spec) => (
                    <Badge key={spec} variant="accent">
                      {spec}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-foreground-muted">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {shop.hours}
                  </span>
                  <Link
                    href={`/workshops/${shop.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-accent transition-transform group-hover:translate-x-0.5"
                  >
                    View
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
