
import type { GameSettings, GameMode, RoundStats } from '../game/types';
import { GAME_MODES } from '../game/constants';
import type { HistoryData, RoundRecord } from '../data/schemas';

export type ModeStats = {
  rounds: number;
  questions: number;
  accuracy: number;
  bestStreak: number;
  bestScore: number;
  averageTimeMs: number;
};

export type HistorySummary = {
  totalRounds: number;
  totalQuestions: number;
  totalCorrect: number;
  accuracy: number;
  bestStreak: number;
  averageTimeMs: number;
  playedToday: boolean;
  dailyStreak: number;
  perMode: Record<GameMode, ModeStats>;
};

export type AccuracyPoint = {
  id: string;
  index: number;
  label: string;
  accuracy: number;
  correct: number;
  total: number;
  mode: GameMode;
  finishedAt: string;
};

export type VerdictSlice = {
  verdict: 'correct' | 'wrong' | 'timeout' | 'skip';
  label: string;
  count: number;
  percent: number;
  color: string;
};

const EMPTY_MODE: ModeStats = {
  rounds: 0,
  questions: 0,
  accuracy: 0,
  bestStreak: 0,
  bestScore: 0,
  averageTimeMs: 0,
};

export const VERDICT_LABELS: Record<
  'correct' | 'wrong' | 'timeout' | 'skip',
  string
> = {
  correct: 'درست',
  wrong: 'غلط',
  timeout: 'تایم‌اوت',
  skip: 'رد شده',
};

export const VERDICT_COLORS: Record<
  'correct' | 'wrong' | 'timeout' | 'skip',
  string
> = {
  correct: '#34d399',
  wrong: '#f87171',
  timeout: '#a1a1aa',
  skip: '#fbbf24',
};


export function roundAccuracy(stats: RoundStats): number {
  if (stats.total <= 0) return 0;
  return Math.round((stats.correct / stats.total) * 100);
}

export function emptyModeStats(): ModeStats {
  return { ...EMPTY_MODE };
}

export function summarizeHistory(
  rounds: readonly RoundRecord[],
  now: Date = new Date(),
): HistorySummary {
  const perMode: Record<GameMode, ModeStats> = {
    recall: emptyModeStats(),
    calculation: emptyModeStats(),
    equation: emptyModeStats(),
  };

  let totalQuestions = 0;
  let totalCorrect = 0;
  let bestStreak = 0;
  let weightedTime = 0;
  let timedCorrect = 0;

  for (const round of rounds) {
    totalQuestions += round.stats.total;
    totalCorrect += round.stats.correct;
    bestStreak = Math.max(bestStreak, round.stats.bestStreak);

    if (round.stats.correct > 0) {
      weightedTime += round.stats.averageCorrectTimeMs * round.stats.correct;
      timedCorrect += round.stats.correct;
    }

    const bucket = perMode[round.mode];
    bucket.rounds += 1;
    bucket.questions += round.stats.total;
    bucket.accuracy += round.stats.correct;
    bucket.bestStreak = Math.max(bucket.bestStreak, round.stats.bestStreak);
    bucket.bestScore = Math.max(bucket.bestScore, round.score);
    if (round.stats.correct > 0) {
      bucket.averageTimeMs +=
        round.stats.averageCorrectTimeMs * round.stats.correct;
    }
  }

  for (const mode of GAME_MODES) {
    const bucket = perMode[mode];
    const correct = bucket.accuracy;
    bucket.accuracy =
      bucket.questions > 0 ? Math.round((correct / bucket.questions) * 100) : 0;
    bucket.averageTimeMs =
      correct > 0 ? Math.round(bucket.averageTimeMs / correct) : 0;
  }

  return {
    totalRounds: rounds.length,
    totalQuestions,
    totalCorrect,
    accuracy:
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
    bestStreak,
    averageTimeMs: timedCorrect > 0 ? Math.round(weightedTime / timedCorrect) : 0,
    playedToday: rounds.some((round) => isSameDay(round.finishedAt, now)),
    dailyStreak: computeDailyStreak(rounds, now),
    perMode,
  };
}

export function isSameDay(iso: string, now: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}


export function computeDailyStreak(
  rounds: readonly RoundRecord[],
  now: Date = new Date(),
): number {
  const days = new Set<string>();
  for (const round of rounds) {
    const date = new Date(round.finishedAt);
    if (Number.isNaN(date.getTime())) continue;
    days.add(dayKey(date));
  }
  if (days.size === 0) return 0;

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(dayKey(cursor))) return 0;
  }

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}


export function accuracySeries(
  rounds: readonly RoundRecord[],
  limit = 12,
): AccuracyPoint[] {
  const slice = rounds.slice(0, limit).reverse();
  return slice.map((round, index) => ({
    id: round.id,
    index: index + 1,
    label: `#${index + 1}`,
    accuracy: roundAccuracy(round.stats),
    correct: round.stats.correct,
    total: round.stats.total,
    mode: round.mode,
    finishedAt: round.finishedAt,
  }));
}


export function verdictBreakdown(
  rounds: readonly RoundRecord[],
): VerdictSlice[] {
  const counts = { correct: 0, wrong: 0, timeout: 0, skip: 0 };
  for (const round of rounds) {
    counts.correct += round.stats.correct;
    counts.wrong += round.stats.wrong;
    counts.timeout += round.stats.timeout;
    counts.skip += round.stats.skip;
  }
  const total =
    counts.correct + counts.wrong + counts.timeout + counts.skip || 1;

  return (['correct', 'wrong', 'timeout', 'skip'] as const).map((verdict) => ({
    verdict,
    label: VERDICT_LABELS[verdict],
    count: counts[verdict],
    percent: Math.round((counts[verdict] / total) * 100),
    color: VERDICT_COLORS[verdict],
  }));
}


export function bestPerMode(
  rounds: readonly RoundRecord[],
): Record<GameMode, { score: number; bestStreak: number } | null> {
  const result: Record<
    GameMode,
    { score: number; bestStreak: number } | null
  > = {
    recall: null,
    calculation: null,
    equation: null,
  };

  for (const round of rounds) {
    const current = result[round.mode];
    if (!current || round.score > current.score) {
      result[round.mode] = {
        score: round.score,
        bestStreak: round.stats.bestStreak,
      };
    }
  }

  return result;
}


export function createRoundRecord(params: {
  id: string;
  settings: GameSettings;
  stats: RoundStats;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
}): RoundRecord {
  const { id, settings, stats, startedAt, finishedAt, durationMs } = params;
  return {
    id,
    mode: settings.mode,
    preset: settings.common.preset,
    startedAt,
    finishedAt,
    durationMs: Math.max(0, Math.round(durationMs)),
    score: roundAccuracy(stats),
    stats: { ...stats, perQuestion: [...stats.perQuestion] },
    settingsSummary: {
      roundQuestionCount: settings.common.roundQuestionCount,
      answerTimeLimit: settings.common.answerTimeLimit,
      answerMode: settings.common.answerMode,
      displayDuration: settings.common.displayDuration,
    },
  };
}

export function historyFromRecords(rounds: RoundRecord[]): HistoryData {
  return { rounds };
}
