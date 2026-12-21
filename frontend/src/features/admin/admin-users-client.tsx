'use client';

import * as React from 'react';
import { CheckCircle2, Search, ShieldAlert, Users, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { garageFetch } from '@/lib/garage-api';

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export function AdminUsersClient() {
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [query, setQuery] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    garageFetch<AdminUserRow[] | { data: AdminUserRow[] }>('/admin/users')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setUsers(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load users.');
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggleStatus(user: AdminUserRow) {
    const nextActive = !user.isActive;
    try {
      await garageFetch(`/admin/users/${user.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          isActive: nextActive,
          reason: nextActive ? 'Reactivated by admin' : 'Suspended by admin',
        }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: nextActive } : u)),
      );
      setNotice(`${user.email} is now ${nextActive ? 'active' : 'suspended'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user status.');
    }
  }

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.email.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Admin Operations
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Search customers, workshop owners, technicians, and manage account status.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
          <Input
            placeholder="Search name, email, role..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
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
              <Users className="h-4 w-4 text-accent" />
              Platform Accounts
            </CardTitle>
            <CardDescription>All status changes are audit-logged.</CardDescription>
          </div>
          <Badge variant="neutral">{filtered.length} users</Badge>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-foreground-muted">No matching users.</p>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((user) => (
                <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{user.fullName}</p>
                    <p className="text-xs text-foreground-muted">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral">{user.role}</Badge>
                    <Badge variant={user.isActive ? 'pass' : 'urgent'}>
                      {user.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleStatus(user)}
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {user.isActive ? 'Suspend' : 'Reactivate'}
                    </Button>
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
