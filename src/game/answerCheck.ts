import { TOLERANCE } from './constants';
import type { PerItemFeedback } from './types';




export function checkSingleAnswer(
  user: number | null,
  correct: number,
): boolean {
  if (user === null) return false;
  if (!Number.isFinite(user) || !Number.isFinite(correct)) return false;
  return Math.abs(user - correct) < TOLERANCE;
}

export type RecallCheckResult = {
  correct: boolean;
  perItem: PerItemFeedback[];
};


export function checkRecallAnswer(
  user: ReadonlyArray<number | null>,
  correct: readonly number[],
): RecallCheckResult {
  const length = Math.max(correct.length, user.length);
  const perItem: PerItemFeedback[] = [];
  let allCorrect = true;

  for (let i = 0; i < length; i++) {
    const expected = i < correct.length ? correct[i] : NaN;
    const actual = i < user.length ? user[i] : null;

    const itemCorrect =
      actual !== null &&
      Number.isFinite(expected) &&
      Math.abs(actual - expected) < TOLERANCE;

    if (!itemCorrect) allCorrect = false;

    perItem.push({
      expected,
      user: actual,
      correct: itemCorrect,
    });
  }

  return { correct: allCorrect, perItem };
}


export function checkMultipleChoiceAnswer(
  selectedValue: number | null,
  correct: number,
): boolean {
  return checkSingleAnswer(selectedValue, correct);
}