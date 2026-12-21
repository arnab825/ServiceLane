import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Booking Management' };

export default function AdminBookingsPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Booking Management"
      description="Monitor platform-wide appointments, unconfirmed slots, and cancellation patterns."
      phase="Admin Phase 5"
      plannedItems={[
        'Global booking status overview & workshop assignment',
        'Cancellation history & unconfirmed appointment flags',
        'Activity history without silent record mutation',
        'Operational anomaly highlights',
      ]}
    />
  );
}
