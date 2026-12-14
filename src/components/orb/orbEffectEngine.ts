import type {
  BehaviorName,
  BehaviorOptions,
  EffectDefinition,
  FrameModifiers,
  OrbPalette,
  PaletteOptions,
  TimerRingOptions,
} from './types';

const DEFAULT_BEHAVIOR_DURATION_MS = 500;
const DEFAULT_BURST_DURATION_MS = 600;
const DEFAULT_RIPPLE_DURATION_MS = 800;
const DEFAULT_POKE_DURATION_MS = 500;
const DEFAULT_PALETTE_TRANSITION_MS = 300;

const REVERSE_FADE_MS = 150;
const FAST_FLOW_FADE_MS = 100;
const SLOW_FLOW_FADE_MS = 200;
const DIM_FADE_MS = 200;

const PULSE_GLOW_AMPLITUDE = 0.4;
const SHAKE_FREQUENCY_RAD_PER_SEC = 45;
const SHAKE_AMPLITUDE_PX = 6;

type ActiveBehavior = {
  startedAt: number;
  durationMs: number;
  intensity: number;
};

type ActiveBurst = {
  color: string;
  intensity: number;
  startedAt: number;
  durationMs: number;
};

type ActiveRipple = {
  color: string;
  intensity: number;
  startedAt: number;
  durationMs: number;
};

type ActivePoke = {
  intensity: number;
  startedAt: number;
  durationMs: number;
};

type ActiveShake = {
  intensity: number;
  startedAt: number;
  durationMs: number;
};

type PaletteTransition = {
  from: OrbPalette;
  to: OrbPalette;
  startedAt: number;
  durationMs: number;
};

type RingState = {
  startedAt: number;
  durationMs: number;
};

export class OrbEffectEngine {
  private defaultPalette: OrbPalette;
  private readonly effects: Readonly<Record<string, EffectDefinition | undefined>>;
  private readonly now: () => number;

  private currentPalette: OrbPalette;
  private paletteTransition: PaletteTransition | null = null;

  private behaviors = new Map<BehaviorName, ActiveBehavior>();
  private bursts: ActiveBurst[] = [];
  private ripples: ActiveRipple[] = [];
  private pokes: ActivePoke[] = [];
  private shake: ActiveShake | null = null;
  private timerRing: RingState | null = null;

  constructor(
    defaultPalette: OrbPalette,
    effects: Readonly<Record<string, EffectDefinition | undefined>>,
    nowProvider: () => number = () => performance.now(),
  ) {
    this.defaultPalette = { ...defaultPalette };
    this.effects = effects;
    this.now = nowProvider;
    this.currentPalette = { ...defaultPalette };
  }

  setDefaultPalette(palette: OrbPalette): void {
    this.defaultPalette = { ...palette };
  }

  trigger(event: string, params?: { intensity?: number; durationMs?: number }): void {
    const def = this.effects[event];
    if (!def) return;

    const intensity = params?.intensity ?? 1;
    const t = this.now();

    if (typeof def.resetPalette === 'number') {
      this.resetPalette(def.resetPalette);
    } else if (def.palette) {
      this.setPalette({
        ...def.palette.target,
        durationMs: def.palette.durationMs,
      });
    }

    if (def.behaviors) {
      for (const b of def.behaviors) {
        this.setBehavior(b.name, {
          durationMs: b.durationMs,
          intensity: b.intensity * intensity,
        });
      }
    }

    if (def.burst) {
      this.bursts.push({
        color: def.burst.color ?? this.currentPalette.orb,
        intensity: def.burst.intensity * intensity,
        startedAt: t,
        durationMs: DEFAULT_BURST_DURATION_MS,
      });
    }

    if (def.ripple) {
      this.ripples.push({
        color: def.ripple.color ?? this.currentPalette.flow,
        intensity: def.ripple.intensity * intensity,
        startedAt: t,
        durationMs: DEFAULT_RIPPLE_DURATION_MS,
      });
    }

    if (def.poke) {
      this.pokes.push({
        intensity: def.poke.intensity * intensity,
        startedAt: t,
        durationMs: DEFAULT_POKE_DURATION_MS,
      });
    }

    if (def.shake) {
      this.shake = {
        intensity: def.shake.intensity * intensity,
        startedAt: t,
        durationMs: def.shake.durationMs,
      };
    }

    if (def.timerRing === 'stop') {
      this.timerRing = null;
    } else if (def.timerRing === 'start') {
      const durationMs = params?.durationMs;
      if (typeof durationMs === 'number' && durationMs > 0) {
        this.setTimerRing({ active: true, durationMs });
      }
    }
  }

  setPalette(options: PaletteOptions): void {
    const target: OrbPalette = {
      orb: options.orb ?? this.currentPalette.orb,
      flow: options.flow ?? this.currentPalette.flow,
      glow: options.glow ?? this.currentPalette.glow,
    };
    const durationMs = options.durationMs ?? DEFAULT_PALETTE_TRANSITION_MS;

    if (durationMs <= 0) {
      this.currentPalette = target;
      this.paletteTransition = null;
      return;
    }

    this.paletteTransition = {
      from: { ...this.currentPalette },
      to: target,
      startedAt: this.now(),
      durationMs,
    };
  }

  resetPalette(durationMs: number = DEFAULT_PALETTE_TRANSITION_MS): void {
    this.setPalette({ ...this.defaultPalette, durationMs });
  }

  setBehavior(name: BehaviorName, options?: BehaviorOptions): void {
    const durationMs = options?.durationMs ?? DEFAULT_BEHAVIOR_DURATION_MS;
    const intensity = options?.intensity ?? 1;
    if (durationMs <= 0) return;
    this.behaviors.set(name, {
      startedAt: this.now(),
      durationMs,
      intensity,
    });
  }

  clearBehavior(name: BehaviorName): void {
    this.behaviors.delete(name);
  }

  setTimerRing(options: TimerRingOptions): void {
    if (!options.active || options.durationMs <= 0) {
      this.timerRing = null;
      return;
    }
    this.timerRing = {
      durationMs: options.durationMs,
      startedAt: options.startedAt ?? this.now(),
    };
  }

  clearTimerRing(): void {
    this.timerRing = null;
  }

  reset(): void {
    this.behaviors.clear();
    this.bursts = [];
    this.ripples = [];
    this.pokes = [];
    this.shake = null;
    this.timerRing = null;
    this.paletteTransition = null;
    this.currentPalette = { ...this.defaultPalette };
  }

  frame(): FrameModifiers {
    const t = this.now();

    this.advancePalette(t);
    this.pruneBehaviors(t);
    this.pruneTransients(t);

    const shake = this.computeShakeOffset(t);

    return {
      reverseFlow: this.computeReverseFlow(t),
      flowSpeedMultiplier: this.computeFlowSpeedMultiplier(t),
      glowMultiplier: this.computeGlowMultiplier(t),
      particleOpacityMultiplier: this.computeOpacityMultiplier(t),
      shakeOffsetX: shake.x,
      shakeOffsetY: shake.y,
      currentPalette: { ...this.currentPalette },
      timerRing: this.computeTimerRing(t),
      extraBursts: this.bursts.map((b) => ({
        color: b.color,
        intensity: b.intensity,
        progress: clamp01((t - b.startedAt) / b.durationMs),
      })),
      extraRipples: this.ripples.map((r) => ({
        color: r.color,
        intensity: r.intensity,
        progress: clamp01((t - r.startedAt) / r.durationMs),
      })),
      extraPokes: this.pokes.map((p) => ({
        intensity: p.intensity,
        progress: clamp01((t - p.startedAt) / p.durationMs),
      })),
    } satisfies FrameModifiers;
  }

  private advancePalette(t: number): void {
    if (!this.paletteTransition) return;
    const { from, to, startedAt, durationMs } = this.paletteTransition;
    const elapsed = t - startedAt;

    if (elapsed >= durationMs) {
      this.currentPalette = { ...to };
      this.paletteTransition = null;
      return;
    }

    const ratio = clamp01(elapsed / durationMs);
    this.currentPalette = {
      orb: lerpColor(from.orb, to.orb, ratio),
      flow: lerpColor(from.flow, to.flow, ratio),
      glow: lerpColor(from.glow, to.glow, ratio),
    };
  }

  private pruneBehaviors(t: number): void {
    for (const [name, behavior] of this.behaviors) {
      if (t - behavior.startedAt >= behavior.durationMs) {
        this.behaviors.delete(name);
      }
    }
  }

  private pruneTransients(t: number): void {
    if (this.bursts.length > 0) {
      this.bursts = this.bursts.filter(
        (b) => t - b.startedAt < b.durationMs,
      );
    }
    if (this.ripples.length > 0) {
      this.ripples = this.ripples.filter(
        (r) => t - r.startedAt < r.durationMs,
      );
    }
    if (this.pokes.length > 0) {
      this.pokes = this.pokes.filter(
        (p) => t - p.startedAt < p.durationMs,
      );
    }
    if (this.shake && t - this.shake.startedAt >= this.shake.durationMs) {
      this.shake = null;
    }
    if (
      this.timerRing &&
      t - this.timerRing.startedAt >= this.timerRing.durationMs
    ) {
      this.timerRing = null;
    }
  }

  private computeReverseFlow(t: number): number {
    const behavior = this.behaviors.get('reverse-flow');
    if (!behavior) return 0;
    const env = trapezoidEnvelope(
      t - behavior.startedAt,
      behavior.durationMs,
      REVERSE_FADE_MS,
    );
    return -clamp01(behavior.intensity) * env;
  }

  private computeFlowSpeedMultiplier(t: number): number {
    let multiplier = 1;

    const slow = this.behaviors.get('slow-flow');
    if (slow) {
      const env = trapezoidEnvelope(
        t - slow.startedAt,
        slow.durationMs,
        SLOW_FLOW_FADE_MS,
      );
      multiplier *= 1 + (slow.intensity - 1) * env;
    }

    const fast = this.behaviors.get('fast-flow');
    if (fast) {
      const env = trapezoidEnvelope(
        t - fast.startedAt,
        fast.durationMs,
        FAST_FLOW_FADE_MS,
      );
      multiplier *= 1 + (fast.intensity - 1) * env;
    }

    const freeze = this.behaviors.get('freeze-flow');
    if (freeze) {
      const env = trapezoidEnvelope(
        t - freeze.startedAt,
        freeze.durationMs,
        SLOW_FLOW_FADE_MS,
      );
      multiplier *= 1 + (0 - 1) * clamp01(freeze.intensity) * env;
    }

    return Math.max(0, multiplier);
  }

  private computeGlowMultiplier(t: number): number {
    let glow = 1;

    const dim = this.behaviors.get('dim');
    if (dim) {
      const env = trapezoidEnvelope(
        t - dim.startedAt,
        dim.durationMs,
        DIM_FADE_MS,
      );
      const amount = clamp01(dim.intensity) * env;
      glow *= 1 - amount;
    }

    const pulse = this.behaviors.get('pulse');
    if (pulse) {
      const elapsed = t - pulse.startedAt;
      const progress = elapsed / pulse.durationMs;
      const cycle = Math.sin(progress * Math.PI * 2);
      const decay = 1 - clamp01(progress);
      glow *= 1 + PULSE_GLOW_AMPLITUDE * pulse.intensity * cycle * decay;
    }

    return Math.max(0, glow);
  }

  private computeOpacityMultiplier(t: number): number {
    let opacity = 1;
    const dim = this.behaviors.get('dim');
    if (dim) {
      const env = trapezoidEnvelope(
        t - dim.startedAt,
        dim.durationMs,
        DIM_FADE_MS,
      );
      opacity *= 1 - clamp01(dim.intensity) * env;
    }
    return Math.max(0, opacity);
  }

  private computeShakeOffset(t: number): {
    x: number;
    y: number;
  } {
    if (!this.shake) return { x: 0, y: 0 };
    const elapsed = t - this.shake.startedAt;
    if (elapsed < 0 || elapsed >= this.shake.durationMs) {
      return { x: 0, y: 0 };
    }
    const progress = elapsed / this.shake.durationMs;
    const decay = Math.exp(-3 * progress);
    const phase = (elapsed / 1000) * SHAKE_FREQUENCY_RAD_PER_SEC;
    const amplitude = SHAKE_AMPLITUDE_PX * this.shake.intensity * decay;
    return {
      x: Math.sin(phase) * amplitude,
      y: Math.cos(phase * 1.3) * amplitude,
    };
  }

  private computeTimerRing(t: number): { progress: number; active: boolean } | null {
    if (!this.timerRing) return null;
    const elapsed = t - this.timerRing.startedAt;
    if (elapsed < 0) return { progress: 1, active: true };
    const progress = 1 - elapsed / this.timerRing.durationMs;
    return {
      progress: Math.max(0, Math.min(1, progress)),
      active: progress > 0,
    };
  }
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

function trapezoidEnvelope(
  elapsed: number,
  durationMs: number,
  fadeMs: number,
): number {
  if (!Number.isFinite(elapsed) || !Number.isFinite(durationMs)) return 0;
  if (elapsed < 0 || elapsed > durationMs) return 0;
  if (fadeMs <= 0) return 1;
  if (elapsed < fadeMs) return elapsed / fadeMs;
  if (elapsed > durationMs - fadeMs) return (durationMs - elapsed) / fadeMs;
  return 1;
}

function hexToRgb(color: string): [number, number, number] | null {
  const normalized = color.trim().replace(/^#/, '');
  if (/^[\da-f]{3}$/i.test(normalized)) {
    const expanded = normalized
      .split('')
      .map((c) => c + c)
      .join('');
    return [
      parseInt(expanded.slice(0, 2), 16),
      parseInt(expanded.slice(2, 4), 16),
      parseInt(expanded.slice(4, 6), 16),
    ];
  }
  if (/^[\da-f]{6}$/i.test(normalized)) {
    return [
      parseInt(normalized.slice(0, 2), 16),
      parseInt(normalized.slice(2, 4), 16),
      parseInt(normalized.slice(4, 6), 16),
    ];
  }
  return null;
}

function toHex(v: number): string {
  const clamped = Math.max(0, Math.min(255, Math.round(v)));
  return clamped.toString(16).padStart(2, '0');
}

function lerpColor(from: string, to: string, t: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  if (!a || !b) return to;
  const r = a[0] + (b[0] - a[0]) * t;
  const g = a[1] + (b[1] - a[1]) * t;
  const bl = a[2] + (b[2] - a[2]) * t;
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}