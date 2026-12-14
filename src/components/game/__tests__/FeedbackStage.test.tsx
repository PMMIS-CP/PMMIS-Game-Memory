import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import FeedbackStage from '../stages/FeedbackStage';
import type {
  AnswerResult,
  CalculationQuestion,
  EquationQuestion,
  RecallQuestion,
} from '../../../game/types';

const recallMulti: RecallQuestion = {
  id: 'recall',
  mode: 'recall',
  displayItems: [3, 7, 1],
  correctAnswer: [3, 7, 1],
  expression: '3 , 7 , 1',
};

const calc: CalculationQuestion = {
  id: 'calc',
  mode: 'calculation',
  displayItems: [1, 2],
  correctAnswer: 3,
  expression: '1 + 2 = 3',
  operation: 'sum',
  operands: [1, 2],
};

const eq: EquationQuestion = {
  id: 'eq',
  mode: 'equation',
  displayItems: [],
  correctAnswer: 2,
  expression: '1·x + 0 = 2',
  template: 'ax+b=c',
  params: { a: 1, b: 0, c: 2 },
};

function makeResult(
  verdict: AnswerResult['verdict'],
  correctAnswer: number | number[],
  userAnswer: number | number[] | null = null,
): AnswerResult {
  return { verdict, userAnswer, correctAnswer, timeMs: 1000 };
}

describe('FeedbackStage', () => {
  it('renders the congratulatory message for correct calculation', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('correct', 3, 3)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText('آفرین! درست گفتی.')).toBeTruthy();
  });

  it('does NOT render "جواب درست" when verdict is correct', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('correct', 3, 3)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.queryByText(/جواب درست:/)).toBeNull();
  });

  it('does NOT render the full expression for correct calculation', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('correct', 3, 3)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.queryByText('1 + 2 = 3')).toBeNull();
  });

  it('renders the wrong message with the correct answer once', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('wrong', 3, 4)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText(/ای وای، اشتباه شد\. جواب درست: 3/)).toBeTruthy();
    const allMatches = screen.queryAllByText(/جواب درست:/);
    expect(allMatches).toHaveLength(1);
  });

  it('renders the expression for wrong calculation', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('wrong', 3, 4)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText('1 + 2 = 3')).toBeTruthy();
  });

  it('renders DetailedFeedback for typed multi-item recall (no targetIndex)', () => {
    render(
      <FeedbackStage
        question={recallMulti}
        result={makeResult('wrong', [3, 7, 1], [3, 5, 1])}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByTitle('جواب درست')).toBeTruthy();

    expect(screen.getByText('5')).toBeTruthy();
  });

  it('does NOT render the recall sequence expression in multi-item feedback', () => {
    render(
      <FeedbackStage
        question={recallMulti}
        result={makeResult('wrong', [3, 7, 1], [3, 5, 1])}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.queryByText('3 , 7 , 1')).toBeNull();
  });

  it('renders only the target item for MC recall (targetIndex provided)', () => {
    render(
      <FeedbackStage
        question={recallMulti}
        result={makeResult('wrong', 7, 5)}
        onContinue={vi.fn()}
        targetIndex={1}
      />,
    );
    expect(screen.getByText(/جواب درست: 7/)).toBeTruthy();
    expect(screen.queryByText(/جواب درست: 3 , 7 , 1/)).toBeNull();
    expect(screen.queryByText('3')).toBeNull();
  });

  it('renders the equation expression for wrong equation verdict', () => {
    render(
      <FeedbackStage
        question={eq}
        result={makeResult('wrong', 2, 3)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText(/جواب درست: 2/)).toBeTruthy();
    const expressionNodes = screen.getAllByText(/=/);
    expect(expressionNodes.length).toBeGreaterThan(0);
  });

  it('shows the timeout message and correct answer', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('timeout', 3, null)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText(/وقت تموم شد! جواب درست: 3/)).toBeTruthy();
  });

  it('shows the skip message and correct answer', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('skip', 3, null)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText(/خب، ردش کردیم\. جواب درست: 3/)).toBeTruthy();
  });

  it('always renders the continue button', () => {
    render(
      <FeedbackStage
        question={calc}
        result={makeResult('correct', 3, 3)}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText('ادامه')).toBeTruthy();
  });
});