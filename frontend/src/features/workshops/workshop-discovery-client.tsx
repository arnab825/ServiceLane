'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Clock, List, Map as MapIcon, MapPin, Search, Star } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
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

interface LiveWorkshopListItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  verifiedAt: string | null;
  primaryBranch: {
    id: string;
    name: string;
    area: string | null;
    city: string;
    state: string | null;
    latitude: number | null;
    longitude: number | null;
  } | null;
  serviceCount: number;
  averageRating: number | null;
  reviewCount: number;
}

interface LiveWorkshopListResponse {
  items: LiveWorkshopListItem[];
  total: number;
  limit: number;
  offset: number;
}

interface LiveCategory {
  id: string;
  slug: string;
  name: string;
  serviceCount: number;
}

export function WorkshopDiscoveryClient() {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = React.useState(paramsKey);
  const [query, setQuery] = React.useState(searchParams.get('q') ?? '');
  const [selectedService, setSelectedService] = React.useState(searchParams.get('service') ?? '');
  const [viewMode, setViewMode] = React.useState<'list' | 'map'>('list');

  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setQuery(searchParams.get('q') ?? '');
    setSelectedService(searchParams.get('service') ?? '');
  }

  const trimmedQuery = query.trim();
  const workshopsQuery = useQuery({
    queryKey: ['public-workshops', trimmedQuery, selectedService],
    queryFn: () => {
      const params = new URLSearchParams();
      if (trimmedQuery) params.set('search', trimmedQuery);
      if (selectedService) params.set('categorySlug', selectedService);
      const qs = params.toString();
      return apiRequest<LiveWorkshopListResponse>(`/workshops${qs ? `?${qs}` : ''}`);
    },
    staleTime: 60_000,
    retry: false,
  });

  const categoriesQuery = useQuery({
    queryKey: ['public-catalog-categories'],
    queryFn: () => apiRequest<LiveCategory[]>('/catalog/categories'),
    staleTime: 300_000,
    retry: false,
  });

  const categoryOptions = React.useMemo(() => {
    if (categoriesQuery.data && categoriesQuery.data.length > 0) {
      return categoriesQuery.data.map((c) => ({ slug: c.slug, title: c.name }));
    }
    return SERVICE_CATEGORIES.map((c) => ({ slug: c.slug, title: c.title }));
  }, [categoriesQuery.data]);

  const hasLiveResults =
    workshopsQuery.isSuccess && workshopsQuery.data.items.length > 0;
  const isUsingDemo = !hasLiveResults;

  const displayedWorkshops = React.useMemo(() => {
    if (hasLiveResults) {
      return workshopsQuery.data.items.map((shop) => ({
        slug: shop.slug,
        name: shop.name,
        area: shop.primaryBranch?.area ?? shop.primaryBranch?.name ?? 'Main Branch',
        city: shop.primaryBranch?.city ?? 'India',
        address: shop.primaryBranch?.name ?? '',
        hours: `${shop.serviceCount} active service${shop.serviceCount === 1 ? '' : 's'}`,
        services: selectedService ? [selectedService] : [],
        specialties: [
          shop.verifiedAt ? 'Verified Workshop' : 'Active Workshop',
          shop.averageRating !== null ? `${shop.averageRating} ★ (${shop.reviewCount})` : 'New Listing',
        ],
        image: '/images/workshop-bay.jpg',
        imageAlt: `${shop.name} independent workshop`,
        summary:
          shop.description ??
          'Independent workshop accepting digital bookings and transparent repair estimates.',
        isDemoListing: false as const,
        startingNote: 'Itemized estimate shared after intake inspection',
        lat: shop.primaryBranch?.latitude ?? 12.9716,
        lng: shop.primaryBranch?.longitude ?? 77.5946,
        averageRating: shop.averageRating,
        reviewCount: shop.reviewCount,
      }));
    }

    const q = trimmedQuery.toLowerCase();
    return DEMO_WORKSHOPS.filter((shop) => {
      const matchesService = !selectedService || shop.services.includes(selectedService);
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.area.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        shop.specialties.some((s) => s.toLowerCase().includes(q));
      return matchesService && matchesQuery;
    }).map((shop) => ({
      ...shop,
      averageRating: null as number | null,
      reviewCount: 0,
    }));
  }, [hasLiveResults, workshopsQuery.data, trimmedQuery, selectedService]);

  const isLoading = workshopsQuery.isLoading;

  return (
    <div className="space-y-6">
      {isUsingDemo && (
        <DemoContentBanner text="Showing demonstration workshop listings while live database workshops are unavailable or empty." />
      )}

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
            onClick={() => {
              setQuery('');
              setSelectedService('');
            }}
            className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground-secondary transition-colors hover:border-border-strong hover:text-foreground"
          >
            Reset filters
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedService('')}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                !selectedService
                  ? 'border-accent bg-accent-subtle text-accent'
                  : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
              )}
            >
              All Services
            </button>
            {categoryOptions.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => setSelectedService(category.slug)}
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
      {isLoading ? (
        <LoadingState rows={3} />
      ) : displayedWorkshops.length === 0 ? (
        <EmptyState
          title="No matching workshops found"
          description="Try clearing your search term or selecting a different service category."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery('');
            setSelectedService('');
          }}
        />
      ) : viewMode === 'map' ? (
        <WorkshopMap workshops={displayedWorkshops as unknown as typeof DEMO_WORKSHOPS} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedWorkshops.map((shop) => (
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
                  {shop.isDemoListing ? (
                    <Badge variant="neutral" className="shrink-0">
                      Demo
                    </Badge>
                  ) : shop.averageRating !== null ? (
                    <Badge variant="accent" className="shrink-0 inline-flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current" />
                      {shop.averageRating}
                    </Badge>
                  ) : (
                    <Badge variant="neutral" className="shrink-0">
                      Live
                    </Badge>
                  )}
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
