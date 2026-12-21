'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  Car,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User as UserIcon,
  X,
} from 'lucide-react';
import { PUBLIC_NAV_ITEMS } from '@/lib/navigation';
import { authClient } from '@/lib/auth-client';
import { garageFetch } from '@/lib/garage-api';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui-store';
import { ServiceLaneLogo } from '@/components/shared/service-lane-logo';
import { ThemeAccentMenu } from '@/components/shared/theme-accent-menu';
import { AuthModal } from '@/features/authentication/auth-modal';
import { buttonVariants } from '@/components/ui/button';

export function PublicHeader() {
  const pathname = usePathname();
  const mobileOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileOpen = useUiStore((state) => state.setMobileNavOpen);
  const openAuthModal = useUiStore((state) => state.openAuthModal);
  const [sessionUser, setSessionUser] = React.useState<{
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string | null;
  } | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const accountMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMobileOpen(false);
    setAccountMenuOpen(false);
  }, [pathname, setMobileOpen]);

  React.useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  React.useEffect(() => {
    let active = true;
    authClient
      .getSession()
      .then((res) => {
        if (!active) return;
        const user = res?.data?.user ?? null;
        setSessionUser(user);
        if (user) {
          garageFetch<{ data?: { role?: string }; role?: string }>('/me/profile')
            .then((profileRes) => {
              if (!active) return;
              const role = profileRes?.data?.role ?? profileRes?.role ?? null;
              if (role) setSessionUser((prev) => (prev ? { ...prev, role } : prev));
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
        <Link href="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg">
          <ServiceLaneLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-accent-subtle text-accent'
                    : 'text-foreground-secondary hover:bg-surface-muted hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeAccentMenu />
          <div className="hidden items-center gap-2 sm:flex">
            {sessionUser ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-muted transition-all hover:ring-2 hover:ring-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {sessionUser.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sessionUser.image}
                      alt={sessionUser.name ?? 'Account'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
                  )}
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-lg z-50">
                    <div className="border-b border-border px-3 py-2 mb-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {sessionUser.name ?? 'My Account'}
                      </p>
                      {sessionUser.email && (
                        <p className="truncate text-xs text-foreground-muted">
                          {sessionUser.email}
                        </p>
                      )}
                    </div>
                    {sessionUser.role &&
                    ['WORKSHOP_OWNER', 'SERVICE_ADVISOR', 'TECHNICIAN'].includes(
                      sessionUser.role,
                    ) ? (
                      <>
                        <Link
                          href="/workshop"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <LayoutDashboard className="h-4 w-4 text-accent" />
                          Workshop Portal
                        </Link>
                        <Link
                          href="/workshop/appointments"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <Calendar className="h-4 w-4 text-foreground-muted" />
                          Appointments
                        </Link>
                        <Link
                          href="/workshop/job-cards"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <Car className="h-4 w-4 text-foreground-muted" />
                          Job Cards
                        </Link>
                        <Link
                          href="/workshop/settings"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <Settings className="h-4 w-4 text-foreground-muted" />
                          Workshop Settings
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/garage"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <LayoutDashboard className="h-4 w-4 text-accent" />
                          Customer Garage
                        </Link>
                        <Link
                          href="/garage/vehicles"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <Car className="h-4 w-4 text-foreground-muted" />
                          My Vehicles
                        </Link>
                        <Link
                          href="/garage/bookings"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <Calendar className="h-4 w-4 text-foreground-muted" />
                          Bookings
                        </Link>
                        <Link
                          href="/garage/profile"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                        >
                          <Settings className="h-4 w-4 text-foreground-muted" />
                          Profile &amp; Settings
                        </Link>
                      </>
                    )}
                    <div className="my-1 border-t border-border" />
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountMenuOpen(false);
                        await authClient.signOut();
                        setSessionUser(null);
                        window.location.href = '/';
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-status-urgent-fg hover:bg-status-urgent-fg/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className={buttonVariants({ variant: 'primary', size: 'sm' })}
                >
                  Get Started
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground hover:bg-surface-muted lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-surface lg:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto max-w-[1280px] space-y-1 px-4 py-4">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'block rounded-lg px-3 py-2.5 text-sm font-medium',
                    active
                      ? 'bg-accent-subtle text-accent'
                      : 'text-foreground-secondary hover:bg-surface-muted hover:text-foreground',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 sm:hidden">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Get Started
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
              <Link
                href="/garage"
                className="rounded-lg bg-surface-muted px-3 py-2 text-center font-medium text-foreground-secondary hover:text-foreground"
              >
                Customer Garage
              </Link>
              <Link
                href="/workshop"
                className="rounded-lg bg-surface-muted px-3 py-2 text-center font-medium text-foreground-secondary hover:text-foreground"
              >
                Workshop Portal
              </Link>
            </div>
          </nav>
        </div>
      )}
      <AuthModal />
    </header>
  );
}
