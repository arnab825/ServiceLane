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
      <div className="relative flex h-[380px] items-center justify-center overflow-hidden bg-[#090d14] sm:h-[440px] lg:h-[480px]">
        <Image
          src="/images/vehicle-digital-twin-render.png"
          alt="Vehicle Digital Twin Blender render"
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover opacity-75"
        />
        <div className="relative z-10 rounded-full border border-cyan-400/30 bg-[#0b111b]/80 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-cyan-300 backdrop-blur-md">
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
      className="relative overflow-hidden border-y border-white/10 bg-[#090d14] text-white"
    >
      {/* Ambient cyan studio glow */}
      <div
        className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[520px] rounded-full bg-cyan-500/12 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/4 h-[340px] w-[420px] rounded-full bg-blue-600/12 blur-[120px]"
        aria-hidden="true"
      />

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
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive 3D Render
            </div>

            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-white md:text-4xl">
              Explore the Vehicle Digital Twin
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 md:text-base">
              Built in Blender and brought straight into the browser with real-time WebGL lighting,
              animated cyan scan meshes, exploded assemblies, and smooth camera transitions.
            </p>

            {/* Zone Switcher */}
            <div className="mt-6">
              <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-slate-400">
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
                          ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30 hover:bg-white/10 hover:text-white',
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
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-semibold text-white">
                  {currentZone.label}
                </p>
                <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  Zone {currentZone.code}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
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
                  className: 'bg-cyan-400 text-[#071019] hover:bg-cyan-300',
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
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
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
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b1018] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
              <DigitalTwinViewer
                activeZone={activeZone}
                state={viewerState}
                variant="showcase"
                resetSignal={resetSignal}
              />

              {/* Compact Interactive Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0b111b]/95 px-4 py-3 text-xs">
                <span className="font-mono text-[11px] text-slate-400">
                  Drag to orbit · Scroll to zoom
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggle('showWireframe')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      viewerState.showWireframe
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white',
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
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white',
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
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white',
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
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white',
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
