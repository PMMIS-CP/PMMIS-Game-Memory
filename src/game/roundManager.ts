import type { AnswerResult, RoundStats } from './types';


export type RoundState = {
  totalQuestions: number;
  currentIndex: number;
  results: AnswerResult[];
  streak: number;
  bestStreak: number;
  status: 'inactive' | 'active' | 'complete';
  
  endedEarly?: boolean;
};

export const initialRoundState: RoundState = {
  totalQuestions: 0,
  currentIndex: 0,
  results: [],
  streak: 0,
  bestStreak: 0,
  status: 'inactive',
};

export type RoundAction =
  | { type: 'START'; totalQuestions: number }
  | { type: 'RECORD_RESULT'; result: AnswerResult }
  | { type: 'ADVANCE' }
  | { type: 'COMPLETE' }
  
  | { type: 'FINISH'; totalQuestions: number }
  | { type: 'RESET' };


export function roundReducer(
  state: RoundState,
  action: RoundAction,
): RoundState {
  switch (action.type) {
    case 'START':
      return {
        totalQuestions: action.totalQuestions,
        currentIndex: 0,
        results: [],
        streak: 0,
        bestStreak: 0,
        status: 'active',
      };

    case 'RECORD_RESULT': {
      if (state.status !== 'active') return state;
      if (state.results.length > state.currentIndex) return state;

      const verdict = action.result.verdict;
      const newStreak = verdict === 'correct' ? state.streak + 1 : 0;
      const newBestStreak = Math.max(state.bestStreak, newStreak);

      return {
        ...state,
        results: [...state.results, action.result],
        streak: newStreak,
        bestStreak: newBestStreak,
      };
    }

    case 'ADVANCE': {
      if (state.status !== 'active') return state;
      return { ...state, currentIndex: state.currentIndex + 1 };
    }

    case 'COMPLETE':
      return { ...state, status: 'complete' };

    case 'FINISH': {
      if (state.status !== 'active') return state;
      return {
        ...state,
        totalQuestions: Math.max(1, Math.floor(action.totalQuestions)),
        status: 'complete',
        endedEarly: true,
      };
    }

    case 'RESET':
      return initialRoundState;

    default:
      return state;
  }
}


export function computeRoundStats(state: RoundState): RoundStats {
  const { results } = state;

  const correct = results.filter((r) => r.verdict === 'correct');
  const wrong = results.filter((r) => r.verdict === 'wrong');
  const timeout = results.filter((r) => r.verdict === 'timeout');
  const skip = results.filter((r) => r.verdict === 'skip');

  const averageCorrectTimeMs =
    correct.length > 0
      ? correct.reduce((sum, r) => sum + r.timeMs, 0) / correct.length
      : 0;

  return {
    total: state.totalQuestions,
    correct: correct.length,
    wrong: wrong.length,
    timeout: timeout.length,
    skip: skip.length,
    averageCorrectTimeMs,
    bestStreak: state.bestStreak,
    perQuestion: [...results],
    ...(state.endedEarly ? { endedEarly: true } : {}),
  };
}