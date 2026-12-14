import { describe, it, expect } from 'vitest';
import {
  formatEquationWithX,
  generateEquationQuestion,
} from '../engines/equation';
import { checkEngineInvariants } from '../engines/validation';
import { DEFAULT_SETTINGS, TOLERANCE } from '../constants';
import type {
  EngineContext,
  EquationSettings,
  EquationTemplate,
  GameSettings,
} from '../types';

const ITERATIONS = 1000;

type Combo = Partial<EquationSettings> & { template: EquationTemplate };

const COMBOS: Combo[] = [
  {
    template: 'ax+b=c',
    xDigits: 1,
    coefficientDigits: 1,
    allowDecimalX: false,
    allowNegativeX: false,
  },
  {
    template: 'ax+b=c',
    xDigits: 2,
    coefficientDigits: 2,
    allowDecimalX: false,
    allowNegativeX: true,
  },
  {
    template: 'ax+b=c',
    xDigits: 2,
    coefficientDigits: 1,
    allowDecimalX: true,
    allowNegativeX: false,
  },
  {
    template: 'x+(x-a)=b',
    xDigits: 1,
    coefficientDigits: 1,
    allowDecimalX: false,
    allowNegativeX: false,
  },
  {
    template: 'x+(x-a)=b',
    xDigits: 2,
    coefficientDigits: 2,
    allowDecimalX: true,
    allowNegativeX: true,
  },
];

function makeSettings(combo: Combo): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    mode: 'equation',
    equation: {
      ...DEFAULT_SETTINGS.equation,
      ...combo,
      allowDecimalX: combo.allowDecimalX ?? false,
      allowNegativeX: combo.allowNegativeX ?? false,
    },
  };
}

describe('generateEquationQuestion — invariants', () => {
  for (const combo of COMBOS) {
    const label = `template=${combo.template} combo=${JSON.stringify(combo)}`;

    it(`generates valid questions (${label})`, () => {
      const settings = makeSettings(combo);
      const ctx: EngineContext = { settings, rng: Math.random };

      for (let i = 0; i < ITERATIONS; i++) {
        const q = generateEquationQuestion(ctx);

        expect(q.mode).toBe('equation');
        expect(q.template).toBe(combo.template);
        expect(Number.isFinite(q.correctAnswer)).toBe(true);
        expect(typeof q.expression).toBe('string');
        expect(q.expression.length).toBeGreaterThan(0);

        if (combo.template === 'ax+b=c') {
          const { a, b, c } = q.params;
          expect(Number.isFinite(a)).toBe(true);
          expect(Number.isFinite(b)).toBe(true);
          expect(Number.isFinite(c)).toBe(true);
          expect(a).not.toBe(0);

          const computed = a * q.correctAnswer + b;
          expect(Math.abs(computed - c)).toBeLessThan(TOLERANCE);
        } else {
          const { a, b } = q.params;
          expect(Number.isFinite(a)).toBe(true);
          expect(Number.isFinite(b)).toBe(true);

          const computed = 2 * q.correctAnswer - a;
          expect(Math.abs(computed - b)).toBeLessThan(TOLERANCE);
        }
        expect(checkEngineInvariants(q, settings)).toEqual([]);
      }
    });
  }
});

describe('formatEquationWithX', () => {
  it('produces a non-empty string for both templates', () => {
    const ctx: EngineContext = {
      settings: makeSettings({
        template: 'ax+b=c',
        xDigits: 1,
        coefficientDigits: 1,
        allowDecimalX: false,
        allowNegativeX: false,
      }),
      rng: Math.random,
    };

    const q1 = generateEquationQuestion(ctx);
    expect(typeof formatEquationWithX(q1)).toBe('string');
    expect(formatEquationWithX(q1).length).toBeGreaterThan(0);

    const ctx2: EngineContext = {
      settings: makeSettings({
        template: 'x+(x-a)=b',
        xDigits: 1,
        coefficientDigits: 1,
        allowDecimalX: false,
        allowNegativeX: false,
      }),
      rng: Math.random,
    };
    const q2 = generateEquationQuestion(ctx2);
    expect(typeof formatEquationWithX(q2)).toBe('string');
    expect(formatEquationWithX(q2).length).toBeGreaterThan(0);
  });
});