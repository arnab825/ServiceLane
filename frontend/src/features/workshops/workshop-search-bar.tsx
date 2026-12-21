'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  CalendarCheck,
  CircleDot,
  Disc,
  Gauge,
  MapPin,
  Search,
  Wind,
  Wrench,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '@/lib/public-data';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  '': <Wrench className="h-4 w-4" />,
  'periodic-maintenance': <CalendarCheck className="h-4 w-4" />,
  'brake-service': <Disc className="h-4 w-4" />,
  'ac-cooling': <Wind className="h-4 w-4" />,
  diagnostics: <Activity className="h-4 w-4" />,
  'tyres-alignment': <CircleDot className="h-4 w-4" />,
  'suspension-steering': <Gauge className="h-4 w-4" />,
};

interface WorkshopSearchBarProps {
  tone?: 'dark' | 'light';
  initialQuery?: string;
  initialService?: string;
}

export function WorkshopSearchBar({
  tone = 'dark',
  initialQuery = '',
  initialService = '',
}: WorkshopSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState(initialQuery);
  const [service, setService] = React.useState(initialService);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (service) params.set('service', service);
    const qs = params.toString();
    router.push(qs ? `/workshops?${qs}` : '/workshops');
  }

  const isDark = tone === 'dark';

  return (
    <form
      onSubmit={handleSubmit}
      className={
        isDark
          ? 'grid gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md sm:grid-cols-[1.2fr_0.9fr_auto]'
          : 'grid gap-2 rounded-2xl border border-border bg-surface p-2 shadow-[var(--shadow-card)] sm:grid-cols-[1.2fr_0.9fr_auto]'
      }
      aria-label="Search independent workshops"
    >
      <div className="relative flex min-w-0 items-center">
        <MapPin
          className={
            isDark
              ? 'pointer-events-none absolute left-3 h-4 w-4 text-slate-300'
              : 'pointer-events-none absolute left-3 h-4 w-4 text-foreground-muted'
          }
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="City or workshop name"
          aria-label="Location or workshop name"
          className={
            isDark
              ? 'h-11 w-full min-w-0 rounded-xl bg-white/5 pl-9 pr-3 text-sm text-white placeholder:text-slate-300/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'
              : 'h-11 w-full min-w-0 rounded-xl bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'
          }
        />
      </div>

      <Select
        value={service}
        onChange={(e) => setService(e.target.value)}
        aria-label="Service category"
        tone={isDark ? 'dark' : 'auto'}
        leadingIcon={<Wrench className="h-4 w-4" />}
        optionIcons={SERVICE_ICONS}
        className="h-11 rounded-xl border-0 bg-background hover:bg-surface-muted"
      >
        <option value="">All services</option>
        {SERVICE_CATEGORIES.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.title}
          </option>
        ))}
      </Select>

      <Button type="submit" size="md" className="h-11 rounded-xl px-5">
        <Search className="h-4 w-4" />
        Find Workshops
      </Button>
    </form>
  );
}
