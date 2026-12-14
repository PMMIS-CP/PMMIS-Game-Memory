import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { RefObject } from 'react';
import type { GameOrbRef } from '../../../game/effects/types';
import type { QuestionInPlay } from '../../../game/questionBuilder';
import { DEFAULT_SETTINGS } from '../../../game/constants';
import type {
  CalculationQuestion,
  EquationQuestion,
  RecallQuestion,
} from '../../../game/types';

vi.mock('../../../game/useGameEngine', () => ({
  useGameEngine: vi.fn(),
}));
vi.mock('../../../hooks/useOrbEvents', () => ({
  useOrbEvents: vi.fn(),
}));
vi.mock('../../../game/settingsContext', () => ({
  useGameSettings: vi.fn(),
}));

import { useGameEngine } from '../../../game/useGameEngine';
import { useGameSettings } from '../../../game/settingsContext';
import GameScreen from '../GameScreen';

const mockOrbRef: RefObject<GameOrbRef | null> = { current: null };

function makeCalcQuestionInPlay(): QuestionInPlay {
  return {
    question: {
      id: 'q1',
      mode: 'calculation',
      displayItems: [1, 2],
      correctAnswer: 3,
      expression: '1 + 2 = 3',
      operation: 'sum',
      operands: [1, 2],
    } as CalculationQuestion,
    correctValue: 3,
  };
}

function makeRecallQuestionInPlay(): QuestionInPlay {
  return {
    question: {
      id: 'q1',
      mode: 'recall',
      displayItems: [4, 5, 6],
      correctAnswer: [4, 5, 6],
      expression: '4 , 5 , 6',
    } as RecallQuestion,
    correctValue: [4, 5, 6],
  };
}

function makeEqQuestionInPlay(): QuestionInPlay {
  return {
    question: {
      id: 'q1',
      mode: 'equation',
      displayItems: [],
      correctAnswer: 2,
      expression: '1·x + 0 = 2',
      template: 'ax+b=c',
      params: { a: 1, b: 0, c: 2 },
    } as EquationQuestion,
    correctValue: 2,
  };
}

function makeEngine(overrides: Record<string, unknown> = {}) {
  return {
    phase: 'A',
    questionInPlay: makeCalcQuestionInPlay(),
    lastResult: null,
    isRoundComplete: false,
    roundStats: null,
    roundState: {
      currentIndex: 0,
      totalQuestions: 3,
      results: [],
      streak: 0,
      bestStreak: 0,
      status: 'active',
    },
    isRoundActive: true,
    startRound: vi.fn(),
    submitAnswer: vi.fn(),
    skipAnswer: vi.fn(),
    continueQuestion: vi.fn(),
    reset: vi.fn(),
    subscribeToEvents: vi.fn(() => () => {}),
    ...overrides,
  };
}

function setup(engineOverrides: Record<string, unknown> = {}) {
  (useGameSettings as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    state: { settings: DEFAULT_SETTINGS, locked: true, rejectionTick: 0 },
  });
  (useGameEngine as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
    makeEngine(engineOverrides),
  );
}

describe('GameScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the preparing message when no question is in play', () => {
    setup({ questionInPlay: null, phase: 'idle' });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText('یه لحظه، دارم آماده می‌کنم…')).toBeTruthy();
  });

  it('shows the round-complete placeholder', () => {
    setup({ isRoundComplete: true, roundStats: { total: 3 } });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText('راند تموم شد')).toBeTruthy();
  });

  it('renders the question mark icon in phase B', () => {
    setup({ phase: 'B' });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText('؟')).toBeTruthy();
  });

  it('renders the skip button in phase B', () => {
    setup({ phase: 'B' });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByLabelText('رد کردن سؤال (Esc)')).toBeTruthy();
  });

  it('does NOT render the skip button in phase A', () => {
    setup({ phase: 'A' });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.queryByText(/رد کن/)).toBeNull();
  });

  it('renders the continue button in phase D', () => {
    setup({
      phase: 'D',
      lastResult: {
        verdict: 'correct',
        userAnswer: 3,
        correctAnswer: 3,
        timeMs: 1200,
      },
    });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText('ادامه')).toBeTruthy();
  });

  it('shows the correct-verdict message in phase D', () => {
    setup({
      phase: 'D',
      lastResult: {
        verdict: 'correct',
        userAnswer: 3,
        correctAnswer: 3,
        timeMs: 1200,
      },
    });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText('آفرین! درست گفتی.')).toBeTruthy();
  });

  it('does NOT show "جواب درست" when verdict is correct', () => {
    setup({
      phase: 'D',
      lastResult: {
        verdict: 'correct',
        userAnswer: 3,
        correctAnswer: 3,
        timeMs: 1200,
      },
    });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.queryByText(/جواب درست:/)).toBeNull();
  });

  it('shows the correct-answer message for wrong verdict', () => {
    setup({
      phase: 'D',
      lastResult: {
        verdict: 'wrong',
        userAnswer: 4,
        correctAnswer: 3,
        timeMs: 1200,
      },
    });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText(/جواب درست: 3/)).toBeTruthy();
  });

  it('renders the equation prompt in phase B for equation mode', () => {
    setup({
      phase: 'B',
      questionInPlay: makeEqQuestionInPlay(),
    });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText('x چقدر است؟')).toBeTruthy();
  });

  it('renders the recall prompt in phase B for recall mode', () => {
    setup({
      phase: 'B',
      questionInPlay: makeRecallQuestionInPlay(),
    });
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(screen.getByText(/اعداد را به ترتیب وارد کنید/)).toBeTruthy();
  });

  it('auto-starts the round on mount', () => {
    setup();
    const engine = makeEngine();
    (useGameEngine as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      engine,
    );
    render(<GameScreen orbRef={mockOrbRef} />);
    expect(engine.startRound).toHaveBeenCalledTimes(1);
  });

  it('invokes onRoundComplete when the round completes', () => {
    const onRoundComplete = vi.fn();
    setup({
      isRoundComplete: true,
      roundStats: {
        total: 3,
        correct: 2,
        wrong: 1,
        timeout: 0,
        skip: 0,
        averageCorrectTimeMs: 1000,
        bestStreak: 2,
        perQuestion: [],
      },
    });
    render(
      <GameScreen orbRef={mockOrbRef} onRoundComplete={onRoundComplete} />,
    );
    expect(onRoundComplete).toHaveBeenCalledTimes(1);
  });
});