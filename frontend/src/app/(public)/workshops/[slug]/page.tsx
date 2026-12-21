import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { DEMO_WORKSHOPS, SERVICE_CATEGORIES } from '@/lib/public-data';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

export function generateStaticParams() {
  return DEMO_WORKSHOPS.map((shop) => ({ slug: shop.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = DEMO_WORKSHOPS.find((w) => w.slug === slug);
  return { title: shop?.name ?? 'Workshop Detail' };
}

export default async function WorkshopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shop = DEMO_WORKSHOPS.find((w) => w.slug === slug);
  if (!shop) notFound();

  const offeredServices = SERVICE_CATEGORIES.filter((cat) => shop.services.includes(cat.slug));

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
      <Link
        href="/workshops"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to workshop directory
      </Link>

      <div className="mt-4">
        <DemoContentBanner text="Demonstration workshop profile — real workshop records and live booking slots connect in Phases 04–05." />
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-surface-muted">
            <Image
              src={shop.image}
              alt={shop.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">Demonstration Listing</Badge>
              {shop.specialties.map((spec) => (
                <Badge key={spec} variant="accent">
                  {spec}
                </Badge>
              ))}
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              {shop.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-foreground-secondary">
              <MapPin className="h-4 w-4 text-accent" />
              {shop.address}
            </p>
            <p className="mt-4 text-base leading-relaxed text-foreground-secondary">
              {shop.summary}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-foreground">Offered services</h2>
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
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Service appointment
            </h2>
            <p className="mt-1.5 text-xs text-foreground-secondary">{shop.startingNote}</p>

            <div className="mt-4 space-y-3 border-y border-border py-4 text-sm">
              <div className="flex items-start gap-2.5 text-foreground-secondary">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{shop.hours}</span>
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
              Preview Booking Flow
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-2.5 text-center text-[11px] text-foreground-muted">
              Live slot availability & transactional booking arrive in Phase 05.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
