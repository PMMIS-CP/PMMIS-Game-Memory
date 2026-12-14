import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGameEngine, type GameEngine } from '../game/useGameEngine';
import { DEFAULT_SETTINGS } from '../game/constants';
import type { GameEvent, GameSettings } from '../game/types';

function makeSettings(overrides: Partial<GameSettings> = {}): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    common: {
      ...DEFAULT_SETTINGS.common,
      displayDuration: 100,
      gapDuration: 10,
      pauseBeforeQuestion: 10,
      roundQuestionCount: 3,
      answerTimeLimit: 10_000,
      showAnswerTimer: true,
    },
    ...overrides,
  };
}

const PHASE_A_ADVANCE_MS = 1000;

async function advanceToPhaseB(
  result: { current: GameEngine },
): Promise<void> {
  for (let i = 0; i < 10; i++) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(PHASE_A_ADVANCE_MS);
    });
    if (result.current.phase === 'B') return;
  }
  throw new Error(
    `Phase B not reached. Current phase: ${result.current.phase}, itemIndex: ${
      result.current.phase === 'A' ? 'in-A' : 'N/A'
    }`,
  );
}

describe('Round integration — full round flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('completes a 3-question round with correct/wrong/skip and accurate stats', async () => {
    const settings = makeSettings();
    const { result } = renderHook(() => useGameEngine(settings));

    await act(async () => {
      result.current.startRound();
    });
    await advanceToPhaseB(result);
    expect(result.current.phase).toBe('B');
    const qip1 = result.current.questionInPlay!;
    act(() => {
      result.current.submitAnswer(qip1.correctValue);
    });
    expect(result.current.lastResult?.verdict).toBe('correct');

    await act(async () => {
      result.current.continueQuestion();
    });
    await advanceToPhaseB(result);
    expect(result.current.phase).toBe('B');
    act(() => {
      result.current.submitAnswer(-999);
    });
    expect(result.current.lastResult?.verdict).toBe('wrong');

    await act(async () => {
      result.current.continueQuestion();
    });
    await advanceToPhaseB(result);
    expect(result.current.phase).toBe('B');
    act(() => {
      result.current.skipAnswer();
    });
    expect(result.current.lastResult?.verdict).toBe('skip');
    act(() => {
      result.current.continueQuestion();
    });

    expect(result.current.isRoundComplete).toBe(true);
    const stats = result.current.roundStats!;
    expect(stats.total).toBe(3);
    expect(stats.correct).toBe(1);
    expect(stats.wrong).toBe(1);
    expect(stats.timeout).toBe(0);
    expect(stats.skip).toBe(1);
    expect(stats.correct + stats.wrong + stats.timeout + stats.skip).toBe(3);
  });

  it('computes bestStreak across consecutive correct answers', async () => {
    const settings = makeSettings();
    const { result } = renderHook(() => useGameEngine(settings));

    await act(async () => {
      result.current.startRound();
    });

    for (let q = 0; q < 3; q++) {
      await advanceToPhaseB(result);
      expect(result.current.phase).toBe('B');

      const qip = result.current.questionInPlay!;
      act(() => {
        result.current.submitAnswer(qip.correctValue);
      });
      expect(result.current.lastResult?.verdict).toBe('correct');

      act(() => {
        result.current.continueQuestion();
      });
    }

    expect(result.current.isRoundComplete).toBe(true);
    const stats = result.current.roundStats!;
    expect(stats.correct).toBe(3);
    expect(stats.bestStreak).toBe(3);
  });

  it('emits round-start, question-appear, and answer-correct events', async () => {
    const settings = makeSettings({ common: { ...makeSettings().common, roundQuestionCount: 1 } });
    const { result } = renderHook(() => useGameEngine(settings));

    const eventTypes: string[] = [];
    const unsubscribe = result.current.subscribeToEvents((e: GameEvent) => {
      eventTypes.push(e.type);
    });

    await act(async () => {
      result.current.startRound();
    });
    await advanceToPhaseB(result);

    const qip = result.current.questionInPlay!;
    act(() => {
      result.current.submitAnswer(qip.correctValue);
    });

    expect(eventTypes).toContain('round-start');
    expect(eventTypes).toContain('question-appear');
    expect(eventTypes).toContain('answer-correct');
    expect(eventTypes).toContain('timer-start');
    expect(eventTypes).toContain('timer-stop');

    unsubscribe();
  });

  it('does not fire duplicate answer-verdict events in the same question', async () => {
    const settings = makeSettings({
      common: { ...makeSettings().common, roundQuestionCount: 1 },
    });
    const { result } = renderHook(() => useGameEngine(settings));

    let correctCount = 0;
    const unsubscribe = result.current.subscribeToEvents((e) => {
      if (e.type === 'answer-correct') correctCount += 1;
    });

    await act(async () => {
      result.current.startRound();
    });
    await advanceToPhaseB(result);

    const qip = result.current.questionInPlay!;
    act(() => {
      result.current.submitAnswer(qip.correctValue);
    });
    act(() => {
      vi.advanceTimersByTime(50);
    });

    expect(correctCount).toBe(1);
    unsubscribe();
  });
});