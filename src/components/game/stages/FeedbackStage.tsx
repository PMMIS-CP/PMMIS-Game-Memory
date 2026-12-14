import {
  formatDisplayExpression,
  needsPerItemFeedback,
} from '../../../game/answerFormatter';
import type { AnswerResult, Question } from '../../../game/types';
import ContinueButton from '../ContinueButton';
import DetailedFeedback from '../DetailedFeedback';
import FeedbackMessage from '../FeedbackMessage';

export default function FeedbackStage({
  question,
  result,
  onContinue,
  targetIndex,
}: {
  question: Question;
  result: AnswerResult;
  onContinue: () => void;
  targetIndex?: number;
}) {
  const showPerItem = needsPerItemFeedback(question, targetIndex);
  const isCorrect = result.verdict === 'correct';
  const showExpression =
    !isCorrect &&
    (question.mode === 'calculation' || question.mode === 'equation');
  const expression = showExpression
    ? formatDisplayExpression(question)
    : '';

  return (
    <div className="flex w-full flex-col items-center gap-4 px-4 py-4">
      <FeedbackMessage
        question={question}
        verdict={result.verdict}
        targetIndex={targetIndex}
      />

      {showPerItem && (
        <DetailedFeedback
          userAnswer={result.userAnswer}
          correctAnswer={result.correctAnswer}
        />
      )}

      {expression && (
        <div
          dir="ltr"
          className="rounded-lg border border-white/10 bg-zinc-900/50 px-4 py-2 font-mono text-sm text-zinc-300"
        >
          {expression}
        </div>
      )}

      <div className="pt-2">
        <ContinueButton onContinue={onContinue} />
      </div>
    </div>
  );
}