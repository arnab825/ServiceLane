'use client';

import * as React from 'react';
import {
  Activity,
  BadgeCheck,
  Bot,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { DemoContentBanner, EmptyState } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type TabId = 'agents' | 'approvals' | 'executions';

const AGENTS = [
  {
    id: 'support-triage',
    name: 'Support Triage Agent',
    scope: 'MANAGE_SUPPORT',
    approval: false,
    purpose: 'Analyses open enquiries, detects urgent/payment keywords, and suggests priority.',
    endpoint: 'POST /api/v1/admin/ai/agents/support-triage/run',
    Icon: MessageSquare,
  },
  {
    id: 'workshop-verification',
    name: 'Workshop Verification Agent',
    scope: 'VERIFY_WORKSHOPS',
    approval: true,
    purpose: 'Flags pending workshop applications missing contact or tax verification details.',
    endpoint: 'POST /api/v1/admin/ai/agents/workshop-verification/run',
    Icon: BadgeCheck,
  },
  {
    id: 'operations-monitoring',
    name: 'Operations Monitoring Agent',
    scope: 'MONITOR_BOOKINGS',
    approval: false,
    purpose: 'Identifies stale job cards (>48h), pending estimates, and operational bottlenecks.',
    endpoint: 'POST /api/v1/admin/ai/agents/operations-monitoring/run',
    Icon: Activity,
  },
  {
    id: 'payment-investigation',
    name: 'Payment Investigation Agent',
    scope: 'MANAGE_PAYMENTS',
    approval: true,
    purpose: 'Inspects unpaid and void payment records without modifying balances.',
    endpoint: 'POST /api/v1/admin/ai/agents/payment-investigation/run',
    Icon: CreditCard,
  },
  {
    id: 'fraud-risk',
    name: 'Fraud & Risk Detection Agent',
    scope: 'MONITOR_BOOKINGS',
    approval: true,
    purpose: 'Surfaces explainable cancellation-rate indicators for authorized human review.',
    endpoint: 'POST /api/v1/admin/ai/agents/fraud-risk/run',
    Icon: ShieldAlert,
  },
  {
    id: 'admin-intelligence',
    name: 'Admin Intelligence Agent',
    scope: 'VIEW_OVERVIEW',
    approval: false,
    purpose: 'Produces platform health snapshots strictly from authoritative PostgreSQL counts.',
    endpoint: 'POST /api/v1/admin/ai/agents/admin-intelligence/run',
    Icon: Sparkles,
  },
] as const;

export function AiOperationsClient() {
  const [tab, setTab] = React.useState<TabId>('agents');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            AI Operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            AI Operations Centre
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Manage 6 permission-controlled internal agents, execution history, and human approvals.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-surface p-1" role="tablist">
          {(
            [
              { id: 'agents', label: 'Agents (6)' },
              { id: 'approvals', label: 'Approval Centre' },
              { id: 'executions', label: 'Executions' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                tab === item.id
                  ? 'bg-accent text-accent-foreground'
                  : 'text-foreground-secondary hover:bg-surface-muted',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <DemoContentBanner text="No fabricated executions or risk scores shown. Connect backend PostgreSQL + Admin JWT session to trigger live agent runs." />

      {tab === 'agents' && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map(({ id, name, scope, approval, purpose, endpoint, Icon }) => (
            <Card key={id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/20 bg-accent-subtle text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <Badge variant={approval ? 'attention' : 'pass'}>
                    {approval ? 'Approval Required' : 'Read-Only Tool'}
                  </Badge>
                </div>
                <CardTitle className="mt-3 text-base">{name}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">{purpose}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-foreground-muted">Permission</span>
                  <Badge variant="neutral" className="font-mono text-[10px]">
                    {scope}
                  </Badge>
                </div>
                <p className="truncate font-mono text-[11px] text-foreground-muted">{endpoint}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-foreground-secondary">
            <CheckCircle2 className="h-4 w-4 text-accent" />
            <span>
              Sensitive AI recommendations queue at{' '}
              <code className="font-mono text-xs">GET /api/v1/admin/ai/approvals</code>.
            </span>
          </div>
          <EmptyState
            title="No pending approvals loaded"
            description="Pending workshop verification requests, risk flags, and payment investigations appear here once connected to a live Admin session."
          />
        </div>
      )}

      {tab === 'executions' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-foreground-secondary">
            <Bot className="h-4 w-4 text-accent" />
            <span>
              Execution logs persist in PostgreSQL via{' '}
              <code className="font-mono text-xs">GET /api/v1/admin/ai/executions</code>.
            </span>
          </div>
          <EmptyState
            title="No agent executions recorded yet"
            description="Every agent execution logs actor, trigger, status, duration, and findings without exposing secrets or raw personal data."
          />
        </div>
      )}
    </div>
  );
}
