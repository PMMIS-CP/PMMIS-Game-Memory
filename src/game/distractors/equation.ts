import type { EquationQuestion } from '../types';


export function buildEquationDistractors(
  question: EquationQuestion,
): number[] {
  const { template, params, correctAnswer: x } = question;

  const raw =
    template === 'ax+b=c'
      ? axPlusBDistractors(x, params)
      : xPlusXMinusADistractors(x, params);

  return raw
    .map(roundIfNeeded)
    .filter((v) => Number.isFinite(v));
}

function axPlusBDistractors(
  x: number,
  params: Record<string, number>,
): number[] {
  const { a, b, c } = params;
  const result: number[] = [];

  if (typeof a !== 'number' || typeof b !== 'number' || typeof c !== 'number') {
    return [x + 1, x - 1, -x, x + 10, x - 10];
  }

  if (a !== 0) {
    result.push((c + b) / a);
    result.push((b - c) / a);
  }
  result.push(c - b);
  result.push(c - b - a);
  result.push(-x);
  result.push(x + 1, x - 1, x + 10);

  return result;
}

function xPlusXMinusADistractors(
  x: number,
  params: Record<string, number>,
): number[] {
  const { a, b } = params;
  const result: number[] = [];

  if (typeof a !== 'number' || typeof b !== 'number') {
    return [x + 1, x - 1, -x, x + 10, x - 10];
  }

  result.push(b + a);
  result.push(b - a);
  result.push(b / 2);
  result.push(-x);
  result.push(x + 1, x - 1, x + 10);

  return result;
}

function roundIfNeeded(n: number): number {
  if (!Number.isFinite(n)) return n;
  if (Number.isInteger(n)) return n;
  return Math.round(n * 1e10) / 1e10;
}