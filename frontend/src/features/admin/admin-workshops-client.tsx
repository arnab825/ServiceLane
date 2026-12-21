'use client';

import * as React from 'react';
import { BadgeCheck, CheckCircle2, Store, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';

interface AdminWorkshopRow {
  id: string;
  name: string;
  slug: string;
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED';
  createdAt: string;
}

export function AdminWorkshopsClient({ pendingOnly = false }: { pendingOnly?: boolean }) {
  const [workshops, setWorkshops] = React.useState<AdminWorkshopRow[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<AdminWorkshopRow[] | { data: AdminWorkshopRow[] }>('/admin/workshops')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setWorkshops(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load workshops.');
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateVerification(
    workshop: AdminWorkshopRow,
    status: 'ACTIVE' | 'REJECTED' | 'SUSPENDED',
  ) {
    try {
      await garageFetch(`/admin/workshops/${workshop.id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason: `Updated to ${status} by admin` }),
      });
      setWorkshops((prev) =>
        prev.map((w) => (w.id === workshop.id ? { ...w, status } : w)),
      );
      setNotice(`${workshop.name} updated to ${status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update workshop verification.');
    }
  }

  const visible = pendingOnly
    ? workshops.filter((w) => w.status === 'PENDING_VERIFICATION')
    : workshops;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Admin Operations
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          {pendingOnly ? 'Workshop Verification Queue' : 'Workshop Management'}
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Review independent workshop applications, approve listings, or suspend non-compliant accounts.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-lg bg-status-pass-bg p-3 text-xs font-medium text-status-pass-fg">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              {pendingOnly ? (
                <BadgeCheck className="h-4 w-4 text-accent" />
              ) : (
                <Store className="h-4 w-4 text-accent" />
              )}
              {pendingOnly ? 'Pending Applications' : 'Registered Workshops'}
            </CardTitle>
            <CardDescription>All verification decisions are audit-logged.</CardDescription>
          </div>
          <Badge variant="neutral">{visible.length} workshops</Badge>
        </CardHeader>
        <CardContent>
          {visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-foreground-muted">
              No workshops in this view.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {visible.map((w) => (
                <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{w.name}</p>
                    <p className="font-mono text-xs text-foreground-muted">{w.slug}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        w.status === 'ACTIVE'
                          ? 'pass'
                          : w.status === 'PENDING_VERIFICATION'
                            ? 'attention'
                            : 'urgent'
                      }
                    >
                      {w.status}
                    </Badge>
                    {w.status !== 'ACTIVE' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => updateVerification(w, 'ACTIVE')}
                      >
                        Approve
                      </Button>
                    )}
                    {w.status === 'PENDING_VERIFICATION' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => updateVerification(w, 'REJECTED')}
                      >
                        Reject
                      </Button>
                    )}
                    {w.status === 'ACTIVE' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => updateVerification(w, 'SUSPENDED')}
                      >
                        Suspend
                      </Button>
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
