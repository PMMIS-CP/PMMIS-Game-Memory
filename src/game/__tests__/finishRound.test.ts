import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGameEngine, type GameEngine } from '../useGameEngine';
import { DEFAULT_SETTINGS } from '../constants';
import type { GameSettings } from '../types';

function makeSettings(): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    common: {
      ...DEFAULT_SETTINGS.common,
      displayDuration: 100,
      gapDuration: 10,
      pauseBeforeQuestion: 10,
      roundQuestionCount: 5,
      answerTimeLimit: 10_000,
      showAnswerTimer: true,
    },
  };
}

async function advanceToPhaseB(result: {
  current: GameEngine;
}): Promise<void> {
  for (let i = 0; i < 10; i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    if (result.current.phase === 'B') return;
  }
  throw new Error('Phase B not reached');
}

describe('finishRound — پایان زودهنگام', () => {
  it('returns false when no answer has been recorded', async () => {
    vi.useFakeTimers();
    try {
      const { result } = renderHook(() => useGameEngine(makeSettings()));

      await act(async () => result.current.startRound());
      await advanceToPhaseB(result);

      let finished = true;
      act(() => {
        finished = result.current.finishRound();
      });

      expect(finished).toBe(false);
      expect(result.current.isRoundComplete).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('completes the round with the answered question and endedEarly flag', async () => {
    vi.useFakeTimers();
    try {
      const { result } = renderHook(() => useGameEngine(makeSettings()));

      await act(async () => result.current.startRound());
      await advanceToPhaseB(result);

      const question = result.current.questionInPlay!;
      act(() => {
        result.current.submitAnswer(question.correctValue);
      });
      expect(result.current.phase).toBe('D');

      let finished = false;
      act(() => {
        finished = result.current.finishRound();
      });

      expect(finished).toBe(true);
      expect(result.current.isRoundComplete).toBe(true);
      expect(result.current.roundStats?.total).toBe(1);
      expect(result.current.roundStats?.correct).toBe(1);
      expect(result.current.roundStats?.endedEarly).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps previously answered questions when finishing from phase B', async () => {
    vi.useFakeTimers();
    try {
      const { result } = renderHook(() => useGameEngine(makeSettings()));

      await act(async () => result.current.startRound());
      await advanceToPhaseB(result);

      const first = result.current.questionInPlay!;
      act(() => {
        result.current.submitAnswer(first.correctValue);
      });
      await act(async () => result.current.continueQuestion());
      await advanceToPhaseB(result);

      let finished = false;
      act(() => {
        finished = result.current.finishRound();
      });

      expect(finished).toBe(true);
      expect(result.current.roundStats?.total).toBe(1);
      expect(result.current.roundStats?.correct).toBe(1);
      expect(result.current.roundStats?.endedEarly).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
