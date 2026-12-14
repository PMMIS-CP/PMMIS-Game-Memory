import type { EngineContext, Question } from '../types';


export type ShowContent =
  | { kind: 'items'; items: number[] }
  | { kind: 'equation'; expression: string };


export type PromptOptions = {
  targetIndex?: number;
};


export type ModeHandler = {
  generate: (ctx: EngineContext) => Question;
  getShowContent: (question: Question) => ShowContent;
  getQuestionPrompt: (question: Question, options?: PromptOptions) => string;
  getDisplayExpression: (question: Question) => string;
};