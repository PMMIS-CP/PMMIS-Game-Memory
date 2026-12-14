import { describe, it, expect } from 'vitest';
import {
  randomInt,
  randomFloat,
  pickRandom,
  shuffle,
  pickDistinct,
  digitRange,
  randomIntegerInDigitRange,
  randomInDigitRange,
} from '../utils/random';

describe('randomInt', () => {
  it('returns integers within the inclusive range', () => {
    for (let i = 0; i < 500; i++) {
      const v = randomInt(1, 10);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(10);
    }
  });

  it('includes both endpoints across many samples', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) seen.add(randomInt(1, 5));
    expect(seen.has(1)).toBe(true);
    expect(seen.has(5)).toBe(true);
  });

  it('supports single-value range (min === max)', () => {
    for (let i = 0; i < 20; i++) {
      expect(randomInt(7, 7)).toBe(7);
    }
  });

  it('ceils min and floors max', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomInt(1.9, 5.1);
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(5);
    }
  });

  it('throws on non-finite bounds', () => {
    expect(() => randomInt(NaN, 5)).toThrow();
    expect(() => randomInt(1, Infinity)).toThrow();
    expect(() => randomInt(1, NaN)).toThrow();
    expect(() => randomInt(-Infinity, 5)).toThrow();
  });

  it('throws on empty integer range', () => {
    expect(() => randomInt(10, 1)).toThrow();
    expect(() => randomInt(1.9, 1.1)).toThrow();
  });
});

describe('randomFloat', () => {
  it('returns values within [min, max)', () => {
    for (let i = 0; i < 500; i++) {
      const v = randomFloat(0, 1);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('handles min === max', () => {
    expect(randomFloat(3.5, 3.5)).toBe(3.5);
  });

  it('swaps when min > max', () => {
    for (let i = 0; i < 50; i++) {
      const v = randomFloat(10, 5);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThanOrEqual(10);
    }
  });

  it('throws on non-finite bounds', () => {
    expect(() => randomFloat(NaN, 1)).toThrow();
    expect(() => randomFloat(0, Infinity)).toThrow();
  });
});

describe('pickRandom', () => {
  it('returns an element from the array', () => {
    const arr = [1, 2, 3, 4, 5];
    for (let i = 0; i < 200; i++) {
      const v = pickRandom(arr);
      expect(arr).toContain(v);
    }
  });

  it('returns the only element in a single-element array', () => {
    for (let i = 0; i < 20; i++) {
      expect(pickRandom(['only'])).toBe('only');
    }
  });

  it('throws on empty array', () => {
    expect(() => pickRandom([])).toThrow();
  });
});

describe('shuffle', () => {
  it('returns a new array with the same elements', () => {
    const original = [1, 2, 3, 4, 5];
    const shuffled = shuffle(original);
    expect(shuffled).not.toBe(original);
    expect(shuffled).toHaveLength(original.length);
    expect([...shuffled].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not mutate the original array', () => {
    const original = [1, 2, 3, 4, 5];
    const copy = [...original];
    shuffle(original);
    expect(original).toEqual(copy);
  });

  it('handles empty arrays', () => {
    expect(shuffle([])).toEqual([]);
  });

  it('handles single-element arrays', () => {
    expect(shuffle([42])).toEqual([42]);
  });

  it('is deterministic when Math.random is stubbed', () => {
    const originalRandom = Math.random;
    Math.random = () => 0;
    try {
      expect(shuffle([1, 2, 3, 4, 5])).toEqual([2, 3, 4, 5, 1]);
    } finally {
      Math.random = originalRandom;
    }
  });

  it('eventually produces different orders across many calls', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      seen.add(shuffle([1, 2, 3, 4, 5]).join(','));
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('pickDistinct', () => {
  it('returns exactly count elements', () => {
    const arr = [1, 2, 3, 4, 5];
    for (let i = 0; i < 100; i++) {
      const picked = pickDistinct(arr, 3);
      expect(picked).toHaveLength(3);
    }
  });

  it('returns distinct elements', () => {
    const arr = [1, 2, 3, 4, 5];
    for (let i = 0; i < 100; i++) {
      const picked = pickDistinct(arr, 5);
      expect(new Set(picked).size).toBe(5);
    }
  });

  it('does not mutate the original array', () => {
    const arr = [1, 2, 3, 4, 5];
    const copy = [...arr];
    pickDistinct(arr, 3);
    expect(arr).toEqual(copy);
  });

  it('handles count = 0', () => {
    expect(pickDistinct([1, 2, 3], 0)).toEqual([]);
  });

  it('handles count = arr.length', () => {
    const picked = pickDistinct([1, 2, 3], 3);
    expect(picked).toHaveLength(3);
    expect(new Set(picked).size).toBe(3);
  });

  it('throws when count > arr.length', () => {
    expect(() => pickDistinct([1, 2], 3)).toThrow();
  });

  it('throws when count is negative', () => {
    expect(() => pickDistinct([1, 2, 3], -1)).toThrow();
  });
});

describe('digitRange', () => {
  it('returns [1, 9] for one digit', () => {
    expect(digitRange(1)).toEqual({ min: 1, max: 9 });
  });

  it('returns [10, 99] for two digits', () => {
    expect(digitRange(2)).toEqual({ min: 10, max: 99 });
  });

  it('returns [100, 999] for three digits', () => {
    expect(digitRange(3)).toEqual({ min: 100, max: 999 });
  });

  it('returns [10^(n-1), 10^n - 1] for larger n', () => {
    for (let d = 1; d <= 6; d++) {
      const { min, max } = digitRange(d);
      expect(min).toBe(d === 1 ? 1 : Math.pow(10, d - 1));
      expect(max).toBe(Math.pow(10, d) - 1);
    }
  });

  it('throws on non-positive digits', () => {
    expect(() => digitRange(0)).toThrow();
    expect(() => digitRange(-1)).toThrow();
  });

  it('throws on non-integer digits', () => {
    expect(() => digitRange(1.5)).toThrow();
    expect(() => digitRange(NaN)).toThrow();
  });
});

describe('randomIntegerInDigitRange', () => {
  it('returns integers within the digit range', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomIntegerInDigitRange(2);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(10);
      expect(v).toBeLessThanOrEqual(99);
    }
  });

  it('never returns zero for single-digit operands', () => {
    for (let i = 0; i < 500; i++) {
      const v = randomIntegerInDigitRange(1);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(9);
    }
  });

  it('throws on invalid digits', () => {
    expect(() => randomIntegerInDigitRange(0)).toThrow();
    expect(() => randomIntegerInDigitRange(-2)).toThrow();
  });
});

describe('randomInDigitRange', () => {
  it('respects allowNegative = false', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomInDigitRange(2, {
        allowNegative: false,
        allowDecimal: false,
      });
      expect(v).toBeGreaterThanOrEqual(0);
    }
  });

  it('produces negative values when allowNegative = true', () => {
    let sawNegative = false;
    for (let i = 0; i < 200 && !sawNegative; i++) {
      const v = randomInDigitRange(2, {
        allowNegative: true,
        allowDecimal: false,
      });
      if (v < 0) sawNegative = true;
    }
    expect(sawNegative).toBe(true);
  });

  it('produces integers when allowDecimal = false', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomInDigitRange(2, {
        allowNegative: false,
        allowDecimal: false,
      });
      expect(Number.isInteger(v)).toBe(true);
    }
  });

  it('produces one-decimal-place values when allowDecimal = true', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomInDigitRange(2, {
        allowNegative: false,
        allowDecimal: true,
      });
      const scaled = v * 10;
      expect(Math.abs(scaled - Math.round(scaled))).toBeLessThan(1e-9);
    }
  });

  it('respects digit range for the integer part', () => {
    for (let i = 0; i < 200; i++) {
      const v = randomInDigitRange(3, {
        allowNegative: false,
        allowDecimal: false,
      });
      expect(Math.abs(v)).toBeGreaterThanOrEqual(100);
      expect(Math.abs(v)).toBeLessThanOrEqual(999);
    }
  });

  it('throws on invalid digits', () => {
    expect(() =>
      randomInDigitRange(0, { allowNegative: false, allowDecimal: false }),
    ).toThrow();
  });
});