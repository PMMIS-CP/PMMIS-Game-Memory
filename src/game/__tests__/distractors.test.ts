import { describe, it, expect } from 'vitest';
import { buildChoicesForQuestion } from '../distractors';
import { generateRecallQuestion } from '../engines/recall';
import { generateCalculationQuestion } from '../engines/calculation';
import { generateEquationQuestion } from '../engines/equation';
import { DEFAULT_SETTINGS, TOLERANCE } from '../constants';
import type { EngineContext, GameSettings } from '../types';

const ITERATIONS = 500;

function makeSettings(
  mode: GameSettings['mode'],
  overrides: Partial<GameSettings> = {},
): GameSettings {
  return { ...DEFAULT_SETTINGS, ...overrides, mode };
}

function assertValidChoices(
  options: number[],
  correctValue: number,
  correctIndex: number,
): void {
  expect(options).toHaveLength(4);
  for (const opt of options) {
    expect(Number.isFinite(opt)).toBe(true);
  }
  for (let i = 0; i < options.length; i++) {
    for (let j = i + 1; j < options.length; j++) {
      expect(Math.abs(options[i] - options[j])).toBeGreaterThanOrEqual(
        TOLERANCE,
      );
    }
  }
  const equalIndices: number[] = [];
  for (let i = 0; i < options.length; i++) {
    if (Math.abs(options[i] - correctValue) < TOLERANCE) {
      equalIndices.push(i);
    }
  }
  expect(equalIndices).toEqual([correctIndex]);
}

describe('buildChoicesForQuestion — recall', () => {
  it('produces 4 distinct options with exactly one correct', () => {
    const settings = makeSettings('recall', {
      recall: {
        ...DEFAULT_SETTINGS.recall,
        itemCount: 5,
        operandDigits: 2,
        allowNegative: false,
        allowDecimal: false,
        inputStyle: 'individual',
      },
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const q = generateRecallQuestion(ctx);
      const targetIndex = i % q.displayItems.length;

      const choices = buildChoicesForQuestion(q, { targetIndex });
      expect(choices).not.toBeNull();
      if (!choices) continue;

      expect(choices.correctValue).toBe(q.displayItems[targetIndex]);
      assertValidChoices(
        choices.options,
        choices.correctValue,
        choices.correctIndex,
      );
    }
  });

  it('returns null for invalid targetIndex', () => {
    const settings = makeSettings('recall');
    const ctx: EngineContext = { settings, rng: Math.random };
    const q = generateRecallQuestion(ctx);

    expect(buildChoicesForQuestion(q, { targetIndex: -1 })).toBeNull();
    expect(
      buildChoicesForQuestion(q, { targetIndex: q.displayItems.length }),
    ).toBeNull();
  });
});

describe('buildChoicesForQuestion — calculation', () => {
  it('produces 4 distinct options with exactly one correct', () => {
    const settings = makeSettings('calculation', {
      calculation: {
        ...DEFAULT_SETTINGS.calculation,
        operation: 'sum',
        operandCount: 2,
        operandDigits: 1,
        answerDigits: 2,
      },
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const q = generateCalculationQuestion(ctx);
      const choices = buildChoicesForQuestion(q);
      expect(choices).not.toBeNull();
      if (!choices) continue;

      expect(choices.correctValue).toBe(q.correctAnswer);
      assertValidChoices(
        choices.options,
        choices.correctValue,
        choices.correctIndex,
      );
    }
  });

  it('works for divide with fractional answer', () => {
    const settings = makeSettings('calculation', {
      calculation: {
        ...DEFAULT_SETTINGS.calculation,
        operation: 'divide',
        operandCount: 2,
        operandDigits: 1,
        answerDigits: 1,
        allowDecimal: true,
      },
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < 200; i++) {
      const q = generateCalculationQuestion(ctx);
      const choices = buildChoicesForQuestion(q);
      expect(choices).not.toBeNull();
      if (!choices) continue;
      assertValidChoices(
        choices.options,
        choices.correctValue,
        choices.correctIndex,
      );
    }
  });
});

describe('buildChoicesForQuestion — equation', () => {
  it('produces 4 distinct options with exactly one correct', () => {
    const settings = makeSettings('equation', {
      equation: {
        ...DEFAULT_SETTINGS.equation,
        template: 'ax+b=c',
        xDigits: 1,
        coefficientDigits: 1,
      },
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const q = generateEquationQuestion(ctx);
      const choices = buildChoicesForQuestion(q);
      expect(choices).not.toBeNull();
      if (!choices) continue;

      expect(choices.correctValue).toBe(q.correctAnswer);
      assertValidChoices(
        choices.options,
        choices.correctValue,
        choices.correctIndex,
      );
    }
  });
});