import { z } from 'zod';

export type AccentPresetId =
  | 'precision-blue'
  | 'racing-orange'
  | 'forest-green'
  | 'midnight-violet';

export interface AccentPreset {
  id: AccentPresetId;
  name: string;
  light: {
    accent: string;
    hover: string;
    subtle: string;
    foreground: string;
  };
  dark: {
    accent: string;
    hover: string;
    subtle: string;
    foreground: string;
  };
}

export const HEX_COLOR_SCHEMA = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{6})$/, 'Enter a valid 6-digit hex color (e.g. #1D5EFF)');

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  {
    id: 'precision-blue',
    name: 'Precision Blue',
    light: { accent: '#1D5EFF', hover: '#1648CC', subtle: '#EAF0FF', foreground: '#FFFFFF' },
    dark: { accent: '#4C82FF', hover: '#6996FF', subtle: '#122042', foreground: '#0B0E13' },
  },
  {
    id: 'racing-orange',
    name: 'Racing Orange',
    light: { accent: '#EA580C', hover: '#C2410C', subtle: '#FFF1E8', foreground: '#FFFFFF' },
    dark: { accent: '#FB923C', hover: '#FDBA74', subtle: '#2D1A0E', foreground: '#0B0E13' },
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    light: { accent: '#15803D', hover: '#166534', subtle: '#EAF7EF', foreground: '#FFFFFF' },
    dark: { accent: '#4ADE80', hover: '#86EFAC', subtle: '#0F2A1A', foreground: '#0B0E13' },
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    light: { accent: '#6D28D9', hover: '#5B21B6', subtle: '#F2ECFE', foreground: '#FFFFFF' },
    dark: { accent: '#A78BFA', hover: '#C4B5FD', subtle: '#1F1635', foreground: '#0B0E13' },
  },
] as const;

export const DEFAULT_ACCENT_PRESET: AccentPresetId = 'precision-blue';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickReadableForeground(bgHex: string): string {
  return getContrastRatio(bgHex, '#FFFFFF') >= getContrastRatio(bgHex, '#0F141C')
    ? '#FFFFFF'
    : '#0F141C';
}

function shiftHex(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r + amount, g + amount, b + amount);
}

export function getAccentTokensForHex(hex: string, isDark: boolean) {
  const safeHex = HEX_COLOR_SCHEMA.safeParse(hex).success ? hex : '#1D5EFF';
  const { r, g, b } = hexToRgb(safeHex);
  return {
    accent: safeHex,
    hover: shiftHex(safeHex, isDark ? 24 : -26),
    subtle: `rgba(${r}, ${g}, ${b}, ${isDark ? 0.16 : 0.1})`,
    foreground: pickReadableForeground(safeHex),
  };
}
