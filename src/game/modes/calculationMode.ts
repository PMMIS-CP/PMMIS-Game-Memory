import { generateCalculationQuestion } from '../engines/calculation';
import type {
  CalculationQuestion,
  Operation,
  Question,
} from '../types';
import { formatNumberForDisplay } from '../utils/numbers';
import type { ModeHandler, ShowContent } from './types';


export type CalculationOperationInfo = {
  label: string;
  symbol: string;
  prompt: string;
};

export const CALCULATION_OPERATION_INFO: Record<
  Operation,
  CalculationOperationInfo
> = {
  sum: {
    label: 'جمع',
    symbol: '+',
    prompt: 'حاصل جمع این اعداد چقدر بود؟',
  },
  product: {
    label: 'ضرب',
    symbol: '×',
    prompt: 'حاصل ضرب این اعداد چقدر بود؟',
  },
  subtract: {
    label: 'تفریق',
    symbol: '−',
    prompt: 'حاصل تفریق این اعداد چقدر بود؟',
  },
  divide: {
    label: 'تقسیم',
    symbol: '÷',
    prompt: 'حاصل تقسیم این اعداد چقدر بود؟',
  },
};

const FALLBACK_OPERATION: CalculationOperationInfo = {
  label: 'محاسبه',
  symbol: '?',
  prompt: 'حاصل محاسبه چقدر بود؟',
};

export function getCalculationOperationInfo(
  operation: Operation,
): CalculationOperationInfo {
  return CALCULATION_OPERATION_INFO[operation] ?? FALLBACK_OPERATION;
}

export function getCalculationOperationLabel(operation: Operation): string {
  return getCalculationOperationInfo(operation).label;
}

export const calculationModeHandler: ModeHandler = {
  generate: (ctx) => generateCalculationQuestion(ctx),

  getShowContent: (q): ShowContent => ({
    kind: 'items',
    items: (q as CalculationQuestion).operands,
  }),

  getQuestionPrompt: (q): string => {
    const calc = q as CalculationQuestion;
    return getCalculationOperationInfo(calc.operation).prompt;
  },

  getDisplayExpression: (q: Question): string => {
    const calc = q as CalculationQuestion;
    return calc.expression || formatNumberForDisplay(calc.correctAnswer);
  },
};
