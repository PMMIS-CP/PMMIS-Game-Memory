import type { RecallQuestion } from '../types';


export function buildRecallDistractors(
  question: RecallQuestion,
  targetIndex: number,
): number[] {
  const items = question.displayItems;
  if (targetIndex < 0 || targetIndex >= items.length) return [];

  const target = items[targetIndex];
  const candidates: number[] = [];
  for (let i = 0; i < items.length; i++) {
    if (i !== targetIndex) candidates.push(items[i]);
  }
  const swapped = swapLastTwoDigits(target);
  if (swapped !== null) candidates.push(swapped);
  candidates.push(target * 10);
  if (Math.abs(target) >= 10) {
    const withoutLast = Math.trunc(Math.abs(target) / 10);
    candidates.push(target < 0 ? -withoutLast : withoutLast);
  }
  candidates.push(target + 1);
  candidates.push(target - 1);
  const maxMagnitude = items.reduce(
    (max, v) => Math.max(max, Math.abs(v)),
    1,
  );
  const random = Math.floor(Math.random() * maxMagnitude) + 1;
  candidates.push(random, -random);

  return candidates;
}


export function swapLastTwoDigits(n: number): number | null {
  if (!Number.isInteger(n)) return null;
  const abs = Math.abs(n);
  if (abs < 10) return null;

  const sign = n < 0 ? -1 : 1;

  if (abs < 100) {
    const tens = Math.floor(abs / 10);
    const ones = abs % 10;
    if (tens === ones) return null;
    return sign * (ones * 10 + tens);
  }

  const rest = Math.floor(abs / 100);
  const tens = Math.floor(abs / 10) % 10;
  const ones = abs % 10;
  if (tens === ones) return null;
  return sign * (rest * 100 + ones * 10 + tens);
}