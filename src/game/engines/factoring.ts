


export function primeFactorize(n: number): number[] {
  if (!Number.isInteger(n)) {
    throw new Error(`primeFactorize: expected integer, got ${n}`);
  }
  if (n < 2) return [];

  const factors: number[] = [];
  let remaining = n;

  while (remaining % 2 === 0) {
    factors.push(2);
    remaining /= 2;
  }

  for (let d = 3; d * d <= remaining; d += 2) {
    while (remaining % d === 0) {
      factors.push(d);
      remaining /= d;
    }
  }

  if (remaining > 1) factors.push(remaining);
  return factors;
}


export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}


export function smallestPrimeFactor(n: number): number | null {
  if (!Number.isInteger(n) || n < 2) return null;
  if (n % 2 === 0) return 2;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return d;
  }
  return n;
}


export function totalPrimeFactorCount(n: number): number {
  return primeFactorize(n).length;
}