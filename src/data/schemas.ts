import { z } from 'zod';
import {
  DEFAULT_CALCULATION,
  DEFAULT_COMMON,
  DEFAULT_EQUATION,
  DEFAULT_RECALL,
  MIN_ANSWER_TIME_LIMIT,
  MIN_DIGITS,
  MIN_DISPLAY_DURATION,
  MIN_ITEM_COUNT,
  MIN_OPERAND_COUNT,
  MIN_ROUND_QUESTION_COUNT,
  MAX_TIME_MS,
} from '../game/constants';
import type {
  AnswerVerdict,
  GameMode,
  GameSettings,
  RoundStats,
} from '../game/types';
import { GAME_MODES } from '../game/constants';
import {
  DEFAULT_ORB_SETTINGS,
  normalizeOrbSettings,
  type OrbSettings,
} from '../components/orb/orbSettings';

export const LIMITS = {
  displayDuration: { min: MIN_DISPLAY_DURATION, max: MAX_TIME_MS },
  gapDuration: { min: 0, max: MAX_TIME_MS },
  pauseBeforeQuestion: { min: 0, max: MAX_TIME_MS },
  answerTimeLimit: { min: MIN_ANSWER_TIME_LIMIT, max: MAX_TIME_MS },
  roundQuestionCount: { min: MIN_ROUND_QUESTION_COUNT, max: 200 },
  itemCount: { min: MIN_ITEM_COUNT, max: 200 },
  digits: { min: MIN_DIGITS, max: 12 },
  operandCount: { min: MIN_OPERAND_COUNT, max: 12 },
} as const;

function finite(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function intIn(value: unknown, min: number, max: number, fallback: number) {
  const n = finite(value);
  if (n === null) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

function numIn(value: unknown, min: number, max: number, fallback: number) {
  const n = finite(value);
  if (n === null) return fallback;
  return Math.min(max, Math.max(min, n));
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function pick<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : {};

export function normalizeGameSettings(input: unknown): GameSettings {
  const root = asRecord(input);
  const common = asRecord(root.common);
  const recall = asRecord(root.recall);
  const calculation = asRecord(root.calculation);
  const equation = asRecord(root.equation);

  const answerTimeLimitRaw = common.answerTimeLimit;
  const answerTimeLimit =
    answerTimeLimitRaw === 'infinity'
      ? ('infinity' as const)
      : numIn(
          answerTimeLimitRaw,
          LIMITS.answerTimeLimit.min,
          LIMITS.answerTimeLimit.max,
          DEFAULT_COMMON.answerTimeLimit as number,
        );

  const output: GameSettings = {
    mode: pick(root.mode, GAME_MODES, 'calculation'),
    common: {
      displayDuration: intIn(
        common.displayDuration,
        LIMITS.displayDuration.min,
        LIMITS.displayDuration.max,
        DEFAULT_COMMON.displayDuration,
      ),
      gapDuration: intIn(
        common.gapDuration,
        LIMITS.gapDuration.min,
        LIMITS.gapDuration.max,
        DEFAULT_COMMON.gapDuration,
      ),
      pauseBeforeQuestion: intIn(
        common.pauseBeforeQuestion,
        LIMITS.pauseBeforeQuestion.min,
        LIMITS.pauseBeforeQuestion.max,
        DEFAULT_COMMON.pauseBeforeQuestion,
      ),
      answerTimeLimit,
      showAnswerTimer: bool(
        common.showAnswerTimer,
        DEFAULT_COMMON.showAnswerTimer,
      ),
      roundQuestionCount: intIn(
        common.roundQuestionCount,
        LIMITS.roundQuestionCount.min,
        LIMITS.roundQuestionCount.max,
        DEFAULT_COMMON.roundQuestionCount,
      ),
      answerMode: pick(
        common.answerMode,
        ['type', 'multipleChoice'] as const,
        DEFAULT_COMMON.answerMode,
      ),
      preset: pick(
        common.preset,
        ['easy', 'normal', 'hard', 'insane', 'custom'] as const,
        'custom',
      ),
    },
    recall: {
      itemCount: intIn(
        recall.itemCount,
        LIMITS.itemCount.min,
        LIMITS.itemCount.max,
        DEFAULT_RECALL.itemCount,
      ),
      operandDigits: intIn(
        recall.operandDigits,
        LIMITS.digits.min,
        LIMITS.digits.max,
        DEFAULT_RECALL.operandDigits,
      ),
      allowNegative: bool(recall.allowNegative, DEFAULT_RECALL.allowNegative),
      allowDecimal: bool(recall.allowDecimal, DEFAULT_RECALL.allowDecimal),
      inputStyle: pick(
        recall.inputStyle,
        ['individual', 'single', 'auto'] as const,
        DEFAULT_RECALL.inputStyle,
      ),
    },
    calculation: {
      operation: pick(
        calculation.operation,
        ['sum', 'product', 'subtract', 'divide'] as const,
        DEFAULT_CALCULATION.operation,
      ),
      operandCount: intIn(
        calculation.operandCount,
        LIMITS.operandCount.min,
        LIMITS.operandCount.max,
        DEFAULT_CALCULATION.operandCount,
      ),
      operandDigits: intIn(
        calculation.operandDigits,
        LIMITS.digits.min,
        LIMITS.digits.max,
        DEFAULT_CALCULATION.operandDigits,
      ),
      answerDigits: intIn(
        calculation.answerDigits,
        LIMITS.digits.min,
        LIMITS.digits.max,
        DEFAULT_CALCULATION.answerDigits,
      ),
      allowNegative: bool(
        calculation.allowNegative,
        DEFAULT_CALCULATION.allowNegative,
      ),
      allowDecimal: bool(
        calculation.allowDecimal,
        DEFAULT_CALCULATION.allowDecimal,
      ),
    },
    equation: {
      template: pick(
        equation.template,
        ['ax+b=c', 'x+(x-a)=b'] as const,
        DEFAULT_EQUATION.template,
      ),
      xDigits: intIn(
        equation.xDigits,
        LIMITS.digits.min,
        LIMITS.digits.max,
        DEFAULT_EQUATION.xDigits,
      ),
      coefficientDigits: intIn(
        equation.coefficientDigits,
        LIMITS.digits.min,
        LIMITS.digits.max,
        DEFAULT_EQUATION.coefficientDigits,
      ),
      allowDecimalX: bool(
        equation.allowDecimalX,
        DEFAULT_EQUATION.allowDecimalX,
      ),
      allowNegativeX: bool(
        equation.allowNegativeX,
        DEFAULT_EQUATION.allowNegativeX,
      ),
    },
  };

  return output;
}

export const storedSettingsSchema = z.object({
  version: z.literal(1),
  settings: z.unknown(),
});

export type StoredSettings = { version: 1; settings: GameSettings };

export function parseStoredSettings(input: unknown): StoredSettings | null {
  const parsed = storedSettingsSchema.safeParse(input);
  if (!parsed.success) return null;
  if (!parsed.data.settings || typeof parsed.data.settings !== 'object') {
    return null;
  }
  return { version: 1, settings: normalizeGameSettings(parsed.data.settings) };
}

export type Preferences = {
  developerMode: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  showOrb: boolean;
  helpSeen: boolean;
  orb: OrbSettings;
};

export const DEFAULT_PREFERENCES: Preferences = {
  developerMode: false,
  soundEnabled: true,
  soundVolume: 0.55,
  showOrb: true,
  helpSeen: false,
  orb: DEFAULT_ORB_SETTINGS,
};

export function normalizePreferences(input: unknown): Preferences {
  const root = asRecord(input);
  return {
    developerMode: bool(root.developerMode, DEFAULT_PREFERENCES.developerMode),
    soundEnabled: bool(root.soundEnabled, DEFAULT_PREFERENCES.soundEnabled),
    soundVolume: numIn(root.soundVolume, 0, 1, DEFAULT_PREFERENCES.soundVolume),
    showOrb: bool(root.showOrb, DEFAULT_PREFERENCES.showOrb),
    helpSeen: bool(root.helpSeen, DEFAULT_PREFERENCES.helpSeen),
    orb: normalizeOrbSettings(root.orb),
  };
}

export const storedPreferencesSchema = z.object({
  version: z.literal(1),
  preferences: z.record(z.string(), z.unknown()),
});

export type StoredPreferences = { version: 1; preferences: Preferences };

export function parseStoredPreferences(
  input: unknown,
): StoredPreferences | null {
  const parsed = storedPreferencesSchema.safeParse(input);
  if (!parsed.success) return null;
  return {
    version: 1,
    preferences: normalizePreferences(parsed.data.preferences),
  };
}

export const HISTORY_LIMIT = 300;

export type RoundRecord = {
  id: string;
  mode: GameMode;
  preset: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  score: number;
  stats: RoundStats;
  settingsSummary: {
    roundQuestionCount: number;
    answerTimeLimit: number | 'infinity';
    answerMode: 'type' | 'multipleChoice';
    displayDuration: number;
  };
};

export type HistoryData = {
  rounds: RoundRecord[];
};

const VERDICTS: readonly AnswerVerdict[] = [
  'correct',
  'wrong',
  'timeout',
  'skip',
];

function normalizeVerdict(value: unknown): AnswerVerdict {
  return pick(value, VERDICTS, 'wrong');
}

function normalizeRoundStats(input: unknown): RoundStats | null {
  const root = asRecord(input);
  const total = finite(root.total);
  if (total === null || total < 0) return null;

  const perQuestionRaw = Array.isArray(root.perQuestion)
    ? root.perQuestion
    : [];

  const perQuestion = perQuestionRaw.flatMap((raw) => {
    const item = asRecord(raw);
    const timeMs = finite(item.timeMs);
    const verdict = normalizeVerdict(item.verdict);
    const userAnswer =
      Array.isArray(item.userAnswer) || finite(item.userAnswer) !== null
        ? (item.userAnswer as number | number[] | null)
        : null;
    const correctAnswer =
      Array.isArray(item.correctAnswer) || finite(item.correctAnswer) !== null
        ? (item.correctAnswer as number | number[])
        : 0;
    if (timeMs === null) return [];
    return [
      {
        verdict,
        userAnswer,
        correctAnswer,
        timeMs: Math.max(0, timeMs),
      },
    ];
  });

  return {
    total: Math.floor(total),
    correct: intIn(root.correct, 0, total, 0),
    wrong: intIn(root.wrong, 0, total, 0),
    timeout: intIn(root.timeout, 0, total, 0),
    skip: intIn(root.skip, 0, total, 0),
    averageCorrectTimeMs: numIn(root.averageCorrectTimeMs, 0, 3600000, 0),
    bestStreak: intIn(root.bestStreak, 0, total, 0),
    perQuestion,
    endedEarly: bool(root.endedEarly, false),
  };
}

export function normalizeRoundRecord(input: unknown): RoundRecord | null {
  const root = asRecord(input);
  const stats = normalizeRoundStats(root.stats);
  if (!stats) return null;

  const id = typeof root.id === 'string' && root.id.trim() ? root.id : null;
  if (!id) return null;

  const finishedAt = validIso(root.finishedAt);
  if (!finishedAt) return null;

  const startedAt = validIso(root.startedAt) ?? finishedAt;
  const summary = asRecord(root.settingsSummary);

  return {
    id,
    mode: pick(root.mode, GAME_MODES, 'calculation'),
    preset:
      typeof root.preset === 'string' && root.preset.trim()
        ? root.preset
        : 'custom',
    startedAt,
    finishedAt,
    durationMs: numIn(root.durationMs, 0, 86_400_000, 0),
    score: numIn(root.score, 0, 100, 0),
    stats,
    settingsSummary: {
      roundQuestionCount: intIn(
        summary.roundQuestionCount,
        1,
        200,
        stats.total,
      ),
      answerTimeLimit:
        summary.answerTimeLimit === 'infinity'
          ? 'infinity'
          : numIn(summary.answerTimeLimit, 0, 3600000, 0),
      answerMode: pick(
        summary.answerMode,
        ['type', 'multipleChoice'] as const,
        'type',
      ),
      displayDuration: numIn(summary.displayDuration, 0, 3600000, 0),
    },
  };
}

function validIso(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

export function normalizeHistory(input: unknown): HistoryData {
  const root = asRecord(input);
  const roundsRaw = Array.isArray(root.rounds) ? root.rounds : [];

  const seen = new Set<string>();
  const rounds: RoundRecord[] = [];

  for (const raw of roundsRaw) {
    const record = normalizeRoundRecord(raw);
    if (!record || seen.has(record.id)) continue;
    seen.add(record.id);
    rounds.push(record);
    if (rounds.length >= HISTORY_LIMIT) break;
  }

  return { rounds };
}

export const storedHistorySchema = z.object({
  version: z.literal(1),
  history: z.unknown(),
});

export type StoredHistory = { version: 1; history: HistoryData };

export function parseStoredHistory(input: unknown): StoredHistory | null {
  const parsed = storedHistorySchema.safeParse(input);
  if (!parsed.success) return null;
  return { version: 1, history: normalizeHistory(parsed.data.history) };
}
