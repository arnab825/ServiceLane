import { PortalShell } from '@/components/layout/portal-shell';
import { ADMIN_NAV_ITEMS } from '@/lib/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell portalLabel="Admin Operations Centre" baseHref="/admin" items={ADMIN_NAV_ITEMS}>
      {children}
    </PortalShell>
  );
}
