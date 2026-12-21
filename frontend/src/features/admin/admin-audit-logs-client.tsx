'use client';

import * as React from 'react';
import { ShieldCheck, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';

interface AuditLogRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
}

export function AdminAuditLogsClient() {
  const [logs, setLogs] = React.useState<AuditLogRow[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<AuditLogRow[] | { data: AuditLogRow[] }>('/admin/audit-logs')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setLogs(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load audit logs.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Admin Operations
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Security &amp; Audit Logs
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Immutable log of sensitive administrative, verification, and AI execution actions.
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
              <ShieldCheck className="h-4 w-4 text-accent" />
              Recent Audit Events
            </CardTitle>
            <CardDescription>Synced from Neon Postgres.</CardDescription>
          </div>
          <Badge variant="neutral">{logs.length} events</Badge>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="py-10 text-center text-sm text-foreground-muted">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {logs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-foreground">{log.action}</p>
                    <p className="text-xs text-foreground-muted">
                      {log.entityType} · {log.entityId}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-foreground-muted">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
