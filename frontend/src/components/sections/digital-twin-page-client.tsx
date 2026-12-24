'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  CircleDot,
  Cpu,
  Eye,
  Info,
  Layers,
  Orbit,
  RotateCcw,
  ScanLine,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  DIGITAL_TWIN_NODE_GROUPS,
  DIGITAL_TWIN_ZONES,
  type DigitalTwinZone,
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
      <div className="relative flex h-[500px] items-center justify-center overflow-hidden bg-[#edf1f7] dark:bg-[#090d14] sm:h-[580px] lg:h-[660px]">
        <Image
          src="/images/vehicle-digital-twin-render.png"
          alt="Vehicle Digital Twin Blender render"
          fill
          sizes="100vw"
          className="object-cover opacity-80"
          priority
        />
        <div className="relative z-10 rounded-full border border-accent/30 bg-surface/85 px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-accent backdrop-blur-md">
          Initializing 3D Studio Engine
        </div>
      </div>
    ),
  },
);

const STATUS_STYLE: Record<
  DigitalTwinZone['status'],
  { label: string; className: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  PASS: {
    label: 'Pass',
    className: 'border-status-pass-fg/25 bg-status-pass-bg text-status-pass-fg',
    Icon: CheckCircle2,
  },
  ATTENTION: {
    label: 'Attention',
    className: 'border-status-attention-fg/25 bg-status-attention-bg text-status-attention-fg',
    Icon: AlertTriangle,
  },
  INFO: {
    label: 'Studio View',
    className: 'border-accent/25 bg-accent-subtle text-accent',
    Icon: Info,
  },
};

export function DigitalTwinPageClient() {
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
  const statusMeta = STATUS_STYLE[currentZone.status];
  const StatusIcon = statusMeta.Icon;

  const toggle = (key: keyof DigitalTwinViewerState) => {
    setViewerState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const controlButtons: {
    key: keyof DigitalTwinViewerState;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: 'showWireframe', label: 'X-Ray & Wireframe', Icon: Layers },
    { key: 'showCallouts', label: '3D Callouts', Icon: Tag },
    { key: 'showScanWave', label: 'Laser Scan', Icon: ScanLine },
    { key: 'exploded', label: 'Exploded View', Icon: Box },
    { key: 'spinWheels', label: 'Wheel Spin', Icon: CircleDot },
    { key: 'autoRotate', label: 'Auto-Orbit', Icon: Orbit },
  ];

  return (
    <div className="bg-background text-foreground">
      {/* 1. Studio Header */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="pointer-events-none absolute -top-28 left-1/3 h-[380px] w-[620px] rounded-full bg-cyan-500/10 blur-[120px]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1280px] px-4 py-10 md:px-6 lg:px-8 lg:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to ServiceLane
          </Link>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-subtle px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                Blender Asset · Live WebGL
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-5xl">
                Vehicle Digital Twin Studio
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-foreground-secondary md:text-base">
                Interactive 3D showcase of the ServiceLane reference vehicle rendered in Blender
                and exported with layered wireframe scan meshes, callouts, and mechanical
                sub-assemblies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['overview', 'led-matrix', 'brakes', 'telemetry', 'chassis'] as const).map(
                (id) => {
                  const zone = DIGITAL_TWIN_ZONES.find((z) => z.id === id)!;
                  const selected = activeZone === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveZone(id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                        selected
                          ? 'border-cyan-400 bg-cyan-400/20 text-accent shadow-[0_0_24px_rgba(34,211,238,0.22)]'
                          : 'border-border bg-surface-muted text-foreground-secondary hover:border-white/30 hover:bg-white/10 hover:text-foreground',
                      )}
                    >
                      <span className="font-mono text-[10px] opacity-75">{zone.code}</span>
                      <span>{zone.shortLabel}</span>
                    </button>
                  );
                },
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive 3D Viewport + Side Inspector */}
      <section className="mx-auto max-w-[1280px] px-4 py-8 md:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Main Viewport Card */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] dark:border-white/15 dark:bg-[#090d14] dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]">
              <div className="relative">
                <DigitalTwinViewer
                  activeZone={activeZone}
                  state={viewerState}
                  variant="full"
                  resetSignal={resetSignal}
                />

                {/* Top-left HUD badge */}
                <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-lg border border-border/80 bg-surface/85 px-3 py-1.5 font-mono text-[11px] text-foreground backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                  <span>{currentZone.code} / {currentZone.shortLabel.toUpperCase()}</span>
                </div>

                {/* Reset button top-right */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveZone('overview');
                    setViewerState({
                      showWireframe: true,
                      showCallouts: true,
                      showScanWave: true,
                      exploded: false,
                      spinWheels: false,
                      autoRotate: true,
                    });
                    setResetSignal((n) => n + 1);
                  }}
                  className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-surface/85 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-md transition-colors hover:border-accent/60 hover:text-accent"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Studio
                </button>
              </div>

              {/* Layer & Animation Controls Bar */}
              <div className="border-t border-border bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {controlButtons.map(({ key, label, Icon }) => {
                    const active = viewerState[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggle(key)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all',
                          active
                            ? 'border-accent/45 bg-accent-subtle text-accent'
                            : 'border-border bg-background text-foreground-secondary hover:border-border-strong hover:text-foreground',
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 font-mono text-[11px] text-foreground-muted">
                  Controls: Left-drag to orbit · Scroll wheel to zoom · Click any zone preset to
                  animate the camera smoothly
                </p>
              </div>
            </div>
          </div>

          {/* Right Live Zone Inspector */}
          <div className="space-y-4 lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentZone.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-border bg-surface p-6 backdrop-blur-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                      Zone {currentZone.code}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-foreground">
                      {currentZone.label}
                    </h2>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                      statusMeta.className,
                    )}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {statusMeta.label}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
                  {currentZone.summary}
                </p>

                <div className="mt-5 space-y-2 border-t border-border pt-4">
                  {currentZone.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-foreground-muted">{spec.label}</span>
                      <span className="font-mono font-medium text-foreground">{spec.value}</span>
                    </div>
                  ))}
                </div>

                <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-foreground-secondary">
                  {currentZone.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Quick Mode Card */}
            <div className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Eye className="h-4 w-4 text-accent" />
                Recommended Animations
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveZone('chassis');
                    setViewerState({
                      showWireframe: true,
                      showCallouts: true,
                      showScanWave: true,
                      exploded: true,
                      spinWheels: false,
                      autoRotate: true,
                    });
                  }}
                  className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-left text-xs transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/10"
                >
                  <p className="font-medium text-foreground">Exploded Tour</p>
                  <p className="mt-0.5 text-[11px] text-foreground-muted">Separate assemblies</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveZone('brakes');
                    setViewerState({
                      showWireframe: true,
                      showCallouts: true,
                      showScanWave: false,
                      exploded: false,
                      spinWheels: true,
                      autoRotate: false,
                    });
                  }}
                  className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-left text-xs transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/10"
                >
                  <p className="font-medium text-foreground">Rolling Brake</p>
                  <p className="mt-0.5 text-[11px] text-foreground-muted">Spin wheels & focus</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Original Blender Render Comparison */}
      <section className="border-t border-border bg-surface-muted/40">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="overflow-hidden rounded-2xl border border-border bg-[#090d14] shadow-2xl">
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src="/images/vehicle-digital-twin-render.png"
                    alt="Original Blender render of the ServiceLane vehicle digital twin"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-border px-4 py-2.5 font-mono text-[11px] text-foreground-muted">
                  <span>Source Render: vehicle-digital-twin-render.png</span>
                  <span className="text-accent">1920 × 1080</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                From Blender to Browser
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                Faithful to the original studio render—now interactive
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground-secondary md:text-base">
                Rather than embedding a static image, ServiceLane loads the exported glTF 2.0
                model (`vehicle-digital-twin.glb`) directly into Three.js with studio reflections,
                clearcoat paint lighting, and real-time mesh animations keyed to the exact Blender
                object hierarchy.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { label: 'Meshes', value: '28' },
                  { label: 'Named Nodes', value: '31' },
                  { label: 'PBR Materials', value: '63' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <p className="font-mono text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="mt-1 text-xs text-foreground-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Assembly Hierarchy */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                <Cpu className="h-3.5 w-3.5" />
                Asset Architecture
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-foreground">
                Controllable 3D scene layers
              </h2>
            </div>
            <p className="font-mono text-xs text-foreground-muted">
              Source: assets/vehicle-digital-twin.blend
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {DIGITAL_TWIN_NODE_GROUPS.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <h3 className="font-display text-sm font-semibold text-foreground">
                  {group.category}
                </h3>
                <ul className="mt-3 space-y-1.5 font-mono text-[11px] text-foreground-secondary">
                  {group.nodes.map((node) => (
                    <li
                      key={node}
                      className="rounded bg-surface px-2 py-1 text-accent/90"
                    >
                      {node}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-transparent p-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                See how digital inspections work with real workshops
              </h3>
              <p className="mt-1 text-sm text-foreground-secondary">
                Explore the ServiceLane inspection workflow or browse independent workshops near
                you.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/how-it-works"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: 'border-white/20 bg-surface-muted text-foreground hover:bg-white/10',
                })}
              >
                How It Works
              </Link>
              <Link
                href="/workshops"
                className={buttonVariants({
                  variant: 'primary',
                  size: 'sm',
                  className: 'bg-accent text-accent-foreground hover:opacity-90',
                })}
              >
                Find Workshops
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
