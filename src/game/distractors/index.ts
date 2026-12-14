import type {
  CalculationQuestion,
  EquationQuestion,
  Question,
  RecallQuestion,
} from '../types';
import { buildRecallDistractors } from './recall';
import { buildCalculationDistractors } from './calculation';
import { buildEquationDistractors } from './equation';
import { buildMultipleChoice } from './selection';

export { buildRecallDistractors } from './recall';
export { buildCalculationDistractors } from './calculation';
export { buildEquationDistractors } from './equation';
export { buildMultipleChoice, pickDistinct } from './selection';

export type BuildChoicesOptions = {
  
  targetIndex?: number;
  
  count?: number;
};

export type BuiltChoices = {
  options: number[];
  correctIndex: number;
  
  correctValue: number;
};


export function buildChoicesForQuestion(
  question: Question,
  options: BuildChoicesOptions = {},
): BuiltChoices | null {
  const count = options.count ?? 4;

  if (question.mode === 'recall') {
    const targetIndex = options.targetIndex ?? 0;
    return buildChoicesForRecall(question, targetIndex, count);
  }

  if (question.mode === 'calculation') {
    return buildChoicesForCalculation(question, count);
  }

  return buildChoicesForEquation(question, count);
}

function buildChoicesForRecall(
  question: RecallQuestion,
  targetIndex: number,
  count: number,
): BuiltChoices | null {
  if (targetIndex < 0 || targetIndex >= question.displayItems.length) {
    return null;
  }

  const correctValue = question.displayItems[targetIndex];
  const candidates = buildRecallDistractors(question, targetIndex);
  const { options, correctIndex } = buildMultipleChoice(
    correctValue,
    candidates,
    count,
  );

  return { options, correctIndex, correctValue };
}

function buildChoicesForCalculation(
  question: CalculationQuestion,
  count: number,
): BuiltChoices {
  const candidates = buildCalculationDistractors(question);
  const { options, correctIndex } = buildMultipleChoice(
    question.correctAnswer,
    candidates,
    count,
  );

  return { options, correctIndex, correctValue: question.correctAnswer };
}

function buildChoicesForEquation(
  question: EquationQuestion,
  count: number,
): BuiltChoices {
  const candidates = buildEquationDistractors(question);
  const { options, correctIndex } = buildMultipleChoice(
    question.correctAnswer,
    candidates,
    count,
  );

  return { options, correctIndex, correctValue: question.correctAnswer };
}