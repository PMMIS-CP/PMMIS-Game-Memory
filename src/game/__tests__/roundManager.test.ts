import { describe, it, expect } from 'vitest';
import {
  initialRoundState,
  roundReducer,
  computeRoundStats,
  type RoundState,
} from '../roundManager';
import type { AnswerResult } from '../types';

function makeResult(
  verdict: AnswerResult['verdict'],
  timeMs: number,
  userAnswer: number | number[] | null = null,
): AnswerResult {
  return {
    verdict,
    userAnswer,
    correctAnswer: 0,
    timeMs,
  };
}

describe('initialRoundState', () => {
  it('starts inactive with zero counters', () => {
    expect(initialRoundState).toEqual({
      totalQuestions: 0,
      currentIndex: 0,
      results: [],
      streak: 0,
      bestStreak: 0,
      status: 'inactive',
    });
  });
});

describe('roundReducer — START', () => {
  it('initializes a fresh round', () => {
    const next = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 10,
    });
    expect(next).toEqual({
      totalQuestions: 10,
      currentIndex: 0,
      results: [],
      streak: 0,
      bestStreak: 0,
      status: 'active',
    });
  });

  it('resets results from a previous round', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 5,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    const reset = roundReducer(state, {
      type: 'START',
      totalQuestions: 3,
    });
    expect(reset.results).toEqual([]);
    expect(reset.totalQuestions).toBe(3);
    expect(reset.bestStreak).toBe(0);
  });

  it('restarts from a complete round', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 5,
    });
    state = roundReducer(state, { type: 'COMPLETE' });
    expect(state.status).toBe('complete');

    const restarted = roundReducer(state, {
      type: 'START',
      totalQuestions: 2,
    });
    expect(restarted.status).toBe('active');
    expect(restarted.totalQuestions).toBe(2);
  });
});

describe('roundReducer — RECORD_RESULT', () => {
  it('appends the result', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 3,
    });
    const result = makeResult('correct', 1000, 3);
    state = roundReducer(state, { type: 'RECORD_RESULT', result });
    expect(state.results).toHaveLength(1);
    expect(state.results[0]).toBe(result);
  });

  it('increments streak on correct', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 5,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(state.streak).toBe(1);
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(state.streak).toBe(2);
  });

  it('resets streak on non-correct verdicts', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 5,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(state.streak).toBe(2);

    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('wrong', 1000),
    });
    expect(state.streak).toBe(0);
  });

  it('updates bestStreak when current streak exceeds it', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 10,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(state.bestStreak).toBe(3);

    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('wrong', 1000),
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(state.bestStreak).toBe(3);
  });

  it('is a no-op when round is not active', () => {
    const next = roundReducer(initialRoundState, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(next).toBe(initialRoundState);
  });

  it('is a no-op when result already recorded for current index', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 3,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    const before = state;
    const after = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    expect(after).toBe(before);
  });
});

describe('roundReducer — ADVANCE', () => {
  it('increments currentIndex', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 3,
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    expect(state.currentIndex).toBe(1);
    state = roundReducer(state, { type: 'ADVANCE' });
    expect(state.currentIndex).toBe(2);
  });

  it('is a no-op when not active', () => {
    const next = roundReducer(initialRoundState, { type: 'ADVANCE' });
    expect(next).toBe(initialRoundState);
  });

  it('allows recording a new result after ADVANCE', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 3,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('wrong', 500),
    });
    expect(state.results).toHaveLength(2);
  });
});

describe('roundReducer — COMPLETE', () => {
  it('sets status to complete', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 1,
    });
    state = roundReducer(state, { type: 'COMPLETE' });
    expect(state.status).toBe('complete');
  });

  it('preserves results and streaks', () => {
    let state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 1,
    });
    state = roundReducer(state, {
      type: 'RECORD_RESULT',
      result: makeResult('correct', 1000),
    });
    state = roundReducer(state, { type: 'ADVANCE' });
    state = roundReducer(state, { type: 'COMPLETE' });
    expect(state.results).toHaveLength(1);
    expect(state.bestStreak).toBe(1);
  });
});

describe('roundReducer — RESET', () => {
  it('returns to initial state', () => {
    const state = roundReducer(initialRoundState, {
      type: 'START',
      totalQuestions: 5,
    });
    const next = roundReducer(state, { type: 'RESET' });
    expect(next).toEqual(initialRoundState);
  });
});

describe('computeRoundStats', () => {
  function completedState(results: AnswerResult[], bestStreak = 0): RoundState {
    return {
      totalQuestions: results.length,
      currentIndex: results.length,
      results,
      streak: 0,
      bestStreak,
      status: 'complete',
    };
  }

  it('counts each verdict correctly', () => {
    const state = completedState([
      makeResult('correct', 1000),
      makeResult('correct', 2000),
      makeResult('wrong', 3000),
      makeResult('timeout', 4000),
      makeResult('skip', 5000),
    ]);
    const stats = computeRoundStats(state);
    expect(stats.total).toBe(5);
    expect(stats.correct).toBe(2);
    expect(stats.wrong).toBe(1);
    expect(stats.timeout).toBe(1);
    expect(stats.skip).toBe(1);
  });

  it('computes averageCorrectTimeMs from correct answers only', () => {
    const state = completedState([
      makeResult('correct', 1000),
      makeResult('correct', 2000),
      makeResult('wrong', 500),
      makeResult('timeout', 999),
      makeResult('skip', 777),
    ]);
    expect(computeRoundStats(state).averageCorrectTimeMs).toBe(1500);
  });

  it('returns 0 average when no correct answers', () => {
    const state = completedState([
      makeResult('wrong', 1000),
      makeResult('skip', 2000),
    ]);
    expect(computeRoundStats(state).averageCorrectTimeMs).toBe(0);
  });

  it('passes bestStreak through unchanged', () => {
    const state = completedState([makeResult('correct', 1000)], 7);
    expect(computeRoundStats(state).bestStreak).toBe(7);
  });

  it('preserves perQuestion as a copy of results', () => {
    const results = [
      makeResult('correct', 1000),
      makeResult('wrong', 500),
    ];
    const state = completedState(results);
    const stats = computeRoundStats(state);
    expect(stats.perQuestion).toEqual(results);
    expect(stats.perQuestion).not.toBe(results);
  });

  it('uses totalQuestions for total, not results.length', () => {
    const state: RoundState = {
      totalQuestions: 10,
      currentIndex: 2,
      results: [
        makeResult('correct', 1000),
        makeResult('wrong', 500),
      ],
      streak: 0,
      bestStreak: 1,
      status: 'complete',
    };
    const stats = computeRoundStats(state);
    expect(stats.total).toBe(10);
    expect(stats.correct).toBe(1);
    expect(stats.wrong).toBe(1);
  });

  it('returns all-zero stats for an empty round', () => {
    const state = completedState([]);
    const stats = computeRoundStats(state);
    expect(stats.total).toBe(0);
    expect(stats.correct).toBe(0);
    expect(stats.wrong).toBe(0);
    expect(stats.timeout).toBe(0);
    expect(stats.skip).toBe(0);
    expect(stats.averageCorrectTimeMs).toBe(0);
    expect(stats.bestStreak).toBe(0);
    expect(stats.perQuestion).toEqual([]);
  });
});