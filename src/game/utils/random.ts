import type { NumericOptions } from '../types';



export function randomInt(min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new Error(`randomInt: invalid range [${min}, ${max}]`);
  }
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (lo > hi) {
    throw new Error(`randomInt: no integer available in [${min}, ${max}]`);
  }
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

export function randomFloat(min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new Error(`randomFloat: invalid range [${min}, ${max}]`);
  }
  if (min === max) return min;
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return Math.random() * (hi - lo) + lo;
}

export function pickRandom<T>(arr: readonly T[]): T {
  if (arr.length === 0) {
    throw new Error('pickRandom: empty array');
  }
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const result = arr.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function pickDistinct<T>(arr: readonly T[], count: number): T[] {
  if (count < 0) throw new Error(`pickDistinct: negative count ${count}`);
  if (count > arr.length) {
    throw new Error(
      `pickDistinct: cannot pick ${count} from array of ${arr.length}`,
    );
  }
  return shuffle(arr).slice(0, count);
}


export function digitRange(digits: number): { min: number; max: number } {
  if (!Number.isInteger(digits) || digits < 1) {
    throw new Error(`digitRange: digits must be integer >= 1, got ${digits}`);
  }
  const min = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return { min, max };
}


export function randomIntegerInDigitRange(digits: number): number {
  const { min, max } = digitRange(digits);
  return randomInt(min, max);
}


export function randomInDigitRange(
  digits: number,
  opts: NumericOptions,
): number {
  const integer = randomIntegerInDigitRange(digits);

  const signed = opts.allowNegative && Math.random() < 0.5 ? -integer : integer;

  if (!opts.allowDecimal) {
    return signed;
  }

  const decimalFraction = randomInt(1, 9) / 10;
  const magnitude = Math.abs(signed) + decimalFraction;
  return signed < 0 ? -magnitude : magnitude;
}