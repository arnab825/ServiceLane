'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { AlertTriangle, Check, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import {
  ACCENT_PRESETS,
  HEX_COLOR_SCHEMA,
  getContrastRatio,
  type AccentPresetId,
} from '@/lib/accent';
import { useThemeStore } from '@/stores/theme-store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const emptySubscribe = () => () => {};

export function ThemeAccentMenu() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const accentPreset = useThemeStore((state) => state.accentPreset);
  const customAccentHex = useThemeStore((state) => state.customAccentHex);
  const setAccentPreset = useThemeStore((state) => state.setAccentPreset);
  const setCustomAccentHex = useThemeStore((state) => state.setCustomAccentHex);
  const resetAccent = useThemeStore((state) => state.resetAccent);

  const [draftHex, setDraftHex] = React.useState<string | null>(null);
  const [hexError, setHexError] = React.useState<string | null>(null);
  const hexInput = draftHex ?? customAccentHex ?? '#1D5EFF';

  React.useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  const activeHex = React.useMemo(() => {
    if (accentPreset === 'custom' && customAccentHex) return customAccentHex;
    const preset = ACCENT_PRESETS.find((p) => p.id === accentPreset) ?? ACCENT_PRESETS[0];
    return isDark ? preset!.dark.accent : preset!.light.accent;
  }, [accentPreset, customAccentHex, isDark]);

  const surfaceContrast = React.useMemo(
    () => getContrastRatio(activeHex, isDark ? '#121720' : '#FFFFFF'),
    [activeHex, isDark],
  );

  function handlePresetSelect(id: AccentPresetId) {
    setAccentPreset(id);
    setDraftHex(null);
    setHexError(null);
  }

  function handleHexApply(value: string) {
    setDraftHex(value);
    const parsed = HEX_COLOR_SCHEMA.safeParse(value);
    if (!parsed.success) {
      setHexError(parsed.error.issues[0]?.message ?? 'Invalid hex color');
      return;
    }
    setHexError(null);
    setCustomAccentHex(parsed.data);
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
      >
        {mounted ? (
          isDark ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )
        ) : (
          <Sun className="h-[18px] w-[18px] opacity-0" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        aria-label="Customize accent color"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Palette className="h-[18px] w-[18px]" />
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label="Theme and accent color settings"
          className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-border bg-surface-elevated p-4 shadow-[var(--shadow-float)]"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Accent Color</p>
            <button
              type="button"
              onClick={() => {
                resetAccent();
                setHexError(null);
                setDraftHex(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-foreground-secondary hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {ACCENT_PRESETS.map((preset) => {
              const swatch = isDark ? preset.dark.accent : preset.light.accent;
              const selected = accentPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.name}
                  aria-label={preset.name}
                  aria-pressed={selected}
                  onClick={() => handlePresetSelect(preset.id)}
                  style={{ backgroundColor: swatch }}
                  className={cn(
                    'flex h-9 w-full items-center justify-center rounded-lg border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    selected ? 'border-foreground' : 'border-transparent',
                  )}
                >
                  {selected && (
                    <Check
                      className="h-4 w-4"
                      style={{ color: isDark ? preset.dark.foreground : preset.light.foreground }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-border pt-3">
            <label htmlFor="custom-accent-hex" className="mb-1.5 block text-xs font-medium text-foreground-secondary">
              Custom Hex Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick custom accent color"
                value={HEX_COLOR_SCHEMA.safeParse(hexInput).success ? hexInput : '#1D5EFF'}
                onChange={(e) => handleHexApply(e.target.value)}
                className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-border bg-surface p-1"
              />
              <Input
                id="custom-accent-hex"
                value={hexInput}
                onChange={(e) => handleHexApply(e.target.value)}
                placeholder="#1D5EFF"
                className="font-mono text-xs uppercase"
              />
            </div>
            {hexError && <p className="mt-1.5 text-xs text-status-urgent-fg">{hexError}</p>}
            {!hexError && surfaceContrast < 3 && (
              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-status-attention-bg p-2 text-xs text-status-attention-fg">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Low contrast against {isDark ? 'dark' : 'light'} surfaces. Consider a stronger
                shade.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
