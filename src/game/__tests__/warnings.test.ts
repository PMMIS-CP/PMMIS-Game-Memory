import { describe, it, expect } from 'vitest';
import {
  getIncompatibilityWarnings,
  getSettingsWarnings,
  hasBlockingWarning,
} from '../warnings';
import { DEFAULT_SETTINGS, WARNING_THRESHOLDS } from '../constants';
import type { GameSettings } from '../types';

function makeSettings(overrides: {
  mode?: GameSettings['mode'];
  common?: Partial<GameSettings['common']>;
  recall?: Partial<GameSettings['recall']>;
  calculation?: Partial<GameSettings['calculation']>;
  equation?: Partial<GameSettings['equation']>;
}): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    mode: overrides.mode ?? DEFAULT_SETTINGS.mode,
    common: { ...DEFAULT_SETTINGS.common, ...overrides.common },
    recall: { ...DEFAULT_SETTINGS.recall, ...overrides.recall },
    calculation: { ...DEFAULT_SETTINGS.calculation, ...overrides.calculation },
    equation: { ...DEFAULT_SETTINGS.equation, ...overrides.equation },
  };
}

describe('getSettingsWarnings', () => {
  it('returns no warnings for default settings', () => {
    expect(getSettingsWarnings(DEFAULT_SETTINGS)).toEqual([]);
  });
  it('warns (yellow) when displayDuration is short', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        common: {
          displayDuration: WARNING_THRESHOLDS.displayDurationYellow - 1,
        },
      }),
    );
    expect(warnings.some((w) => w.id === 'display-duration-low')).toBe(true);
    expect(
      warnings.find((w) => w.id === 'display-duration-low')?.level,
    ).toBe('yellow');
  });

  it('does not warn when displayDuration equals threshold', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        common: { displayDuration: WARNING_THRESHOLDS.displayDurationYellow },
      }),
    );
    expect(warnings.some((w) => w.id === 'display-duration-low')).toBe(false);
  });
  it('warns (yellow) when answerTimeLimit is short', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        common: {
          answerTimeLimit: WARNING_THRESHOLDS.answerTimeLimitYellow - 1,
        },
      }),
    );
    expect(warnings.some((w) => w.id === 'answer-time-low')).toBe(true);
  });

  it('does not warn when answerTimeLimit is infinity', () => {
    const warnings = getSettingsWarnings(
      makeSettings({ common: { answerTimeLimit: 'infinity' } }),
    );
    expect(warnings.some((w) => w.id === 'answer-time-low')).toBe(false);
  });
  it('warns (yellow) when itemCount is above yellow threshold', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'recall',
        recall: { itemCount: WARNING_THRESHOLDS.itemCountYellow + 1 },
      }),
    );
    expect(warnings.some((w) => w.id === 'item-count-yellow')).toBe(true);
    expect(warnings.some((w) => w.id === 'item-count-red')).toBe(false);
  });

  it('warns (red) when itemCount is above red threshold', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'recall',
        recall: { itemCount: WARNING_THRESHOLDS.itemCountRed + 1 },
      }),
    );
    expect(warnings.some((w) => w.id === 'item-count-red')).toBe(true);
    expect(warnings.some((w) => w.id === 'item-count-yellow')).toBe(false);
  });

  it('does not warn about itemCount when mode is not recall', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'calculation',
        recall: { itemCount: WARNING_THRESHOLDS.itemCountRed + 10 },
      }),
    );
    expect(warnings.some((w) => w.id === 'item-count-red')).toBe(false);
    expect(warnings.some((w) => w.id === 'item-count-yellow')).toBe(false);
  });
  it('warns (yellow) when answerDigits is above yellow threshold', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'calculation',
        calculation: { answerDigits: WARNING_THRESHOLDS.answerDigitsYellow + 1 },
      }),
    );
    expect(warnings.some((w) => w.id === 'answer-digits-yellow')).toBe(true);
    expect(warnings.some((w) => w.id === 'answer-digits-red')).toBe(false);
  });

  it('warns (red) when answerDigits is above red threshold', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'calculation',
        calculation: { answerDigits: WARNING_THRESHOLDS.answerDigitsRed + 1 },
      }),
    );
    expect(warnings.some((w) => w.id === 'answer-digits-red')).toBe(true);
    expect(warnings.some((w) => w.id === 'answer-digits-yellow')).toBe(false);
  });

  it('does not warn about answerDigits when mode is not calculation', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'recall',
        calculation: { answerDigits: WARNING_THRESHOLDS.answerDigitsRed + 10 },
      }),
    );
    expect(warnings.some((w) => w.id === 'answer-digits-red')).toBe(false);
    expect(warnings.some((w) => w.id === 'answer-digits-yellow')).toBe(false);
  });
  it('orders red warnings before yellow warnings', () => {
    const warnings = getSettingsWarnings(
      makeSettings({
        mode: 'recall',
        common: { displayDuration: 100 }, // yellow
        recall: { itemCount: WARNING_THRESHOLDS.itemCountRed + 1 }, // red
      }),
    );

    const redIdx = warnings.findIndex((w) => w.level === 'red');
    const yellowIdx = warnings.findIndex((w) => w.level === 'yellow');

    expect(redIdx).toBeGreaterThanOrEqual(0);
    expect(yellowIdx).toBeGreaterThanOrEqual(0);
    expect(redIdx).toBeLessThan(yellowIdx);
  });
});

describe('getIncompatibilityWarnings', () => {
  it('returns no warnings for a feasible sum configuration', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'sum',
        operandCount: 3,
        operandDigits: 1,
        answerDigits: 2,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    expect(getIncompatibilityWarnings(settings)).toEqual([]);
  });

  it('warns when sum min > answer max', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'sum',
        operandCount: 5,
        operandDigits: 2,
        answerDigits: 1,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const warnings = getIncompatibilityWarnings(settings);
    expect(warnings.some((w) => w.id === 'incompat-sum-range')).toBe(true);
  });

  it('warns when product min > answer max', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'product',
        operandCount: 3,
        operandDigits: 2,
        answerDigits: 2,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const warnings = getIncompatibilityWarnings(settings);
    expect(warnings.some((w) => w.id === 'incompat-product-range')).toBe(
      true,
    );
  });

  it('warns for divide without allowDecimal when operandDigits >> answerDigits', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'divide',
        operandCount: 2,
        operandDigits: 4,
        answerDigits: 1,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const warnings = getIncompatibilityWarnings(settings);
    expect(warnings.some((w) => w.id === 'incompat-divide-integer')).toBe(
      true,
    );
  });

  it('warns for equation overflow risk', () => {
    const settings = makeSettings({
      mode: 'equation',
      equation: {
        template: 'ax+b=c',
        xDigits: 10,
        coefficientDigits: 10,
        allowDecimalX: false,
        allowNegativeX: false,
      },
    });
    const warnings = getIncompatibilityWarnings(settings);
    expect(
      warnings.some((w) => w.id === 'incompat-equation-overflow'),
    ).toBe(true);
  });

  it('does not produce incompatibility warnings for recall mode', () => {
    const settings = makeSettings({ mode: 'recall' });
    expect(getIncompatibilityWarnings(settings)).toEqual([]);
  });

  it('is merged into getSettingsWarnings output', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'sum',
        operandCount: 5,
        operandDigits: 2,
        answerDigits: 1,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const warnings = getSettingsWarnings(settings);
    expect(warnings.some((w) => w.id === 'incompat-sum-range')).toBe(true);
  });
});

describe('hasBlockingWarning', () => {
  it('returns true when a red warning exists', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: { itemCount: WARNING_THRESHOLDS.itemCountRed + 1 },
    });
    expect(hasBlockingWarning(getSettingsWarnings(settings))).toBe(true);
  });

  it('returns false when only yellow warnings exist', () => {
    const settings = makeSettings({
      common: { displayDuration: 100 },
    });
    expect(hasBlockingWarning(getSettingsWarnings(settings))).toBe(false);
  });

  it('returns false for empty warnings array', () => {
    expect(hasBlockingWarning([])).toBe(false);
  });
});