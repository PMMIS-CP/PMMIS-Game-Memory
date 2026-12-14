import { describe, it, expect } from 'vitest';
import {
  resolveTotalItems,
  createEventIdempotencyGuard,
  type EventIdempotencyGuard,
} from '../useQuestionFlow';
import type { QuestionInPlay } from '../questionBuilder';
import type {
  CalculationQuestion,
  EquationQuestion,
  RecallQuestion,
} from '../types';

function makeCalc(): QuestionInPlay {
  return {
    question: {
      id: 'calc',
      mode: 'calculation',
      displayItems: [1, 2, 3],
      correctAnswer: 6,
      expression: '1 + 2 + 3 = 6',
      operation: 'sum',
      operands: [1, 2, 3],
    } as CalculationQuestion,
    correctValue: 6,
  };
}

function makeRecall(): QuestionInPlay {
  return {
    question: {
      id: 'recall',
      mode: 'recall',
      displayItems: [4, 5, 6, 7],
      correctAnswer: [4, 5, 6, 7],
      expression: '4 , 5 , 6 , 7',
    } as RecallQuestion,
    correctValue: [4, 5, 6, 7],
  };
}

function makeEq(): QuestionInPlay {
  return {
    question: {
      id: 'eq',
      mode: 'equation',
      displayItems: [],
      correctAnswer: 2,
      expression: '1·x + 0 = 2',
      template: 'ax+b=c',
      params: { a: 1, b: 0, c: 2 },
    } as EquationQuestion,
    correctValue: 2,
  };
}

describe('resolveTotalItems', () => {
  it('returns 1 for equation mode (single block)', () => {
    expect(resolveTotalItems(makeEq())).toBe(1);
  });

  it('returns displayItems.length for calculation', () => {
    expect(resolveTotalItems(makeCalc())).toBe(3);
  });

  it('returns displayItems.length for recall', () => {
    expect(resolveTotalItems(makeRecall())).toBe(4);
  });

  it('returns 0 for recall with empty displayItems', () => {
    const empty: QuestionInPlay = {
      question: {
        id: 'empty',
        mode: 'recall',
        displayItems: [],
        correctAnswer: [],
        expression: '',
      } as RecallQuestion,
      correctValue: [],
    };
    expect(resolveTotalItems(empty)).toBe(0);
  });
});

describe('createEventIdempotencyGuard', () => {
  it('allows the first fire of a new key', () => {
    const guard: EventIdempotencyGuard = createEventIdempotencyGuard();
    expect(guard.shouldFire('item-show-0')).toBe(true);
  });

  it('blocks duplicate fires of the same key', () => {
    const guard = createEventIdempotencyGuard();
    expect(guard.shouldFire('item-show-0')).toBe(true);
    expect(guard.shouldFire('item-show-0')).toBe(false);
    expect(guard.shouldFire('item-show-0')).toBe(false);
  });

  it('allows different keys independently', () => {
    const guard = createEventIdempotencyGuard();
    expect(guard.shouldFire('item-show-0')).toBe(true);
    expect(guard.shouldFire('item-show-1')).toBe(true);
    expect(guard.shouldFire('item-hide-0')).toBe(true);
    expect(guard.shouldFire('item-hide-1')).toBe(true);
  });

  it('reset() allows re-firing the same key', () => {
    const guard = createEventIdempotencyGuard();
    guard.shouldFire('key');
    guard.reset();
    expect(guard.shouldFire('key')).toBe(true);
  });

  it('reset() clears all keys', () => {
    const guard = createEventIdempotencyGuard();
    guard.shouldFire('a');
    guard.shouldFire('b');
    guard.shouldFire('c');
    guard.reset();
    expect(guard.shouldFire('a')).toBe(true);
    expect(guard.shouldFire('b')).toBe(true);
    expect(guard.shouldFire('c')).toBe(true);
  });

  it('tracks a growing set of keys', () => {
    const guard = createEventIdempotencyGuard();
    for (let i = 0; i < 100; i++) {
      expect(guard.shouldFire(`key-${i}`)).toBe(true);
    }
    for (let i = 0; i < 100; i++) {
      expect(guard.shouldFire(`key-${i}`)).toBe(false);
    }
  });
});