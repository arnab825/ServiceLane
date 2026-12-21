import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Repair Monitoring' };

export default function AdminRepairsPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Repair Monitoring"
      description="Track active repair orders, delayed job cards, pending estimates, and customer approvals."
      phase="Admin Phase 5"
      plannedItems={[
        'Delayed repair job detection across workshops',
        'Pending estimate & approval bottleneck tracking',
        'Lifecycle state compliance visibility',
        'Read-only inspection & job-card evidence review',
      ]}
    />
  );
}
