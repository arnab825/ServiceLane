import { PortalShell } from '@/components/layout/portal-shell';
import { GARAGE_NAV_ITEMS } from '@/lib/navigation';

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell portalLabel="Customer Garage" baseHref="/garage" items={GARAGE_NAV_ITEMS}>
      {children}
    </PortalShell>
  );
}
