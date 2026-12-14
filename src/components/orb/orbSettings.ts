export type OrbSettings = {
  dark: boolean;
  orbRadiusPx: number;
  numLatitudeLines: number;
  numFlowLines: number;
  particlesPerLine: number;
  orbRotationSpeed: number;
  orbPoleSpeed: number;
  lineWidth: number;
  particleSize: number;
  floatAmplitude: number;
  floatSpeed: number;
  driftAmplitude: number;
  showCursor: boolean;
  enableMouseInteraction: boolean;
  attractRadius: number;
  pushRadius: number;
  enableClickEffects: boolean;
  enablePokeEffects: boolean;
  pokeAmplitudePx: number;
  pokeDuration: number;
  maxPokes: number;
  showGlow: boolean;
};

export const DEFAULT_ORB_SETTINGS: OrbSettings = {
  dark: true,
  orbRadiusPx: 180,
  numLatitudeLines: 18,
  numFlowLines: 60,
  particlesPerLine: 4,
  orbRotationSpeed: 0.14,
  orbPoleSpeed: 0.05,
  lineWidth: 1,
  particleSize: 2.5,
  floatAmplitude: 6,
  floatSpeed: 1,
  driftAmplitude: 0.12,
  showCursor: true,
  enableMouseInteraction: true,
  attractRadius: 90,
  pushRadius: 170,
  enableClickEffects: true,
  enablePokeEffects: true,
  pokeAmplitudePx: 10,
  pokeDuration: 2.8,
  maxPokes: 3,
  showGlow: true,
};

export const ORB_NUMERIC_BOUNDS: Partial<
  Record<keyof OrbSettings, { min: number; max: number }>
> = {
  orbRadiusPx: { min: 50, max: 500 },
  numLatitudeLines: { min: 2, max: 48 },
  numFlowLines: { min: 0, max: 250 },
  particlesPerLine: { min: 1, max: 12 },
  orbRotationSpeed: { min: -1.5, max: 1.5 },
  orbPoleSpeed: { min: -1, max: 1 },
  lineWidth: { min: 0.25, max: 4 },
  particleSize: { min: 0.5, max: 8 },
  floatAmplitude: { min: 0, max: 24 },
  floatSpeed: { min: 0, max: 4 },
  driftAmplitude: { min: 0, max: 1 },
  attractRadius: { min: 0, max: 300 },
  pushRadius: { min: 0, max: 500 },
  pokeAmplitudePx: { min: 0, max: 40 },
  pokeDuration: { min: 0.5, max: 8 },
  maxPokes: { min: 0, max: 10 },
};

const NUMERIC_KEYS = Object.keys(ORB_NUMERIC_BOUNDS) as Array<
  keyof OrbSettings
>;

const BOOLEAN_KEYS: Array<keyof OrbSettings> = [
  'dark',
  'showCursor',
  'enableMouseInteraction',
  'enableClickEffects',
  'enablePokeEffects',
  'showGlow',
];

export function normalizeOrbSettings(input: unknown): OrbSettings {
  const source =
    input && typeof input === 'object'
      ? (input as Record<string, unknown>)
      : {};

  const next: OrbSettings = { ...DEFAULT_ORB_SETTINGS };
  const booleanTarget = next as unknown as Record<string, boolean>;

  for (const key of BOOLEAN_KEYS) {
    const value = source[key];
    if (typeof value === 'boolean') booleanTarget[key] = value;
  }

  const numericTarget = next as unknown as Record<string, number>;

  for (const key of NUMERIC_KEYS) {
    const value = source[key];
    const bounds = ORB_NUMERIC_BOUNDS[key];
    if (!bounds || typeof value !== 'number' || !Number.isFinite(value)) {
      continue;
    }
    numericTarget[key] = Math.min(bounds.max, Math.max(bounds.min, value));
  }

  return next;
}

export function orbSettingsEqual(a: OrbSettings, b: OrbSettings): boolean {
  return (Object.keys(a) as Array<keyof OrbSettings>).every(
    (key) => a[key] === b[key],
  );
}
