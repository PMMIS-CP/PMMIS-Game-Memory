import { describe, it, expect } from 'vitest';
import { OrbEffectEngine } from '../../components/orb/orbEffectEngine';
import type {
  EffectDefinition,
  OrbPalette,
} from '../../components/orb/types';

const DEFAULT_PALETTE: OrbPalette = {
  orb: '#6366f1',
  flow: '#818cf8',
  glow: '#a5b4fc',
};

type TestHarness = {
  engine: OrbEffectEngine;
  now: { value: number };
};

function makeEngine(
  effects: Record<string, EffectDefinition | undefined> = {},
  palette: OrbPalette = DEFAULT_PALETTE,
): TestHarness {
  const now = { value: 0 };
  const engine = new OrbEffectEngine(palette, effects, () => now.value);
  return { engine, now };
}

describe('OrbEffectEngine — timer ring', () => {
  it('starts at progress 1 when set active', () => {
    const { engine, now } = makeEngine();
    engine.setTimerRing({ active: true, durationMs: 5000 });
    now.value = 0;
    const frame = engine.frame();
    expect(frame.timerRing).toEqual({ progress: 1, active: true });
  });

  it('progress decreases linearly over time', () => {
    const { engine, now } = makeEngine();
    engine.setTimerRing({ active: true, durationMs: 5000 });
    now.value = 2500;
    expect(engine.frame().timerRing?.progress).toBeCloseTo(0.5, 5);
  });

  it('becomes inactive after duration elapses', () => {
    const { engine, now } = makeEngine();
    engine.setTimerRing({ active: true, durationMs: 5000 });
    now.value = 5000;
    expect(engine.frame().timerRing).toBeNull();
  });

  it('clearTimerRing resets immediately', () => {
    const { engine, now } = makeEngine();
    engine.setTimerRing({ active: true, durationMs: 5000 });
    engine.clearTimerRing();
    now.value = 1000;
    expect(engine.frame().timerRing).toBeNull();
  });

  it('setTimerRing with active=false clears the ring', () => {
    const { engine } = makeEngine();
    engine.setTimerRing({ active: true, durationMs: 5000 });
    engine.setTimerRing({ active: false, durationMs: 0 });
    expect(engine.frame().timerRing).toBeNull();
  });
});

describe('OrbEffectEngine — palette transition', () => {
  it('starts at the default palette', () => {
    const { engine } = makeEngine();
    expect(engine.frame().currentPalette).toEqual(DEFAULT_PALETTE);
  });

  it('applies setPalette with duration 0 immediately', () => {
    const { engine } = makeEngine();
    engine.setPalette({ orb: '#ff0000', durationMs: 0 });
    expect(engine.frame().currentPalette.orb).toBe('#ff0000');
  });

  it('transitions interpolated colors over the given duration', () => {
    const { engine, now } = makeEngine();
    engine.setPalette({ orb: '#ff0000', durationMs: 1000 });

    now.value = 0;
    expect(engine.frame().currentPalette.orb).toBe('#6366f1');

    now.value = 500;
    const mid = engine.frame().currentPalette.orb;
    expect(mid).not.toBe('#6366f1');
    expect(mid).not.toBe('#ff0000');

    now.value = 1000;
    expect(engine.frame().currentPalette.orb).toBe('#ff0000');
  });

  it('resetPalette returns to the default palette', () => {
    const { engine } = makeEngine();
    engine.setPalette({ orb: '#ff0000', durationMs: 0 });
    expect(engine.frame().currentPalette.orb).toBe('#ff0000');

    engine.resetPalette(0);
    expect(engine.frame().currentPalette.orb).toBe(DEFAULT_PALETTE.orb);
  });

  it('setDefaultPalette changes the reset target', () => {
    const { engine } = makeEngine();
    const newDefault: OrbPalette = {
      orb: '#00ff00',
      flow: '#00aa00',
      glow: '#00ffaa',
    };
    engine.setDefaultPalette(newDefault);
    engine.resetPalette(0);
    expect(engine.frame().currentPalette).toEqual(newDefault);
  });
});

describe('OrbEffectEngine — behaviors', () => {
  it('reverse-flow produces negative reverseFlow value', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('reverse-flow', { durationMs: 1000, intensity: 1 });
    now.value = 500;
    expect(engine.frame().reverseFlow).toBeCloseTo(-1, 1);
  });

  it('behavior expires after duration', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('reverse-flow', { durationMs: 1000, intensity: 1 });
    now.value = 1000;
    expect(engine.frame().reverseFlow).toBe(0);
  });

  it('clearBehavior removes the behavior immediately', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('reverse-flow', { durationMs: 1000, intensity: 1 });
    engine.clearBehavior('reverse-flow');
    now.value = 0;
    expect(engine.frame().reverseFlow).toBe(0);
  });

  it('fast-flow increases the flow speed multiplier', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('fast-flow', { durationMs: 1000, intensity: 1.5 });
    now.value = 500;
    expect(engine.frame().flowSpeedMultiplier).toBeGreaterThan(1);
  });

  it('slow-flow decreases the flow speed multiplier', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('slow-flow', { durationMs: 1000, intensity: 0.5 });
    now.value = 500;
    expect(engine.frame().flowSpeedMultiplier).toBeLessThan(1);
  });

  it('freeze-flow fully stops the flow (intensity 1)', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('freeze-flow', { durationMs: 1000, intensity: 1 });
    now.value = 500;
    expect(engine.frame().flowSpeedMultiplier).toBe(0);
  });

  it('dim reduces glow and particle opacity', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('dim', { durationMs: 1000, intensity: 1 });
    now.value = 500;
    expect(engine.frame().glowMultiplier).toBeLessThan(1);
    expect(engine.frame().particleOpacityMultiplier).toBeLessThan(1);
  });

  it('setBehavior with durationMs <= 0 is a no-op', () => {
    const { engine, now } = makeEngine();
    engine.setBehavior('reverse-flow', { durationMs: 0, intensity: 1 });
    now.value = 0;
    expect(engine.frame().reverseFlow).toBe(0);
  });
});

describe('OrbEffectEngine — shake', () => {
  it('produces non-zero offsets during the shake', () => {
    const { engine, now } = makeEngine({
      'answer-wrong': {
        shake: { intensity: 1, durationMs: 300 },
      },
    });
    now.value = 0;
    engine.trigger('answer-wrong');
    now.value = 50;
    const frame = engine.frame();
    expect(frame.shakeOffsetX).not.toBe(0);
    expect(Number.isFinite(frame.shakeOffsetY)).toBe(true);
  });

  it('returns to zero after the shake duration', () => {
    const { engine, now } = makeEngine({
      'answer-wrong': {
        shake: { intensity: 1, durationMs: 300 },
      },
    });
    now.value = 0;
    engine.trigger('answer-wrong');
    now.value = 300;
    const frame = engine.frame();
    expect(frame.shakeOffsetX).toBe(0);
    expect(frame.shakeOffsetY).toBe(0);
  });
});

describe('OrbEffectEngine — bursts/ripples/pokes', () => {
  it('emits an extra burst on answer-correct', () => {
    const { engine, now } = makeEngine({
      'answer-correct': { burst: { intensity: 1 } },
    });
    now.value = 0;
    engine.trigger('answer-correct');
    now.value = 100;
    expect(engine.frame().extraBursts.length).toBe(1);
  });

  it('bursts expire after their duration', () => {
    const { engine, now } = makeEngine({
      'answer-correct': { burst: { intensity: 1 } },
    });
    now.value = 0;
    engine.trigger('answer-correct');
    now.value = 1000;
    expect(engine.frame().extraBursts.length).toBe(0);
  });

  it('emits an extra ripple on answer-skip', () => {
    const { engine, now } = makeEngine({
      'answer-skip': { ripple: { intensity: 1 } },
    });
    now.value = 0;
    engine.trigger('answer-skip');
    now.value = 100;
    expect(engine.frame().extraRipples.length).toBe(1);
  });

  it('emits an extra poke on item-show', () => {
    const { engine, now } = makeEngine({
      'item-show': { poke: { intensity: 1 } },
    });
    now.value = 0;
    engine.trigger('item-show');
    now.value = 100;
    expect(engine.frame().extraPokes.length).toBe(1);
  });
});

describe('OrbEffectEngine — reset', () => {
  it('clears all active state', () => {
    const { engine, now } = makeEngine({
      'answer-correct': {
        palette: {
          target: {
            orb: '#22c55e',
            flow: '#4ade80',
            glow: '#86efac',
          },
          durationMs: 0,
        },
        burst: { intensity: 1 },
      },
      'answer-wrong': {
        shake: { intensity: 1, durationMs: 300 },
      },
    });

    now.value = 0;
    engine.trigger('answer-correct');
    engine.trigger('answer-wrong');
    engine.setBehavior('reverse-flow', {
      durationMs: 1000,
      intensity: 1,
    });
    engine.setTimerRing({ active: true, durationMs: 5000 });

    engine.reset();
    now.value = 500;
    const frame = engine.frame();
    expect(frame.currentPalette.orb).toBe(DEFAULT_PALETTE.orb);
    expect(frame.extraBursts).toEqual([]);
    expect(frame.extraRipples).toEqual([]);
    expect(frame.extraPokes).toEqual([]);
    expect(frame.shakeOffsetX).toBe(0);
    expect(frame.reverseFlow).toBe(0);
    expect(frame.timerRing).toBeNull();
  });
});

describe('OrbEffectEngine — trigger resetPalette', () => {
  it('applies resetPalette when event defines it', () => {
    const { engine, now } = makeEngine({
      'question-appear': { resetPalette: 0 },
    });
    engine.setPalette({ orb: '#ff0000', durationMs: 0 });
    expect(engine.frame().currentPalette.orb).toBe('#ff0000');

    now.value = 0;
    engine.trigger('question-appear');
    expect(engine.frame().currentPalette.orb).toBe(DEFAULT_PALETTE.orb);
  });
});