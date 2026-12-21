import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Payment Management' };

export default function AdminPaymentsPage() {
  return (
    <PagePlaceholder
      eyebrow="Finance Admin"
      title="Payment Management"
      description="Transaction oversight, failed payment monitoring, reconciliation, and authorized refund investigations."
      phase="Admin Phase 5"
      plannedItems={[
        'Authoritative transaction & invoice status tracking',
        'Failed payment & discrepancy detection',
        'Refund request review (human-authorized only)',
        'Finance-role access restriction on backend',
      ]}
    />
  );
}
