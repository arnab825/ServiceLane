import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Admin Notifications' };

export default function AdminNotificationsPage() {
  return (
    <PagePlaceholder
      eyebrow="Admin Operations"
      title="Notifications"
      description="Alerts for new workshop applications, high-priority tickets, escalations, disputes, and pending AI approvals."
      phase="Admin Phase 4"
      plannedItems={[
        'Role-scoped administrative alert feeds',
        'Duplicate notification suppression',
        'Direct links to tickets, applications & approvals',
        'Agent failure notifications',
      ]}
    />
  );
}
