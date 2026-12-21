'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_ACCENT_PRESET,
  HEX_COLOR_SCHEMA,
  type AccentPresetId,
} from '@/lib/accent';

interface ThemeState {
  accentPreset: AccentPresetId | 'custom';
  customAccentHex: string | null;
  setAccentPreset: (preset: AccentPresetId) => void;
  setCustomAccentHex: (hex: string) => void;
  resetAccent: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      accentPreset: DEFAULT_ACCENT_PRESET,
      customAccentHex: null,
      setAccentPreset: (preset) => set({ accentPreset: preset, customAccentHex: null }),
      setCustomAccentHex: (hex) => {
        const parsed = HEX_COLOR_SCHEMA.safeParse(hex);
        if (parsed.success) {
          set({ accentPreset: 'custom', customAccentHex: parsed.data.toUpperCase() });
        }
      },
      resetAccent: () => set({ accentPreset: DEFAULT_ACCENT_PRESET, customAccentHex: null }),
    }),
    {
      name: 'servicelane-theme',
    },
  ),
);
