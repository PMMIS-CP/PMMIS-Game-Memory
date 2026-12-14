import { TOLERANCE } from '../constants';
import { shuffle } from '../utils/random';


export function buildMultipleChoice(
  correct: number,
  candidates: number[],
  count: number = 4,
): { options: number[]; correctIndex: number } {
  const desired = Math.max(2, count);
  const needed = desired - 1;
  const shuffledCandidates = shuffle(candidates);
  const distractors = pickDistinct(shuffledCandidates, correct, needed);
  const fallback = generateFallbackDistractors(correct, distractors, needed);
  for (const f of fallback) {
    if (distractors.length >= needed) break;
    if (isValidDistractor(f, correct, distractors)) {
      distractors.push(f);
    }
  }
  let safety = 0;
  while (distractors.length < needed && safety < 500) {
    safety += 1;
    const magnitude = Math.max(1, Math.floor(Math.abs(correct)));
    const candidate = Math.floor(Math.random() * (magnitude * 2 + 10)) + 1;
    const signed = Math.random() < 0.5 ? -candidate : candidate;
    if (isValidDistractor(signed, correct, distractors)) {
      distractors.push(signed);
    }
  }
  const all = [correct, ...distractors];
  const shuffled = shuffle(all);
  const correctIndex = shuffled.findIndex(
    (v) => Math.abs(v - correct) < TOLERANCE,
  );

  return { options: shuffled, correctIndex };
}


export function pickDistinct(
  candidates: number[],
  exclude: number,
  count: number,
): number[] {
  const result: number[] = [];

  for (const c of candidates) {
    if (result.length >= count) break;
    if (isValidDistractor(c, exclude, result)) {
      result.push(c);
    }
  }

  return result;
}

function isValidDistractor(
  candidate: number,
  correct: number,
  existing: number[],
): boolean {
  if (!Number.isFinite(candidate)) return false;
  if (Math.abs(candidate - correct) < TOLERANCE) return false;
  for (const e of existing) {
    if (Math.abs(e - candidate) < TOLERANCE) return false;
  }
  return true;
}

function generateFallbackDistractors(
  correct: number,
  existing: number[],
  needed: number,
): number[] {
  const result: number[] = [];
  const isIntegerCorrect = Number.isInteger(correct);
  const rounder = isIntegerCorrect
    ? (v: number) => Math.round(v)
    : (v: number) => Math.round(v * 10) / 10;

  const offsets = [1, -1, 2, -2, 3, -3, 5, -5, 10, -10, 20, -20];
  for (const offset of offsets) {
    if (result.length >= needed * 3) break;
    const candidate = rounder(correct + offset);
    if (Math.abs(candidate - correct) < TOLERANCE) continue;
    if (existing.some((e) => Math.abs(e - candidate) < TOLERANCE)) continue;
    if (result.some((e) => Math.abs(e - candidate) < TOLERANCE)) continue;
    result.push(candidate);
  }
  if (!isIntegerCorrect) {
    for (const frac of [0.5, -0.5, 0.25, -0.25]) {
      const candidate = rounder(correct + frac);
      if (Math.abs(candidate - correct) < TOLERANCE) continue;
      if (existing.some((e) => Math.abs(e - candidate) < TOLERANCE)) continue;
      if (result.some((e) => Math.abs(e - candidate) < TOLERANCE)) continue;
      result.push(candidate);
      if (result.length >= needed * 3) break;
    }
  }

  return result;
}