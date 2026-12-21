'use client';

import * as React from 'react';
import { MessageSquare, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { garageFetch } from '@/lib/garage-api';

interface SupportTicketRow {
  id: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
}

export function AdminSupportClient() {
  const [tickets, setTickets] = React.useState<SupportTicketRow[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<SupportTicketRow[] | { data: SupportTicketRow[] }>('/admin/support')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setTickets(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load support tickets.');
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: string) {
    try {
      await garageFetch(`/admin/support/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update ticket status.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Admin Operations
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Support Management
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Triage, assign, escalate, and resolve customer and workshop support tickets.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-accent" />
              Support Inbox
            </CardTitle>
            <CardDescription>Live tickets from Neon Postgres.</CardDescription>
          </div>
          <Badge variant="neutral">{tickets.length} tickets</Badge>
        </CardHeader>
        <CardContent>
          {tickets.length === 0 ? (
            <p className="py-10 text-center text-sm text-foreground-muted">
              No support tickets found.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {tickets.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.subject}</p>
                    <p className="text-xs text-foreground-muted">
                      {t.category} · Priority: {t.priority}
                    </p>
                  </div>
                  <Select
                    value={t.status}
                    onChange={(e) => updateStatus(t.id, e.target.value)}
                    className="h-8 w-44 text-xs font-semibold"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="ESCALATED">ESCALATED</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </Select>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
