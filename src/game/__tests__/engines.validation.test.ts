import { describe, it, expect } from 'vitest';
import {
  checkEngineInvariants,
  assertEngineInvariants,
} from '../engines/validation';
import { DEFAULT_SETTINGS } from '../constants';
import type {
  CalculationQuestion,
  EquationQuestion,
  GameSettings,
  RecallQuestion,
} from '../types';

function makeSettings(overrides: Partial<GameSettings> = {}): GameSettings {
  return { ...DEFAULT_SETTINGS, ...overrides };
}

function makeRecallQuestion(
  overrides: Partial<RecallQuestion> = {},
): RecallQuestion {
  return {
    id: 'test-recall',
    mode: 'recall',
    displayItems: [1, 2, 3],
    correctAnswer: [1, 2, 3],
    expression: '1 , 2 , 3',
    ...overrides,
  };
}

function makeCalcQuestion(
  overrides: Partial<CalculationQuestion> = {},
): CalculationQuestion {
  return {
    id: 'test-calc',
    mode: 'calculation',
    displayItems: [1, 2],
    correctAnswer: 3,
    expression: '1 + 2 = 3',
    operation: 'sum',
    operands: [1, 2],
    ...overrides,
  };
}

function makeEqQuestion(
  overrides: Partial<EquationQuestion> = {},
): EquationQuestion {
  return {
    id: 'test-eq',
    mode: 'equation',
    displayItems: [],
    correctAnswer: 2,
    expression: '1·x + 0 = 2',
    template: 'ax+b=c',
    params: { a: 1, b: 0, c: 2 },
    ...overrides,
  };
}

describe('assertEngineInvariants', () => {
  it('does not throw on a valid recall question', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        itemCount: 3,
        operandDigits: 1,
        allowNegative: false,
        allowDecimal: false,
        inputStyle: 'auto',
      },
    });
    expect(() =>
      assertEngineInvariants(makeRecallQuestion(), settings),
    ).not.toThrow();
  });

  it('throws on an invalid recall question', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        itemCount: 3,
        operandDigits: 1,
        allowNegative: false,
        allowDecimal: false,
        inputStyle: 'auto',
      },
    });
    const bad = makeRecallQuestion({ displayItems: [1, 2] });
    expect(() => assertEngineInvariants(bad, settings)).toThrow();
  });

  it('includes each violation in the error message', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        itemCount: 3,
        operandDigits: 1,
        allowNegative: false,
        allowDecimal: false,
        inputStyle: 'auto',
      },
    });
    const bad = makeRecallQuestion({ displayItems: [1, 2] });
    try {
      assertEngineInvariants(bad, settings);
      expect.fail('should have thrown');
    } catch (e) {
      const msg = (e as Error).message;
      expect(msg).toContain('Engine invariant violations');
      expect(msg).toContain('- ');
    }
  });
});

describe('checkEngineInvariants — recall', () => {
  const baseRecallSettings = {
    mode: 'recall' as const,
    recall: {
      itemCount: 3,
      operandDigits: 1,
      allowNegative: false,
      allowDecimal: false,
      inputStyle: 'auto' as const,
    },
  };

  it('returns no violations for a valid question', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion();
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags displayItems length mismatch', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({ displayItems: [1, 2] });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('displayItems.length'))).toBe(true);
  });

  it('flags correctAnswer length mismatch', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({ correctAnswer: [1, 2] });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('flags displayItems/correctAnswer mismatch', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({ correctAnswer: [1, 2, 4] });
    const v = checkEngineInvariants(q, settings);
    expect(
      v.some((s) => s.toLowerCase().includes('differ')),
    ).toBe(true);
  });

  it('flags non-finite items', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({
      displayItems: [1, NaN, 3],
      correctAnswer: [1, NaN, 3],
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('non-finite'))).toBe(true);
  });

  it('flags items outside digit range', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({
      displayItems: [1, 2, 100],
      correctAnswer: [1, 2, 100],
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('flags zero when single-digit operand', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({
      displayItems: [1, 0, 3],
      correctAnswer: [1, 0, 3],
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('flags decimal items when allowDecimal = false', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({
      displayItems: [1, 2.5, 3],
      correctAnswer: [1, 2.5, 3],
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('accepts decimal items when allowDecimal = true', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        ...baseRecallSettings.recall,
        allowDecimal: true,
      },
    });
    const q = makeRecallQuestion({
      displayItems: [1, 2.5, 3],
      correctAnswer: [1, 2.5, 3],
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags negative items when allowNegative = false', () => {
    const settings = makeSettings(baseRecallSettings);
    const q = makeRecallQuestion({
      displayItems: [1, -2, 3],
      correctAnswer: [1, -2, 3],
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('accepts negative items when allowNegative = true', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        ...baseRecallSettings.recall,
        allowNegative: true,
      },
    });
    const q = makeRecallQuestion({
      displayItems: [-1, 2, -3],
      correctAnswer: [-1, 2, -3],
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });
});

describe('checkEngineInvariants — calculation', () => {
  const baseCalcSettings = {
    mode: 'calculation' as const,
    calculation: {
      operation: 'sum' as const,
      operandCount: 2 as const,
      operandDigits: 1,
      answerDigits: 1,
      allowNegative: false,
      allowDecimal: false,
    },
  };

  it('returns no violations for a valid sum question', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion();
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags operands length mismatch', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({ operands: [1, 2, 3] });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('operands.length'))).toBe(true);
  });

  it('flags operation mismatch', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({ operation: 'product' });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('operation'))).toBe(true);
  });

  it('flags operands outside digit range', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({ operands: [1, 100] });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('outside'))).toBe(true);
  });

  it('flags mismatched computed answer', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({ correctAnswer: 999 });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('mismatch'))).toBe(true);
  });

  it('flags non-integer operands', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({ operands: [1, 2.5] });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('non-integer'))).toBe(true);
  });

  it('flags answer outside answerDigits range', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({
      operands: [50, 50],
      correctAnswer: 100,
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.toLowerCase().includes('answerdigits'))).toBe(true);
  });

  it('accepts answer within answerDigits range', () => {
    const settings = makeSettings(baseCalcSettings);
    const q = makeCalcQuestion({ operands: [4, 5], correctAnswer: 9 });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags decimal answer in divide when allowDecimal = false', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'divide',
        operandCount: 2,
        operandDigits: 1,
        answerDigits: 2,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const q = makeCalcQuestion({
      operation: 'divide',
      operands: [1, 3],
      correctAnswer: 1 / 3,
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('accepts decimal answer in divide when allowDecimal = true', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'divide',
        operandCount: 2,
        operandDigits: 1,
        answerDigits: 1,
        allowNegative: false,
        allowDecimal: true,
      },
    });
    const q = makeCalcQuestion({
      operation: 'divide',
      operands: [3, 2],
      correctAnswer: 1.5,
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags negative answer in subtract when allowNegative = false', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'subtract',
        operandCount: 2,
        operandDigits: 2,
        answerDigits: 2,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const q = makeCalcQuestion({
      operation: 'subtract',
      operands: [5, 8],
      correctAnswer: -3,
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('accepts negative answer in subtract when allowNegative = true', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'subtract',
        operandCount: 2,
        operandDigits: 1,
        answerDigits: 1,
        allowNegative: true,
        allowDecimal: false,
      },
    });
    const q = makeCalcQuestion({
      operation: 'subtract',
      operands: [5, 8],
      correctAnswer: -3,
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags unsafe-integer answers', () => {
    const settings = makeSettings({
      mode: 'calculation',
      calculation: {
        operation: 'product',
        operandCount: 2,
        operandDigits: 6,
        answerDigits: 12,
        allowNegative: false,
        allowDecimal: false,
      },
    });
    const q = makeCalcQuestion({
      operation: 'product',
      operands: [999999, 999999],
      correctAnswer: 999998000001,
    });
    const q2 = makeCalcQuestion({
      operation: 'product',
      operands: [999999999, 999999999],
      correctAnswer: 999999998000000000,
    });
    const q3 = makeCalcQuestion({
      operation: 'product',
      operands: [999999999, 999999999],
      correctAnswer: Number.MAX_SAFE_INTEGER + 2,
    });
    const v = checkEngineInvariants(q3, settings);
    expect(v.length).toBeGreaterThan(0);
    expect(Array.isArray(checkEngineInvariants(q, settings))).toBe(true);
    expect(Array.isArray(checkEngineInvariants(q2, settings))).toBe(true);
  });
});

describe('checkEngineInvariants — equation', () => {
  const baseEqSettings = {
    mode: 'equation' as const,
    equation: {
      template: 'ax+b=c' as const,
      xDigits: 1,
      coefficientDigits: 1,
      allowDecimalX: false,
      allowNegativeX: false,
    },
  };

  it('returns no violations for a valid equation', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion();
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags template mismatch', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({ template: 'x+(x-a)=b' });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('template'))).toBe(true);
  });

  it('flags non-finite answer', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({ correctAnswer: NaN });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('non-finite'))).toBe(true);
  });

  it('flags non-finite params', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({ params: { a: NaN, b: 0, c: 2 } });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('non-finite'))).toBe(true);
  });

  it('flags zero coefficient', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({
      params: { a: 0, b: 2, c: 2 },
      correctAnswer: 0,
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('non-zero'))).toBe(true);
  });

  it('flags mismatched computed value', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({
      params: { a: 2, b: 1, c: 999 },
      correctAnswer: 2,
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.some((s) => s.includes('mismatch') || s.includes('!='))).toBe(
      true,
    );
  });

  it('handles x+(x-a)=b template', () => {
    const settings = makeSettings({
      mode: 'equation',
      equation: {
        template: 'x+(x-a)=b',
        xDigits: 1,
        coefficientDigits: 1,
        allowDecimalX: false,
        allowNegativeX: false,
      },
    });
    const q = makeEqQuestion({
      template: 'x+(x-a)=b',
      correctAnswer: 2,
      params: { a: 1, b: 3 },
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags mismatched x+(x-a)=b computed value', () => {
    const settings = makeSettings({
      mode: 'equation',
      equation: {
        template: 'x+(x-a)=b',
        xDigits: 1,
        coefficientDigits: 1,
        allowDecimalX: false,
        allowNegativeX: false,
      },
    });
    const q = makeEqQuestion({
      template: 'x+(x-a)=b',
      correctAnswer: 2,
      params: { a: 1, b: 999 },
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('flags x outside xDigits range', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({
      correctAnswer: 100,
      params: { a: 1, b: 0, c: 100 },
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('flags decimal x when allowDecimalX = false', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({
      correctAnswer: 2.5,
      params: { a: 1, b: 0, c: 2.5 },
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('accepts decimal x when allowDecimalX = true', () => {
    const settings = makeSettings({
      mode: 'equation',
      equation: {
        ...baseEqSettings.equation,
        allowDecimalX: true,
      },
    });
    const q = makeEqQuestion({
      correctAnswer: 2.5,
      params: { a: 1, b: 0, c: 2.5 },
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });

  it('flags negative x when allowNegativeX = false', () => {
    const settings = makeSettings(baseEqSettings);
    const q = makeEqQuestion({
      correctAnswer: -2,
      params: { a: 1, b: 0, c: -2 },
    });
    const v = checkEngineInvariants(q, settings);
    expect(v.length).toBeGreaterThan(0);
  });

  it('accepts negative x when allowNegativeX = true', () => {
    const settings = makeSettings({
      mode: 'equation',
      equation: {
        ...baseEqSettings.equation,
        allowNegativeX: true,
      },
    });
    const q = makeEqQuestion({
      correctAnswer: -2,
      params: { a: 1, b: 0, c: -2 },
    });
    expect(checkEngineInvariants(q, settings)).toEqual([]);
  });
});