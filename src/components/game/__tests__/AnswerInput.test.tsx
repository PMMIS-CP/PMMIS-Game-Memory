import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AnswerInput from '../AnswerInput';
import { DEFAULT_SETTINGS } from '../../../game/constants';
import type {
  CalculationQuestion,
  EquationQuestion,
  GameSettings,
  RecallQuestion,
} from '../../../game/types';

const recallQ: RecallQuestion = {
  id: 'recall',
  mode: 'recall',
  displayItems: [1, 2, 3],
  correctAnswer: [1, 2, 3],
  expression: '1 , 2 , 3',
};

const calcQ: CalculationQuestion = {
  id: 'calc',
  mode: 'calculation',
  displayItems: [1, 2],
  correctAnswer: 3,
  expression: '1 + 2 = 3',
  operation: 'sum',
  operands: [1, 2],
};

const eqQ: EquationQuestion = {
  id: 'eq',
  mode: 'equation',
  displayItems: [],
  correctAnswer: 2,
  expression: '1·x + 0 = 2',
  template: 'ax+b=c',
  params: { a: 1, b: 0, c: 2 },
};

function makeSettings(
  overrides: Partial<GameSettings> = {},
): GameSettings {
  return { ...DEFAULT_SETTINGS, ...overrides };
}

describe('AnswerInput', () => {
  it('throws when multiple-choice mode is used without options', () => {
    const settings = makeSettings({
      common: {
        ...DEFAULT_SETTINGS.common,
        answerMode: 'multipleChoice',
      },
    });
    expect(() =>
      render(
        <AnswerInput
          question={calcQ}
          settings={settings}
          onSubmit={vi.fn()}
          onSkip={vi.fn()}
        />,
      ),
    ).toThrow(/options required/);
  });

  it('renders MultipleChoiceInput when answerMode is multipleChoice', () => {
    const settings = makeSettings({
      common: {
        ...DEFAULT_SETTINGS.common,
        answerMode: 'multipleChoice',
      },
    });
    render(
      <AnswerInput
        question={calcQ}
        settings={settings}
        options={[1, 2, 3, 4]}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByText('تایید')).toBeTruthy();
    expect(screen.getByText('رد کن (Esc)')).toBeTruthy();
  });

  it('renders MultiFieldInput for recall with inputStyle=individual', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        ...DEFAULT_SETTINGS.recall,
        itemCount: 3,
        inputStyle: 'individual',
      },
    });
    render(
      <AnswerInput
        question={recallQ}
        settings={settings}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('عدد ۱')).toBeTruthy();
    expect(screen.getByLabelText('عدد ۲')).toBeTruthy();
    expect(screen.getByLabelText('عدد ۳')).toBeTruthy();
  });

  it('renders TypedInput (single-field) for recall with inputStyle=single', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        ...DEFAULT_SETTINGS.recall,
        itemCount: 6,
        inputStyle: 'single',
      },
    });
    render(
      <AnswerInput
        question={recallQ}
        settings={settings}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('پاسخ')).toBeTruthy();
    expect(screen.queryByLabelText('عدد ۱')).toBeNull();
  });

  it('resolves inputStyle=auto to individual for itemCount <= 5', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        ...DEFAULT_SETTINGS.recall,
        itemCount: 3,
        inputStyle: 'auto',
      },
    });
    render(
      <AnswerInput
        question={recallQ}
        settings={settings}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('عدد ۱')).toBeTruthy();
  });

  it('resolves inputStyle=auto to single for itemCount > 5', () => {
    const settings = makeSettings({
      mode: 'recall',
      recall: {
        ...DEFAULT_SETTINGS.recall,
        itemCount: 6,
        inputStyle: 'auto',
      },
    });
    render(
      <AnswerInput
        question={recallQ}
        settings={settings}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('پاسخ')).toBeTruthy();
  });

  it('renders TypedInput (single) for calculation mode', () => {
    const settings = makeSettings({
      mode: 'calculation',
      recall: {
        ...DEFAULT_SETTINGS.recall,
        inputStyle: 'auto',
      },
    });
    render(
      <AnswerInput
        question={calcQ}
        settings={settings}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('پاسخ')).toBeTruthy();
  });

  it('renders TypedInput (single) for equation mode', () => {
    const settings = makeSettings({ mode: 'equation' });
    render(
      <AnswerInput
        question={eqQ}
        settings={settings}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('پاسخ')).toBeTruthy();
  });
});