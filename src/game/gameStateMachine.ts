import {
  checkMultipleChoiceAnswer,
  checkRecallAnswer,
  checkSingleAnswer,
} from './answerCheck';
import type { AnswerResult, Question } from './types';



export type MachineState =
  | { phase: 'idle' }
  | { phase: 'A'; itemIndex: number; totalItems: number }
  | { phase: 'B'; startedAt: number }
  | { phase: 'D'; result: AnswerResult };

export type MachineEvent =
  | { type: 'START'; totalItems: number; now: number }
  | { type: 'ADVANCE_A'; now: number }
  | { type: 'SUBMIT'; userAnswer: number | number[] | null; now: number }
  | { type: 'TIMEOUT'; now: number }
  | { type: 'SKIP'; now: number }
  | { type: 'CONTINUE' }
  | { type: 'RESET' };

export type MachineContext = {
  question: Question;
  correctValue: number | number[];
  isMultipleChoice: boolean;
};

export const INITIAL_MACHINE_STATE: MachineState = { phase: 'idle' };


export function reduce(
  state: MachineState,
  event: MachineEvent,
  ctx: MachineContext | null,
): MachineState {
  switch (event.type) {
    case 'START': {
      if (!ctx) return state;
      if (state.phase !== 'idle') return state;
      if (event.totalItems <= 0) {
        return { phase: 'B', startedAt: event.now };
      }
      return {
        phase: 'A',
        itemIndex: 0,
        totalItems: event.totalItems,
      };
    }

    case 'ADVANCE_A': {
      if (state.phase !== 'A') return state;
      const nextIndex = state.itemIndex + 1;
      if (nextIndex >= state.totalItems) {
        return { phase: 'B', startedAt: event.now };
      }
      return {
        phase: 'A',
        itemIndex: nextIndex,
        totalItems: state.totalItems,
      };
    }

    case 'SUBMIT': {
      if (!ctx) return state;
      if (state.phase !== 'B') return state;
      const timeMs = Math.max(0, event.now - state.startedAt);
      const isCorrect = checkAnswer(ctx, event.userAnswer);
      return {
        phase: 'D',
        result: {
          verdict: isCorrect ? 'correct' : 'wrong',
          userAnswer: event.userAnswer,
          correctAnswer: ctx.correctValue,
          timeMs,
        },
      };
    }

    case 'TIMEOUT': {
      if (!ctx) return state;
      if (state.phase !== 'B') return state;
      const timeMs = Math.max(0, event.now - state.startedAt);
      return {
        phase: 'D',
        result: {
          verdict: 'timeout',
          userAnswer: null,
          correctAnswer: ctx.correctValue,
          timeMs,
        },
      };
    }

    case 'SKIP': {
      if (!ctx) return state;
      if (state.phase !== 'B') return state;
      const timeMs = Math.max(0, event.now - state.startedAt);
      return {
        phase: 'D',
        result: {
          verdict: 'skip',
          userAnswer: null,
          correctAnswer: ctx.correctValue,
          timeMs,
        },
      };
    }

    case 'CONTINUE':
      if (state.phase !== 'D') return state;
      return { phase: 'idle' };

    case 'RESET':
      return { phase: 'idle' };

    default:
      return state;
  }
}

function checkAnswer(
  ctx: MachineContext,
  userAnswer: number | number[] | null,
): boolean {
  if (ctx.isMultipleChoice) {
    return checkMultipleChoiceAnswer(
      userAnswer as number | null,
      ctx.correctValue as number,
    );
  }
  if (ctx.question.mode === 'recall') {
    const userArr = Array.isArray(userAnswer) ? userAnswer : [];
    return checkRecallAnswer(userArr, ctx.correctValue as number[]).correct;
  }
  return checkSingleAnswer(userAnswer as number | null, ctx.correctValue as number);
}