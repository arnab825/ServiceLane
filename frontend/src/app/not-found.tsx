import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em]">Page not found</h1>
      <p className="mt-2 text-sm text-foreground-secondary">
        The route you requested does not exist in ServiceLane.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href="/" className={buttonVariants({ variant: 'primary' })}>
          Back to Home
        </Link>
        <Link href="/workshops" className={buttonVariants({ variant: 'outline' })}>
          Find Workshops
        </Link>
      </div>
    </div>
  );
}
