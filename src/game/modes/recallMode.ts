import { generateRecallQuestion } from '../engines/recall';
import type { Question, RecallQuestion } from '../types';
import { formatNumberForDisplay } from '../utils/numbers';
import type { ModeHandler, PromptOptions, ShowContent } from './types';

const PERSIAN_NUMERALS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
function toPersian(n: number): string {
  return String(n)
    .split('')
    .map((d) => PERSIAN_NUMERALS[Number(d)] ?? d)
    .join('');
}

export const recallModeHandler: ModeHandler = {
  generate: (ctx) => generateRecallQuestion(ctx),

  getShowContent: (q): ShowContent => ({
    kind: 'items',
    items: (q as RecallQuestion).displayItems,
  }),

  getQuestionPrompt: (q, options?: PromptOptions): string => {
    const recall = q as RecallQuestion;
    const count = recall.displayItems.length;

    if (options?.targetIndex !== undefined) {
      const ordinal = toPersian(options.targetIndex + 1);
      return `عدد ${ordinal}ام چه بود؟`;
    }
    if (count === 1) return 'عدد چه بود؟';
    return 'اعداد را به ترتیب وارد کنید';
  },

  getDisplayExpression: (q: Question): string =>
    (q as RecallQuestion).correctAnswer.map(formatNumberForDisplay).join(' , '),
};