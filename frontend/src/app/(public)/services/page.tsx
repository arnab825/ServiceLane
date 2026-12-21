import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SERVICE_CATEGORIES } from '@/lib/public-data';

export const metadata = { title: 'Services' };

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">Services</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
          Vehicle service categories
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-foreground-secondary md:text-base">
          Explore what each maintenance and repair category includes before requesting an estimate
          from an independent workshop.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SERVICE_CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/services/${category.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
              <Image
                src={category.image}
                alt={category.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between text-xs text-foreground-muted">
                <span>{category.recommendedInterval}</span>
                <span className="font-mono">{category.typicalDuration}</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-foreground">
                {category.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">
                {category.shortDescription}
              </p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-accent">
                Explore inclusions
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
