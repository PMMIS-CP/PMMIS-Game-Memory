import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { buildQuestionInPlay } from './questionBuilder';
import {
  initialRoundState,
  roundReducer,
  type RoundAction,
  type RoundState,
} from './roundManager';
import { computeRoundStats } from './roundStats';
import type { GameEvent, GameSettings, RoundStats } from './types';
import type { QuestionFlow } from './useQuestionFlow';

const STREAK_MILESTONES = new Set([3, 5, 10, 20]);

export type RoundFlow = {
  roundState: RoundState;
  roundStats: RoundStats | null;
  startRound: () => void;
  continueRound: () => void;
  finishRound: () => boolean;
  reset: () => void;
};

export type ContinueGuard = {
  tryAcquire: () => boolean;
  release: () => void;
  isHeld: () => boolean;
};

export function createContinueGuard(): ContinueGuard {
  let held = false;
  return {
    tryAcquire: () => {
      if (held) return false;
      held = true;
      return true;
    },
    release: () => {
      held = false;
    },
    isHeld: () => held,
  };
}

type EmitEffect = (event: GameEvent) => void;

export function useRoundFlow(
  settings: GameSettings,
  emitEffect: EmitEffect,
  qf: QuestionFlow,
): RoundFlow {
  const [roundState, setRoundState] = useState<RoundState>(initialRoundState);
  const [roundStats, setRoundStats] = useState<RoundStats | null>(null);
  const [continueGuard] = useState<ContinueGuard>(createContinueGuard);

  const roundRef = useRef<RoundState>(roundState);
  const emitRef = useRef<EmitEffect>(emitEffect);

  useEffect(() => {
    roundRef.current = roundState;
  }, [roundState]);

  useEffect(() => {
    emitRef.current = emitEffect;
  }, [emitEffect]);

  function applyAction(action: RoundAction) {
    const next = roundReducer(roundRef.current, action);
    roundRef.current = next;
    setRoundState(next);
    return next;
  }

  const qfPhase = qf.phase;
  const qfMachine = qf.machine;

  useEffect(() => {
    if (qfPhase !== 'D') return;
    if (qfMachine.phase !== 'D') return;

    const result = qfMachine.result;
    const prev = roundRef.current;

    if (prev.results.length > prev.currentIndex) return;

    const next = applyAction({ type: 'RECORD_RESULT', result });

    if (STREAK_MILESTONES.has(next.streak)) {
      emitRef.current({
        type: 'streak-milestone',
        level: next.streak,
      });
    }
  }, [qfPhase, qfMachine]);

  const startRound = useCallback(() => {
    qf.forceReset();
    continueGuard.release();
    applyAction({
      type: 'START',
      totalQuestions: Math.max(1, settings.common.roundQuestionCount),
    });

    setRoundStats(null);
    emitRef.current({ type: 'round-start' });

    const qip = buildQuestionInPlay(settings.mode, settings);
    qf.start(qip);
  }, [settings, qf, continueGuard]);

  const continueRound = useCallback(() => {
    if (!continueGuard.tryAcquire()) return;
    if (qf.phase !== 'D') {
      continueGuard.release();
      return;
    }

    const prev = roundRef.current;
    if (
      qf.machine.phase === 'D' &&
      prev.results.length <= prev.currentIndex
    ) {
      applyAction({ type: 'RECORD_RESULT', result: qf.machine.result });
    }

    const nextIndex = prev.currentIndex + 1;

    if (nextIndex >= prev.totalQuestions) {
      applyAction({ type: 'ADVANCE' });
      const completed = applyAction({ type: 'COMPLETE' });
      const stats = computeRoundStats(completed);
      setRoundStats(stats);
      emitRef.current({ type: 'round-end' });
      qf.continueQuestion();
      return;
    }
    applyAction({ type: 'ADVANCE' });
    qf.continueQuestion();
    const qip = buildQuestionInPlay(settings.mode, settings);
    qf.start(qip);
  }, [qf, settings, continueGuard]);

  const finishRound = useCallback((): boolean => {
    const prev = roundRef.current;
    if (prev.status !== 'active') return false;

    let answered = prev.results.length;

    if (qf.machine.phase === 'D' && answered <= prev.currentIndex) {
      applyAction({ type: 'RECORD_RESULT', result: qf.machine.result });
      answered = roundRef.current.results.length;
    }

    if (answered === 0) return false;

    continueGuard.release();
    qf.forceReset();
    applyAction({ type: 'FINISH', totalQuestions: answered });

    const completed = roundRef.current;
    const stats = computeRoundStats(completed);
    setRoundStats(stats);
    emitRef.current({ type: 'round-end' });
    return true;
  }, [qf, continueGuard]);

  const reset = useCallback(() => {
    qf.forceReset();
    applyAction({ type: 'RESET' });
    setRoundStats(null);
    continueGuard.release();
  }, [qf, continueGuard]);

  useEffect(() => {
    if (qfPhase !== 'D') {
      continueGuard.release();
    }
  }, [qfPhase, continueGuard]);

  return useMemo<RoundFlow>(
    () => ({
      roundState,
      roundStats,
      startRound,
      continueRound,
      finishRound,
      reset,
    }),
    [roundState, roundStats, startRound, continueRound, finishRound, reset],
  );
}