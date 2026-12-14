
export type OrbPalette = {
  orb: string;
  flow: string;
  glow: string;
};

export type BehaviorName =
  | 'reverse-flow'
  | 'slow-flow'
  | 'freeze-flow'
  | 'dim'
  | 'pulse'
  | 'fast-flow';

export type TimerRingOptions = {
  active: boolean;
  durationMs: number;
  startedAt?: number;
};

export type TriggerParams = {
  intensity?: number;
  durationMs?: number;
};

export type BehaviorOptions = {
  durationMs?: number;
  intensity?: number;
};

export type PaletteOptions = Partial<OrbPalette> & {
  durationMs?: number;
};

export type TimerRingFrame = {
  progress: number;
  active: boolean;
};

export type ExtraBurst = {
  color: string;
  intensity: number;
  progress: number;
};

export type ExtraRipple = {
  color: string;
  intensity: number;
  progress: number;
};

export type ExtraPoke = {
  intensity: number;
  progress: number;
};

export type FrameModifiers = {
  reverseFlow: number;
  flowSpeedMultiplier: number;
  glowMultiplier: number;
  particleOpacityMultiplier: number;
  shakeOffsetX: number;
  shakeOffsetY: number;
  currentPalette: OrbPalette;
  timerRing: TimerRingFrame | null;
  extraBursts: ExtraBurst[];
  extraRipples: ExtraRipple[];
  extraPokes: ExtraPoke[];
};

export type EffectBehaviorConfig = {
  name: BehaviorName;
  durationMs: number;
  intensity: number;
};

export type EffectPaletteConfig = {
  target: OrbPalette;
  durationMs: number;
};

export type EffectBurstConfig = {
  color?: string;
  intensity: number;
};

export type EffectRippleConfig = {
  color?: string;
  intensity: number;
};

export type EffectPokeConfig = {
  intensity: number;
};

export type EffectShakeConfig = {
  intensity: number;
  durationMs: number;
};

export type EffectTimerRingConfig = 'start' | 'stop';

export type EffectDefinition = {
  palette?: EffectPaletteConfig;
  behaviors?: EffectBehaviorConfig[];
  burst?: EffectBurstConfig;
  ripple?: EffectRippleConfig;
  poke?: EffectPokeConfig;
  shake?: EffectShakeConfig;
  timerRing?: EffectTimerRingConfig;
  resetPalette?: number;
  paletteResetAfterMs?: number;
};

export type OrbRef<EventName extends string = string> = {
  trigger: (event: EventName, params?: TriggerParams) => void;
  setPalette: (palette: PaletteOptions) => void;
  resetPalette: (durationMs?: number) => void;
  setBehavior: (name: BehaviorName, options?: BehaviorOptions) => void;
  clearBehavior: (name: BehaviorName) => void;
  setTimerRing: (options: TimerRingOptions) => void;
  reset: () => void;
};