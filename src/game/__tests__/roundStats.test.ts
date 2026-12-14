import { describe, it, expect } from 'vitest';
import {
  computeRoundStats,
  formatDurationMs,
  formatSuccessRate,
  getPerformanceMessage,
  getPerformanceTier,
  getSuccessRate,
} from '../roundStats';
import type { AnswerResult, RoundStats } from '../types';
import type { RoundState } from '../roundManager';

function makeResult(
  verdict: AnswerResult['verdict'],
  timeMs: number,
): AnswerResult {
  return {
    verdict,
    userAnswer: null,
    correctAnswer: 0,
    timeMs,
  };
}

function makeState(results: AnswerResult[], bestStreak = 0): RoundState {
  return {
    totalQuestions: results.length,
    currentIndex: results.length,
    results,
    streak: 0,
    bestStreak,
    status: 'complete',
  };
}
function makeStats(correct: number, total: number): RoundStats {
  return {
    total,
    correct,
    wrong: 0,
    timeout: 0,
    skip: 0,
    averageCorrectTimeMs: 0,
    bestStreak: 0,
    perQuestion: [],
  };
}

describe('computeRoundStats', () => {
  it('counts verdicts correctly', () => {
    const state = makeState([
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
    expect(stats.perQuestion).toHaveLength(5);
  });

  it('computes averageCorrectTimeMs only from correct answers', () => {
    const state = makeState([
      makeResult('correct', 1000),
      makeResult('correct', 2000),
      makeResult('wrong', 500),
      makeResult('timeout', 999),
    ]);

    const stats = computeRoundStats(state);
    expect(stats.averageCorrectTimeMs).toBe(1500);
  });

  it('returns 0 average when no correct answers exist', () => {
    const state = makeState([
      makeResult('wrong', 1000),
      makeResult('timeout', 2000),
    ]);

    const stats = computeRoundStats(state);
    expect(stats.averageCorrectTimeMs).toBe(0);
  });

  it('passes bestStreak through unchanged', () => {
    const state = makeState([makeResult('correct', 1000)], 3);
    expect(computeRoundStats(state).bestStreak).toBe(3);
  });
});

describe('formatDurationMs', () => {
  it('returns em-dash for non-positive / invalid values', () => {
    expect(formatDurationMs(0)).toBe('—');
    expect(formatDurationMs(-1)).toBe('—');
    expect(formatDurationMs(NaN)).toBe('—');
    expect(formatDurationMs(Infinity)).toBe('—');
  });

  it('formats sub-second durations as ms', () => {
    expect(formatDurationMs(500)).toBe('500ms');
    expect(formatDurationMs(999)).toBe('999ms');
  });

  it('formats durations of one second or more as seconds', () => {
    expect(formatDurationMs(1000)).toBe('1s');
    expect(formatDurationMs(1500)).toBe('1.5s');
    expect(formatDurationMs(1234)).toBe('1.2s');
    expect(formatDurationMs(10000)).toBe('10s');
  });
});

describe('getSuccessRate', () => {
  it('returns correct ratio in [0, 1]', () => {
    expect(getSuccessRate(makeStats(5, 10))).toBe(0.5);
    expect(getSuccessRate(makeStats(10, 10))).toBe(1);
    expect(getSuccessRate(makeStats(0, 10))).toBe(0);
  });

  it('returns 0 for zero or negative totals', () => {
    expect(getSuccessRate(makeStats(0, 0))).toBe(0);
    expect(getSuccessRate(makeStats(0, -1))).toBe(0);
  });
});

describe('formatSuccessRate', () => {
  it('formats success rate as percent', () => {
    expect(formatSuccessRate(makeStats(5, 10))).toBe('50%');
    expect(formatSuccessRate(makeStats(10, 10))).toBe('100%');
    expect(formatSuccessRate(makeStats(0, 10))).toBe('0%');
  });
});

describe('getPerformanceTier', () => {
  function tierFor(correct: number, total: number) {
    return getPerformanceTier(makeStats(correct, total));
  }

  it('classifies boundaries correctly', () => {
    expect(tierFor(10, 10)).toBe('perfect'); // 100%
    expect(tierFor(9, 10)).toBe('perfect'); // 90%
    expect(tierFor(8, 10)).toBe('great'); // 80%
    expect(tierFor(7, 10)).toBe('great'); // 70%
    expect(tierFor(6, 10)).toBe('good'); // 60%
    expect(tierFor(5, 10)).toBe('good'); // 50%
    expect(tierFor(4, 10)).toBe('fair'); // 40%
    expect(tierFor(3, 10)).toBe('fair'); // 30%
    expect(tierFor(2, 10)).toBe('poor'); // 20%
    expect(tierFor(0, 10)).toBe('poor'); // 0%
  });
});

describe('getPerformanceMessage', () => {
  it('returns a non-empty string for every tier', () => {
    const tiers = [
      { correct: 10, total: 10 },
      { correct: 8, total: 10 },
      { correct: 6, total: 10 },
      { correct: 3, total: 10 },
      { correct: 0, total: 10 },
    ];
    for (const { correct, total } of tiers) {
      const msg = getPerformanceMessage(makeStats(correct, total));
      expect(typeof msg).toBe('string');
      expect(msg.length).toBeGreaterThan(0);
    }
  });
});