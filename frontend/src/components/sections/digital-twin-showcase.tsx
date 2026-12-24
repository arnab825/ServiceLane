'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Box,
  Layers,
  Orbit,
  RotateCcw,
  ScanLine,
  Sparkles,
} from 'lucide-react';
import {
  DIGITAL_TWIN_ZONES,
  type DigitalTwinZoneId,
} from '@/components/three/digital-twin-zones';
import type { DigitalTwinViewerState } from '@/components/three/digital-twin-viewer';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const DigitalTwinViewer = dynamic(
  () =>
    import('@/components/three/digital-twin-viewer').then(
      (mod) => mod.DigitalTwinViewer,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="relative flex h-[380px] items-center justify-center overflow-hidden bg-[#edf1f7] dark:bg-[#090d14] sm:h-[440px] lg:h-[480px]">
        <Image
          src="/images/vehicle-digital-twin-render.png"
          alt="Vehicle Digital Twin Blender render"
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover opacity-80"
        />
        <div className="relative z-10 rounded-full border border-accent/30 bg-surface/85 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-accent backdrop-blur-md">
          Initializing 3D Viewport
        </div>
      </div>
    ),
  },
);

export function DigitalTwinShowcase() {
  const [activeZone, setActiveZone] = React.useState<DigitalTwinZoneId>('overview');
  const [resetSignal, setResetSignal] = React.useState(0);
  const [viewerState, setViewerState] = React.useState<DigitalTwinViewerState>({
    showWireframe: true,
    showCallouts: true,
    showScanWave: true,
    exploded: false,
    spinWheels: false,
    autoRotate: true,
  });

  const currentZone =
    DIGITAL_TWIN_ZONES.find((z) => z.id === activeZone) ?? DIGITAL_TWIN_ZONES[0]!;

  const toggle = (key: keyof DigitalTwinViewerState) => {
    setViewerState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      id="digital-twin"
      className="relative overflow-hidden border-y border-border bg-surface text-foreground"
    >
      <div className="relative mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Narrative & Controls */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-subtle px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive 3D Render
            </div>

            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-foreground md:text-4xl">
              Explore the Vehicle Digital Twin
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-foreground-secondary md:text-base">
              Built in Blender and brought straight into the browser with real-time WebGL lighting,
              animated scan meshes, exploded assemblies, and smooth camera transitions.
            </p>

            {/* Zone Switcher */}
            <div className="mt-6">
              <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground-muted">
                Focus Camera Preset
              </p>
              <div className="flex flex-wrap gap-2">
                {DIGITAL_TWIN_ZONES.map((zone) => {
                  const selected = zone.id === activeZone;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setActiveZone(zone.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                        selected
                          ? 'border-accent bg-accent-subtle text-accent'
                          : 'border-border bg-background text-foreground-secondary hover:border-border-strong hover:text-foreground',
                      )}
                    >
                      <span className="font-mono text-[10px] opacity-75">{zone.code}</span>
                      <span>{zone.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Zone Summary Card */}
            <div className="mt-5 rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-semibold text-foreground">
                  {currentZone.label}
                </p>
                <span className="rounded-full border border-accent/25 bg-accent-subtle px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Zone {currentZone.code}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground-secondary">
                {currentZone.summary}
              </p>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/digital-twin"
                className={buttonVariants({
                  variant: 'primary',
                  size: 'lg',
                })}
              >
                Open Full 3D Studio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setActiveZone('overview');
                  setResetSignal((n) => n + 1);
                }}
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                })}
              >
                <RotateCcw className="h-4 w-4" />
                Reset View
              </button>
            </div>
          </motion.div>

          {/* Right Live 3D Viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] dark:border-white/15 dark:bg-[#0b1018] dark:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
              <DigitalTwinViewer
                activeZone={activeZone}
                state={viewerState}
                variant="showcase"
                resetSignal={resetSignal}
              />

              {/* Compact Interactive Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface/95 px-4 py-3 text-xs">
                <span className="font-mono text-[11px] text-foreground-muted">
                  Drag to orbit · Scroll to zoom
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggle('showWireframe')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      viewerState.showWireframe
                        ? 'border-accent/40 bg-accent-subtle text-accent'
                        : 'border-border bg-background text-foreground-secondary hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    X-Ray
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle('showScanWave')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      viewerState.showScanWave
                        ? 'border-accent/40 bg-accent-subtle text-accent'
                        : 'border-border bg-background text-foreground-secondary hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    <ScanLine className="h-3.5 w-3.5" />
                    Scan
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle('exploded')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      viewerState.exploded
                        ? 'border-accent/40 bg-accent-subtle text-accent'
                        : 'border-border bg-background text-foreground-secondary hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    <Box className="h-3.5 w-3.5" />
                    Explode
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle('autoRotate')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      viewerState.autoRotate
                        ? 'border-accent/40 bg-accent-subtle text-accent'
                        : 'border-border bg-background text-foreground-secondary hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    <Orbit className="h-3.5 w-3.5" />
                    Orbit
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
