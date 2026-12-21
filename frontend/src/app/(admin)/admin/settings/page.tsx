import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Admin Settings' };

export default function AdminSettingsPage() {
  return (
    <PagePlaceholder
      eyebrow="Super Admin Only"
      title="Admin Settings"
      description="Manage administrator accounts, granular role permissions, MFA policies, and global platform configurations."
      phase="Admin Phase 2 / 3"
      plannedItems={[
        'Super Admin account & RBAC permission management',
        'MFA requirement policy configuration',
        'AI execution timeouts, retry & rate-limit settings',
        'Restricted strictly to Super Admin role on backend',
      ]}
    />
  );
}
