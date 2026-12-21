import { Suspense } from 'react';
import { LoadingState } from '@/components/shared/async-states';
import { WorkshopDiscoveryClient } from '@/features/workshops/workshop-discovery-client';

export const metadata = { title: 'Workshops' };

export default function WorkshopsPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Workshop Discovery
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
          Find independent workshops
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-foreground-secondary md:text-base">
          Filter by city, area, or service category. Spatial map discovery powered by MapLibre and
          PostGIS arrives in Phase 07.
        </p>
      </div>

      <Suspense fallback={<LoadingState rows={3} />}>
        <WorkshopDiscoveryClient />
      </Suspense>
    </div>
  );
}
