import type { EngineContext, GameMode, Question } from '../types';
import { generateRecallQuestion } from './recall';
import { generateCalculationQuestion } from './calculation';
import { generateEquationQuestion } from './equation';
import { assertEngineInvariants } from './validation';


export type EngineFn = (ctx: EngineContext) => Question;

export const ENGINE_REGISTRY: Record<GameMode, EngineFn> = {
  recall: generateRecallQuestion,
  calculation: generateCalculationQuestion,
  equation: generateEquationQuestion,
};


export function generateQuestion(
  mode: GameMode,
  ctx: EngineContext,
): Question {
  const question = ENGINE_REGISTRY[mode](ctx);
  if (isDevBuild()) {
    assertEngineInvariants(question, ctx.settings);
  }
  return question;
}

function isDevBuild(): boolean {
  try {
    return Boolean(
      (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV,
    );
  } catch {
    return false;
  }
}