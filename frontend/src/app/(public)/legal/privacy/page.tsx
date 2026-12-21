import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPolicyPage() {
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
          Privacy Policy (Draft Template)
        </h1>
        <p className="mt-2 text-xs text-foreground-muted">
          Review and tailor with qualified legal counsel for your target jurisdiction (e.g., India
          DPDP Act 2023) before public launch.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-foreground-secondary">
        <h2 className="font-display text-base font-semibold text-foreground">1. Data Collected</h2>
        <p>
          ServiceLane processes account details, vehicle profiles, appointment bookings, digital
          inspection records, and estimate approvals strictly to operate service workflows.
        </p>
        <h2 className="font-display text-base font-semibold text-foreground">
          2. Tenant & Customer Isolation
        </h2>
        <p>
          Customers can access only their own vehicles, appointments, estimates, and invoices.
          Independent workshops can access only records belonging to their verified workshop
          membership.
        </p>
        <h2 className="font-display text-base font-semibold text-foreground">
          3. Location & AI Processing
        </h2>
        <p>
          Browser location access is optional and only used to center workshop discovery maps.
          Server-side AI features validate all inputs and never expose API keys to browsers.
        </p>
      </section>
    </div>
  );
}
