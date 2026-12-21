'use client';

import * as React from 'react';
import { CheckCircle2, ClipboardList, Lock, ShieldCheck, Trash2, UserPlus, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { authClient } from '@/lib/auth-client';
import { garageFetch } from '@/lib/garage-api';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  role: 'WORKSHOP_OWNER' | 'SERVICE_ADVISOR' | 'TECHNICIAN';
  activeJobs: number;
}

const ROLE_CAPABILITIES: Array<{
  role: string;
  badge: 'accent' | 'info' | 'neutral';
  allowed: string[];
  restricted: string[];
}> = [
  {
    role: 'Workshop Owner',
    badge: 'accent',
    allowed: ['Full workshop settings & branches', 'Revenue reports & payouts', 'Invite/remove staff & roles'],
    restricted: [],
  },
  {
    role: 'Service Advisor',
    badge: 'info',
    allowed: ['Appointments & check-in', 'Customer estimates & approvals', 'Job card assignment'],
    restricted: ['Workshop bank & tax settings'],
  },
  {
    role: 'Technician',
    badge: 'neutral',
    allowed: ['Assigned job cards', 'Digital inspection checklists & photos', 'Work order progress updates'],
    restricted: ['Financial settings & revenue', 'Customer invoices & refunds'],
  },
];

export function TechniciansClient() {
  const [staff, setStaff] = React.useState<StaffMember[]>([]);
  const [showInvite, setShowInvite] = React.useState(false);
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [role, setRole] = React.useState<'SERVICE_ADVISOR' | 'TECHNICIAN'>('TECHNICIAN');
  const [note, setNote] = React.useState<string | null>(null);
  const [sessionUser, setSessionUser] = React.useState<{ email?: string | null; image?: string | null } | null>(null);

  React.useEffect(() => {
    let active = true;
    authClient
      .getSession()
      .then((res) => {
        if (active && res?.data?.user) setSessionUser(res.data.user);
      })
      .catch((err) => {
        if (!active) return;
        setNote(
          err instanceof Error
            ? err.message
            : 'Unable to load workshop roster. Visit Workshop Overview first if you just signed up as Owner.',
        );
      });
    garageFetch<StaffMember[] | { data: StaffMember[] }>('/workshop/staff')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setStaff(list);
      })
      .catch((err) => {
        if (!active) return;
        setNote(
          err instanceof Error
            ? err.message
            : 'Unable to load workshop roster. Visit Workshop Overview first if you just signed up as Owner.',
        );
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setNote('Enter both staff name and email address.');
      return;
    }
    try {
      const res = await garageFetch<StaffMember | { data: StaffMember }>('/workshop/staff/invite', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: email.trim(), role }),
      });
      const created = res && typeof res === 'object' && 'data' in res ? res.data : (res as StaffMember);
      setStaff((prev) => [created, ...prev]);
      setName('');
      setEmail('');
      setShowInvite(false);
      setNote('Staff member invited and saved to Neon Postgres.');
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Unable to invite staff member.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Workshop Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
            Technicians &amp; Team Roles
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Manage workshop technicians, service advisors, and strict role-based permission boundaries.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowInvite((v) => !v)}>
          <UserPlus className="h-4 w-4" />
          {showInvite ? 'Close Invite' : 'Invite Staff'}
        </Button>
      </div>

      {note && (
        <div className="rounded-lg border border-border bg-surface-muted px-4 py-2.5 text-xs text-foreground-secondary">
          {note}
        </div>
      )}

      {showInvite && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invite Technician or Service Advisor</CardTitle>
            <CardDescription>
              Technicians receive access to assigned job cards and inspections only.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInvite} className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name</label>
                <Input
                  placeholder="Vikram Singh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email Address</label>
                <Input
                  type="email"
                  placeholder="tech@workshop.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Role</label>
                <Select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'SERVICE_ADVISOR' | 'TECHNICIAN')}
                >
                  <option value="TECHNICIAN">Technician</option>
                  <option value="SERVICE_ADVISOR">Service Advisor</option>
                </Select>
              </div>
              <div className="flex justify-end gap-2 sm:col-span-3">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowInvite(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Send Invite
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {ROLE_CAPABILITIES.map((item) => (
          <Card key={item.role}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{item.role}</CardTitle>
                <Badge variant={item.badge}>RBAC</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <ul className="space-y-1.5">
                {item.allowed.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-foreground-secondary">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-pass-fg" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              {item.restricted.length > 0 && (
                <ul className="space-y-1.5 border-t border-border pt-2.5">
                  {item.restricted.map((line) => (
                    <li key={line} className="flex items-start gap-2 text-foreground-muted">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>Restricted: {line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wrench className="h-4 w-4 text-accent" />
              Active Technician Roster
            </CardTitle>
            <CardDescription>
              Assigned job counts and bay availability enforced by WorkshopMemberGuard.
            </CardDescription>
          </div>
          <Badge variant="neutral">{staff.length} members</Badge>
        </CardHeader>
        <CardContent>
          {staff.length === 0 ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-subtle text-accent">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="font-semibold text-foreground">No technicians added yet</p>
              <p className="max-w-md text-xs text-foreground-secondary">
                Invite technicians or service advisors above to assign job cards and digital inspections.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {staff.map((member) => {
                const avatar =
                  member.avatarUrl ||
                  (sessionUser?.email &&
                  member.email.toLowerCase() === sessionUser.email.toLowerCase()
                    ? sessionUser.image
                    : null);
                return (
                <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted text-xs font-semibold text-foreground-secondary">
                      {avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatar}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        member.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{member.name}</p>
                      <p className="text-xs text-foreground-muted">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {member.role === 'WORKSHOP_OWNER' ? (
                      <Badge variant="accent">WORKSHOP OWNER</Badge>
                    ) : (
                      <Select
                        value={member.role}
                        onChange={async (e) => {
                          const nextRole = e.target.value as 'SERVICE_ADVISOR' | 'TECHNICIAN';
                          try {
                            await garageFetch(`/workshop/staff/${member.id}/role`, {
                              method: 'PATCH',
                              body: JSON.stringify({ role: nextRole }),
                            });
                            setStaff((prev) =>
                              prev.map((s) => (s.id === member.id ? { ...s, role: nextRole } : s)),
                            );
                            setNote(`Updated ${member.name}'s role to ${nextRole.replace('_', ' ')}.`);
                          } catch (err) {
                            setNote(err instanceof Error ? err.message : 'Unable to update role.');
                          }
                        }}
                        className="h-8 w-40 text-xs font-semibold"
                      >
                        <option value="TECHNICIAN">Technician</option>
                        <option value="SERVICE_ADVISOR">Service Advisor</option>
                      </Select>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-foreground-secondary">
                      <ClipboardList className="h-3.5 w-3.5" />
                      {member.activeJobs} jobs
                    </span>
                    {member.role !== 'WORKSHOP_OWNER' && (
                      <button
                        type="button"
                        aria-label={`Remove ${member.name}`}
                        onClick={async () => {
                          try {
                            await garageFetch(`/workshop/staff/${member.id}`, { method: 'DELETE' });
                            setStaff((prev) => prev.filter((s) => s.id !== member.id));
                            setNote(`Removed ${member.name} from workshop roster.`);
                          } catch (err) {
                            setNote(
                              err instanceof Error ? err.message : 'Unable to remove staff member.',
                            );
                          }
                        }}
                        className="cursor-pointer rounded-lg p-1.5 text-foreground-muted transition-colors hover:bg-status-urgent-bg hover:text-status-urgent-fg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
