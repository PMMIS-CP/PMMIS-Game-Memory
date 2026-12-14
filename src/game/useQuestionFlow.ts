import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_MACHINE_STATE,
  reduce,
  type MachineContext,
  type MachineEvent,
  type MachineState,
} from './gameStateMachine';
import type { QuestionInPlay } from './questionBuilder';
import type { GameEvent, GameSettings } from './types';

export type QuestionFlow = {
  phase: MachineState['phase'];
  machine: MachineState;
  questionInPlay: QuestionInPlay | null;
  start: (qip: QuestionInPlay) => void;
  submit: (userAnswer: number | number[] | null) => void;
  skip: () => void;
  continueQuestion: () => void;
  forceReset: () => void;
};

type EmitEffect = (event: GameEvent) => void;

export type EventIdempotencyGuard = {
  shouldFire: (key: string) => boolean;
  reset: () => void;
};

export function createEventIdempotencyGuard(): EventIdempotencyGuard {
  const fired = new Set<string>();
  return {
    shouldFire: (key) => {
      if (fired.has(key)) return false;
      fired.add(key);
      return true;
    },
    reset: () => {
      fired.clear();
    },
  };
}

export function useQuestionFlow(
  settings: GameSettings,
  emitEffect: EmitEffect,
): QuestionFlow {

  const ctxRef = useRef<MachineContext | null>(null);
  const emitRef = useRef<EmitEffect>(emitEffect);
  const [guard] = useState<EventIdempotencyGuard>(
    createEventIdempotencyGuard,
  );

  type DispatchedMachineEvent = MachineEvent & {
    _ctx: MachineContext | null;
  };

  const [machine, reactDispatch] = useReducer(
    (state: MachineState, event: DispatchedMachineEvent): MachineState => {
      return reduce(state, event, event._ctx);
    },
    INITIAL_MACHINE_STATE,
  );

  const dispatch = useCallback(
    (event: MachineEvent) => {
      reactDispatch({ ...event, _ctx: ctxRef.current });
    },
    [],
  );

  const [questionInPlay, setQuestionInPlay] = useState<QuestionInPlay | null>(
    null,
  );

  useEffect(() => {
    emitRef.current = emitEffect;
  }, [emitEffect]);

  const emitOnce = useCallback(
    (key: string, event: GameEvent) => {
      if (!guard.shouldFire(key)) return;
      emitRef.current(event);
    },
    [guard],
  );

  const start = useCallback(
    (qip: QuestionInPlay) => {
      ctxRef.current = {
        question: qip.question,
        correctValue: qip.correctValue,
        isMultipleChoice: qip.options !== undefined,
      };
      setQuestionInPlay(qip);
      guard.reset();

      const totalItems = resolveTotalItems(qip);
      dispatch({
      type: 'START',
      totalItems,
      now: performance.now(),
    });
  }, [guard, dispatch]);

  const submit = useCallback((userAnswer: number | number[] | null) => {
    dispatch({
      type: 'SUBMIT',
      userAnswer,
      now: performance.now(),
    });
  }, [dispatch]);

  const skip = useCallback(() => {
    dispatch({ type: 'SKIP', now: performance.now() });
  }, [dispatch]);

  const continueQuestion = useCallback(() => {
    dispatch({ type: 'CONTINUE' });
  }, [dispatch]);

  const forceReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    ctxRef.current = null;
    setQuestionInPlay(null);
    guard.reset();
  }, [guard, dispatch]);

  const {
    displayDuration,
    gapDuration,
    pauseBeforeQuestion,
    answerTimeLimit,
  } = settings.common;

  const currentItemIndex =
    machine.phase === 'A' ? machine.itemIndex : null;

  const currentTotalItems =
    machine.phase === 'A' ? machine.totalItems : null;
  const isEquationMode = questionInPlay?.question.mode === 'equation';

  useEffect(() => {
    if (machine.phase !== 'A') return;

    if (currentItemIndex === null || currentTotalItems === null) return;
    const index = currentItemIndex;
    const total = currentTotalItems;
    const isLastItem = index >= total - 1;

    if (isEquationMode) {
      emitOnce('equation-show', { type: 'equation-show' });
    } else {
      emitOnce(`item-show-${index}`, {
        type: 'item-show',
        index,
        total,
      });
    }

    const hideId = window.setTimeout(() => {
      emitOnce(`item-hide-${index}`, { type: 'item-hide', index });
    }, displayDuration);

    const advanceDelay = isLastItem
      ? displayDuration + gapDuration + pauseBeforeQuestion
      : displayDuration + gapDuration;

    const advanceId = window.setTimeout(() => {
      dispatch({ type: 'ADVANCE_A', now: performance.now() });
    }, advanceDelay);

    return () => {
      window.clearTimeout(hideId);
      window.clearTimeout(advanceId);
    };
  }, [
    machine.phase,
    currentItemIndex,
    currentTotalItems,
    displayDuration,
    gapDuration,
    pauseBeforeQuestion,
    isEquationMode,
    emitOnce,
    dispatch,
  ]);

  useEffect(() => {
    if (machine.phase !== 'B') return;

    emitOnce('question-appear', { type: 'question-appear' });

    let timerId: number | undefined;
    if (answerTimeLimit !== 'infinity') {
      emitOnce('timer-start', {
        type: 'timer-start',
        durationMs: answerTimeLimit,
      });
      timerId = window.setTimeout(() => {
        dispatch({ type: 'TIMEOUT', now: performance.now() });
      }, answerTimeLimit);
    }

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [machine.phase, answerTimeLimit, emitOnce, dispatch]);

  const verdict =
    machine.phase === 'D' ? machine.result.verdict : null;

  useEffect(() => {
    if (machine.phase !== 'D' || !verdict) return;

    if (answerTimeLimit !== 'infinity') {
      emitOnce('timer-stop', { type: 'timer-stop' });
    }

    switch (verdict) {
      case 'correct':
        emitOnce('answer-correct', { type: 'answer-correct' });
        break;
      case 'wrong':
        emitOnce('answer-wrong', { type: 'answer-wrong' });
        break;
      case 'timeout':
        emitOnce('answer-timeout', { type: 'answer-timeout' });
        break;
      case 'skip':
        emitOnce('answer-skip', { type: 'answer-skip' });
        break;
    }
  }, [machine.phase, verdict, answerTimeLimit, emitOnce]);

  return useMemo<QuestionFlow>(
    () => ({
      phase: machine.phase,
      machine,
      questionInPlay,
      start,
      submit,
      skip,
      continueQuestion,
      forceReset,
    }),
    [
      machine,
      questionInPlay,
      start,
      submit,
      skip,
      continueQuestion,
      forceReset,
    ],
  );
}

export function resolveTotalItems(qip: QuestionInPlay): number {
  if (qip.question.mode === 'equation') return 1;
  return qip.question.displayItems.length;
}