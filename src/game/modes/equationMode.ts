import {
  formatEquationWithX,
  generateEquationQuestion,
} from '../engines/equation';
import type { EquationQuestion, Question } from '../types';
import type { ModeHandler, ShowContent } from './types';

export const equationModeHandler: ModeHandler = {
  generate: (ctx) => generateEquationQuestion(ctx),

  getShowContent: (q): ShowContent => ({
    kind: 'equation',
    expression: (q as EquationQuestion).expression,
  }),

  getQuestionPrompt: (): string => 'x چقدر است؟',

  getDisplayExpression: (q: Question): string =>
    formatEquationWithX(q as EquationQuestion),
};