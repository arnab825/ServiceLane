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
} from 'lucide-react';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = { title: 'Admin Overview' };

const METRIC_SLOTS = [
  { label: 'Registered Customers', href: '/admin/users', Icon: Users },
  { label: 'Registered Workshops', href: '/admin/workshops', Icon: Store },
  { label: 'Pending Verifications', href: '/admin/verification', Icon: BadgeCheck },
  { label: 'Total Bookings', href: '/admin/bookings', Icon: Calendar },
  { label: 'Active Repair Jobs', href: '/admin/repairs', Icon: Wrench },
  { label: 'Open Support Tickets', href: '/admin/support', Icon: MessageSquare },
  { label: 'Open Disputes', href: '/admin/disputes', Icon: Scale },
  { label: 'Payment Exceptions', href: '/admin/payments', Icon: CreditCard },
] as const;

export default function AdminOverviewPage() {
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

      <DemoContentBanner text="No fabricated statistics shown. Live metrics connect once backend Admin APIs and PostgreSQL credentials are configured." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {METRIC_SLOTS.map(({ label, href, Icon }) => (
          <Link key={label} href={href} className="group">
            <Card className="h-full transition-colors group-hover:border-border-strong">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardDescription className="text-xs font-medium">{label}</CardDescription>
                <Icon className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent className="flex items-end justify-between">
                <span className="font-mono text-2xl font-bold text-foreground-muted">—</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent opacity-80 group-hover:opacity-100">
                  Open
                  <ArrowRight className="h-3 w-3" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="h-4 w-4 text-accent" />
              AI Operations Centre
            </CardTitle>
            <CardDescription>
              6 planned internal agents with human approval queues and execution monitoring.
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
              <AlertTriangle className="h-4 w-4 text-status-attention-fg" />
              Operational Alerts
            </CardTitle>
            <CardDescription>
              Real-time alerts appear here once backend RBAC and PostgreSQL connections are live.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground-muted">No live alerts loaded yet.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
