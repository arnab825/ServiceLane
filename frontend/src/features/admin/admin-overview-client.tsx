'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bot,
  Calendar,
  CreditCard,
  MessageSquare,
  Scale,
  Store,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';

interface AdminOverviewData {
  customers?: number;
  workshops?: number;
  pendingVerifications?: number;
  bookings?: number;
  activeRepairs?: number;
  openSupportTickets?: number;
  openDisputes?: number;
  paymentExceptions?: number;
}

const METRIC_SLOTS = [
  { key: 'customers', label: 'Registered Customers', href: '/admin/users', Icon: Users },
  { key: 'workshops', label: 'Registered Workshops', href: '/admin/workshops', Icon: Store },
  { key: 'pendingVerifications', label: 'Pending Verifications', href: '/admin/verification', Icon: BadgeCheck },
  { key: 'bookings', label: 'Total Bookings', href: '/admin/bookings', Icon: Calendar },
  { key: 'activeRepairs', label: 'Active Repair Jobs', href: '/admin/repairs', Icon: Wrench },
  { key: 'openSupportTickets', label: 'Open Support Tickets', href: '/admin/support', Icon: MessageSquare },
  { key: 'openDisputes', label: 'Open Disputes', href: '/admin/disputes', Icon: Scale },
  { key: 'paymentExceptions', label: 'Payment Exceptions', href: '/admin/payments', Icon: CreditCard },
] as const;

export function AdminOverviewClient() {
  const [metrics, setMetrics] = React.useState<AdminOverviewData | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<AdminOverviewData | { data: AdminOverviewData }>('/admin/overview')
      .then((res) => {
        if (!active) return;
        const payload = res && typeof res === 'object' && 'data' in res ? res.data : (res as AdminOverviewData);
        setMetrics(payload ?? {});
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Platform Administration
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Admin Operations Overview
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Central operations workspace for platform administrators, verification officers, support
          agents, and finance teams.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {METRIC_SLOTS.map(({ key, label, href, Icon }) => {
          const val = metrics?.[key];
          return (
            <Link key={label} href={href} className="group">
              <Card className="h-full transition-colors group-hover:border-border-strong">
                <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                  <CardDescription className="text-xs font-medium">{label}</CardDescription>
                  <Icon className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent className="flex items-end justify-between">
                  <span className="font-mono text-2xl font-bold text-foreground tabular-nums">
                    {typeof val === 'number' ? val : '—'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-accent opacity-80 group-hover:opacity-100">
                    Open
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="h-4 w-4 text-accent" />
              AI Operations Centre
            </CardTitle>
            <CardDescription>
              6 internal agents with human approval queues and execution monitoring.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/ai-operations"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              Open AI Operations Centre
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-accent" />
              Security &amp; Audit Logs
            </CardTitle>
            <CardDescription>
              Inspect admin actions, role changes, and verification decisions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/audit-logs"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              View Audit Logs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
