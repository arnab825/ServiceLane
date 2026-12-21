import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 md:px-6 lg:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">Legal</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
          Terms of Service (Draft Template)
        </h1>
        <p className="mt-2 text-xs text-foreground-muted">
          Review and finalize with legal counsel before accepting live commercial bookings.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-foreground-secondary">
        <h2 className="font-display text-base font-semibold text-foreground">
          1. Independent Workshops
        </h2>
        <p>
          Workshops listed on ServiceLane operate as independent businesses responsible for service
          quality, parts authenticity, warranties, and final billing.
        </p>
        <h2 className="font-display text-base font-semibold text-foreground">
          2. Versioned Estimates & Approvals
        </h2>
        <p>
          Final repair pricing is established inside itemized, versioned workshop estimates. Any
          scope change requires a new estimate version for customer review and approval.
        </p>
        <h2 className="font-display text-base font-semibold text-foreground">
          3. Demonstration Content
        </h2>
        <p>
          During preview milestones, sample listings, quotes, and estimates are explicitly labeled
          as demonstration data and do not represent live commercial offers.
        </p>
      </section>
    </div>
  );
}
