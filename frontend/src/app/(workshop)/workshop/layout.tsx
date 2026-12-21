import { PortalShell } from '@/components/layout/portal-shell';
import { WORKSHOP_NAV_ITEMS } from '@/lib/navigation';

export default function WorkshopLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell portalLabel="Workshop Portal" baseHref="/workshop" items={WORKSHOP_NAV_ITEMS}>
      {children}
    </PortalShell>
  );
}
