import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Workshop Management' };

export default function AdminWorkshopsPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Workshop Management"
      description="Directory oversight for independent automotive workshops, branches, and compliance status."
      phase="Admin Phase 3"
      plannedItems={[
        'Platform-wide workshop listing & branch oversight',
        'Suspension & reinstatement with mandatory reason',
        'Linked complaints & booking health summary',
        'Verification history reference',
      ]}
    />
  );
}
