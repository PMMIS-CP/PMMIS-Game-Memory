import { describe, it, expect } from 'vitest';
import {
  formatFeedbackMessage,
  formatCorrectAnswerDisplay,
  formatDisplayExpression,
  needsPerItemFeedback,
} from '../answerFormatter';
import type {
  AnswerVerdict,
  CalculationQuestion,
  EquationQuestion,
  Question,
  RecallQuestion,
} from '../types';

type FormatCorrectDisplay = (q: Question, targetIndex?: number) => string;
type NeedsPerItem = (q: Question, targetIndex?: number) => boolean;
type FormatFeedback = (
  q: Question,
  v: AnswerVerdict,
  targetIndex?: number,
) => string;

const formatDisplay = formatCorrectAnswerDisplay as unknown as FormatCorrectDisplay;
const needsPerItem = needsPerItemFeedback as unknown as NeedsPerItem;
const formatFeedback = formatFeedbackMessage as unknown as FormatFeedback;

const recallSingle: RecallQuestion = {
  id: 'recall-single',
  mode: 'recall',
  displayItems: [5],
  correctAnswer: [5],
  expression: '5',
};

const recallMulti: RecallQuestion = {
  id: 'recall-multi',
  mode: 'recall',
  displayItems: [3, 7, 1],
  correctAnswer: [3, 7, 1],
  expression: '3 , 7 , 1',
};

const calc: CalculationQuestion = {
  id: 'calc',
  mode: 'calculation',
  displayItems: [1, 2],
  correctAnswer: 3,
  expression: '1 + 2 = 3',
  operation: 'sum',
  operands: [1, 2],
};

const eq: EquationQuestion = {
  id: 'eq',
  mode: 'equation',
  displayItems: [],
  correctAnswer: 2,
  expression: '1·x + 0 = 2',
  template: 'ax+b=c',
  params: { a: 1, b: 0, c: 2 },
};

describe('formatFeedbackMessage', () => {
  it('returns the congratulatory message for correct', () => {
    expect(formatFeedback(calc, 'correct')).toBe('آفرین! درست گفتی.');
    expect(formatFeedback(recallMulti, 'correct')).toBe('آفرین! درست گفتی.');
    expect(formatFeedback(eq, 'correct')).toBe('آفرین! درست گفتی.');
  });

  it('returns "ای وای، اشتباه شد. جواب درست: X" for wrong', () => {
    expect(formatFeedback(calc, 'wrong')).toBe('ای وای، اشتباه شد. جواب درست: 3');
  });

  it('returns "وقت تموم شد! جواب درست: X" for timeout', () => {
    expect(formatFeedback(calc, 'timeout')).toBe(
      'وقت تموم شد! جواب درست: 3',
    );
  });

  it('returns "خب، ردش کردیم. جواب درست: X" for skip', () => {
    expect(formatFeedback(calc, 'skip')).toBe('خب، ردش کردیم. جواب درست: 3');
  });

  it('formats the full sequence for recall (typed)', () => {
    expect(formatFeedback(recallMulti, 'wrong')).toBe(
      'ای وای، اشتباه شد. جواب درست: 3 , 7 , 1',
    );
  });

  it('formats the equation answer for equation mode', () => {
    expect(formatFeedback(eq, 'wrong')).toBe('ای وای، اشتباه شد. جواب درست: 2');
  });

  it('uses only the target item when targetIndex is provided', () => {
    expect(formatFeedback(recallMulti, 'wrong', 1)).toBe(
      'ای وای، اشتباه شد. جواب درست: 7',
    );
    expect(formatFeedback(recallMulti, 'wrong', 0)).toBe(
      'ای وای، اشتباه شد. جواب درست: 3',
    );
    expect(formatFeedback(recallMulti, 'wrong', 2)).toBe(
      'ای وای، اشتباه شد. جواب درست: 1',
    );
  });

  it('ignores targetIndex for correct verdict', () => {
    expect(formatFeedback(recallMulti, 'correct', 1)).toBe(
      'آفرین! درست گفتی.',
    );
  });

  it('ignores targetIndex for non-recall questions', () => {
    expect(formatFeedback(calc, 'wrong', 0)).toBe('ای وای، اشتباه شد. جواب درست: 3');
  });
});

describe('formatCorrectAnswerDisplay', () => {
  it('formats recall as comma-joined sequence', () => {
    expect(formatDisplay(recallMulti)).toBe('3 , 7 , 1');
    expect(formatDisplay(recallSingle)).toBe('5');
  });

  it('formats calculation as a single number', () => {
    expect(formatDisplay(calc)).toBe('3');
  });

  it('formats equation as a single number', () => {
    expect(formatDisplay(eq)).toBe('2');
  });

  it('handles decimals', () => {
    const q: CalculationQuestion = {
      ...calc,
      correctAnswer: 1.5,
      expression: '3 ÷ 2 = 1.5',
      operation: 'divide',
      operands: [3, 2],
    };
    expect(formatDisplay(q)).toBe('1.5');
  });

  it('handles negatives', () => {
    const q: CalculationQuestion = {
      ...calc,
      correctAnswer: -3,
      expression: '5 − 8 = -3',
      operation: 'subtract',
      operands: [5, 8],
    };
    expect(formatDisplay(q)).toBe('-3');
  });

  it('returns only the target item when targetIndex is provided', () => {
    expect(formatDisplay(recallMulti, 0)).toBe('3');
    expect(formatDisplay(recallMulti, 1)).toBe('7');
    expect(formatDisplay(recallMulti, 2)).toBe('1');
  });

  it('ignores targetIndex for non-recall questions', () => {
    expect(formatDisplay(calc, 0)).toBe('3');
    expect(formatDisplay(eq, 0)).toBe('2');
  });

  it('handles negative target items', () => {
    const q: RecallQuestion = {
      ...recallMulti,
      displayItems: [-1, 2, -3],
      correctAnswer: [-1, 2, -3],
      expression: '-1 , 2 , -3',
    };
    expect(formatDisplay(q, 0)).toBe('-1');
    expect(formatDisplay(q, 2)).toBe('-3');
  });
});

describe('formatDisplayExpression', () => {
  it('returns the calculation expression', () => {
    expect(formatDisplayExpression(calc)).toBe('1 + 2 = 3');
  });

  it('returns the equation with x substituted', () => {
    const result = formatDisplayExpression(eq);
    expect(result).toContain('1');
    expect(result).toContain('2');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns the joined sequence for recall', () => {
    expect(formatDisplayExpression(recallMulti)).toBe('3 , 7 , 1');
  });

  it('handles single-item recall', () => {
    expect(formatDisplayExpression(recallSingle)).toBe('5');
  });
});

describe('needsPerItemFeedback', () => {
  it('returns true for multi-item recall', () => {
    expect(needsPerItem(recallMulti)).toBe(true);
  });

  it('returns false for single-item recall', () => {
    expect(needsPerItem(recallSingle)).toBe(false);
  });

  it('returns false for calculation', () => {
    expect(needsPerItem(calc)).toBe(false);
  });

  it('returns false for equation', () => {
    expect(needsPerItem(eq)).toBe(false);
  });

  it('returns false for multi-item recall when targetIndex is provided (MC mode)', () => {
    expect(needsPerItem(recallMulti, 0)).toBe(false);
    expect(needsPerItem(recallMulti, 1)).toBe(false);
    expect(needsPerItem(recallMulti, 2)).toBe(false);
  });

  it('returns false for single-item recall even with targetIndex', () => {
    expect(needsPerItem(recallSingle, 0)).toBe(false);
  });

  it('ignores targetIndex for calculation and equation', () => {
    expect(needsPerItem(calc, 0)).toBe(false);
    expect(needsPerItem(eq, 0)).toBe(false);
  });
});