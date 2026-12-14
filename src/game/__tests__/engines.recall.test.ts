import { describe, it, expect } from 'vitest';
import { generateRecallQuestion } from '../engines/recall';
import { operandRange } from '../engines/decomposition';
import { checkEngineInvariants } from '../engines/validation';
import { DEFAULT_SETTINGS } from '../constants';
import type {
  EngineContext,
  GameSettings,
  RecallSettings,
} from '../types';

const ITERATIONS = 1000;

type Combo = Partial<RecallSettings>;

const COMBOS: Combo[] = [
  { itemCount: 3, operandDigits: 1, allowNegative: false, allowDecimal: false },
  { itemCount: 5, operandDigits: 2, allowNegative: false, allowDecimal: false },
  { itemCount: 10, operandDigits: 3, allowNegative: true, allowDecimal: false },
  { itemCount: 4, operandDigits: 2, allowNegative: false, allowDecimal: true },
  { itemCount: 6, operandDigits: 2, allowNegative: true, allowDecimal: true },
];

function makeSettings(combo: Combo): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    mode: 'recall',
    recall: { ...DEFAULT_SETTINGS.recall, ...combo },
  };
}

describe('generateRecallQuestion — invariants', () => {
  for (const combo of COMBOS) {
    const label = `combo=${JSON.stringify(combo)}`;

    it(`generates valid questions (${label})`, () => {
      const settings = makeSettings(combo);
      const ctx: EngineContext = { settings, rng: Math.random };

      const { min, max } = operandRange(settings.recall.operandDigits);
      const maxAbs = settings.recall.allowDecimal ? max + 0.9 : max;

      for (let i = 0; i < ITERATIONS; i++) {
        const q = generateRecallQuestion(ctx);

        expect(q.mode).toBe('recall');
        expect(q.displayItems).toHaveLength(settings.recall.itemCount);
        expect(q.correctAnswer).toEqual(q.displayItems);
        expect(typeof q.expression).toBe('string');
        expect(q.expression.length).toBeGreaterThan(0);

        for (const item of q.displayItems) {
          expect(Number.isFinite(item)).toBe(true);
          const abs = Math.abs(item);
          expect(abs).toBeGreaterThanOrEqual(min);
          expect(abs).toBeLessThanOrEqual(maxAbs + 1e-9);

          if (!settings.recall.allowDecimal) {
            expect(Number.isInteger(item)).toBe(true);
          }
          if (!settings.recall.allowNegative) {
            expect(item).toBeGreaterThanOrEqual(0);
          }
        }
        expect(checkEngineInvariants(q, settings)).toEqual([]);
      }
    });
  }
});

describe('generateRecallQuestion — edge cases', () => {
  it('never includes zero for single-digit operands', () => {
    const settings = makeSettings({
      itemCount: 20,
      operandDigits: 1,
      allowNegative: false,
      allowDecimal: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };

    for (let i = 0; i < 100; i++) {
      const q = generateRecallQuestion(ctx);
      for (const item of q.displayItems) {
        expect(item).toBeGreaterThanOrEqual(1);
        expect(item).toBeLessThanOrEqual(9);
      }
    }
  });

  it('can produce negative items when allowed', () => {
    const settings = makeSettings({
      itemCount: 50,
      operandDigits: 1,
      allowNegative: true,
      allowDecimal: false,
    });
    const ctx: EngineContext = { settings, rng: Math.random };
    let sawNegative = false;
    for (let i = 0; i < 20 && !sawNegative; i++) {
      const q = generateRecallQuestion(ctx);
      if (q.displayItems.some((n) => n < 0)) sawNegative = true;
    }
    expect(sawNegative).toBe(true);
  });
});