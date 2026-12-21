'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes';
import { ACCENT_PRESETS, getAccentTokensForHex } from '@/lib/accent';
import { useThemeStore } from '@/stores/theme-store';

function AccentTokenSync() {
  const { resolvedTheme } = useTheme();
  const accentPreset = useThemeStore((state) => state.accentPreset);
  const customAccentHex = useThemeStore((state) => state.customAccentHex);

  React.useEffect(() => {
    const isDark = resolvedTheme === 'dark';
    const root = document.documentElement;

    if (accentPreset === 'custom' && customAccentHex) {
      const tokens = getAccentTokensForHex(customAccentHex, isDark);
      root.style.setProperty('--accent', tokens.accent);
      root.style.setProperty('--accent-hover', tokens.hover);
      root.style.setProperty('--accent-subtle', tokens.subtle);
      root.style.setProperty('--accent-foreground', tokens.foreground);
      return;
    }

    const preset = ACCENT_PRESETS.find((p) => p.id === accentPreset) ?? ACCENT_PRESETS[0];
    if (!preset) return;
    const tokens = isDark ? preset.dark : preset.light;
    root.style.setProperty('--accent', tokens.accent);
    root.style.setProperty('--accent-hover', tokens.hover);
    root.style.setProperty('--accent-subtle', tokens.subtle);
    root.style.setProperty('--accent-foreground', tokens.foreground);
  }, [resolvedTheme, accentPreset, customAccentHex]);

  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AccentTokenSync />
      {children}
    </NextThemesProvider>
  );
}
