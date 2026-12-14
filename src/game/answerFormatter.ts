import { formatEquationWithX } from './engines/equation';
import type {
  AnswerVerdict,
  EquationQuestion,
  Question,
  RecallQuestion,
} from './types';
import { formatNumberForDisplay } from './utils/numbers';



const VERDICT_LABEL: Record<AnswerVerdict, string> = {
  correct: 'آفرین! درست گفتی.',
  wrong: 'ای وای، اشتباه شد.',
  timeout: 'وقت تموم شد!',
  skip: 'خب، ردش کردیم.',
};


export function formatFeedbackMessage(
  question: Question,
  verdict: AnswerVerdict,
  targetIndex?: number,
): string {
  const label = VERDICT_LABEL[verdict];
  if (verdict === 'correct') return label;

  const answerDisplay = formatCorrectAnswerDisplay(question, targetIndex);
  return `${label} جواب درست: ${answerDisplay}`;
}


export function formatCorrectAnswerDisplay(
  question: Question,
  targetIndex?: number,
): string {
  if (question.mode === 'recall') {
    if (
      typeof targetIndex === 'number' &&
      targetIndex >= 0 &&
      targetIndex < question.correctAnswer.length
    ) {
      return formatNumberForDisplay(question.correctAnswer[targetIndex]);
    }
    return question.correctAnswer.map(formatNumberForDisplay).join(' , ');
  }
  return formatNumberForDisplay(question.correctAnswer);
}


export function formatDisplayExpression(question: Question): string {
  if (question.mode === 'calculation') {
    return question.expression;
  }
  if (question.mode === 'equation') {
    return formatEquationWithX(question as EquationQuestion);
  }
  return question.correctAnswer.map(formatNumberForDisplay).join(' , ');
}


export function needsPerItemFeedback(
  question: Question,
  targetIndex?: number,
): boolean {
  if (question.mode !== 'recall') return false;
  if (typeof targetIndex === 'number') return false;
  return (question as RecallQuestion).correctAnswer.length > 1;
}
