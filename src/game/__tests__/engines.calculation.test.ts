import { describe, it, expect } from 'vitest';
import {
  computeOperation,
  generateCalculationQuestion,
} from '../engines/calculation';
import { operandRange } from '../engines/decomposition';
import { checkEngineInvariants } from '../engines/validation';
import { DEFAULT_SETTINGS, TOLERANCE } from '../constants';
import type {
  CalculationSettings,
  EngineContext,
  GameSettings,
  Operation,
} from '../types';

const ITERATIONS = 1000;

type Combo = Partial<CalculationSettings>;

const COMBOS: Array<{ operation: Operation; combo: Combo }> = [
  {
    operation: 'sum',
    combo: {
      operation: 'sum',
      operandCount: 2,
      operandDigits: 1,
      answerDigits: 2,
    },
  },
  {
    operation: 'sum',
    combo: {
      operation: 'sum',
      operandCount: 3,
      operandDigits: 2,
      answerDigits: 3,
    },
  },
  {
    operation: 'product',
    combo: {
      operation: 'product',
      operandCount: 2,
      operandDigits: 1,
      answerDigits: 2,
    },
  },
  {
    operation: 'subtract',
    combo: {
      operation: 'subtract',
      operandCount: 2,
      operandDigits: 2,
      answerDigits: 2,
      allowNegative: true,
    },
  },
  {
    operation: 'divide',
    combo: {
      operation: 'divide',
      operandCount: 2,
      operandDigits: 1,
      answerDigits: 1,
      allowDecimal: false,
    },
  },
];

function makeSettings(combo: Combo): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    mode: 'calculation',
    calculation: {
      ...DEFAULT_SETTINGS.calculation,
      ...combo,
      allowNegative: combo.allowNegative ?? false,
      allowDecimal: combo.allowDecimal ?? false,
    },
  };
}

describe('computeOperation', () => {
  it('sums left-to-right', () => {
    expect(computeOperation('sum', [1, 2, 3])).toBe(6);
    expect(computeOperation('sum', [10])).toBe(10);
  });

  it('multiplies left-to-right', () => {
    expect(computeOperation('product', [2, 3, 4])).toBe(24);
  });

  it('subtracts left-to-right', () => {
    expect(computeOperation('subtract', [10, 3, 2])).toBe(5);
  });

  it('divides left-to-right', () => {
    expect(computeOperation('divide', [12, 3, 2])).toBe(2);
  });

  it('throws on empty operands', () => {
    expect(() => computeOperation('sum', [])).toThrow();
  });
});

describe('generateCalculationQuestion — invariants', () => {
  for (const { operation, combo } of COMBOS) {
    const label = `op=${operation} combo=${JSON.stringify(combo)}`;

    it(`generates valid questions (${label})`, () => {
      const settings = makeSettings(combo);
      const ctx: EngineContext = { settings, rng: Math.random };

      const { min: opMin, max: opMax } = operandRange(
        settings.calculation.operandDigits,
      );

      for (let i = 0; i < ITERATIONS; i++) {
        const q = generateCalculationQuestion(ctx);

        expect(q.mode).toBe('calculation');
        expect(q.operation).toBe(operation);
        expect(q.operands).toHaveLength(settings.calculation.operandCount);

        for (const op of q.operands) {
          expect(Number.isInteger(op)).toBe(true);
          const abs = Math.abs(op);
          expect(abs).toBeGreaterThanOrEqual(opMin);
          expect(abs).toBeLessThanOrEqual(opMax);
        }
        const computed = computeOperation(operation, q.operands);
        expect(Math.abs(computed - q.correctAnswer)).toBeLessThan(TOLERANCE);
        expect(checkEngineInvariants(q, settings)).toEqual([]);
      }
    });
  }
});

describe('generateCalculationQuestion — answer = operation(operands)', () => {
  it('sum: answer = sum of operands', () => {
    const settings = makeSettings({
      operation: 'sum',
      operandCount: 3,
      operandDigits: 1,
      answerDigits: 2,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < 200; i++) {
      const q = generateCalculationQuestion(ctx);
      const expected = q.operands.reduce((a, b) => a + b, 0);
      expect(q.correctAnswer).toBe(expected);
    }
  });

  it('product: answer = product of operands', () => {
    const settings = makeSettings({
      operation: 'product',
      operandCount: 3,
      operandDigits: 1,
      answerDigits: 3,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < 200; i++) {
      const q = generateCalculationQuestion(ctx);
      const expected = q.operands.reduce((a, b) => a * b, 1);
      expect(q.correctAnswer).toBe(expected);
    }
  });

  it('subtract: answer = left-to-right subtraction', () => {
    const settings = makeSettings({
      operation: 'subtract',
      operandCount: 2,
      operandDigits: 2,
      answerDigits: 2,
      allowNegative: true,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < 200; i++) {
      const q = generateCalculationQuestion(ctx);
      const expected = q.operands
        .slice(1)
        .reduce((acc, v) => acc - v, q.operands[0]);
      expect(q.correctAnswer).toBe(expected);
    }
  });

  it('divide: answer ≈ left-to-right division', () => {
    const settings = makeSettings({
      operation: 'divide',
      operandCount: 2,
      operandDigits: 1,
      answerDigits: 1,
      allowDecimal: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < 200; i++) {
      const q = generateCalculationQuestion(ctx);
      const expected = q.operands
        .slice(1)
        .reduce((acc, v) => acc / v, q.operands[0]);
      expect(Math.abs(q.correctAnswer - expected)).toBeLessThan(TOLERANCE);
    }
  });
});