import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Reports & Analytics' };

export default function AdminReportsPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Reports and Analytics"
      description="Operational reports built exclusively from authoritative PostgreSQL records."
      phase="Admin Phase 5"
      plannedItems={[
        'Workshop verification turnaround metrics',
        'Support ticket backlog & resolution summaries',
        'Booking cancellation & delay trends',
        'Finance reconciliation summaries (Finance/Super Admin)',
      ]}
    />
  );
}
