import Link from 'next/link';
import Image from 'next/image';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { InteractiveInspectionPreview } from '@/components/sections/interactive-inspection-preview';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

export const metadata = { title: 'How It Works' };

const STEPS = [
  {
    step: '01',
    stage: 'Booking',
    title: 'Find & book an independent workshop',
    description:
      'Compare local workshops by area and service category. Reserve an available bay slot online with server-enforced double-booking protection.',
    highlights: ['Location & service filtering', 'Transactional slot reservation'],
    Icon: CalendarCheck,
    image: '/images/char-online-booking.jpg',
    imageAlt: 'Stylized 3D car owner booking a workshop slot on a smartphone beside a hatchback',
  },
  {
    step: '02',
    stage: 'Inspection',
    title: 'Structured bay check-in & inspection',
    description:
      'Service advisors open a digital job card and technicians document key zones with PASS, ATTENTION, or URGENT ratings plus photo evidence.',
    highlights: ['Measurements logged per item', 'Clear photo evidence from the bay'],
    Icon: Wrench,
    image: '/images/char-brake-inspection.jpg',
    imageAlt: 'Stylized 3D technician inspecting a brake disc with a gauge and tablet',
  },
  {
    step: '03',
    stage: 'Approval',
    title: 'Versioned estimate & customer approval',
    description:
      'Parts, labor, consumables, and taxes are itemized clearly. Revised scopes create fresh estimate versions without overwriting prior approvals.',
    highlights: ['Separated parts & labor lines', 'Immutable v1 → v2 approval trail'],
    Icon: FileCheck2,
    image: '/images/char-estimate-approval.jpg',
    imageAlt: 'Stylized 3D service advisor presenting a clear estimate on a tablet to a car owner',
  },
  {
    step: '04',
    stage: 'Handover',
    title: 'Tracked repair & permanent vehicle record',
    description:
      'Follow repair progress through quality check to pickup while keeping every invoice and inspection stored under your vehicle profile.',
    highlights: ['Real-time status milestones', 'Resale-ready digital history'],
    Icon: ShieldCheck,
    image: '/images/char-keys-handover.jpg',
    imageAlt: 'Stylized 3D service advisor handing keys back to a happy SUV owner',
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      {/* Editorial Header Band */}
      <section className="hero-ambient border-b border-border">
        <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-4 py-14 md:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">
              How It Works
            </p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground">
              One transparent workflow for owners and workshops
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground-secondary md:text-lg">
              ServiceLane replaces fragmented phone quotes and paper job cards with a calm,
              documented browser-based flow from booking to handover.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src="/images/how-it-works-driver.jpg"
                alt="Friendly stylized 3D car owner approving service on a smartphone beside an SUV"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="rounded-xl object-contain mix-blend-multiply dark:mix-blend-normal"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Connected 4-Stage Process Grid with Dedicated 3D Characters */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 md:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {STEPS.map((item) => {
            const Icon = item.Icon;
            return (
              <article
                key={item.step}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong md:p-8"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent/80 via-accent/30 to-transparent opacity-60 transition-opacity group-hover:opacity-100"
                />

                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent-subtle text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge variant="neutral" className="font-mono text-[10px] uppercase">
                      {item.stage}
                    </Badge>
                  </div>
                  <span className="font-mono text-2xl font-bold tracking-[-0.04em] text-foreground-muted/25 transition-colors group-hover:text-accent/35">
                    {item.step}
                  </span>
                </div>

                <div className="relative my-5 aspect-[4/3] w-full max-w-[280px] self-center">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 80vw, 280px"
                    className="rounded-xl object-contain mix-blend-multiply dark:mix-blend-normal"
                  />
                </div>

                <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  {item.description}
                </p>

                <ul className="mt-auto space-y-2 border-t border-border pt-4">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-center gap-2 text-xs font-medium text-foreground-secondary"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Interactive Inspection Preview */}
        <div className="mt-16 grid gap-10 rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] md:p-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-7 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Interactive Preview
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-foreground md:text-3xl">
                Try the zone-based inspection preview
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
                Click any hotspot or zone pill to inspect sample technician findings. Status colors
                are always paired with clear icons and labels for accessibility.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/workshops" className={buttonVariants({ variant: 'primary' })}>
                  Explore Workshops
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/garage" className={buttonVariants({ variant: 'outline' })}>
                  Customer Garage
                </Link>
              </div>
            </div>

            {/* Inspection Status Legend — anchors left column neatly */}
            <div className="space-y-2.5 border-t border-border pt-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground-muted">
                Status Guide
              </p>
              <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-status-pass-bg text-status-pass-fg">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">Pass</p>
                  <p className="text-xs text-foreground-secondary">
                    Checked within healthy operating range.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-status-attention-bg text-status-attention-fg">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">Attention</p>
                  <p className="text-xs text-foreground-secondary">
                    Wear noticed — plan maintenance on your schedule.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-status-urgent-bg text-status-urgent-fg">
                  <AlertCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">Urgent</p>
                  <p className="text-xs text-foreground-secondary">
                    Recommended for prompt inspection and approval.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <InteractiveInspectionPreview />
          </div>
        </div>
      </section>
    </div>
  );
}
