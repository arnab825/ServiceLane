export interface NavItem {
  label: string;
  href: string;
  iconKey:
    | 'layout'
    | 'car'
    | 'calendar'
    | 'wrench'
    | 'file-text'
    | 'user'
    | 'clipboard'
    | 'search'
    | 'users'
    | 'settings'
    | 'shield'
    | 'store'
    | 'badge-check'
    | 'message-square'
    | 'scale'
    | 'credit-card'
    | 'star'
    | 'bot'
    | 'bell'
    | 'bar-chart'
    | 'scroll-text';
}

export const PUBLIC_NAV_ITEMS: readonly { label: string; href: string }[] = [
  { label: 'Services', href: '/services' },
  { label: 'Workshops', href: '/workshops' },
  { label: 'Digital Twin', href: '/digital-twin' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About', href: '/about' },
  { label: 'Help', href: '/help' },
] as const;

export const GARAGE_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', href: '/garage', iconKey: 'layout' },
  { label: 'Vehicles', href: '/garage/vehicles', iconKey: 'car' },
  { label: 'Bookings', href: '/garage/bookings', iconKey: 'calendar' },
  { label: 'Repairs', href: '/garage/repairs', iconKey: 'wrench' },
  { label: 'Estimates', href: '/garage/estimates', iconKey: 'file-text' },
  { label: 'Profile', href: '/garage/profile', iconKey: 'user' },
] as const;

export const WORKSHOP_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', href: '/workshop', iconKey: 'layout' },
  { label: 'Appointments', href: '/workshop/appointments', iconKey: 'calendar' },
  { label: 'Job Cards', href: '/workshop/job-cards', iconKey: 'clipboard' },
  { label: 'Inspections', href: '/workshop/inspections', iconKey: 'search' },
  { label: 'Estimates', href: '/workshop/estimates', iconKey: 'file-text' },
  { label: 'Technicians', href: '/workshop/technicians', iconKey: 'users' },
  { label: 'Settings', href: '/workshop/settings', iconKey: 'settings' },
] as const;

export const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', href: '/admin', iconKey: 'layout' },
  { label: 'Users', href: '/admin/users', iconKey: 'users' },
  { label: 'Workshops', href: '/admin/workshops', iconKey: 'store' },
  { label: 'Verification', href: '/admin/verification', iconKey: 'badge-check' },
  { label: 'Bookings', href: '/admin/bookings', iconKey: 'calendar' },
  { label: 'Repairs', href: '/admin/repairs', iconKey: 'wrench' },
  { label: 'Support', href: '/admin/support', iconKey: 'message-square' },
  { label: 'Disputes', href: '/admin/disputes', iconKey: 'scale' },
  { label: 'Payments', href: '/admin/payments', iconKey: 'credit-card' },
  { label: 'Moderation', href: '/admin/moderation', iconKey: 'star' },
  { label: 'AI Operations', href: '/admin/ai-operations', iconKey: 'bot' },
  { label: 'Notifications', href: '/admin/notifications', iconKey: 'bell' },
  { label: 'Reports', href: '/admin/reports', iconKey: 'bar-chart' },
  { label: 'Audit Logs', href: '/admin/audit-logs', iconKey: 'scroll-text' },
  { label: 'Settings', href: '/admin/settings', iconKey: 'settings' },
] as const;
