'use client';

import * as React from 'react';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';
import { cn } from '@/lib/utils';

type FilterTab = 'ALL' | 'REQUESTED' | 'CONFIRMED' | 'CHECKED_IN';

interface WorkshopAppointment {
  id: string;
  customerName: string;
  vehicleLabel: string;
  serviceName: string;
  scheduledAt: string;
  status: 'REQUESTED' | 'CONFIRMED' | 'CHECKED_IN';
}

const TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'REQUESTED', label: 'Requested' },
  { id: 'CONFIRMED', label: 'Confirmed' },
  { id: 'CHECKED_IN', label: 'Checked In' },
];

export function WorkshopAppointmentsClient() {
  const [filter, setFilter] = React.useState<FilterTab>('ALL');
  const [appointments, setAppointments] = React.useState<WorkshopAppointment[]>([]);
  const [apiNote, setApiNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<WorkshopAppointment[] | { data: WorkshopAppointment[] }>('/workshop/appointments')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setAppointments(list);
      })
      .catch((err) => {
        if (!active) return;
        setApiNote(err instanceof Error ? err.message : 'Connect as workshop staff to load appointments.');
      });
    return () => {
      active = false;
    };
  }, []);

  const visible =
    filter === 'ALL' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Workshop Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            Appointment Management
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Confirm customer bookings, manage bay capacity, and check vehicles into digital job cards.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-1">
          {TABS.map((tab) => (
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
              <Calendar className="h-4 w-4 text-accent" />
              Scheduled Bay Appointments
            </CardTitle>
            <CardDescription>
              Check-in converts an appointment into a tracked digital job card.
            </CardDescription>
          </div>
          <Badge variant="neutral">{visible.length} shown</Badge>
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
                <Clock className="h-6 w-6" />
              </div>
              <p className="font-semibold text-foreground">No appointments in this queue</p>
              <p className="max-w-md text-xs text-foreground-secondary">
                New customer bookings for your workshop branches will appear here for confirmation and check-in.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {visible.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.customerName}</p>
                    <p className="text-xs text-foreground-muted">
                      {item.vehicleLabel} · {item.serviceName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="accent">{item.status}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-foreground-secondary">
                      <CheckCircle2 className="h-3.5 w-3.5 text-status-pass-fg" />
                      {item.scheduledAt}
                    </span>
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
