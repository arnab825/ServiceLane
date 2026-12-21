import { cn } from '@/lib/utils';

interface ServiceLaneLogoProps {
  className?: string;
  showWordmark?: boolean;
  tone?: 'auto' | 'light' | 'dark';
}

export function ServiceLaneLogo({
  className,
  showWordmark = true,
  tone = 'auto',
}: ServiceLaneLogoProps) {
  const textClass =
    tone === 'light' ? 'text-white' : tone === 'dark' ? 'text-[#0F141C]' : 'text-foreground';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="7"
          className="fill-surface-muted stroke-border-strong"
          strokeWidth="1.25"
        />
        <path
          d="M7.5 21L11.5 7M20.5 21L16.5 7"
          stroke="var(--accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M14 19.5V16M14 12.5V9.5"
          className="stroke-foreground"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className={cn('font-display text-[17px] tracking-[-0.025em]', textClass)}>
          <span className="font-semibold">Service</span>
          <span className="font-medium text-accent">Lane</span>
        </span>
      )}
    </span>
  );
}
