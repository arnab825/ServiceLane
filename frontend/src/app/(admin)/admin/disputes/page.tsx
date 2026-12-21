import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Dispute Management' };

export default function AdminDisputesPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Dispute Management"
      description="Formal dispute resolution preserving linked tickets, bookings, estimate versions, approvals, and evidence."
      phase="Admin Phase 5"
      plannedItems={[
        'Cost disagreements, unapproved repairs & payment conflicts',
        'Retained ticket reference, estimates & approval snapshots',
        'Evidence attachment review & resolution notes',
        'Complete escalation & decision history',
      ]}
    />
  );
}
