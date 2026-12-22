'use client';

import * as React from 'react';
import Link from 'next/link';
import { Wrench, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AiEnquiryBox } from '@/features/garage/ai-enquiry-box';
import { garageFetch } from '@/lib/garage-api';

interface RepairRow {
  id: string;
  status: string;
  scheduledStart?: string;
  workshop?: { name?: string };
  vehicle?: { make?: string; model?: string; registrationNumber?: string };
  service?: { name?: string };
}

const REPAIR_STAGES = [
  'CONFIRMED',
  'CHECKED_IN',
  'INSPECTING',
  'ESTIMATE_PENDING',
  'APPROVED',
  'IN_PROGRESS',
  'QUALITY_CHECK',
  'READY_FOR_PICKUP',
  'DELIVERED',
] as const;

export function RepairsClient() {
  const [rows, setRows] = React.useState<RepairRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<RepairRow[]>('/appointments/mine')
      .then((data) => {
        if (!active) return;
        setRows(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load repairs.');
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
          Active Repairs &amp; History
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Track active repair status milestones and completed service visits linked to your account.
        </p>
      </div>

      <AiEnquiryBox
        title="AI Repair Guidance"
        description="Ask about inspection steps, repair status stages, or what happens during a service visit."
        placeholder="e.g. What happens during a digital brake inspection?"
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
            Loading repairs from Neon Postgres...
          </CardContent>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="border-dashed bg-surface">
          <CardContent className="flex min-h-[380px] flex-col items-center justify-center gap-4 px-6 py-24 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-subtle text-accent">
              <Wrench className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <p className="font-display text-lg font-semibold text-foreground">No repairs yet</p>
              <p className="max-w-md text-sm text-foreground-secondary">
                Book a service appointment to track inspections, work orders, and repair progress here.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Link href="/garage/bookings" className={buttonVariants({ size: 'sm' })}>
                Book a Service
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
                    <Wrench className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      {row.service?.name ?? 'Vehicle Service'}
                    </CardTitle>
                    <CardDescription>{row.workshop?.name ?? 'Independent Workshop'}</CardDescription>
                  </div>
                </div>
                <Badge variant="accent">{row.status}</Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-foreground-secondary">
                <p>
                  {row.vehicle
                    ? `${row.vehicle.make ?? ''} ${row.vehicle.model ?? ''} · ${row.vehicle.registrationNumber ?? ''}`
                    : 'Vehicle details pending'}
                </p>
                <div className="flex flex-wrap gap-1">
                  {REPAIR_STAGES.map((stage, idx) => {
                    const currentIdx = REPAIR_STAGES.indexOf(
                      row.status as (typeof REPAIR_STAGES)[number],
                    );
                    const done = currentIdx >= idx;
                    return (
                      <span
                        key={stage}
                        className={
                          done
                            ? 'rounded bg-accent-subtle px-1.5 py-0.5 text-[10px] font-semibold text-accent'
                            : 'rounded bg-surface-muted px-1.5 py-0.5 text-[10px] text-foreground-muted'
                        }
                      >
                        {stage.replace(/_/g, ' ')}
                      </span>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
