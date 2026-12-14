import { describe, it, expect } from 'vitest';
import {
  operandRange,
  randomIntRng,
  decomposeIntoSum,
  decomposeIntoProduct,
  findDivisorsInRange,
} from '../engines/decomposition';


function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('operandRange', () => {
  it('returns [1, 9] for one digit', () => {
    expect(operandRange(1)).toEqual({ min: 1, max: 9 });
  });

  it('returns [10, 99] for two digits', () => {
    expect(operandRange(2)).toEqual({ min: 10, max: 99 });
  });

  it('returns [100, 999] for three digits', () => {
    expect(operandRange(3)).toEqual({ min: 100, max: 999 });
  });

  it('returns [10^(n-1), 10^n - 1] for larger n', () => {
    for (let d = 2; d <= 6; d++) {
      const { min, max } = operandRange(d);
      expect(min).toBe(Math.pow(10, d - 1));
      expect(max).toBe(Math.pow(10, d) - 1);
    }
  });

  it('throws on non-positive digits', () => {
    expect(() => operandRange(0)).toThrow();
    expect(() => operandRange(-1)).toThrow();
  });

  it('throws on non-integer digits', () => {
    expect(() => operandRange(1.5)).toThrow();
    expect(() => operandRange(NaN)).toThrow();
  });
});

describe('randomIntRng', () => {
  it('uses the provided rng', () => {
    const rng = seededRng(42);
    for (let i = 0; i < 100; i++) {
      const v = randomIntRng(rng, 1, 10);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(10);
    }
  });

  it('returns the only possible value when min === max', () => {
    const rng = () => 0.5;
    expect(randomIntRng(rng, 7, 7)).toBe(7);
  });

  it('ceils min and floors max', () => {
    const rng = () => 0.999;
    expect(randomIntRng(rng, 1.9, 5.1)).toBeLessThanOrEqual(5);
    expect(randomIntRng(rng, 1.9, 5.1)).toBeGreaterThanOrEqual(2);
  });

  it('throws on empty range', () => {
    const rng = () => 0.5;
    expect(() => randomIntRng(rng, 10, 1)).toThrow();
    expect(() => randomIntRng(rng, 1.9, 1.1)).toThrow();
  });

  it('throws on non-finite bounds', () => {
    const rng = () => 0.5;
    expect(() => randomIntRng(rng, NaN, 5)).toThrow();
    expect(() => randomIntRng(rng, 1, Infinity)).toThrow();
  });

  it('returns min when rng returns 0', () => {
    const rng = () => 0;
    expect(randomIntRng(rng, 3, 7)).toBe(3);
  });

  it('returns max when rng returns 0.999...', () => {
    const rng = () => 0.999999;
    expect(randomIntRng(rng, 3, 7)).toBe(7);
  });
});

describe('decomposeIntoSum', () => {
  it('decomposes target into count numbers in [minEach, maxEach]', () => {
    const rng = seededRng(1);
    for (let i = 0; i < 200; i++) {
      const target = randomIntRng(rng, 10, 27);
      const result = decomposeIntoSum(target, 3, 1, 9, rng);
      expect(result).not.toBeNull();
      if (!result) continue;
      expect(result).toHaveLength(3);
      expect(result.reduce((a, b) => a + b, 0)).toBe(target);
      for (const v of result) {
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(9);
      }
    }
  });

  it('returns all minEach when target = count * minEach', () => {
    const rng = seededRng(2);
    const result = decomposeIntoSum(3, 3, 1, 9, rng);
    expect(result).toEqual([1, 1, 1]);
  });

  it('returns all maxEach when target = count * maxEach', () => {
    const rng = seededRng(3);
    const result = decomposeIntoSum(27, 3, 1, 9, rng);
    expect(result).toEqual([9, 9, 9]);
  });

  it('returns null when target < count * minEach', () => {
    const rng = seededRng(4);
    expect(decomposeIntoSum(2, 3, 1, 9, rng)).toBeNull();
  });

  it('returns null when target > count * maxEach', () => {
    const rng = seededRng(5);
    expect(decomposeIntoSum(30, 3, 1, 9, rng)).toBeNull();
  });

  it('returns null for non-integer target', () => {
    const rng = seededRng(6);
    expect(decomposeIntoSum(5.5, 2, 1, 9, rng)).toBeNull();
  });

  it('returns null for count < 1', () => {
    const rng = seededRng(7);
    expect(decomposeIntoSum(5, 0, 1, 9, rng)).toBeNull();
    expect(decomposeIntoSum(5, -1, 1, 9, rng)).toBeNull();
  });

  it('handles count = 1', () => {
    const rng = seededRng(8);
    expect(decomposeIntoSum(5, 1, 1, 9, rng)).toEqual([5]);
    expect(decomposeIntoSum(15, 1, 1, 9, rng)).toBeNull();
  });

  it('respects tight ranges', () => {
    const rng = seededRng(9);
    for (let i = 0; i < 100; i++) {
      const result = decomposeIntoSum(15, 3, 5, 5, rng);
      expect(result).toEqual([5, 5, 5]);
    }
  });

  it('produces valid decompositions across many random targets', () => {
    const rng = seededRng(123);
    for (let i = 0; i < 500; i++) {
      const target = randomIntRng(rng, 20, 200);
      const result = decomposeIntoSum(target, 5, 1, 99, rng);
      expect(result).not.toBeNull();
      if (!result) continue;
      expect(result.reduce((a, b) => a + b, 0)).toBe(target);
      for (const v of result) {
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(99);
      }
    }
  });
});

describe('decomposeIntoProduct', () => {
  it('decomposes target into count factors in [minEach, maxEach]', () => {
    const rng = seededRng(10);
    const result = decomposeIntoProduct(24, 3, 2, 4, rng);
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result).toHaveLength(3);
    expect(result.reduce((a, b) => a * b, 1)).toBe(24);
    for (const v of result) {
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(4);
    }
  });

  it('handles count = 1', () => {
    const rng = seededRng(11);
    expect(decomposeIntoProduct(7, 1, 1, 9, rng)).toEqual([7]);
    expect(decomposeIntoProduct(15, 1, 1, 9, rng)).toBeNull();
  });

  it('handles target = 1 with count > 1 (factor of all 1s)', () => {
    const rng = seededRng(12);
    expect(decomposeIntoProduct(1, 3, 1, 9, rng)).toEqual([1, 1, 1]);
    expect(decomposeIntoProduct(1, 2, 2, 9, rng)).toBeNull();
  });

  it('returns null for prime target with count > 1 and minEach > 1', () => {
    const rng = seededRng(13);
    expect(decomposeIntoProduct(7, 2, 2, 9, rng)).toBeNull();
  });

  it('decomposes prime target with count > 1 if minEach = 1', () => {
    const rng = seededRng(14);
    const result = decomposeIntoProduct(7, 3, 1, 9, rng);
    expect(result).not.toBeNull();
    if (!result) return;
    expect(result.reduce((a, b) => a * b, 1)).toBe(7);
    expect(result.filter((v) => v === 1).length).toBeGreaterThanOrEqual(2);
  });

  it('returns null for non-integer target', () => {
    const rng = seededRng(15);
    expect(decomposeIntoProduct(5.5, 2, 1, 9, rng)).toBeNull();
  });

  it('returns null for target < 1', () => {
    const rng = seededRng(16);
    expect(decomposeIntoProduct(0, 2, 1, 9, rng)).toBeNull();
    expect(decomposeIntoProduct(-3, 2, 1, 9, rng)).toBeNull();
  });

  it('returns null when minEach^count > target', () => {
    const rng = seededRng(17);
    expect(decomposeIntoProduct(10, 4, 2, 9, rng)).toBeNull();
  });

  it('returns null when maxEach^count < target', () => {
    const rng = seededRng(18);
    expect(decomposeIntoProduct(10, 2, 1, 3, rng)).toBeNull();
  });

  it('produces valid decompositions across many random targets', () => {
    const rng = seededRng(456);
    for (let i = 0; i < 200; i++) {
      const result = decomposeIntoProduct(360, 3, 2, 9, rng);
      expect(result).not.toBeNull();
      if (!result) continue;
      expect(result.reduce((a, b) => a * b, 1)).toBe(360);
      for (const v of result) {
        expect(v).toBeGreaterThanOrEqual(2);
        expect(v).toBeLessThanOrEqual(9);
      }
    }
  });
});

describe('findDivisorsInRange', () => {
  it('finds divisors in [lo, hi]', () => {
    const result = findDivisorsInRange(12, 2, 6);
    expect(result.sort((a, b) => a - b)).toEqual([2, 3, 4, 6]);
  });

  it('returns all divisors when range covers all', () => {
    const result = findDivisorsInRange(12, 1, 12);
    expect(result.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 6, 12]);
  });

  it('returns empty for prime with narrow range', () => {
    expect(findDivisorsInRange(7, 2, 6)).toEqual([]);
  });

  it('returns the number itself for prime in wide range', () => {
    const result = findDivisorsInRange(7, 1, 10);
    expect(result.sort((a, b) => a - b)).toEqual([1, 7]);
  });

  it('includes the number when it is a perfect square', () => {
    const result = findDivisorsInRange(16, 1, 16);
    expect(result).toContain(4);
    expect(result.filter((v) => v === 4)).toHaveLength(1);
  });

  it('returns empty for n < 1', () => {
    expect(findDivisorsInRange(0, 1, 10)).toEqual([]);
    expect(findDivisorsInRange(-5, 1, 10)).toEqual([]);
  });

  it('returns empty for non-integer n', () => {
    expect(findDivisorsInRange(7.5, 1, 10)).toEqual([]);
  });

  it('handles empty range', () => {
    expect(findDivisorsInRange(12, 100, 200)).toEqual([]);
  });
});