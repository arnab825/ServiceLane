import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-[0.02em] transition-colors',
  {
    variants: {
      variant: {
        neutral: 'border border-border bg-surface-muted text-foreground-secondary',
        accent: 'bg-accent-subtle text-accent',
        pass: 'bg-status-pass-bg text-status-pass-fg',
        attention: 'bg-status-attention-bg text-status-attention-fg',
        urgent: 'bg-status-urgent-bg text-status-urgent-fg',
        info: 'bg-status-info-bg text-status-info-fg',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
