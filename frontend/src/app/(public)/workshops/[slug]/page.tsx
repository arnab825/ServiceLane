import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, MapPin, ShieldCheck, Star } from 'lucide-react';
import { DEMO_WORKSHOPS, SERVICE_CATEGORIES } from '@/lib/public-data';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { WorkshopReviewsSection } from '@/features/workshops/workshop-reviews-section';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface LiveWorkshopDetail {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  verifiedAt: string | null;
  branches: Array<{
    id: string;
    name: string;
    isPrimary: boolean;
    addressLine1: string;
    area: string | null;
    city: string;
    state: string | null;
  }>;
  services: Array<{
    id: string;
    name: string;
    description: string | null;
    basePrice: number;
    durationMinutes: number;
    category: { id: string; slug: string; name: string };
  }>;
  averageRating: number | null;
  reviewCount: number;
}

async function fetchLiveWorkshop(slug: string): Promise<LiveWorkshopDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/workshops/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const payload = (await res.json().catch(() => null)) as
      | { success: true; data: LiveWorkshopDetail }
      | null;
    return payload?.success ? payload.data : null;
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return DEMO_WORKSHOPS.map((shop) => ({ slug: shop.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const live = await fetchLiveWorkshop(slug);
  if (live) return { title: live.name };
  const shop = DEMO_WORKSHOPS.find((w) => w.slug === slug);
  return { title: shop?.name ?? 'Workshop Detail' };
}

export default async function WorkshopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const live = await fetchLiveWorkshop(slug);
  const demo = live ? null : DEMO_WORKSHOPS.find((w) => w.slug === slug) ?? null;

  if (!live && !demo) notFound();

  const isLive = Boolean(live);
  const primaryBranch = live?.branches.find((b) => b.isPrimary) ?? live?.branches[0] ?? null;
  const title = live?.name ?? demo!.name;
  const address = live
    ? [primaryBranch?.addressLine1, primaryBranch?.area, primaryBranch?.city, primaryBranch?.state]
        .filter(Boolean)
        .join(', ') || 'Location pending'
    : demo!.address;
  const description =
    live?.description ??
    demo?.summary ??
    'Independent workshop accepting digital bookings and transparent repair estimates.';
  const image = demo?.image ?? '/images/workshop-bay.jpg';
  const imageAlt = demo?.imageAlt ?? `${title} independent workshop`;

  const offeredServices = demo
    ? SERVICE_CATEGORIES.filter((cat) => demo.services.includes(cat.slug))
    : [];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
      <Link
        href="/workshops"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to workshop directory
      </Link>

      {!isLive && (
        <div className="mt-4">
          <DemoContentBanner text="Demonstration workshop profile — live database records appear here automatically when available." />
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-surface-muted">
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {isLive ? (
                <>
                  <Badge variant="accent">
                    {live?.verifiedAt ? 'Verified Workshop' : 'Active Workshop'}
                  </Badge>
                  {live && live.averageRating !== null && (
                    <Badge variant="neutral" className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current" />
                      {live.averageRating} ({live.reviewCount} review
                      {live.reviewCount === 1 ? '' : 's'})
                    </Badge>
                  )}
                </>
              ) : (
                <>
                  <Badge variant="neutral">Demonstration Listing</Badge>
                  {demo!.specialties.map((spec) => (
                    <Badge key={spec} variant="accent">
                      {spec}
                    </Badge>
                  ))}
                </>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              {title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-foreground-secondary">
              <MapPin className="h-4 w-4 text-accent" />
              {address}
            </p>
            <p className="mt-4 text-base leading-relaxed text-foreground-secondary">
              {description}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-foreground">Offered services</h2>
            {live ? (
              live.services.length === 0 ? (
                <p className="mt-4 text-sm text-foreground-secondary">
                  No active services published by this workshop yet.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {live.services.map((service) => (
                    <div
                      key={service.id}
                      className="rounded-xl border border-border bg-background p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-sm font-semibold text-foreground">
                          {service.name}
                        </p>
                        <span className="shrink-0 text-sm font-semibold text-accent">
                          ₹{service.basePrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-foreground-muted">
                        {service.category.name} · {service.durationMinutes} min
                      </p>
                      {service.description && (
                        <p className="mt-2 text-xs text-foreground-secondary">
                          {service.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {offeredServices.map((service) => (
                  <Link
                    key={service.slug}
                    href={`/services/${service.slug}`}
                    className="rounded-xl border border-border bg-background p-4 transition-colors hover:border-border-strong"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-sm font-semibold text-foreground">
                        {service.title}
                      </p>
                      <ArrowRight className="h-3.5 w-3.5 text-accent" />
                    </div>
                    <p className="mt-1 text-xs text-foreground-muted">{service.typicalDuration}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <WorkshopReviewsSection slug={slug} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Service appointment
            </h2>
            <p className="mt-1.5 text-xs text-foreground-secondary">
              {live
                ? 'Itemized estimate shared after intake inspection'
                : demo!.startingNote}
            </p>

            <div className="mt-4 space-y-3 border-y border-border py-4 text-sm">
              <div className="flex items-start gap-2.5 text-foreground-secondary">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  {live
                    ? `${live.services.length} active service${live.services.length === 1 ? '' : 's'} available`
                    : demo!.hours}
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-foreground-secondary">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-status-pass-fg" />
                <span>Digital estimate approval before repair begins</span>
              </div>
            </div>

            <Link
              href="/garage/bookings"
              className={buttonVariants({ variant: 'primary', className: 'mt-5 w-full' })}
            >
              {isLive ? 'Book Appointment' : 'Preview Booking Flow'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-2.5 text-center text-[11px] text-foreground-muted">
              Slot availability and booking confirmation run transactionally on the backend.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
