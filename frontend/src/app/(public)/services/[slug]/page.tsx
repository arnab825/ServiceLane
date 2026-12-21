import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { DEMO_WORKSHOPS, SERVICE_CATEGORIES } from '@/lib/public-data';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

export function generateStaticParams() {
  return SERVICE_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = SERVICE_CATEGORIES.find((c) => c.slug === slug);
  return { title: category?.title ?? 'Service Detail' };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = SERVICE_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const matchingWorkshops = DEMO_WORKSHOPS.filter((shop) => shop.services.includes(category.slug));

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all services
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-surface-muted">
            <Image
              src={category.image}
              alt={category.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{category.recommendedInterval}</Badge>
              <Badge variant="neutral" className="font-mono">
                <Clock className="h-3 w-3" />
                {category.typicalDuration}
              </Badge>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              {category.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-foreground-secondary">
              {category.fullDescription}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Typical inspection & service inclusions
            </h2>
            <ul className="mt-4 space-y-2.5">
              {category.inclusions.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground-secondary">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-pass-fg" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Find a workshop for this service
            </h2>
            <p className="mt-1.5 text-sm text-foreground-secondary">
              Compare demonstration workshops offering {category.title.toLowerCase()}. Live booking
              connects in Phase 05.
            </p>

            <div className="mt-5 space-y-3">
              {matchingWorkshops.map((shop) => (
                <Link
                  key={shop.slug}
                  href={`/workshops/${shop.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:border-border-strong"
                >
                  <div>
                    <p className="font-display text-sm font-semibold text-foreground">{shop.name}</p>
                    <p className="text-xs text-foreground-muted">
                      {shop.area}, {shop.city} · Demo listing
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" />
                </Link>
              ))}
            </div>

            <Link
              href={`/workshops?service=${category.slug}`}
              className={buttonVariants({ variant: 'primary', className: 'mt-5 w-full' })}
            >
              Filter All Workshops
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
