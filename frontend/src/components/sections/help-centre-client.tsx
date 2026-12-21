'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Car,
  CheckCircle2,
  FileCheck2,
  MessageSquare,
  Receipt,
  Search,
  ShieldCheck,
  Store,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  ENHANCED_FAQ_ITEMS,
  HELP_CATEGORIES,
  HELP_GUIDES,
  type HelpCategoryId,
  type HelpCategoryMeta,
} from '@/lib/help-data';
import { FaqAccordion } from '@/components/sections/faq-accordion';
import { ContactForm } from '@/components/sections/contact-form';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS: Record<HelpCategoryMeta['iconKey'], React.ComponentType<{ className?: string }>> = {
  user: User,
  car: Car,
  calendar: Calendar,
  'file-check': FileCheck2,
  receipt: Receipt,
  store: Store,
  wrench: Wrench,
  shield: ShieldCheck,
};

export function HelpCentreClient() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<HelpCategoryId | 'all'>('all');
  const [guideAudience, setGuideAudience] = React.useState<'Vehicle Owners' | 'Workshops'>(
    'Vehicle Owners',
  );
  const faqSectionRef = React.useRef<HTMLElement>(null);

  const categoryCounts = React.useMemo(() => {
    const counts = {} as Record<HelpCategoryId, number>;
    for (const cat of HELP_CATEGORIES) {
      const faqCount = ENHANCED_FAQ_ITEMS.filter((item) => item.categoryId === cat.id).length;
      const guideCount = HELP_GUIDES.filter((g) => g.categoryId === cat.id).length;
      counts[cat.id] = faqCount + guideCount;
    }
    return counts;
  }, []);

  const visibleGuides = React.useMemo(
    () => HELP_GUIDES.filter((guide) => guide.audience === guideAudience),
    [guideAudience],
  );

  function jumpToCategory(categoryId: HelpCategoryId) {
    setSelectedCategory(categoryId);
    faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div>
      {/* 1. Theme-Aware Hero + Prominent FAQ Search */}
      <section className="hero-ambient border-b border-border">
        <div className="mx-auto max-w-[1280px] px-4 py-14 text-center md:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">
              Help & Support
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground">
              Answers, guides, and support
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-foreground-secondary">
              Search how ServiceLane handles vehicle records, bookings, versioned estimates, and
              independent workshop permissions.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-2xl">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-4 w-4 text-foreground-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim().length === 1) {
                    setSelectedCategory('all');
                  }
                }}
                placeholder="Search FAQs and topics (e.g. double-booking, estimate, technician)..."
                aria-label="Search help centre"
                className="h-12 w-full rounded-xl border border-border-strong bg-surface pl-11 pr-24 text-sm text-foreground shadow-[var(--shadow-card)] placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
            {searchQuery && (
              <p className="mt-2 text-xs text-foreground-muted">
                Filtering FAQs below for &ldquo;{searchQuery}&rdquo; —{' '}
                <button
                  type="button"
                  onClick={() =>
                    faqSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="font-medium text-accent hover:underline"
                >
                  Jump to results
                </button>
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-16 px-4 py-12 md:px-6 lg:px-8 lg:py-16">
        {/* 2. Popular Help Categories (Horizontal Index Rows — avoids repetitive identical cards) */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Browse by Topic
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-foreground">
                Popular help categories
              </h2>
            </div>
            <p className="text-xs text-foreground-muted">
              Article counts calculated from published FAQs and step-by-step guides.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {HELP_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.iconKey];
              const count = categoryCounts[category.id];
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => jumpToCategory(category.id)}
                  className={cn(
                    'group flex items-start gap-4 rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    active
                      ? 'border-accent bg-accent-subtle/60'
                      : 'border-border bg-surface shadow-[var(--shadow-card)] hover:border-border-strong',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors',
                      active
                        ? 'border-accent bg-accent text-accent-foreground'
                        : 'border-accent/20 bg-accent-subtle text-accent group-hover:bg-accent group-hover:text-accent-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[15px] font-semibold text-foreground">
                        {category.title}
                      </h3>
                      <span className="shrink-0 font-mono text-xs text-foreground-muted">
                        {count} article{count === 1 ? '' : 's'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-foreground-secondary">
                      {category.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Enhanced FAQ Section */}
        <section ref={faqSectionRef} id="faqs" className="scroll-mt-24 space-y-6 border-t border-border pt-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">FAQ</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-foreground">
              Frequently asked questions
            </h2>
          </div>

          <FaqAccordion
            showCategoryFilter
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </section>

        {/* 4. Step-by-Step Help Guides (Owner vs Workshop switcher) */}
        <section id="guides" className="space-y-6 border-t border-border pt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Step-by-Step Guides
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-foreground">
                How to use ServiceLane
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-border bg-surface p-1" role="tablist">
              {(['Vehicle Owners', 'Workshops'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={guideAudience === tab}
                  onClick={() => setGuideAudience(tab)}
                  className={cn(
                    'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
                    guideAudience === tab
                      ? 'bg-accent text-accent-foreground'
                      : 'text-foreground-secondary hover:bg-surface-muted',
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
            {visibleGuides.map((guide, index) => (
              <article key={guide.id} className="grid gap-6 p-6 md:grid-cols-12 md:p-7">
                <div className="md:col-span-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-accent">
                      0{index + 1}
                    </span>
                    <Badge
                      variant={
                        guide.status === 'Interactive Preview'
                          ? 'pass'
                          : guide.status === 'Backend API Ready'
                            ? 'info'
                            : 'neutral'
                      }
                    >
                      {guide.status}
                    </Badge>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-foreground">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">
                    {guide.summary}
                  </p>
                  {guide.routeHref && guide.routeLabel && (
                    <Link
                      href={guide.routeHref}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                    >
                      {guide.routeLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                <ol className="space-y-2.5 md:col-span-7">
                  {guide.steps.map((step, sIdx) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 rounded-lg bg-background px-3.5 py-2.5 text-xs leading-relaxed text-foreground-secondary"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-subtle font-mono text-[10px] font-bold text-accent">
                        {sIdx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Dedicated Contact Support Section (Only verified available channels) */}
        <section id="contact-support" className="grid gap-8 border-t border-border pt-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Contact Support
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-foreground">
                Send a support enquiry
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                No external email addresses, phone numbers, or response-time promises are listed
                until official support operations are published.
              </p>
            </div>

            <div className="relative aspect-[4/3] w-full max-w-sm">
              <Image
                src="/images/help-support.jpg"
                alt="Friendly stylized 3D ServiceLane support advisor holding a tablet with a headset"
                fill
                sizes="(max-width: 1024px) 100vw, 35vw"
                className="rounded-xl object-contain mix-blend-multiply dark:mix-blend-normal"
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-foreground-muted">
                Available Channels
              </p>
              <div className="flex items-start gap-3 text-sm">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="font-semibold text-foreground">In-app Support Enquiry Form</p>
                  <p className="text-xs text-foreground-secondary">
                    Submits validated enquiries to POST /api/v1/support/enquiries.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="font-semibold text-foreground">Self-Serve Help Centre</p>
                  <p className="text-xs text-foreground-secondary">
                    8 organized FAQ categories and 12 step-by-step guides above.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-pass-fg" />
                <div>
                  <p className="font-semibold text-foreground">Grounded Enquiry API</p>
                  <p className="text-xs text-foreground-secondary">
                    Backend endpoint POST /api/v1/ai/enquiry answers catalog and policy questions
                    from database records.
                  </p>
                </div>
              </div>
            </div>

            <a
              href="#support-name"
              className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-fit' })}
            >
              Jump to Enquiry Form
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </section>
      </div>
    </div>
  );
}
