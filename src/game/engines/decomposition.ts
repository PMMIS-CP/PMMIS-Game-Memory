

export type Rng = () => number;


export function operandRange(operandDigits: number): { min: number; max: number } {
  if (!Number.isInteger(operandDigits) || operandDigits < 1) {
    throw new Error(`operandRange: invalid digits ${operandDigits}`);
  }
  if (operandDigits === 1) return { min: 1, max: 9 };
  const min = Math.pow(10, operandDigits - 1);
  const max = Math.pow(10, operandDigits) - 1;
  return { min, max };
}


export function randomIntRng(rng: Rng, min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new Error(`randomIntRng: invalid range [${min}, ${max}]`);
  }
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (lo > hi) throw new Error(`randomIntRng: empty range [${lo}, ${hi}]`);
  return Math.floor(rng() * (hi - lo + 1)) + lo;
}


export function decomposeIntoSum(
  target: number,
  count: number,
  minEach: number,
  maxEach: number,
  rng: Rng,
): number[] | null {
  if (count < 1) return null;
  if (!Number.isInteger(target)) return null;
  if (target < count * minEach) return null;
  if (target > count * maxEach) return null;

  const result: number[] = [];
  let remaining = target;

  for (let i = 0; i < count - 1; i++) {
    const slotsLeft = count - i - 1;
    const lo = Math.max(minEach, remaining - slotsLeft * maxEach);
    const hi = Math.min(maxEach, remaining - slotsLeft * minEach);
    if (lo > hi) return null;

    const pick = randomIntRng(rng, lo, hi);
    result.push(pick);
    remaining -= pick;
  }

  if (remaining < minEach || remaining > maxEach) return null;
  result.push(remaining);
  return result;
}


export function decomposeIntoProduct(
  target: number,
  count: number,
  minEach: number,
  maxEach: number,
  rng: Rng,
): number[] | null {
  if (count < 1) return null;
  if (!Number.isInteger(target) || target < 1) return null;
  if (Math.pow(minEach, count) > target) return null;
  if (Math.pow(maxEach, count) < target) return null;

  if (count === 1) {
    return target >= minEach && target <= maxEach ? [target] : null;
  }

  const maxAttempts = 60;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const result = tryProductDecompose(target, count, minEach, maxEach, rng);
    if (result) return result;
  }
  return null;
}

function tryProductDecompose(
  target: number,
  count: number,
  minEach: number,
  maxEach: number,
  rng: Rng,
): number[] | null {
  const factors: number[] = [];
  let remaining = target;

  for (let i = 0; i < count - 1; i++) {
    const slotsLeft = count - i - 1;
    const minNeeded = Math.pow(minEach, slotsLeft);
    const maxAllowed = Math.pow(maxEach, slotsLeft);

    const lo = Math.max(minEach, Math.ceil(remaining / maxAllowed));
    const hi = Math.min(maxEach, Math.floor(remaining / minNeeded));
    if (lo > hi) return null;

    const divisors = findDivisorsInRange(remaining, lo, hi);
    if (divisors.length === 0) return null;

    const pick = divisors[randomIntRng(rng, 0, divisors.length - 1)];
    factors.push(pick);
    remaining = remaining / pick;
    if (!Number.isInteger(remaining)) return null;
  }

  if (remaining < minEach || remaining > maxEach) return null;
  factors.push(remaining);
  return factors;
}


export function findDivisorsInRange(n: number, lo: number, hi: number): number[] {
  if (!Number.isInteger(n) || n < 1) return [];
  const divisors: number[] = [];
  const sqrt = Math.floor(Math.sqrt(n));

  for (let d = 1; d <= sqrt; d++) {
    if (n % d !== 0) continue;
    if (d >= lo && d <= hi) divisors.push(d);
    const other = n / d;
    if (other !== d && other >= lo && other <= hi) divisors.push(other);
  }
  return divisors;
}