import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  HISTORY_LIMIT,
  normalizeGameSettings,
  normalizeHistory,
  normalizePreferences,
  normalizeRoundRecord,
  parseStoredHistory,
  parseStoredSettings,
} from '../schemas';
import { DEFAULT_SETTINGS } from '../../game/constants';
import { DEFAULT_ORB_SETTINGS } from '../../components/orb/orbSettings';

function validRecord(id: string) {
  return {
    id,
    mode: 'calculation' as const,
    preset: 'normal',
    startedAt: '2026-12-10T10:00:00.000Z',
    finishedAt: '2026-12-10T10:01:00.000Z',
    durationMs: 60_000,
    score: 80,
    stats: {
      total: 5,
      correct: 4,
      wrong: 1,
      timeout: 0,
      skip: 0,
      averageCorrectTimeMs: 1500,
      bestStreak: 3,
      perQuestion: [
        { verdict: 'correct', userAnswer: 3, correctAnswer: 3, timeMs: 1000 },
      ],
    },
    settingsSummary: {
      roundQuestionCount: 5,
      answerTimeLimit: 10_000,
      answerMode: 'type',
      displayDuration: 1000,
    },
  };
}

describe('normalizeGameSettings', () => {
  it('returns safe defaults for non-object input', () => {
    const settings = normalizeGameSettings(null);
    expect(settings.mode).toBe(DEFAULT_SETTINGS.mode);
    expect(settings.common.roundQuestionCount).toBe(
      DEFAULT_SETTINGS.common.roundQuestionCount,
    );
    expect(settings.common.preset).toBe('custom');
  });

  it('preserves valid values and infinity time limit', () => {
    const settings = normalizeGameSettings({
      mode: 'recall',
      common: { ...DEFAULT_SETTINGS.common, answerTimeLimit: 'infinity' },
      recall: { ...DEFAULT_SETTINGS.recall, itemCount: 7 },
    });
    expect(settings.mode).toBe('recall');
    expect(settings.common.answerTimeLimit).toBe('infinity');
    expect(settings.recall.itemCount).toBe(7);
  });

  it('clamps out-of-range numbers instead of crashing', () => {
    const settings = normalizeGameSettings({
      common: {
        displayDuration: 1,
        gapDuration: -5,
        roundQuestionCount: 0,
        answerTimeLimit: 0,
      },
      recall: { itemCount: 0, operandDigits: 999 },
      calculation: { operandCount: 0, aim: 1 },
      equation: { xDigits: 0 },
    });
    expect(settings.common.displayDuration).toBe(100);
    expect(settings.common.gapDuration).toBe(0);
    expect(settings.common.roundQuestionCount).toBe(1);
    expect(settings.common.answerTimeLimit).toBeGreaterThanOrEqual(1000);
    expect(settings.recall.itemCount).toBe(2);
    expect(settings.recall.operandDigits).toBeLessThanOrEqual(12);
    expect(settings.calculation.operandCount).toBe(2);
    expect(settings.equation.xDigits).toBe(1);
  });

  it('falls back to defaults for unknown enum values', () => {
    const settings = normalizeGameSettings({
      mode: 'unknown',
      common: { answerMode: 'voice' },
      recall: { inputStyle: 'keyboard' },
      calculation: { operation: 'power' },
      equation: { template: 'y=1' },
    });
    expect(settings.mode).toBe('calculation');
    expect(settings.common.answerMode).toBe('type');
    expect(settings.recall.inputStyle).toBe('auto');
    expect(settings.calculation.operation).toBe('sum');
    expect(settings.equation.template).toBe('ax+b=c');
  });
});

describe('parseStoredSettings', () => {
  it('rejects unknown versions', () => {
    expect(parseStoredSettings({ version: 2, settings: {} })).toBeNull();
  });

  it('returns normalized settings for valid payloads', () => {
    const parsed = parseStoredSettings({
      version: 1,
      settings: { mode: 'equation' },
    });
    expect(parsed?.settings.mode).toBe('equation');
  });
});

describe('normalizePreferences', () => {
  it('falls back to defaults and clamps volume', () => {
    const prefs = normalizePreferences({ soundVolume: 5, developerMode: true });
    expect(prefs.developerMode).toBe(true);
    expect(prefs.soundVolume).toBe(1);
    expect(prefs.orb).toEqual(DEFAULT_ORB_SETTINGS);
  });

  it('clamps orb numeric settings', () => {
    const prefs = normalizePreferences({
      orb: { ...DEFAULT_ORB_SETTINGS, orbRadiusPx: 9999, numFlowLines: -3 },
    });
    expect(prefs.orb.orbRadiusPx).toBe(500);
    expect(prefs.orb.numFlowLines).toBe(0);
  });

  it('defaults developerMode to false', () => {
    expect(normalizePreferences(undefined).developerMode).toBe(
      DEFAULT_PREFERENCES.developerMode,
    );
  });
});

describe('normalizeHistory', () => {
  it('accepts valid records and rejects malformed ones', () => {
    const history = normalizeHistory({
      rounds: [validRecord('a'), { id: 'broken' }, validRecord('b')],
    });
    expect(history.rounds.map((round) => round.id)).toEqual(['a', 'b']);
  });

  it('deduplicates by id', () => {
    const history = normalizeHistory({
      rounds: [validRecord('a'), validRecord('a')],
    });
    expect(history.rounds).toHaveLength(1);
  });

  it('caps the number of records', () => {
    const rounds = Array.from({ length: HISTORY_LIMIT + 20 }, (_, index) =>
      validRecord(`id-${index}`),
    );
    const history = normalizeHistory({ rounds });
    expect(history.rounds).toHaveLength(HISTORY_LIMIT);
  });

  it('normalizes verdicts and counters', () => {
    const record = normalizeRoundRecord({
      ...validRecord('x'),
      mode: 'unknown',
      stats: {
        ...validRecord('x').stats,
        total: 3,
        correct: 10,
        perQuestion: [
          {
            verdict: 'nonsense',
            userAnswer: 1,
            correctAnswer: 2,
            timeMs: 100,
          },
        ],
      },
    });
    expect(record?.mode).toBe('calculation');
    expect(record?.stats.correct).toBe(3);
    expect(record?.stats.perQuestion[0]?.verdict).toBe('wrong');
  });

  it('rejects records without a valid finish time', () => {
    expect(
      normalizeRoundRecord({ ...validRecord('x'), finishedAt: 'not-a-date' }),
    ).toBeNull();
  });

  it('parseStoredHistory rejects unknown versions', () => {
    expect(parseStoredHistory({ version: 0, history: { rounds: [] } })).toBeNull();
  });
});
