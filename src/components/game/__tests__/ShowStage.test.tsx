import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import ShowStage from '../stages/ShowStage';
import { DEFAULT_SETTINGS } from '../../../game/constants';
import type { CalculationQuestion } from '../../../game/types';

const calculationQuestion: CalculationQuestion = {
  id: 'calc-1',
  mode: 'calculation',
  displayItems: [6, 7],
  correctAnswer: 42,
  expression: '6 × 7 = 42',
  operation: 'product',
  operands: [6, 7],
};

describe('ShowStage — calculation operation badge', () => {
  it('shows which operation the displayed numbers belong to', () => {
    render(
      <ShowStage question={calculationQuestion} settings={DEFAULT_SETTINGS} />,
    );

    const badge = screen.getByRole('note', { name: 'عملیات: ضرب' });
    expect(badge.getAttribute('data-operation')).toBe('product');
    expect(badge.textContent).toContain('×');
    expect(badge.textContent).toContain('محاسبهٔ ضرب');
  });

  it('does not show an operation badge for recall', () => {
    render(
      <ShowStage
        question={{
          id: 'recall-1',
          mode: 'recall',
          displayItems: [1, 2, 3],
          correctAnswer: [1, 2, 3],
          expression: '1 , 2 , 3',
        }}
        settings={DEFAULT_SETTINGS}
      />,
    );

    expect(screen.queryByRole('note')).toBeNull();
  });
});
