import { PagePlaceholder } from '@/components/shared/page-placeholder';

export const metadata = { title: 'Reviews & Moderation' };

export default function AdminModerationPage() {
  return (
    <PagePlaceholder
      eyebrow="Trust & Safety"
      title="Reviews and Moderation"
      description="Moderate reported reviews, workshop listings, help articles, and FAQs with recorded decision evidence."
      phase="Admin Phase 5"
      plannedItems={[
        'Reported review & inappropriate content queues',
        'Workshop listing moderation checks',
        'Help article & FAQ content review',
        'Moderation evidence & reason history',
      ]}
    />
  );
}
