'use client';

import * as React from 'react';
import { CheckCircle2, ClipboardList, Lock, ShieldAlert } from 'lucide-react';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';
import { cn } from '@/lib/utils';

type WorkshopPreviewRole = 'WORKSHOP_OWNER' | 'SERVICE_ADVISOR' | 'TECHNICIAN';

export function WorkshopOverviewClient() {
  const [role, setRole] = React.useState<WorkshopPreviewRole>('WORKSHOP_OWNER');
  const [liveJobCount, setLiveJobCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    const intended = window.localStorage.getItem('servicelane_intended_role');
    if (intended === 'WORKSHOP_OWNER') {
      garageFetch('/me/role', { method: 'POST' })
        .then(() => window.localStorage.removeItem('servicelane_intended_role'))
        .catch(() => {});
    }
    garageFetch<unknown[] | { data: unknown[] }>('/workshop/job-cards')
      .then((res) => {
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setLiveJobCount(list.length);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Workshop Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Preview role-scoped access enforced server-side by WorkshopMemberGuard.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-1">
          {(['WORKSHOP_OWNER', 'SERVICE_ADVISOR', 'TECHNICIAN'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                role === item
                  ? 'bg-accent text-accent-foreground'
                  : 'text-foreground-secondary hover:bg-surface-muted',
              )}
            >
              {item === 'WORKSHOP_OWNER'
                ? 'Owner'
                : item === 'SERVICE_ADVISOR'
                  ? 'Advisor'
                  : 'Technician'}
            </button>
          ))}
        </div>
      </div>

      <DemoContentBanner text="Demonstration portal preview — backend RBAC enforces these exact boundaries via @WorkshopRoles()." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Job Cards</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {liveJobCount !== null
                ? `${liveJobCount} active`
                : role === 'TECHNICIAN'
                  ? '2 assigned'
                  : '6 active'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-foreground-muted">
            <ClipboardList className="mr-1 inline h-3.5 w-3.5 text-accent" />
            Lifecycle state machine enforced
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Inspections Pending</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">2</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-foreground-muted">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-status-pass-fg" />
            Photo checklist ready
          </CardContent>
        </Card>

        {role !== 'TECHNICIAN' ? (
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Estimates Awaiting Approval</CardDescription>
              <CardTitle className="font-mono text-2xl tabular-nums">3</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-foreground-muted">
              Immutable v1 → v2 versioning
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed bg-surface-muted/40">
            <CardHeader className="pb-2">
              <CardDescription>Financial Estimates</CardDescription>
              <CardTitle className="flex items-center gap-1.5 text-sm text-foreground-muted">
                <Lock className="h-4 w-4" />
                Restricted
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-foreground-muted">
              Technicians cannot view pricing
            </CardContent>
          </Card>
        )}

        {role === 'WORKSHOP_OWNER' ? (
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Owner Revenue Summary</CardDescription>
              <CardTitle className="font-mono text-xl tabular-nums">Owner Only</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="pass">GET /workshop/reports/summary</Badge>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed bg-surface-muted/40">
            <CardHeader className="pb-2">
              <CardDescription>Revenue & Settings</CardDescription>
              <CardTitle className="flex items-center gap-1.5 text-sm text-foreground-muted">
                <ShieldAlert className="h-4 w-4" />
                Owner Only
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-foreground-muted">
              Blocked by backend RBAC (403)
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Role Boundary Verification</CardTitle>
          <CardDescription>Active preview role: {role}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 text-xs">
          <Badge variant="pass">Job Cards</Badge>
          <Badge variant="pass">Digital Inspections</Badge>
          <Badge variant={role === 'TECHNICIAN' ? 'urgent' : 'pass'}>
            {role === 'TECHNICIAN' ? 'Estimates (No Access)' : 'Estimates & Invoices'}
          </Badge>
          <Badge variant={role === 'WORKSHOP_OWNER' ? 'pass' : 'urgent'}>
            {role === 'WORKSHOP_OWNER' ? 'Settings & Reports' : 'Settings & Reports (Owner Only)'}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setRole('TECHNICIAN')} className="ml-auto">
            Test Technician View
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
