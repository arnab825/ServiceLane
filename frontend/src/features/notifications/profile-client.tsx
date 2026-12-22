'use client';

import * as React from 'react';
import {
  Bell,
  Camera,
  CheckCircle2,
  LogOut,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { profileFormSchema, type ProfileFormInput } from '@/schemas/customer.schema';
import { DemoContentBanner } from '@/components/shared/async-states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { garageFetch } from '@/lib/garage-api';

export function ProfileClient() {
  const [savedNotice, setSavedNotice] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = React.useState<string | null>(null);
  const [isLiveSession, setIsLiveSession] = React.useState(false);
  const [avatarNote, setAvatarNote] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [accountNote, setAccountNote] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [notifications, setNotifications] = React.useState([
    {
      id: 'n-1',
      title: 'Welcome to ServiceLane',
      body: 'Add your vehicle details to start booking independent workshop slots.',
      read: false,
    },
    {
      id: 'n-2',
      title: 'Booking flow preview ready',
      body: 'Live notifications sync from GET /api/v1/notifications once signed in.',
      read: true,
    },
  ]);

  const { register, handleSubmit, reset } = useForm<ProfileFormInput>({
    defaultValues: {
      fullName: '',
      phone: '',
      city: '',
      address: '',
      notificationsEnabled: true,
    },
  });

  React.useEffect(() => {
    let active = true;
    authClient
      .getSession()
      .then((res) => {
        if (!active) return;
        if (res?.error) {
          console.error('[Neon Auth getSession error]', res.error);
          setAccountNote(`Auth error: ${res.error.message ?? 'Unable to load session.'}`);
          return;
        }
        const user = res?.data?.user;
        if (!user) return;
        setIsLiveSession(true);
        setSessionEmail(user.email ?? null);
        if (user.image) setAvatarUrl(user.image);
        reset({
          fullName: user.name ?? '',
          phone: '',
          city: '',
          address: '',
          notificationsEnabled: true,
        });
        garageFetch<{
          data?: {
            fullName?: string;
            phone?: string | null;
            avatarUrl?: string | null;
            customerProfile?: { city?: string | null; address?: string | null; notificationsEnabled?: boolean } | null;
          };
          fullName?: string;
          phone?: string | null;
          avatarUrl?: string | null;
          customerProfile?: { city?: string | null; address?: string | null; notificationsEnabled?: boolean } | null;
        }>('/me/profile')
          .then((profileRes) => {
            if (!active) return;
            const p = profileRes?.data ?? profileRes;
            if (p?.avatarUrl) setAvatarUrl(p.avatarUrl);
            reset({
              fullName: p?.fullName ?? user.name ?? '',
              phone: p?.phone ?? '',
              city: p?.customerProfile?.city ?? '',
              address: p?.customerProfile?.address ?? '',
              notificationsEnabled: p?.customerProfile?.notificationsEnabled ?? true,
            });
          })
          .catch(() => {});

        garageFetch<{
          data?: Array<{ id: string; title: string; body: string; readAt: string | null }>;
        } | Array<{ id: string; title: string; body: string; readAt: string | null }>>(
          '/notifications?limit=20',
        )
          .then((notifRes) => {
            if (!active) return;
            const rows = Array.isArray(notifRes) ? notifRes : notifRes?.data ?? [];
            if (rows.length > 0) {
              setNotifications(
                rows.map((n) => ({
                  id: n.id,
                  title: n.title,
                  body: n.body,
                  read: Boolean(n.readAt),
                })),
              );
            }
          })
          .catch(() => {});
      })
      .catch((err) => {
        console.error('[Neon Auth getSession failed]', err);
        if (active) {
          setAccountNote(
            `Auth request failed: ${err instanceof Error ? err.message : 'Check browser console.'}`,
          );
        }
      });
    return () => {
      active = false;
    };
  }, [reset]);

  async function onSave(raw: ProfileFormInput) {
    const parsed = profileFormSchema.safeParse(raw);
    if (!parsed.success) {
      setSaveError(parsed.error.issues[0]?.message ?? 'Please check your profile details.');
      setSavedNotice(false);
      return;
    }
    setSaveError(null);
    setSavedNotice(false);
    try {
      await garageFetch('/me/profile', {
        method: 'PATCH',
        body: JSON.stringify(parsed.data),
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  }

  function handleAvatarSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarNote('Please select a valid image file (PNG, JPEG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarNote('Image must be smaller than 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      setAvatarUrl(dataUrl);
      setAvatarNote('Uploading to Cloudinary...');
      try {
        const res = await garageFetch<{
          data?: { avatarUrl?: string };
          avatarUrl?: string;
        }>('/me/avatar', {
          method: 'POST',
          body: JSON.stringify({ dataUrl }),
        });
        const uploadedUrl = res?.data?.avatarUrl ?? res?.avatarUrl;
        if (uploadedUrl) setAvatarUrl(uploadedUrl);
        setAvatarNote('Profile picture uploaded to Cloudinary and saved to Neon Postgres.');
      } catch (err) {
        setAvatarNote(err instanceof Error ? err.message : 'Unable to upload avatar.');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleAvatarRemove() {
    setAvatarNote('Removing from Cloudinary...');
    try {
      await garageFetch('/me/avatar', { method: 'DELETE' });
      setAvatarUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setAvatarNote('Profile picture removed from Cloudinary and Neon Postgres.');
    } catch (err) {
      setAvatarNote(err instanceof Error ? err.message : 'Unable to remove avatar.');
    }
  }

  async function handleMarkNotificationRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (!isLiveSession) return;
    try {
      await garageFetch(`/notifications/${id}/read`, { method: 'PATCH' });
    } catch {
      // Keep UI responsive; server sync retries on next load.
    }
  }

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!isLiveSession) return;
    try {
      await garageFetch('/notifications/read-all', { method: 'PATCH' });
    } catch {
      // Keep UI responsive; server sync retries on next load.
    }
  }

  async function handleSignOut() {
    if (authClient) {
      await authClient.signOut();
    }
    window.location.href = '/';
  }

  async function handleDeleteAccount() {
    setConfirmDelete(false);
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    try {
      const session = authClient ? await authClient.getSession() : null;
      const token =
        session && 'data' in session && session.data?.session && 'token' in session.data.session
          ? String(session.data.session.token)
          : null;

      const res = await fetch(`${apiBase}/me`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setAccountNote(
          body?.message ??
            `Unable to delete account (HTTP ${res.status}). Sign in with a live Neon Auth session first.`,
        );
        return;
      }

      if (authClient) {
        await authClient.signOut();
      }
      window.location.href = '/';
    } catch (err) {
      setAccountNote(
        err instanceof Error ? err.message : 'Network error while deleting account.',
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Customer Garage
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">
          Profile & Notification Centre
        </h1>
      </div>

      {!isLiveSession && (
        <DemoContentBanner text="Sign in with Neon Auth to load your live profile name, email, and avatar." />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Personal details</CardTitle>
            <CardDescription>Updates map to PATCH /api/v1/me/profile.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-5 flex flex-wrap items-center gap-4 border-b border-border pb-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted flex items-center justify-center">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="Profile picture"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarUrl(null)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserIcon className="h-7 w-7 text-foreground-muted" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-foreground">Profile Picture</p>
                {sessionEmail && (
                  <p className="text-xs font-medium text-foreground-secondary">{sessionEmail}</p>
                )}
                <p className="text-xs text-foreground-muted">
                  PNG, JPEG, or WebP up to 5 MB · Stored via Cloudinary
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarSelect}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {avatarUrl ? 'Change Photo' : 'Upload Photo'}
                  </Button>
                  {avatarUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleAvatarRemove}
                      className="text-status-urgent-fg hover:text-status-urgent-fg"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  )}
                </div>
                {avatarNote && <p className="text-xs text-foreground-secondary">{avatarNote}</p>}
              </div>
            </div>

            <form onSubmit={handleSubmit(onSave)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Full Name</label>
                  <Input {...register('fullName')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Phone</label>
                  <Input placeholder="+91 98765 43210" {...register('phone')} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">City</label>
                  <Input {...register('city')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Address</label>
                  <Input placeholder="Area / street" {...register('address')} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground-secondary">
                <input type="checkbox" {...register('notificationsEnabled')} className="rounded" />
                Enable booking & repair status notifications
              </label>

              {saveError && (
                <p className="rounded-lg bg-status-urgent-bg px-3 py-2 text-xs font-medium text-status-urgent-fg">
                  {saveError}
                </p>
              )}

              {savedNotice && (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-status-pass-fg">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile saved to Neon Postgres.
                </p>
              )}

              <div>
                <Button type="submit" size="sm">
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="h-4 w-4 text-accent" />
                Notifications
              </CardTitle>
              <CardDescription>Customer alert centre</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {notifications.some((n) => !n.read) && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Mark all read
                </button>
              )}
              <Badge variant="accent">
                {notifications.filter((n) => !n.read).length} unread
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-background p-3.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{item.title}</p>
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkNotificationRead(item.id)}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-foreground-secondary">{item.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Account &amp; Security</CardTitle>
          <CardDescription>
            Sign out of your Neon Auth session or permanently delete your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">Sign out</p>
              <p className="text-xs text-foreground-muted">
                Ends your current browser session safely.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-status-urgent-fg">Delete account</p>
                <p className="text-xs text-foreground-muted">
                  Permanently removes your profile, vehicles, and uploaded images.
                </p>
              </div>
              {!confirmDelete ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                  className="border-status-urgent-fg/40 text-status-urgent-fg hover:bg-status-urgent-fg/10"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </Button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleDeleteAccount}
                    className="bg-status-urgent-fg text-white hover:bg-status-urgent-fg/90"
                  >
                    Confirm Delete
                  </Button>
                </div>
              )}
            </div>
            {accountNote && (
              <p className="mt-2 text-xs text-foreground-secondary">{accountNote}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
