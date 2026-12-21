'use client';

import * as React from 'react';
import Link from 'next/link';
import { FileText, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/async-states';
import { AiEnquiryBox } from '@/features/garage/ai-enquiry-box';
import { garageFetch } from '@/lib/garage-api';

interface EstimateBookingRow {
  id: string;
  status: string;
  workshop?: { name?: string };
  service?: { name?: string };
}

export function EstimatesClient() {
  const [rows, setRows] = React.useState<EstimateBookingRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<EstimateBookingRow[]>('/appointments/mine')
      .then((data) => {
        if (!active) return;
        setRows(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load estimates.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Customer Garage
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Repair Estimates
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Review itemized parts, labor, and taxes linked to your service visits and approve work before repairs begin.
        </p>
      </div>

      <AiEnquiryBox
        title="AI Estimate Helper"
        description="Ask how itemized repair estimates, approvals, and versioned quotes work on ServiceLane."
        placeholder="e.g. Can I approve only part of a repair estimate?"
      />

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-foreground-muted">
            Loading estimates from Neon Postgres...
          </CardContent>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="border-dashed bg-surface">
          <CardContent className="flex min-h-[380px] flex-col items-center justify-center gap-4 px-6 py-24 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-subtle text-accent">
              <FileText className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <p className="font-display text-lg font-semibold text-foreground">No estimates yet</p>
              <p className="max-w-md text-sm text-foreground-secondary">
                Once a workshop inspects your vehicle, versioned repair estimates will appear here for your approval.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Link href="/garage/bookings" className={buttonVariants({ size: 'sm' })}>
                View Bookings
              </Link>
              <Link href="/workshops" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Find Workshops
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardHeader className="flex-row items-start justify-between space-y-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-subtle text-accent">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      {row.service?.name ?? 'Repair Estimate'}
                    </CardTitle>
                    <CardDescription>{row.workshop?.name ?? 'Independent Workshop'}</CardDescription>
                  </div>
                </div>
                <Badge variant="neutral">{row.status}</Badge>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
