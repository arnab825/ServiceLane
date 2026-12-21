import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Support Management' };

export default function AdminSupportPage() {
  return (
    <PagePlaceholder
      eyebrow="Support Workspace"
      title="Support Management"
      description="Unified ticket inbox for vehicle owners and workshops with conversations, private internal notes, and escalation."
      phase="Admin Phase 4"
      plannedItems={[
        'Inbox queues: Assigned, Unassigned, High-Priority, Escalated, Waiting, Resolved',
        'Two-way message threads with attachments & timestamps',
        'Private internal notes (never visible to customers or workshops)',
        'Status history, reopening & escalation to formal disputes',
      ]}
    />
  );
}
