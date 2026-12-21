'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';
import { WorkshopSearchBar } from '@/features/workshops/workshop-search-bar';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StoryChapter {
  id: string;
  label: string;
  eyebrow: string;
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  imageClassName?: string;
}

const STORY_CHAPTERS: readonly StoryChapter[] = [
  {
    id: 'discover',
    label: 'Discover Workshops',
    eyebrow: 'Independent Service Network',
    headline: 'Car care, with clarity and control.',
    description:
      'Discover trusted independent workshops, understand every repair and stay in control of your vehicle’s service journey.',
    image: '/images/workshop-bay.jpg',
    imageAlt:
      'Bright independent automotive repair workshop with natural daylight, two hydraulic lifts, and organized tool bays',
  },
  {
    id: 'inspect',
    label: 'Understand Inspections',
    eyebrow: 'Digital Vehicle Inspections',
    headline: 'Know what your vehicle needs.',
    description:
      'Technicians document measurements, notes, and condition checks inside a clear report before recommending any repair.',
    image: '/images/inspection-tablet.jpg',
    imageAlt:
      'Automotive technician holding a digital inspection tablet beside a clean engine bay in daylight',
  },
  {
    id: 'approve',
    label: 'Approve Repairs',
    eyebrow: 'Versioned Estimate Approvals',
    headline: 'Every repair. Your decision.',
    description:
      'Review separated parts, labor, and taxes inside itemized estimates—and approve each revision before work begins.',
    image: '/images/faq-support.jpg',
    imageAlt:
      'Service advisor explaining a vehicle inspection and repair estimate on a tablet to a car owner',
    imageClassName: 'object-top',
  },
] as const;

export function AutomotiveHero() {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = React.useState<string>(STORY_CHAPTERS[0]!.id);
  const [loadedIds, setLoadedIds] = React.useState<Set<string>>(
    () => new Set([STORY_CHAPTERS[0]!.id]),
  );

  const activeChapter =
    STORY_CHAPTERS.find((chapter) => chapter.id === activeId) ?? STORY_CHAPTERS[0]!;

  function selectChapter(id: string) {
    setActiveId(id);
    setLoadedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  return (
    <section
      aria-label="ServiceLane hero"
      className="relative z-20 border-b border-border bg-background text-foreground"
    >
      <div className="mx-auto max-w-[1280px] px-4 pb-10 pt-10 md:px-6 lg:px-8 lg:pb-12 lg:pt-14">
        {/* Top Split Editorial Composition */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* LEFT: Editorial Hierarchy */}
          <div className="lg:col-span-6">
            <div className="min-h-[245px] sm:min-h-[260px] lg:min-h-[285px]">
              <motion.div
                key={activeChapter.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                  {activeChapter.eyebrow}
                </p>
                <h1 className="mt-3 font-display text-[clamp(2.35rem,4.5vw,3.85rem)] font-bold leading-[1.06] tracking-[-0.035em] text-foreground">
                  {activeChapter.headline}
                </h1>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-foreground-secondary md:text-[17px]">
                  {activeChapter.description}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/workshops"
                    className={buttonVariants({ variant: 'primary', size: 'lg' })}
                  >
                    Find a Workshop
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/how-it-works"
                    className={buttonVariants({ variant: 'outline', size: 'lg' })}
                  >
                    Explore How It Works
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Quiet User-Controlled Editorial Selectors */}
            <div
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4"
              role="tablist"
              aria-label="Explore ServiceLane pillars"
            >
              {STORY_CHAPTERS.map((chapter) => {
                const isActive = chapter.id === activeId;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectChapter(chapter.id)}
                    className={cn(
                      'relative pb-1.5 text-xs font-medium tracking-[0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-[13px]',
                      isActive
                        ? 'font-semibold text-foreground'
                        : 'text-foreground-muted hover:text-foreground',
                    )}
                  >
                    {chapter.label}
                    {isActive && (
                      <motion.span
                        layoutId="hero-editorial-indicator"
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-accent"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Bright, Natural Daylight Workshop Photography (Zero Dark Overlay) */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-[var(--shadow-float)]">
              {STORY_CHAPTERS.map((chapter, idx) => {
                const isActive = chapter.id === activeId;
                if (!loadedIds.has(chapter.id) && !isActive) return null;
                return (
                  <motion.div
                    key={chapter.id}
                    aria-hidden={!isActive}
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      'absolute inset-0',
                      isActive ? 'z-10' : 'pointer-events-none z-0',
                    )}
                  >
                    <Image
                      src={chapter.image}
                      alt={chapter.imageAlt}
                      fill
                      priority={idx === 0}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className={cn(
                        'object-cover dark:brightness-[0.94]',
                        chapter.imageClassName,
                      )}
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BELOW: Prominent Workshop Finder (Always Accessible, Unclipped) */}
        <div className="relative z-30 mt-10">
          <WorkshopSearchBar tone="light" />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-foreground-secondary">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-accent" />
                Itemized estimates before repair
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Browser-first, no app required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wrench className="h-4 w-4 text-accent" />
                Independent workshops keep their brand
              </span>
            </div>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              Digital workflow
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
