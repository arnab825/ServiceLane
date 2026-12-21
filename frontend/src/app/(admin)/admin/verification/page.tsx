import { AdminWorkshopsClient } from '@/features/admin/admin-workshops-client';

export const metadata = { title: 'Admin · Workshop Verification' };

export default function AdminVerificationPage() {
  return <AdminWorkshopsClient pendingOnly />;
}
