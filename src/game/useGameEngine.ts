import { useCallback, useMemo, useState } from 'react';
import type { QuestionInPlay } from './questionBuilder';
import type { RoundState } from './roundManager';
import type { AnswerResult, GameEvent, GameSettings, RoundStats } from './types';
import { useQuestionFlow } from './useQuestionFlow';
import { useRoundFlow } from './useRoundFlow';

export type GameEngine = {
  roundState: RoundState;
  roundStats: RoundStats | null;
  isRoundActive: boolean;
  isRoundComplete: boolean;
  phase: 'idle' | 'A' | 'B' | 'D';
  questionInPlay: QuestionInPlay | null;
  lastResult: AnswerResult | null;
  startRound: () => void;
  submitAnswer: (answer: number | number[] | null) => void;
  skipAnswer: () => void;
  continueQuestion: () => void;
  finishRound: () => boolean;
  reset: () => void;

  subscribeToEvents: (listener: (event: GameEvent) => void) => () => void;
};

type GameEventListener = (event: GameEvent) => void;

type GameEventEmitter = {
  subscribe: (listener: GameEventListener) => () => void;
  emit: (event: GameEvent) => void;
};

function createGameEventEmitter(): GameEventEmitter {
  const listeners = new Set<GameEventListener>();

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emit: (event) => {
      for (const listener of Array.from(listeners)) {
        try {
          listener(event);
        } catch (err) {
          console.error('[game-events] listener threw:', err);
        }
      }
    },
  };
}

export function useGameEngine(settings: GameSettings): GameEngine {
  const [emitter] = useState(createGameEventEmitter);

  const showAnswerTimer = settings.common.showAnswerTimer;
  const emit = useCallback(
    (event: GameEvent) => {
      if (event.type === 'timer-start' && !showAnswerTimer) return;
      if (event.type === 'timer-stop' && !showAnswerTimer) return;
      emitter.emit(event);
    },
    [emitter, showAnswerTimer],
  );

  const questionFlow = useQuestionFlow(settings, emit);
  const roundFlow = useRoundFlow(settings, emit, questionFlow);

  return useMemo<GameEngine>(() => {
    const lastResult =
      questionFlow.machine.phase === 'D'
        ? questionFlow.machine.result
        : null;

    return {
      roundState: roundFlow.roundState,
      roundStats: roundFlow.roundStats,
      isRoundActive: roundFlow.roundState.status === 'active',
      isRoundComplete: roundFlow.roundState.status === 'complete',

      phase: questionFlow.phase,
      questionInPlay: questionFlow.questionInPlay,
      lastResult,

      startRound: roundFlow.startRound,
      submitAnswer: questionFlow.submit,
      skipAnswer: questionFlow.skip,
      continueQuestion: roundFlow.continueRound,
      finishRound: roundFlow.finishRound,
      reset: roundFlow.reset,

      subscribeToEvents: emitter.subscribe,
    };
  }, [questionFlow, roundFlow, emitter]);
}