import { describe, it, expect } from 'vitest';
import {
  PRESET_ORDER,
  PRESET_LABELS,
  buildPresetSettings,
  getPresetLabel,
  type ApplyablePreset,
} from '../presets';
import { DEFAULT_SETTINGS, PRESET_SNAPSHOTS } from '../constants';
import type { Preset } from '../types';

describe('PRESET_ORDER', () => {
  it('contains exactly the four applyable presets', () => {
    expect(PRESET_ORDER).toEqual(['easy', 'normal', 'hard', 'insane']);
  });

  it('does not include custom', () => {
    expect(PRESET_ORDER).not.toContain('custom');
  });
});

describe('PRESET_LABELS', () => {
  it('has a label for every applyable preset', () => {
    for (const preset of PRESET_ORDER) {
      expect(PRESET_LABELS[preset]).toBeTruthy();
    }
  });

  it('has a label for custom', () => {
    expect(PRESET_LABELS.custom).toBeTruthy();
  });

  it('returns Persian labels', () => {
    expect(PRESET_LABELS.easy).toBe('آسان');
    expect(PRESET_LABELS.normal).toBe('معمولی');
    expect(PRESET_LABELS.hard).toBe('سخت');
    expect(PRESET_LABELS.insane).toBe('دیوانه');
    expect(PRESET_LABELS.custom).toBe('سفارشی');
  });
});

describe('buildPresetSettings', () => {
  it.each<ApplyablePreset>(['easy', 'normal', 'hard', 'insane'])(
    'returns a complete snapshot for %s',
    (preset) => {
      const settings = buildPresetSettings(preset);
      expect(settings.mode).toBeDefined();
      expect(settings.common).toBeDefined();
      expect(settings.recall).toBeDefined();
      expect(settings.calculation).toBeDefined();
      expect(settings.equation).toBeDefined();
    },
  );

  it('easy uses recall mode', () => {
    expect(buildPresetSettings('easy').mode).toBe('recall');
  });

  it('normal uses calculation mode', () => {
    expect(buildPresetSettings('normal').mode).toBe('calculation');
  });

  it('hard uses calculation mode', () => {
    expect(buildPresetSettings('hard').mode).toBe('calculation');
  });

  it('insane uses equation mode', () => {
    expect(buildPresetSettings('insane').mode).toBe('equation');
  });

  it('sets common.preset to the applied preset', () => {
    for (const preset of PRESET_ORDER) {
      expect(buildPresetSettings(preset).common.preset).toBe(preset);
    }
  });

  it('easy configures recall with 3 items and 2000ms display', () => {
    const s = buildPresetSettings('easy');
    expect(s.recall.itemCount).toBe(3);
    expect(s.common.displayDuration).toBe(2000);
    expect(s.common.showAnswerTimer).toBe(false);
    expect(s.common.answerTimeLimit).toBe('infinity');
  });

  it('normal configures sum with 3 operands', () => {
    const s = buildPresetSettings('normal');
    expect(s.calculation.operation).toBe('sum');
    expect(s.calculation.operandCount).toBe(3);
    expect(s.calculation.answerDigits).toBe(2);
  });

  it('hard configures product with 3 operands and 2 digits', () => {
    const s = buildPresetSettings('hard');
    expect(s.calculation.operation).toBe('product');
    expect(s.calculation.operandCount).toBe(3);
    expect(s.calculation.operandDigits).toBe(2);
    expect(s.calculation.answerDigits).toBe(4);
  });

  it('insane configures x+(x-a)=b with multipleChoice', () => {
    const s = buildPresetSettings('insane');
    expect(s.equation.template).toBe('x+(x-a)=b');
    expect(s.common.answerMode).toBe('multipleChoice');
    expect(s.equation.xDigits).toBe(2);
  });

  it('returns a deep copy (mutations do not leak)', () => {
    const a = buildPresetSettings('normal');
    const b = buildPresetSettings('normal');
    a.common.displayDuration = 999;
    a.calculation.operandCount = 5;
    expect(b.common.displayDuration).not.toBe(999);
    expect(b.calculation.operandCount).toBe(3);
  });

  it('does not share references with PRESET_SNAPSHOTS', () => {
    const s = buildPresetSettings('normal');
    expect(s.common).not.toBe(PRESET_SNAPSHOTS.normal.common);
    expect(s.recall).not.toBe(PRESET_SNAPSHOTS.normal.recall);
    expect(s.calculation).not.toBe(PRESET_SNAPSHOTS.normal.calculation);
    expect(s.equation).not.toBe(PRESET_SNAPSHOTS.normal.equation);
  });

  it('DEFAULT_SETTINGS equals buildPresetSettings("normal")', () => {
    const fromPreset = buildPresetSettings('normal');
    expect(DEFAULT_SETTINGS).toEqual(fromPreset);
  });

  it('DEFAULT_SETTINGS.mode equals normal preset mode', () => {
    expect(DEFAULT_SETTINGS.mode).toBe(buildPresetSettings('normal').mode);
  });

  it('DEFAULT_SETTINGS.common.preset is "normal"', () => {
    expect(DEFAULT_SETTINGS.common.preset).toBe('normal');
  });
});

describe('getPresetLabel', () => {
  it.each<[Preset, string]>([
    ['easy', 'آسان'],
    ['normal', 'معمولی'],
    ['hard', 'سخت'],
    ['insane', 'دیوانه'],
    ['custom', 'سفارشی'],
  ])('returns the Persian label for %s', (preset, label) => {
    expect(getPresetLabel(preset)).toBe(label);
  });

  it('matches PRESET_LABELS', () => {
    for (const preset of PRESET_ORDER) {
      expect(getPresetLabel(preset)).toBe(PRESET_LABELS[preset]);
    }
    expect(getPresetLabel('custom')).toBe(PRESET_LABELS.custom);
  });
});