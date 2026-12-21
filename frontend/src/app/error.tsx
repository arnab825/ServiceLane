'use client';

import { ErrorState } from '@/components/shared/async-states';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-16">
      <div className="w-full">
        <ErrorState
          title="Unable to render this page"
          message={error.message || 'An unexpected error occurred. Please try again.'}
          onRetry={reset}
        />
      </div>
    </div>
  );
}
