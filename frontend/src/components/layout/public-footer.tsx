import Link from 'next/link';
import { Shield } from 'lucide-react';
import { ServiceLaneLogo } from '@/components/shared/service-lane-logo';

const FOOTER_COLUMNS = [
  {
    title: 'Discover',
    links: [
      { label: 'Services', href: '/services' },
      { label: 'Find Workshops', href: '/workshops' },
      { label: '3D Digital Twin', href: '/digital-twin' },
      { label: 'How It Works', href: '/how-it-works' },
    ],
  },
  {
    title: 'Portals',
    links: [
      { label: 'Customer Garage', href: '/garage' },
      { label: 'Workshop Portal', href: '/workshop' },
      { label: 'Register', href: '/register' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About ServiceLane', href: '/about' },
      { label: 'Help & FAQs', href: '/help' },
      { label: 'Log In', href: '/login' },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex">
              <ServiceLaneLogo />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-foreground-secondary">
              Connecting vehicle owners with independent automotive workshops through transparent
              digital inspections, versioned estimates, and streamlined service workflows.
            </p>
            <p className="mt-4 text-xs text-foreground-muted">
              Responsive web application — built documentation-first.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-foreground-secondary transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-foreground-muted sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} ServiceLane. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/legal/privacy" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/legal/terms" className="hover:text-foreground">
              Terms of Service
            </Link>
            <Link
              href="/admin/login"
              aria-label="Admin Portal Sign In"
              title="Admin Portal"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground-muted/55 transition-colors hover:bg-surface-muted hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
