import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'User Management' };

export default function AdminUsersPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="User Management"
      description="Manage customer, workshop, and internal administrator accounts with strict RBAC and audit logging."
      phase="Admin Phase 3"
      plannedItems={[
        'Search & filter customers, workshops, and admins',
        'Account detail views & registration history',
        'Confirmed suspension & reactivation workflows',
        'Reported account investigation & audit trails',
      ]}
    />
  );
}
