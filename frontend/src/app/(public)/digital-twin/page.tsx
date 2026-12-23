import type { Metadata } from 'next';
import { DigitalTwinPageClient } from '@/components/sections/digital-twin-page-client';

export const metadata: Metadata = {
  title: '3D Vehicle Digital Twin | ServiceLane',
  description:
    'Interactive 3D vehicle digital twin exported from Blender with animated wireframe overlays, exploded assemblies, camera focus presets, and inspection zone mapping.',
};

export default function DigitalTwinPage() {
  return <DigitalTwinPageClient />;
}
