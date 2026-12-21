'use client';

import * as React from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { INSPECTION_ZONES, type InspectionZone } from '@/lib/public-data';
import { cn } from '@/lib/utils';

const STATUS_META: Record<
  InspectionZone['status'],
  { label: string; badgeClass: string; dotClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  PASS: {
    label: 'Pass',
    badgeClass: 'bg-status-pass-bg text-status-pass-fg',
    dotClass: 'bg-[#22c55e] ring-[#22c55e]/35',
    Icon: CheckCircle2,
  },
  ATTENTION: {
    label: 'Attention',
    badgeClass: 'bg-status-attention-bg text-status-attention-fg',
    dotClass: 'bg-[#f59e0b] ring-[#f59e0b]/35',
    Icon: AlertTriangle,
  },
  URGENT: {
    label: 'Urgent',
    badgeClass: 'bg-status-urgent-bg text-status-urgent-fg',
    dotClass: 'bg-[#ef4444] ring-[#ef4444]/35',
    Icon: AlertCircle,
  },
};

export function InteractiveInspectionPreview() {
  const [selectedId, setSelectedId] = React.useState<string>('brakes');
  const activeZone =
    INSPECTION_ZONES.find((zone) => zone.id === selectedId) ?? INSPECTION_ZONES[0]!;
  const meta = STATUS_META[activeZone.status];
  const StatusIcon = meta.Icon;

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-[#0b0e13]">
        <Image
          src="/images/hero-car.jpg"
          alt="Interactive sample vehicle inspection overview"
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover opacity-90"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0b0e13]/70 via-transparent to-[#0b0e13]/20"
          aria-hidden="true"
        />

        {INSPECTION_ZONES.map((zone) => {
          const zMeta = STATUS_META[zone.status];
          const isSelected = zone.id === selectedId;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSelectedId(zone.id)}
              aria-label={`Inspect ${zone.label} (${zMeta.label})`}
              aria-pressed={isSelected}
              style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
                isSelected
                  ? 'z-20 scale-105 border-white bg-white text-[#171a20] shadow-lg'
                  : 'z-10 border-white/25 bg-[#0b0e13]/75 text-white hover:scale-105 hover:border-white/60 hover:bg-[#0b0e13]/90',
              )}
            >
              <span
                className={cn('h-2 w-2 shrink-0 rounded-full ring-2', zMeta.dotClass)}
                aria-hidden="true"
              />
              <span>{zone.label}</span>
            </button>
          );
        })}

        <div className="absolute bottom-3 left-3 rounded-lg bg-[#0b0e13]/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-sm">
          Sample Digital Inspection · Click a zone
        </div>
      </div>

      {/* Keyboard-accessible selector pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Inspection zones">
        {INSPECTION_ZONES.map((zone) => {
          const isSelected = zone.id === selectedId;
          return (
            <button
              key={zone.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(zone.id)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                isSelected
                  ? 'border-accent bg-accent-subtle text-accent'
                  : 'border-border bg-surface text-foreground-secondary hover:border-border-strong hover:text-foreground',
              )}
            >
              {zone.label}
            </button>
          );
        })}
      </div>

      {/* Selected Zone Finding Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeZone.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl border border-border bg-surface p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-sm font-semibold text-foreground">
                {activeZone.label}
              </p>
              <p className="mt-0.5 font-mono text-xs text-foreground-muted">
                {activeZone.measurement}
              </p>
            </div>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                meta.badgeClass,
              )}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {meta.label}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
            {activeZone.summary}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
