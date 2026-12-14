import { describe, it, expect } from 'vitest';
import {
  initialSettingsState,
  settingsReducer,
  type SettingsState,
} from '../settings';
import { DEFAULT_SETTINGS } from '../constants';
import type { Preset } from '../types';

function makeState(overrides: Partial<SettingsState> = {}): SettingsState {
  return { ...initialSettingsState, ...overrides };
}

describe('initialSettingsState', () => {
  it('uses DEFAULT_SETTINGS', () => {
    expect(initialSettingsState.settings).toBe(DEFAULT_SETTINGS);
  });

  it('is unlocked', () => {
    expect(initialSettingsState.locked).toBe(false);
  });

  it('has rejectionTick = 0', () => {
    expect(initialSettingsState.rejectionTick).toBe(0);
  });
});

describe('settingsReducer — setMode', () => {
  it('changes mode', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setMode',
      mode: 'equation',
    });
    expect(next.settings.mode).toBe('equation');
  });

  it('sets preset to custom', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setMode',
      mode: 'calculation',
    });
    expect(next.settings.common.preset).toBe('custom');
  });

  it('does not mutate other settings', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setMode',
      mode: 'calculation',
    });
    expect(next.settings.recall).toEqual(initialSettingsState.settings.recall);
    expect(next.settings.calculation).toEqual(
      initialSettingsState.settings.calculation,
    );
    expect(next.settings.equation).toEqual(
      initialSettingsState.settings.equation,
    );
  });

  it('is blocked when locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'setMode',
      mode: 'equation',
    });
    expect(next.settings.mode).toBe(locked.settings.mode);
    expect(next.rejectionTick).toBe(locked.rejectionTick + 1);
  });
});

describe('settingsReducer — applyPreset', () => {
  it.each<[Preset & Exclude<Preset, 'custom'>]>([
    ['easy'],
    ['normal'],
    ['hard'],
    ['insane'],
  ])('applies preset %s', (preset) => {
    const next = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset,
    });
    expect(next.settings.common.preset).toBe(preset);
  });

  it('replaces all settings sections', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset: 'hard',
    });
    expect(next.settings.calculation.operation).toBe('product');
    expect(next.settings.calculation.operandCount).toBe(3);
    expect(next.settings.calculation.operandDigits).toBe(2);
  });

  it('sets the correct mode', () => {
    const easy = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset: 'easy',
    });
    expect(easy.settings.mode).toBe('recall');

    const normal = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset: 'normal',
    });
    expect(normal.settings.mode).toBe('calculation');

    const insane = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset: 'insane',
    });
    expect(insane.settings.mode).toBe('equation');
  });

  it('does not mutate the snapshot (returns copies)', () => {
    const first = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset: 'normal',
    });
    const second = settingsReducer(initialSettingsState, {
      type: 'applyPreset',
      preset: 'normal',
    });
    first.settings.common.displayDuration = 999;
    expect(second.settings.common.displayDuration).not.toBe(999);
  });

  it('is blocked when locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'applyPreset',
      preset: 'hard',
    });
    expect(next.settings).toBe(locked.settings);
    expect(next.rejectionTick).toBe(locked.rejectionTick + 1);
  });
});

describe('settingsReducer — setCommon', () => {
  it('applies the patch', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: 1500 },
    });
    expect(next.settings.common.displayDuration).toBe(1500);
  });

  it('sets preset to custom', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: 1500 },
    });
    expect(next.settings.common.preset).toBe('custom');
  });

  it('is blocked when locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'setCommon',
      patch: { displayDuration: 1500 },
    });
    expect(next.settings.common.displayDuration).toBe(
      locked.settings.common.displayDuration,
    );
    expect(next.rejectionTick).toBe(locked.rejectionTick + 1);
  });
});

describe('settingsReducer — setRecall', () => {
  it('applies the patch and sets preset to custom', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setRecall',
      patch: { itemCount: 5 },
    });
    expect(next.settings.recall.itemCount).toBe(5);
    expect(next.settings.common.preset).toBe('custom');
  });

  it('is blocked when locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'setRecall',
      patch: { itemCount: 10 },
    });
    expect(next.settings.recall.itemCount).toBe(
      locked.settings.recall.itemCount,
    );
    expect(next.rejectionTick).toBe(locked.rejectionTick + 1);
  });
});

describe('settingsReducer — setCalculation', () => {
  it('applies the patch and sets preset to custom', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCalculation',
      patch: { operation: 'product' },
    });
    expect(next.settings.calculation.operation).toBe('product');
    expect(next.settings.common.preset).toBe('custom');
  });

  it('is blocked when locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'setCalculation',
      patch: { operation: 'divide' },
    });
    expect(next.settings.calculation.operation).toBe(
      locked.settings.calculation.operation,
    );
  });
});

describe('settingsReducer — setEquation', () => {
  it('applies the patch and sets preset to custom', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setEquation',
      patch: { template: 'x+(x-a)=b' },
    });
    expect(next.settings.equation.template).toBe('x+(x-a)=b');
    expect(next.settings.common.preset).toBe('custom');
  });

  it('is blocked when locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'setEquation',
      patch: { template: 'x+(x-a)=b' },
    });
    expect(next.settings.equation.template).toBe(
      locked.settings.equation.template,
    );
  });
});

describe('settingsReducer — lock / unlock', () => {
  it('lock sets locked = true', () => {
    const next = settingsReducer(initialSettingsState, { type: 'lock' });
    expect(next.locked).toBe(true);
  });

  it('unlock sets locked = false', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, { type: 'unlock' });
    expect(next.locked).toBe(false);
  });

  it('lock is not blocked by an already-locked state', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, { type: 'lock' });
    expect(next.locked).toBe(true);
    expect(next.rejectionTick).toBe(locked.rejectionTick);
  });

  it('unlock works even when locked (critical for exiting a round)', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, { type: 'unlock' });
    expect(next.locked).toBe(false);
    expect(next.rejectionTick).toBe(locked.rejectionTick);
  });
});

describe('settingsReducer — reset', () => {
  it('restores DEFAULT_SETTINGS', () => {
    const custom = makeState({
      settings: {
        ...DEFAULT_SETTINGS,
        mode: 'equation',
        common: {
          ...DEFAULT_SETTINGS.common,
          displayDuration: 2000,
          preset: 'custom',
        },
      },
    });
    const next = settingsReducer(custom, { type: 'reset' });
    expect(next.settings).toBe(DEFAULT_SETTINGS);
  });

  it('is blocked when locked', () => {
    const locked = makeState({
      locked: true,
      settings: {
        ...DEFAULT_SETTINGS,
        mode: 'equation',
      },
    });
    const next = settingsReducer(locked, { type: 'reset' });
    expect(next.settings.mode).toBe('equation');
    expect(next.rejectionTick).toBe(locked.rejectionTick + 1);
  });
});

describe('settingsReducer — rejectionTick', () => {
  it('increments on mutation while locked', () => {
    const locked = makeState({ locked: true });
    const next = settingsReducer(locked, {
      type: 'setMode',
      mode: 'equation',
    });
    expect(next.rejectionTick).toBe(1);
  });

  it('increments by 1 per rejected action', () => {
    let state = makeState({ locked: true });
    state = settingsReducer(state, { type: 'setMode', mode: 'equation' });
    state = settingsReducer(state, { type: 'setMode', mode: 'calculation' });
    expect(state.rejectionTick).toBe(2);
  });

  it('does not increment on successful mutation', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setMode',
      mode: 'calculation',
    });
    expect(next.rejectionTick).toBe(0);
  });

  it('does not increment on lock/unlock', () => {
    const state = settingsReducer(initialSettingsState, { type: 'lock' });
    expect(state.rejectionTick).toBe(0);
    const unlocked = settingsReducer(state, { type: 'unlock' });
    expect(unlocked.rejectionTick).toBe(0);
  });
});

describe('settingsReducer — Phase 1 clamping', () => {
  it('clamps displayDuration to MIN_DISPLAY_DURATION (100)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: 50 },
    });
    expect(next.settings.common.displayDuration).toBe(100);
  });

  it('accepts displayDuration = 100', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: 100 },
    });
    expect(next.settings.common.displayDuration).toBe(100);
  });

  it('clamps numeric answerTimeLimit below MIN_ANSWER_TIME_LIMIT (1000)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { answerTimeLimit: 500 },
    });
    expect(next.settings.common.answerTimeLimit).toBe(1000);
  });

  it('preserves answerTimeLimit = "infinity"', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { answerTimeLimit: 'infinity' },
    });
    expect(next.settings.common.answerTimeLimit).toBe('infinity');
  });

  it('clamps negative gapDuration to 0', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { gapDuration: -100 },
    });
    expect(next.settings.common.gapDuration).toBe(0);
  });

  it('clamps negative pauseBeforeQuestion to 0', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { pauseBeforeQuestion: -50 },
    });
    expect(next.settings.common.pauseBeforeQuestion).toBe(0);
  });

  it('clamps roundQuestionCount to MIN_ROUND_QUESTION_COUNT (1)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { roundQuestionCount: 0 },
    });
    expect(next.settings.common.roundQuestionCount).toBe(1);
  });

  it('clamps itemCount to MIN_ITEM_COUNT (2)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setRecall',
      patch: { itemCount: 0 },
    });
    expect(next.settings.recall.itemCount).toBe(2);
  });

  it('clamps operandDigits to MIN_DIGITS (1)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setRecall',
      patch: { operandDigits: 0 },
    });
    expect(next.settings.recall.operandDigits).toBe(1);
  });

  it('clamps answerDigits to MIN_DIGITS (1)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCalculation',
      patch: { answerDigits: 0 },
    });
    expect(next.settings.calculation.answerDigits).toBe(1);
  });

  it('clamps operandCount to MIN_OPERAND_COUNT (2)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCalculation',
      patch: { operandCount: 1 },
    });
    expect(next.settings.calculation.operandCount).toBe(2);
  });

  it('clamps xDigits to MIN_DIGITS (1)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setEquation',
      patch: { xDigits: 0 },
    });
    expect(next.settings.equation.xDigits).toBe(1);
  });

  it('clamps coefficientDigits to MIN_DIGITS (1)', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setEquation',
      patch: { coefficientDigits: 0 },
    });
    expect(next.settings.equation.coefficientDigits).toBe(1);
  });

  it('ignores NaN values', () => {
    const initial = initialSettingsState.settings.common.displayDuration;
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: NaN },
    });
    expect(next.settings.common.displayDuration).toBe(initial);
  });

  it('ignores Infinity values', () => {
    const initial = initialSettingsState.settings.common.displayDuration;
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: Infinity },
    });
    expect(next.settings.common.displayDuration).toBe(initial);
  });

  it('still sets preset to custom when clamping occurs', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { displayDuration: 10 },
    });
    expect(next.settings.common.preset).toBe('custom');
  });
});