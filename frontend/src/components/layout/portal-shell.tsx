'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Bell,
  Bot,
  Calendar,
  Car,
  ClipboardList,
  CreditCard,
  FileText,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Scale,
  ScrollText,
  Search,
  Settings,
  Shield,
  Star,
  Store,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { NavItem } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui-store';
import { ServiceLaneLogo } from '@/components/shared/service-lane-logo';
import { ThemeAccentMenu } from '@/components/shared/theme-accent-menu';

const ICON_MAP: Record<NavItem['iconKey'], React.ComponentType<{ className?: string }>> = {
  layout: LayoutDashboard,
  car: Car,
  calendar: Calendar,
  wrench: Wrench,
  'file-text': FileText,
  user: User,
  clipboard: ClipboardList,
  search: Search,
  users: Users,
  settings: Settings,
  shield: Shield,
  store: Store,
  'badge-check': BadgeCheck,
  'message-square': MessageSquare,
  scale: Scale,
  'credit-card': CreditCard,
  star: Star,
  bot: Bot,
  bell: Bell,
  'bar-chart': BarChart3,
  'scroll-text': ScrollText,
};

interface PortalShellProps {
  portalLabel: string;
  baseHref: string;
  items: readonly NavItem[];
  children: React.ReactNode;
}

export function PortalShell({ portalLabel, baseHref, items, children }: PortalShellProps) {
  const pathname = usePathname();
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen);

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname, setSidebarOpen]);

  function renderNavLinks() {
    return (
      <nav aria-label={`${portalLabel} navigation`} className="space-y-1">
        {items.map((item) => {
          const Icon = ICON_MAP[item.iconKey];
          const isExact = item.href === baseHref;
          const active = isExact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-accent-subtle text-accent'
                  : 'text-foreground-secondary hover:bg-surface-muted hover:text-foreground',
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-[68px] items-center border-b border-border px-5">
          <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg">
            <ServiceLaneLogo />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground-muted">
            {portalLabel}
          </p>
          {renderNavLinks()}
        </div>

        <div className="border-t border-border p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Site
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface">
            <div className="flex h-[68px] items-center justify-between border-b border-border px-4">
              <ServiceLaneLogo />
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground-muted">
                {portalLabel}
              </p>
              {renderNavLinks()}
            </div>
            <div className="border-t border-border p-3">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Public Site
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-foreground">{portalLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeAccentMenu />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
