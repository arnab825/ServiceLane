'use client';

import * as React from 'react';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { Calendar, Car, CheckCircle2, Clock, Sparkles, XCircle } from 'lucide-react';
import { DEMO_WORKSHOPS, SERVICE_CATEGORIES } from '@/lib/public-data';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { garageFetch } from '@/lib/garage-api';
import { cn } from '@/lib/utils';

interface LocalBooking {
  id: string;
  workshopName: string;
  serviceTitle: string;
  vehicleLabel: string;
  date: string;
  slot: string;
  status: 'CONFIRMED' | 'RESCHEDULED' | 'CANCELLED';
}

const SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'];

export function BookingsClient() {
  const [step, setStep] = React.useState(1);
  const [workshopSlug, setWorkshopSlug] = React.useState(DEMO_WORKSHOPS[0]?.slug ?? '');
  const [serviceSlug, setServiceSlug] = React.useState(SERVICE_CATEGORIES[0]?.slug ?? '');
  const [date, setDate] = React.useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [slot, setSlot] = React.useState(SLOTS[1]!);
  const [bookings, setBookings] = React.useState<LocalBooking[]>([]);
  const [vehicleCount, setVehicleCount] = React.useState<number | null>(null);
  const [aiQuery, setAiQuery] = React.useState('');
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiResult, setAiResult] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [apiError, setApiError] = React.useState<string | null>(null);

  async function handleAiGuide() {
    const trimmed = aiQuery.trim();
    if (trimmed.length < 5) {
      setAiResult('Describe your issue in at least 5 characters (e.g. "brakes squeaking on cold start").');
      return;
    }
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await garageFetch<{
        data?: { category?: string; urgency?: string; summary?: string };
        category?: string;
        urgency?: string;
        summary?: string;
      }>('/ai/intake', {
        method: 'POST',
        body: JSON.stringify({ complaint: trimmed }),
      });
      const payload = res?.data ?? res;
      const category = payload?.category ?? 'General Inspection';
      const urgency = payload?.urgency ? ` · Urgency: ${payload.urgency}` : '';
      const summary = payload?.summary ? ` — ${payload.summary}` : '';
      setAiResult(`Suggested service: ${category}${urgency}${summary}`);
    } catch (err) {
      setAiResult(err instanceof Error ? err.message : 'Unable to get AI suggestion right now.');
    } finally {
      setAiLoading(false);
    }
  }

  React.useEffect(() => {
    let active = true;
    garageFetch<unknown[] | { data: unknown[] }>('/vehicles')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setVehicleCount(list.length);
      })
      .catch(() => {
        if (!active) return;
        setVehicleCount(0);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    garageFetch<
      Array<{
        id: string;
        status: string;
        scheduledStart?: string;
        workshop?: { name?: string };
        vehicle?: { make?: string; model?: string; registrationNumber?: string };
        service?: { name?: string };
      }>
    >('/appointments/mine')
      .then((rows) => {
        if (!active || !Array.isArray(rows)) return;
        setBookings(
          rows.map((row) => ({
            id: row.id,
            workshopName: row.workshop?.name ?? 'Independent Workshop',
            serviceTitle: row.service?.name ?? 'Vehicle Service',
            vehicleLabel: row.vehicle
              ? `${row.vehicle.make ?? ''} ${row.vehicle.model ?? ''} (${row.vehicle.registrationNumber ?? ''})`.trim()
              : 'Vehicle',
            date: row.scheduledStart ? row.scheduledStart.slice(0, 10) : '',
            slot: row.scheduledStart
              ? new Date(row.scheduledStart).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '',
            status: (row.status as LocalBooking['status']) ?? 'CONFIRMED',
          })),
        );
      })
      .catch((err) => {
        if (!active) return;
        setApiError(err instanceof Error ? err.message : 'Unable to load bookings from backend.');
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedWorkshop = DEMO_WORKSHOPS.find((w) => w.slug === workshopSlug) ?? DEMO_WORKSHOPS[0]!;
  const selectedService = SERVICE_CATEGORIES.find((s) => s.slug === serviceSlug) ?? SERVICE_CATEGORIES[0]!;

  function handleConfirm() {
    const newBooking: LocalBooking = {
      id: `bk-${Date.now()}`,
      workshopName: selectedWorkshop.name,
      serviceTitle: selectedService.title,
      vehicleLabel: 'Hyundai Creta (KA 01 MJ 4821)',
      date,
      slot,
      status: 'CONFIRMED',
    };
    setBookings((prev) => [newBooking, ...prev]);
    setNotice(
      `Booking preview created for ${selectedWorkshop.name} on ${date} at ${slot}. Server-side Serializable transaction enforcement is live in backend/appointments.`,
    );
    toast.success(`Appointment preview booked for ${date} at ${slot}`);
    setStep(1);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Customer Garage
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Appointments & Booking
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Book a service slot with double-booking prevention enforced transactionally on the backend.
        </p>
      </div>

      <DemoContentBanner text="Interactive booking preview — backend API uses PostgreSQL Serializable transactions at POST /api/v1/appointments." />

      {vehicleCount === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-status-attention-fg/30 bg-status-attention-bg px-4 py-3 text-sm text-status-attention-fg">
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 shrink-0" />
            <span>
              <strong>Step 1 required:</strong> Add your vehicle details before booking a service appointment.
            </span>
          </div>
          <Link href="/garage/vehicles" className={buttonVariants({ size: 'sm' })}>
            Add Vehicle
          </Link>
        </div>
      )}

      {apiError && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-accent" />
            AI Service Guidance
          </CardTitle>
          <CardDescription>
            Describe a symptom or repair concern to get a service category suggestion powered by Hugging Face &amp; Gemini.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="e.g. Brakes squeaking when stopping or AC blowing warm air"
              className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            <Button type="button" size="sm" onClick={handleAiGuide} disabled={aiLoading}>
              <Sparkles className="h-4 w-4" />
              {aiLoading ? 'Analyzing...' : 'Get Suggestion'}
            </Button>
          </div>
          {aiResult && (
            <p className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs text-foreground-secondary">
              {aiResult}
            </p>
          )}
        </CardContent>
      </Card>

      {notice && (
        <div className="flex items-start gap-2.5 rounded-xl bg-status-pass-bg p-4 text-sm text-status-pass-fg">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 4-Step Booking Stepper */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { n: 1, label: 'Workshop & Service' },
              { n: 2, label: 'Date & Slot' },
              { n: 3, label: 'Confirm' },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => setStep(s.n)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                  step === s.n
                    ? 'border-accent bg-accent-subtle text-accent'
                    : 'border-border bg-background text-foreground-secondary',
                )}
              >
                {s.n}. {s.label}
              </button>
            ))}
          </div>
          <CardTitle className="mt-3">Book a new appointment</CardTitle>
          <CardDescription>Server-side availability checks prevent concurrent double-bookings.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Workshop</label>
                <Select
                  value={workshopSlug}
                  onChange={(e) => setWorkshopSlug(e.target.value)}
                >
                  {DEMO_WORKSHOPS.map((w) => (
                    <option key={w.slug} value={w.slug}>
                      {w.name} ({w.city})
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold">Service Category</label>
                <Select
                  value={serviceSlug}
                  onChange={(e) => setServiceSlug(e.target.value)}
                >
                  {SERVICE_CATEGORIES.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex justify-end sm:col-span-2">
                <Button onClick={() => setStep(2)} size="sm">
                  Continue to Date & Slot
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="max-w-xs">
                <label className="mb-1.5 block text-xs font-semibold">Preferred Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground"
                />
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold">Select Available Slot</p>
                <div className="flex flex-wrap gap-2">
                  {SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={cn(
                        'rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition-colors',
                        slot === s
                          ? 'border-accent bg-accent text-accent-foreground'
                          : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button size="sm" onClick={() => setStep(3)}>
                  Review Booking
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid gap-3 rounded-xl border border-border bg-background p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-foreground-muted">Workshop</p>
                  <p className="font-semibold">{selectedWorkshop.name}</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted">Service</p>
                  <p className="font-semibold">{selectedService.title}</p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted">Date & Time</p>
                  <p className="font-mono text-xs font-semibold">
                    {date} · {slot}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-foreground-muted">Vehicle</p>
                  <p className="font-semibold">Hyundai Creta (KA 01 MJ 4821)</p>
                </div>
              </div>
              <div className="flex justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button size="sm" onClick={handleConfirm}>
                  Confirm Booking
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking History */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Your bookings</h2>
        <div className="space-y-3">
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm font-semibold text-foreground">
                    {bk.workshopName}
                  </p>
                  <Badge
                    variant={
                      bk.status === 'CONFIRMED'
                        ? 'pass'
                        : bk.status === 'RESCHEDULED'
                          ? 'info'
                          : 'urgent'
                    }
                  >
                    {bk.status}
                  </Badge>
                </div>
                <p className="text-xs text-foreground-secondary">
                  {bk.serviceTitle} · {bk.vehicleLabel}
                </p>
                <p className="flex items-center gap-3 font-mono text-xs text-foreground-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {bk.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {bk.slot}
                  </span>
                </p>
              </div>

              {bk.status !== 'CANCELLED' && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setBookings((prev) =>
                        prev.map((item) =>
                          item.id === bk.id ? { ...item, status: 'RESCHEDULED', slot: '03:00 PM' } : item,
                        ),
                      )
                    }
                  >
                    Reschedule
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-status-urgent-fg hover:bg-status-urgent-bg"
                    onClick={() =>
                      setBookings((prev) =>
                        prev.map((item) =>
                          item.id === bk.id ? { ...item, status: 'CANCELLED' } : item,
                        ),
                      )
                    }
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
