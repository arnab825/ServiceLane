import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FileCheck2,
  MapPin,
  Users,
} from 'lucide-react';
import {
  DEMO_TESTIMONIALS,
  DEMO_WORKSHOPS,
  MAINTENANCE_GUIDES,
  SERVICE_CATEGORIES,
} from '@/lib/public-data';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { AutomotiveHero } from '@/components/sections/automotive-hero';
import { HowItWorksSteps } from '@/components/sections/how-it-works-steps';
import { InteractiveInspectionPreview } from '@/components/sections/interactive-inspection-preview';
import { DigitalTwinShowcase } from '@/components/sections/digital-twin-showcase';
import { FaqAccordion } from '@/components/sections/faq-accordion';
import { ContactForm } from '@/components/sections/contact-form';

export default function HomePage() {
  return (
    <div>
      {/* 1. Bright Editorial Automotive Hero */}
      <AutomotiveHero />

      {/* 2. Clarity Strip */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-[1280px] gap-4 px-4 py-7 sm:grid-cols-2 md:px-6 lg:grid-cols-4 lg:gap-5 lg:px-8">
          {[
            { label: 'Discovery', value: 'Location-based search', Icon: MapPin },
            { label: 'Inspections', value: 'Photo-backed DVI status', Icon: Camera },
            { label: 'Estimates', value: 'Versioned approvals', Icon: FileCheck2 },
            { label: 'Workshop Access', value: 'Owner, advisor & tech roles', Icon: Users },
          ].map(({ label, value, Icon }) => (
            <div
              key={label}
              className="group flex items-center gap-3.5 rounded-xl border border-border/70 bg-background/60 p-3.5 transition-colors hover:border-accent/35 hover:bg-background"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent-subtle text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground-muted">
                  {label}
                </p>
                <p className="mt-0.5 truncate font-display text-sm font-semibold text-foreground">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Service Category Exploration */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
              Services
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              Explore maintenance & repair
            </h2>
            <p className="mt-2 max-w-xl text-sm text-foreground-secondary md:text-base">
              Choose a category to see typical inclusions, recommended intervals, and independent
              workshops equipped for the job.
            </p>
          </div>
          <Link href="/services" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                <div className="flex items-center justify-between gap-2 text-xs text-foreground-muted">
                  <span>{category.recommendedInterval}</span>
                  <span className="font-mono">{category.typicalDuration}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.015em] text-foreground">
                  {category.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">
                  {category.shortDescription}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-accent transition-transform group-hover:translate-x-0.5">
                  View service details
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. How ServiceLane Works */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-[1280px] px-4 py-14 md:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
                Built for clarity from drop-off to pickup
              </h2>
              <p className="mt-2 text-sm text-foreground-secondary md:text-base">
                Every visit follows three documented steps—so owners always know what is being
                checked, what it costs, and why it matters.
              </p>
            </div>
            <Link
              href="/how-it-works"
              className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-fit' })}
            >
              Full Walkthrough
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <HowItWorksSteps />
        </div>
      </section>

      {/* 5. Digital Inspection & Transparent Estimate Explanation */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
              Digital Vehicle Inspection
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              See what the technician sees
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground-secondary md:text-base">
              Select any inspection zone below to preview how ServiceLane pairs clear measurements
              and status labels with plain-language guidance.
            </p>
            <div className="mt-6">
              <InteractiveInspectionPreview />
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-[var(--shadow-card)]">
              <Image
                src="/images/inspection-tablet.jpg"
                alt="Technician holding a tablet with a vehicle inspection checklist next to an engine bay"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-base font-semibold text-foreground">
                  Sample Estimate Snapshot
                </p>
                <Badge variant="info" className="font-mono">
                  v2 · Pending
                </Badge>
              </div>
              <p className="mt-1 text-xs text-foreground-muted">
                Demonstration layout — itemized totals are calculated server-side.
              </p>

              <div className="mt-4 divide-y divide-border text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-foreground-secondary">Front Brake Pad Set (Part)</span>
                  <span className="font-mono tabular-nums text-foreground">Itemized</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-foreground-secondary">Brake Service & Bleed (Labor)</span>
                  <span className="font-mono tabular-nums text-foreground">Separated</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-foreground-secondary">Prior Version (v1)</span>
                  <Badge variant="neutral" className="font-mono">
                    Superseded
                  </Badge>
                </div>
              </div>

              <div className="mt-auto space-y-3 border-t border-border pt-4">
                <p className="text-xs leading-relaxed text-foreground-secondary">
                  Every revised estimate preserves the previous version and timestamped approval
                  history so scope changes never lead to pickup disputes.
                </p>
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  See how approvals work
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive 3D Vehicle Digital Twin Showcase */}
      <DigitalTwinShowcase />

      {/* 7. Location-Based Workshop Discovery Spotlight */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-24">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Independent Directory
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
                Featured workshop profiles
              </h2>
              <div className="mt-3">
                <DemoContentBanner text="Demonstration workshop listings — live directory search connects in Phases 04–05." />
              </div>
            </div>
            <Link href="/workshops" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
              Browse All Workshops
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {DEMO_WORKSHOPS.map((shop) => (
              <article
                key={shop.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-border-strong"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
                  <Image
                    src={shop.image}
                    alt={shop.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      {shop.name}
                    </h3>
                    <Badge variant="neutral">Demo</Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-foreground-secondary">
                    <MapPin className="h-3.5 w-3.5 text-accent" />
                    {shop.area}, {shop.city}
                  </p>
                  <p className="mt-3 text-xs text-foreground-muted">{shop.startingNote}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-foreground-muted">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {shop.hours.split('·')[1]?.trim() ?? shop.hours}
                    </span>
                    <Link
                      href={`/workshops/${shop.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-accent"
                    >
                      View profile
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Workshop Benefits & Registration Band */}
      <section className="hero-ambient border-b border-border text-foreground">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-16 md:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
              For Independent Workshops
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              Run your bays cleanly. Keep your customer relationship.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-foreground-secondary md:text-base">
              Replace paper job cards and phone-tag approvals with a calm browser-based workspace
              tailored to owners, service advisors, and technicians.
            </p>
            <ul className="mt-6 grid gap-3 text-sm text-foreground-secondary sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Digital job cards & checklists
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Versioned estimates & approvals
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Role-scoped staff access
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Zero desktop software install
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                Register Your Workshop
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/workshop" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                Preview Workshop Portal
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border shadow-[var(--shadow-card)]">
              <Image
                src="/images/workshop-bay.jpg"
                alt="Modern organized independent automotive workshop interior"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Clearly Labeled Demonstration Testimonials */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
              Voices
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
              What clarity feels like
            </h2>
          </div>
          <DemoContentBanner text="Demonstration quotes only — replaced by verified reviews after launch." />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6"
            >
              <p className="text-sm leading-relaxed text-foreground">&ldquo;{item.quote}&rdquo;</p>
              <footer className="mt-5 border-t border-border pt-4">
                <p className="text-sm font-semibold text-foreground">{item.author}</p>
                <p className="text-xs text-foreground-muted">{item.context}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 9. Maintenance Educational Content */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Vehicle Care Guides
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                Know what matters before you book
              </h2>
            </div>
            <Link href="/help" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              More Guides & Help
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {MAINTENANCE_GUIDES.map((guide) => (
              <article
                key={guide.slug}
                className="flex flex-col rounded-2xl border border-border bg-background p-6"
              >
                <div className="flex items-center justify-between text-xs text-foreground-muted">
                  <Badge variant="accent">{guide.category}</Badge>
                  <span>{guide.readTime}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-foreground">
                  {guide.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  {guide.excerpt}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-foreground-secondary">
                  {guide.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FAQs */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">FAQ</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
              Straight answers on repair approvals, demonstration data, and independent workshop
              roles.
            </p>
            <Link
              href="/help#faqs"
              className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-6' })}
            >
              View All FAQs & Guides
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
              <div className="relative aspect-[4/3] w-full bg-surface-muted">
                <Image
                  src="/images/faq-support.jpg"
                  alt="Service advisor explaining a vehicle inspection report on a tablet to a car owner"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-top"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0b0e13]/75 via-[#0b0e13]/20 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="font-display text-sm font-semibold">Still have a question?</p>
                  <p className="mt-0.5 text-xs text-slate-200">
                    Send a validated support enquiry to our team.
                  </p>
                  <a
                    href="#contact"
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-white hover:underline"
                  >
                    Contact support
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion compactLimit={5} />
          </div>
        </div>
      </section>

      {/* 11. Contact Section */}
      <section id="contact" className="border-t border-border bg-surface-muted/40">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                Contact
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                Have a question or want to partner?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
                Reach out whether you are a vehicle owner curious about digital inspections or an
                independent garage interested in joining ServiceLane.
              </p>
              <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-[#f7f8fa] shadow-[var(--shadow-card)]">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/contact-mechanic.jpg"
                    alt="Friendly stylized 3D ServiceLane mechanic waving with a tablet beside an SUV"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
