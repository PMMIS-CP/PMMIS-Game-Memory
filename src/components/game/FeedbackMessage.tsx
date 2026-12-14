import { useMemo } from 'react';
import { formatFeedbackMessage } from '../../game/answerFormatter';
import type { AnswerVerdict, Question } from '../../game/types';

const VERDICT_STYLES: Record<AnswerVerdict, string> = {
  correct:
    'border-green-500/30 bg-green-500/10 text-green-300 shadow-green-500/20',
  wrong: 'border-red-500/30 bg-red-500/10 text-red-300 shadow-red-500/20',
  timeout:
    'border-zinc-500/30 bg-zinc-500/10 text-zinc-300 shadow-zinc-500/20',
  skip: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300 shadow-yellow-500/20',
};

const VERDICT_ICON: Record<AnswerVerdict, string> = {
  correct: '✓',
  wrong: '✗',
  timeout: '⏱',
  skip: '→',
};

export default function FeedbackMessage({
  question,
  verdict,
  targetIndex,
}: {
  question: Question;
  verdict: AnswerVerdict;
  targetIndex?: number;
}) {
  const message = useMemo(
    () => formatFeedbackMessage(question, verdict, targetIndex),
    [question, verdict, targetIndex],
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center gap-3 rounded-xl border px-5 py-4 text-center text-base font-medium shadow-lg ${VERDICT_STYLES[verdict]}`}
    >
      <span className="text-xl" aria-hidden="true">
        {VERDICT_ICON[verdict]}
      </span>
      <span>{message}</span>
    </div>
  );
}