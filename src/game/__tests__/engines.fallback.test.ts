import { describe, it, expect } from 'vitest';
import {
  computeOperation,
  generateCalculationQuestion,
} from '../engines/calculation';
import { DEFAULT_SETTINGS } from '../constants';
import type { CalculationSettings, EngineContext, GameSettings } from '../types';



const ITERATIONS = 300;

function makeSettings(
  calculation: Partial<CalculationSettings>,
): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    mode: 'calculation',
    calculation: {
      ...DEFAULT_SETTINGS.calculation,
      allowNegative: calculation.allowNegative ?? false,
      allowDecimal: calculation.allowDecimal ?? false,
      ...calculation,
    },
  };
}

function generate(ctx: EngineContext) {
  const question = generateCalculationQuestion(ctx);
  const computed = computeOperation(question.operation, question.operands);
  expect(question.correctAnswer).toBe(computed);
  for (const operand of question.operands) {
    expect(Number.isInteger(operand)).toBe(true);
    expect(operand).toBeGreaterThan(0);
  }
  return question;
}

describe('generateCalculationQuestion — contradictory settings stay answerable', () => {
  it('divide with allowDecimal=false never returns a decimal answer', () => {
    const settings = makeSettings({
      operation: 'divide',
      operandCount: 3,
      operandDigits: 2,
      answerDigits: 2,
      allowDecimal: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const question = generate(ctx);
      expect(
        Number.isInteger(question.correctAnswer),
        `decimal answer ${question.correctAnswer} for ${question.expression}`,
      ).toBe(true);
    }
  });

  it('divide with allowDecimal=false keeps operands usable', () => {
    const settings = makeSettings({
      operation: 'divide',
      operandCount: 4,
      operandDigits: 2,
      answerDigits: 1,
      allowDecimal: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const question = generate(ctx);
      expect(question.operands).toHaveLength(4);
      expect(Number.isInteger(question.correctAnswer)).toBe(true);
    }
  });

  it('subtract with allowNegative=false never returns a negative answer', () => {
    const settings = makeSettings({
      operation: 'subtract',
      operandCount: 5,
      operandDigits: 1,
      answerDigits: 2,
      allowNegative: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const question = generate(ctx);
      expect(
        question.correctAnswer,
        `negative answer for ${question.expression}`,
      ).toBeGreaterThanOrEqual(0);
    }
  });

  it('subtract with allowNegative=false respects operand digits', () => {
    const settings = makeSettings({
      operation: 'subtract',
      operandCount: 3,
      operandDigits: 2,
      answerDigits: 1,
      allowNegative: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < ITERATIONS; i++) {
      const question = generate(ctx);
      expect(question.correctAnswer).toBeGreaterThanOrEqual(0);
      for (const operand of question.operands) {
        expect(operand).toBeGreaterThanOrEqual(10);
        expect(operand).toBeLessThanOrEqual(99);
      }
    }
  });
});
