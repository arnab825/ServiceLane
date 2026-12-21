import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Workshop Verification' };

export default function AdminVerificationPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Workshop Verification"
      description="Review workshop onboarding applications, submitted documents, and AI-assisted inconsistency checks."
      phase="Admin Phase 3"
      plannedItems={[
        'Statuses: Submitted, Under Review, Information Required, Approved, Rejected, Suspended',
        'Missing document detection & consistency checks',
        'Request additional information workflow',
        'Final approval strictly performed by Verification Officer',
      ]}
    />
  );
}
