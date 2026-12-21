'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Bell, Calendar, Car, FileText, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authClient } from '@/lib/auth-client';
import { garageFetch } from '@/lib/garage-api';

interface OverviewState {
  vehicleCount: number | null;
  bookingCount: number | null;
  unreadNotifications: number | null;
  userName: string | null;
  error: string | null;
}

export function GarageOverviewClient() {
  const [state, setState] = React.useState<OverviewState>({
    vehicleCount: null,
    bookingCount: null,
    unreadNotifications: null,
    userName: null,
    error: null,
  });

  React.useEffect(() => {
    let active = true;

    async function load() {
      const session = await authClient.getSession().catch(() => null);
      const user = session?.data?.user;
      if (!active) return;

      if (!user) {
        setState((prev) => ({
          ...prev,
          error: 'Sign in with Neon Auth to load your live garage data.',
        }));
        return;
      }

      setState((prev) => ({ ...prev, userName: user.name ?? null, error: null }));

      const [vehiclesRes, bookingsRes, notificationsRes] = await Promise.allSettled([
        garageFetch<unknown[]>('/vehicles'),
        garageFetch<unknown[]>('/appointments/mine'),
        garageFetch<Array<{ readAt?: string | null }>>('/me/notifications'),
      ]);

      if (!active) return;

      const toArray = <T,>(val: unknown): T[] => {
        if (Array.isArray(val)) return val as T[];
        if (val && typeof val === 'object' && 'data' in val && Array.isArray((val as { data: unknown }).data)) {
          return (val as { data: T[] }).data;
        }
        return [];
      };

      setState({
        userName: user.name ?? null,
        vehicleCount: vehiclesRes.status === 'fulfilled' ? toArray(vehiclesRes.value).length : 0,
        bookingCount: bookingsRes.status === 'fulfilled' ? toArray(bookingsRes.value).length : 0,
        unreadNotifications:
          notificationsRes.status === 'fulfilled'
            ? toArray<{ readAt?: string | null }>(notificationsRes.value).filter((n) => !n.readAt).length
            : 0,
        error: null,
      });
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Customer Garage
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            {state.userName ? `Welcome back, ${state.userName}` : 'Welcome back to your garage'}
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Manage vehicles, book slots, approve repair estimates, and view invoices in one place.
          </p>
        </div>
        <Link href="/garage/bookings" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
          Book a Service
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {state.error && (
        <div className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-xs text-foreground-secondary">
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Saved Vehicles</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {state.vehicleCount ?? '—'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/garage/vehicles" className="inline-flex items-center gap-1 text-xs font-medium text-accent">
              <Car className="h-3.5 w-3.5" /> Manage vehicles
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Bookings</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {state.bookingCount ?? '—'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/garage/bookings" className="inline-flex items-center gap-1 text-xs font-medium text-accent">
              <Calendar className="h-3.5 w-3.5" /> View bookings
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Estimate</CardDescription>
            <CardTitle className="text-base">
              <Badge variant="neutral">View queue</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/garage/estimates" className="inline-flex items-center gap-1 text-xs font-medium text-accent">
              <FileText className="h-3.5 w-3.5" /> Review estimates
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Unread Notifications</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {state.unreadNotifications ?? '—'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/garage/profile" className="inline-flex items-center gap-1 text-xs font-medium text-accent">
              <Bell className="h-3.5 w-3.5" /> Notification centre
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wrench className="h-5 w-5 text-accent" />
            Quick actions
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/workshops" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Find Workshops
          </Link>
          <Link href="/garage/vehicles" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Add Vehicle
          </Link>
          <Link href="/garage/bookings" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Book Appointment
          </Link>
          <Link href="/help" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Support Enquiry
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
