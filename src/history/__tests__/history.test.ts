import { describe, expect, it } from 'vitest';
import {
  accuracySeries,
  bestPerMode,
  computeDailyStreak,
  createRoundRecord,
  roundAccuracy,
  summarizeHistory,
  verdictBreakdown,
} from '../history';
import type { RoundRecord } from '../../data/schemas';
import type { GameMode, RoundStats } from '../../game/types';
import { DEFAULT_SETTINGS } from '../../game/constants';

function makeStats(overrides: Partial<RoundStats> = {}): RoundStats {
  const total = overrides.total ?? 10;
  return {
    total,
    correct: overrides.correct ?? 6,
    wrong: overrides.wrong ?? 3,
    timeout: overrides.timeout ?? 1,
    skip: overrides.skip ?? 0,
    averageCorrectTimeMs: overrides.averageCorrectTimeMs ?? 1200,
    bestStreak: overrides.bestStreak ?? 4,
    perQuestion: overrides.perQuestion ?? [],
    endedEarly: overrides.endedEarly,
  };
}

function makeRecord(
  id: string,
  mode: GameMode,
  finishedAt: string,
  stats: Partial<RoundStats> = {},
): RoundRecord {
  const fullStats = makeStats(stats);
  return {
    id,
    mode,
    preset: 'normal',
    startedAt: finishedAt,
    finishedAt,
    durationMs: 60_000,
    score: Math.round((fullStats.correct / Math.max(1, fullStats.total)) * 100),
    stats: fullStats,
    settingsSummary: {
      roundQuestionCount: fullStats.total,
      answerTimeLimit: 10_000,
      answerMode: 'type',
      displayDuration: 1000,
    },
  };
}

describe('roundAccuracy', () => {
  it('computes a rounded percentage', () => {
    expect(roundAccuracy(makeStats({ correct: 2, total: 3 }))).toBe(67);
    expect(roundAccuracy(makeStats({ correct: 0, total: 0 }))).toBe(0);
  });
});

describe('summarizeHistory', () => {
  const now = new Date('2026-12-13T12:00:00.000Z');
  const rounds = [
    makeRecord('a', 'calculation', '2026-12-13T10:00:00.000Z', {
      correct: 8,
      total: 10,
      bestStreak: 5,
      averageCorrectTimeMs: 1000,
    }),
    makeRecord('b', 'recall', '2026-12-12T10:00:00.000Z', {
      correct: 4,
      total: 10,
      bestStreak: 3,
      averageCorrectTimeMs: 2000,
    }),
  ];

  it('aggregates totals, accuracy and best streak', () => {
    const summary = summarizeHistory(rounds, now);
    expect(summary.totalRounds).toBe(2);
    expect(summary.totalQuestions).toBe(20);
    expect(summary.totalCorrect).toBe(12);
    expect(summary.accuracy).toBe(60);
    expect(summary.bestStreak).toBe(5);
    expect(summary.playedToday).toBe(true);
    expect(summary.dailyStreak).toBe(2);
  });

  it('computes weighted average time across correct answers', () => {
    const summary = summarizeHistory(rounds, now);
    expect(summary.averageTimeMs).toBe(1333);
  });

  it('fills per-mode stats', () => {
    const summary = summarizeHistory(rounds, now);
    expect(summary.perMode.calculation.accuracy).toBe(80);
    expect(summary.perMode.recall.accuracy).toBe(40);
    expect(summary.perMode.equation.rounds).toBe(0);
  });

  it('handles empty history', () => {
    const summary = summarizeHistory([], now);
    expect(summary.totalRounds).toBe(0);
    expect(summary.accuracy).toBe(0);
    expect(summary.dailyStreak).toBe(0);
  });
});

describe('computeDailyStreak', () => {
  const now = new Date('2026-12-13T12:00:00.000Z');

  it('counts consecutive days including today', () => {
    const rounds = [
      makeRecord('1', 'recall', '2026-12-13T08:00:00.000Z'),
      makeRecord('2', 'recall', '2026-12-12T08:00:00.000Z'),
      makeRecord('3', 'recall', '2026-12-11T08:00:00.000Z'),
    ];
    expect(computeDailyStreak(rounds, now)).toBe(3);
  });

  it('continues the streak when today has no round but yesterday does', () => {
    const rounds = [
      makeRecord('1', 'recall', '2026-12-12T08:00:00.000Z'),
      makeRecord('2', 'recall', '2026-12-11T08:00:00.000Z'),
    ];
    expect(computeDailyStreak(rounds, now)).toBe(2);
  });

  it('breaks on gaps', () => {
    const rounds = [
      makeRecord('1', 'recall', '2026-12-13T08:00:00.000Z'),
      makeRecord('2', 'recall', '2026-12-11T08:00:00.000Z'),
    ];
    expect(computeDailyStreak(rounds, now)).toBe(1);
  });
});

describe('accuracySeries', () => {
  it('returns chronological slices with labels', () => {
    const rounds = [
      makeRecord('new', 'recall', '2026-12-13T08:00:00.000Z', {
        correct: 9,
        total: 10,
      }),
      makeRecord('old', 'recall', '2026-12-12T08:00:00.000Z', {
        correct: 1,
        total: 10,
      }),
    ];
    const series = accuracySeries(rounds, 10);
    expect(series.map((point) => point.id)).toEqual(['old', 'new']);
    expect(series[0]?.accuracy).toBe(10);
    expect(series[1]?.label).toBe('#2');
  });

  it('limits the number of points', () => {
    const rounds = Array.from({ length: 5 }, (_, index) =>
      makeRecord(`${index}`, 'recall', `2026-12-0${index + 1}T08:00:00.000Z`),
    );
    expect(accuracySeries(rounds, 3)).toHaveLength(3);
  });
});

describe('verdictBreakdown', () => {
  it('computes counts and percentages', () => {
    const slices = verdictBreakdown([
      makeRecord('a', 'recall', '2026-12-13T08:00:00.000Z', {
        correct: 5,
        wrong: 3,
        timeout: 1,
        skip: 1,
        total: 10,
      }),
    ]);
    expect(slices).toHaveLength(4);
    expect(slices[0]?.percent).toBe(50);
    expect(slices[1]?.percent).toBe(30);
    expect(slices.reduce((sum, slice) => sum + slice.count, 0)).toBe(10);
  });

  it('does not divide by zero for empty history', () => {
    const slices = verdictBreakdown([]);
    expect(slices.every((slice) => slice.percent === 0)).toBe(true);
  });
});

describe('bestPerMode', () => {
  it('keeps the highest score per mode', () => {
    const rounds = [
      makeRecord('a', 'recall', '2026-12-13T08:00:00.000Z', {
        correct: 5,
        total: 10,
      }),
      makeRecord('b', 'recall', '2026-12-12T08:00:00.000Z', {
        correct: 9,
        total: 10,
      }),
      makeRecord('c', 'equation', '2026-12-11T08:00:00.000Z', {
        correct: 1,
        total: 10,
      }),
    ];
    const best = bestPerMode(rounds);
    expect(best.recall?.score).toBe(90);
    expect(best.equation?.score).toBe(10);
    expect(best.calculation).toBeNull();
  });
});

describe('createRoundRecord', () => {
  it('snapshots settings and stats', () => {
    const stats = makeStats({ total: 4, correct: 3, perQuestion: [] });
    const record = createRoundRecord({
      id: 'id-1',
      settings: DEFAULT_SETTINGS,
      stats,
      startedAt: '2026-12-13T10:00:00.000Z',
      finishedAt: '2026-12-13T10:02:00.000Z',
      durationMs: 120_000,
    });
    expect(record.id).toBe('id-1');
    expect(record.mode).toBe(DEFAULT_SETTINGS.mode);
    expect(record.score).toBe(75);
    expect(record.settingsSummary.roundQuestionCount).toBe(
      DEFAULT_SETTINGS.common.roundQuestionCount,
    );
    expect(record.durationMs).toBe(120_000);
  });

  it('keeps the endedEarly flag', () => {
    const record = createRoundRecord({
      id: 'id-2',
      settings: DEFAULT_SETTINGS,
      stats: makeStats({ endedEarly: true, total: 3 }),
      startedAt: '2026-12-13T10:00:00.000Z',
      finishedAt: '2026-12-13T10:02:00.000Z',
      durationMs: 1,
    });
    expect(record.stats.endedEarly).toBe(true);
  });
});
