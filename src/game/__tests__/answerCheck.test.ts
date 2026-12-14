import { describe, it, expect } from 'vitest';
import {
  checkMultipleChoiceAnswer,
  checkRecallAnswer,
  checkSingleAnswer,
} from '../answerCheck';
import { TOLERANCE } from '../constants';

describe('checkSingleAnswer', () => {
  it('returns true for exact match', () => {
    expect(checkSingleAnswer(1, 1)).toBe(true);
    expect(checkSingleAnswer(0, 0)).toBe(true);
    expect(checkSingleAnswer(-3, -3)).toBe(true);
  });

  it('accepts differences within tolerance', () => {
    expect(checkSingleAnswer(1, 1 + TOLERANCE / 2)).toBe(true);
    expect(checkSingleAnswer(0.1 + 0.2, 0.3)).toBe(true);
  });

  it('rejects differences beyond tolerance', () => {
    expect(checkSingleAnswer(1, 1 + TOLERANCE * 10)).toBe(false);
    expect(checkSingleAnswer(1, 2)).toBe(false);
  });

  it('rejects null user answer', () => {
    expect(checkSingleAnswer(null, 1)).toBe(false);
  });

  it('rejects non-finite values', () => {
    expect(checkSingleAnswer(NaN, 1)).toBe(false);
    expect(checkSingleAnswer(1, NaN)).toBe(false);
    expect(checkSingleAnswer(Infinity, 1)).toBe(false);
  });
});

describe('checkRecallAnswer', () => {
  it('returns correct=true for exact match', () => {
    const result = checkRecallAnswer([1, 2, 3], [1, 2, 3]);
    expect(result.correct).toBe(true);
    expect(result.perItem).toHaveLength(3);
    for (const item of result.perItem) {
      expect(item.correct).toBe(true);
    }
  });

  it('flags individual mismatches', () => {
    const result = checkRecallAnswer([1, 2, 5], [1, 2, 3]);
    expect(result.correct).toBe(false);
    expect(result.perItem[0].correct).toBe(true);
    expect(result.perItem[1].correct).toBe(true);
    expect(result.perItem[2].correct).toBe(false);
    expect(result.perItem[2].expected).toBe(3);
    expect(result.perItem[2].user).toBe(5);
  });

  it('handles shorter user answer', () => {
    const result = checkRecallAnswer([1, 2], [1, 2, 3]);
    expect(result.correct).toBe(false);
    expect(result.perItem).toHaveLength(3);
    expect(result.perItem[2].user).toBeNull();
    expect(result.perItem[2].correct).toBe(false);
    expect(result.perItem[2].expected).toBe(3);
  });

  it('handles longer user answer', () => {
    const result = checkRecallAnswer([1, 2, 3, 4], [1, 2, 3]);
    expect(result.correct).toBe(false);
    expect(result.perItem).toHaveLength(4);
    expect(result.perItem[3].correct).toBe(false);
    expect(Number.isNaN(result.perItem[3].expected)).toBe(true);
    expect(result.perItem[3].user).toBe(4);
  });

  it('treats null user item as wrong', () => {
    const result = checkRecallAnswer([1, null, 3], [1, 2, 3]);
    expect(result.correct).toBe(false);
    expect(result.perItem[1].correct).toBe(false);
  });

  it('handles empty arrays', () => {
    const result = checkRecallAnswer([], []);
    expect(result.correct).toBe(true);
    expect(result.perItem).toHaveLength(0);
  });
});

describe('checkMultipleChoiceAnswer', () => {
  it('delegates to checkSingleAnswer', () => {
    expect(checkMultipleChoiceAnswer(5, 5)).toBe(true);
    expect(checkMultipleChoiceAnswer(5, 3)).toBe(false);
    expect(checkMultipleChoiceAnswer(null, 5)).toBe(false);
  });
});