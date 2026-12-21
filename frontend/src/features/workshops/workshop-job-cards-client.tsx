'use client';

import * as React from 'react';
import { ClipboardList, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';
import { cn } from '@/lib/utils';

type JobFilter = 'ALL' | 'OPEN' | 'INSPECTING' | 'IN_PROGRESS' | 'READY_FOR_PICKUP';

interface JobCardItem {
  id: string;
  vehicleLabel: string;
  complaint: string;
  technicianName?: string;
  status: 'OPEN' | 'INSPECTING' | 'IN_PROGRESS' | 'READY_FOR_PICKUP';
}

const JOB_TABS: Array<{ id: JobFilter; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'OPEN', label: 'Open' },
  { id: 'INSPECTING', label: 'Inspecting' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'READY_FOR_PICKUP', label: 'Ready' },
];

export function WorkshopJobCardsClient() {
  const [filter, setFilter] = React.useState<JobFilter>('ALL');
  const [jobs, setJobs] = React.useState<JobCardItem[]>([]);
  const [apiNote, setApiNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<JobCardItem[] | { data: JobCardItem[] }>('/workshop/job-cards')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setJobs(list);
      })
      .catch((err) => {
        if (!active) return;
        setApiNote(err instanceof Error ? err.message : 'Connect as workshop staff to load job cards.');
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = filter === 'ALL' ? jobs : jobs.filter((j) => j.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Workshop Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            Digital Job Cards
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Assign technicians, track approved work orders, and manage repair status transitions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-1">
          {JOB_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                filter === tab.id
                  ? 'bg-accent text-accent-foreground'
                  : 'text-foreground-secondary hover:bg-surface-muted',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-4 w-4 text-accent" />
              Active Bay Job Cards
            </CardTitle>
            <CardDescription>
              Status transitions are validated server-side against the repair lifecycle state machine.
            </CardDescription>
          </div>
          <Badge variant="neutral">{visible.length} cards</Badge>
        </CardHeader>
        <CardContent>
          {apiNote && (
            <p className="mb-3 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs text-foreground-secondary">
              {apiNote}
            </p>
          )}
          {visible.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-subtle text-accent">
                <Wrench className="h-6 w-6" />
              </div>
              <p className="font-semibold text-foreground">No job cards in this stage</p>
              <p className="max-w-md text-xs text-foreground-secondary">
                Check in an appointment from Workshop Appointments to open a digital job card and assign a technician.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {visible.map((job) => (
                <div key={job.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{job.vehicleLabel}</p>
                    <p className="text-xs text-foreground-muted">{job.complaint}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="accent">{job.status.replace('_', ' ')}</Badge>
                    {job.technicianName && (
                      <span className="text-xs text-foreground-secondary">{job.technicianName}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
