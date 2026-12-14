import { describe, expect, it } from 'vitest';
import { settingsReducer, initialSettingsState } from '../settings';
import { MAX_TIME_MS, SLIDER_RANGES } from '../constants';
import { LIMITS, normalizeGameSettings } from '../../data/schemas';

describe('time limits — one minute maximum', () => {
  it('clamps display, gap and pause durations to 60 seconds', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: {
        displayDuration: 120_000,
        gapDuration: 120_000,
        pauseBeforeQuestion: 120_000,
      },
    });

    expect(next.settings.common.displayDuration).toBe(MAX_TIME_MS);
    expect(next.settings.common.gapDuration).toBe(MAX_TIME_MS);
    expect(next.settings.common.pauseBeforeQuestion).toBe(MAX_TIME_MS);
  });

  it('clamps the answer time limit to 60 seconds', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { answerTimeLimit: 180_000 },
    });

    expect(next.settings.common.answerTimeLimit).toBe(MAX_TIME_MS);
  });

  it('keeps infinity untouched', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: { answerTimeLimit: 'infinity' },
    });
    expect(next.settings.common.answerTimeLimit).toBe('infinity');
  });

  it('exposes a 60-second maximum in the sliders', () => {
    expect(SLIDER_RANGES.displayDuration.max).toBe(MAX_TIME_MS);
    expect(SLIDER_RANGES.gapDuration.max).toBe(MAX_TIME_MS);
    expect(SLIDER_RANGES.pauseBeforeQuestion.max).toBe(MAX_TIME_MS);
    expect(SLIDER_RANGES.answerTimeLimit.max).toBe(MAX_TIME_MS);
  });

  it('applies the same limit when restoring persisted settings', () => {
    expect(LIMITS.displayDuration.max).toBe(MAX_TIME_MS);

    const settings = normalizeGameSettings({
      common: {
        displayDuration: 999_999,
        gapDuration: 999_999,
        pauseBeforeQuestion: 999_999,
        answerTimeLimit: 999_999,
      },
    });

    expect(settings.common.displayDuration).toBe(MAX_TIME_MS);
    expect(settings.common.gapDuration).toBe(MAX_TIME_MS);
    expect(settings.common.pauseBeforeQuestion).toBe(MAX_TIME_MS);
    expect(settings.common.answerTimeLimit).toBe(MAX_TIME_MS);
  });

  it('allows the full one-minute range', () => {
    const next = settingsReducer(initialSettingsState, {
      type: 'setCommon',
      patch: {
        displayDuration: MAX_TIME_MS,
        gapDuration: MAX_TIME_MS,
        pauseBeforeQuestion: MAX_TIME_MS,
        answerTimeLimit: MAX_TIME_MS,
      },
    });

    expect(next.settings.common.displayDuration).toBe(60_000);
    expect(next.settings.common.answerTimeLimit).toBe(60_000);
  });
});
