'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, CalendarCheck, FileCheck2, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const STEPS = [
  {
    number: '01',
    tag: 'Instant slot',
    title: 'Discover & book a bay slot',
    description:
      'Compare independent workshops by location and service category. Pick a real time slot without phone tag.',
    Icon: CalendarCheck,
  },
  {
    number: '02',
    tag: 'Photo evidence',
    title: 'Inspect with photo evidence',
    description:
      'Technicians log PASS, ATTENTION, or URGENT items with measurements and clear photos directly from the bay.',
    Icon: Wrench,
  },
  {
    number: '03',
    tag: 'Versioned sign-off',
    title: 'Approve versioned estimates',
    description:
      'Review separated parts, labor, and taxes before work begins. Every revised scope creates a fresh version for approval.',
    Icon: FileCheck2,
  },
] as const;

export function HowItWorksSteps() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="mt-10 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center md:gap-3 lg:gap-4">
      {STEPS.map((step, index) => {
        const Icon = step.Icon;
        const isLast = index === STEPS.length - 1;

        return (
          <React.Fragment key={step.number}>
            <motion.article
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
                delay: prefersReducedMotion ? 0 : index * 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex h-full flex-col rounded-xl border border-border bg-background p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong"
            >
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent-subtle text-accent transition-colors duration-200 group-hover:bg-accent group-hover:text-accent-foreground">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-mono text-lg font-bold tracking-[-0.03em] text-foreground-muted/35 transition-colors group-hover:text-accent/60">
                  {step.number}
                </span>
              </div>

              <Badge variant="neutral" className="mb-2.5 w-fit font-mono text-[10px] uppercase">
                {step.tag}
              </Badge>

              <h3 className="font-display text-base font-semibold tracking-[-0.015em] text-foreground lg:text-[17px]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-foreground-secondary">
                {step.description}
              </p>
            </motion.article>

            {!isLast && (
              <motion.div
                aria-hidden="true"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.3,
                  delay: prefersReducedMotion ? 0 : index * 0.14 + 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex items-center justify-center"
              >
                {/* Desktop horizontal arrow */}
                <motion.span
                  animate={prefersReducedMotion ? undefined : { x: [0, 3, 0] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    repeatDelay: 1.2,
                    delay: index * 0.4,
                    ease: 'easeInOut',
                  }}
                  className="hidden h-8 w-8 items-center justify-center rounded-full border border-accent/25 bg-accent-subtle text-accent md:inline-flex"
                >
                  <ArrowRight className="h-4 w-4" />
                </motion.span>

                {/* Mobile vertical arrow */}
                <motion.span
                  animate={prefersReducedMotion ? undefined : { y: [0, 3, 0] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    repeatDelay: 1.2,
                    delay: index * 0.4,
                    ease: 'easeInOut',
                  }}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-accent/25 bg-accent-subtle text-accent md:hidden"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </motion.span>
              </motion.div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
