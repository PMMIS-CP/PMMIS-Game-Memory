import { describe, expect, it } from 'vitest';
import {
  CALCULATION_OPERATION_INFO,
  calculationModeHandler,
  getCalculationOperationInfo,
  getCalculationOperationLabel,
} from '../modes/calculationMode';
import type { CalculationQuestion } from '../types';

function makeQuestion(operation: CalculationQuestion['operation']): CalculationQuestion {
  return {
    id: `q-${operation}`,
    mode: 'calculation',
    displayItems: [3, 4],
    correctAnswer: 7,
    expression: '3 + 4 = 7',
    operation,
    operands: [3, 4],
  };
}

describe('calculation mode — operation clarity', () => {
  it('names the operation in the prompt for every operation', () => {
    expect(calculationModeHandler.getQuestionPrompt(makeQuestion('sum'))).toBe(
      'حاصل جمع این اعداد چقدر بود؟',
    );
    expect(
      calculationModeHandler.getQuestionPrompt(makeQuestion('product')),
    ).toBe('حاصل ضرب این اعداد چقدر بود؟');
    expect(
      calculationModeHandler.getQuestionPrompt(makeQuestion('subtract')),
    ).toBe('حاصل تفریق این اعداد چقدر بود؟');
    expect(
      calculationModeHandler.getQuestionPrompt(makeQuestion('divide')),
    ).toBe('حاصل تقسیم این اعداد چقدر بود؟');
  });

  it('provides a label and symbol for each operation', () => {
    expect(CALCULATION_OPERATION_INFO.sum).toMatchObject({
      label: 'جمع',
      symbol: '+',
    });
    expect(CALCULATION_OPERATION_INFO.product).toMatchObject({
      label: 'ضرب',
      symbol: '×',
    });
    expect(CALCULATION_OPERATION_INFO.subtract).toMatchObject({
      label: 'تفریق',
      symbol: '−',
    });
    expect(CALCULATION_OPERATION_INFO.divide).toMatchObject({
      label: 'تقسیم',
      symbol: '÷',
    });
  });

  it('exposes helpers that never return an empty label', () => {
    for (const operation of [
      'sum',
      'product',
      'subtract',
      'divide',
    ] as const) {
      expect(getCalculationOperationLabel(operation).length).toBeGreaterThan(0);
      expect(getCalculationOperationInfo(operation).prompt).toContain(
        getCalculationOperationLabel(operation),
      );
    }
  });
});
