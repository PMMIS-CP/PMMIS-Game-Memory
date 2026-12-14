import type { OrbPalette } from '../../components/orb/types';

export type ThemeName = 'dark' | 'light';

export type ThemePalette = {
  base: OrbPalette;
};


export const THEME_PALETTES: Record<ThemeName, ThemePalette> = {
  dark: {
    base: {
      orb: '#6366f1',
      flow: '#818cf8',
      glow: '#a5b4fc',
    },
  },
  light: {
    base: {
      orb: '#4338ca',
      flow: '#4f46e5',
      glow: '#6366f1',
    },
  },
};


export const STATUS_PALETTES = {
  correct: {
    orb: '#22c55e',
    flow: '#4ade80',
    glow: '#86efac',
  },
  wrong: {
    orb: '#ef4444',
    flow: '#f87171',
    glow: '#fca5a5',
  },
  timeout: {
    orb: '#71717a',
    flow: '#a1a1aa',
    glow: '#52525b',
  },
  skip: {
    orb: '#eab308',
    flow: '#facc15',
    glow: '#fde047',
  },
} as const satisfies Record<string, OrbPalette>;

export function getThemePalette(theme: ThemeName): OrbPalette {
  return { ...THEME_PALETTES[theme].base };
}