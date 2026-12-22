'use client';

import { useQuery } from '@tanstack/react-query';
import { MessageSquare, Star } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';

interface WorkshopReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  authorName: string;
  createdAt: string;
}

interface WorkshopReviewsResponse {
  items: WorkshopReviewItem[];
  averageRating: number | null;
  total: number;
}

export function WorkshopReviewsSection({ slug }: { slug: string }) {
  const reviewsQuery = useQuery({
    queryKey: ['workshop-reviews', slug],
    queryFn: () =>
      apiRequest<WorkshopReviewsResponse>(
        `/workshops/${encodeURIComponent(slug)}/reviews?limit=10`,
      ),
    staleTime: 60_000,
    retry: false,
  });

  const data = reviewsQuery.data;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
          <MessageSquare className="h-4 w-4 text-accent" />
          Verified customer reviews
        </h2>
        {data && data.averageRating !== null && (
          <Badge variant="accent" className="inline-flex items-center gap-1">
            <Star className="h-3 w-3 fill-current" />
            {data.averageRating} ({data.total})
          </Badge>
        )}
      </div>

      {reviewsQuery.isLoading ? (
        <p className="mt-4 text-sm text-foreground-muted">Loading reviews...</p>
      ) : !data || data.items.length === 0 ? (
        <p className="mt-4 text-sm text-foreground-secondary">
          No verified customer reviews yet. Reviews are unlocked only after a repair job card is
          delivered.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {data.items.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{review.authorName}</p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {review.rating}/5
                </span>
              </div>
              {review.comment && (
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  {review.comment}
                </p>
              )}
              <p className="mt-2 text-[11px] text-foreground-muted">
                {new Date(review.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
