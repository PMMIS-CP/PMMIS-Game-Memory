import { useMemo } from 'react';
import { checkRecallAnswer } from '../../game/answerCheck';
import { formatNumberForDisplay } from '../../game/utils/numbers';
import { toPersianDigits } from '../../lib/format';

export default function DetailedFeedback({
  userAnswer,
  correctAnswer,
}: {
  userAnswer: number | number[] | null;
  correctAnswer: number | number[];
}) {
  const userArr = useMemo<Array<number | null>>(
    () => (Array.isArray(userAnswer) ? userAnswer : []),
    [userAnswer],
  );

  const correctArr = useMemo<number[]>(
    () => (Array.isArray(correctAnswer) ? correctAnswer : []),
    [correctAnswer],
  );

  const check = useMemo(
    () => checkRecallAnswer(userArr, correctArr),
    [userArr, correctArr],
  );

  return (
    <div
      dir="ltr"
      role="list"
      aria-label="جزئیات پاسخ هر عدد"
      aria-live="polite"
      className="flex w-full flex-wrap items-center justify-center gap-2 px-2"
    >
      {check.perItem.map((item, i) => {
        const userText =
          item.user !== null ? formatNumberForDisplay(item.user) : 'خالی';
        const expectedText = Number.isFinite(item.expected)
          ? formatNumberForDisplay(item.expected)
          : 'نامشخص';
        const label = item.correct
          ? `آیتم ${toPersianDigits(i + 1)}: درست، پاسخ ${userText}`
          : `آیتم ${toPersianDigits(
              i + 1,
            )}: غلط، پاسخ شما ${userText}، پاسخ درست ${expectedText}`;

        return (
          <div
            key={i}
            role="listitem"
            aria-label={label}
            className={`flex flex-col items-center gap-1 rounded-xl border px-3 py-2 ${
              item.correct
                ? 'border-green-500/40 bg-green-500/5'
                : 'border-red-500/40 bg-red-500/5'
            }`}
          >
            <span className="text-[10px] text-zinc-500" dir="ltr" aria-hidden="true">
              {i + 1}
            </span>
            <span
              dir="ltr"
              className={`font-mono text-sm ${
                item.correct ? 'text-green-300' : 'text-red-300'
              }`}
            >
              {item.user !== null
                ? formatNumberForDisplay(item.user)
                : '—'}
            </span>
            <span
              className={`text-xs ${
                item.correct ? 'text-green-400' : 'text-red-400'
              }`}
              aria-hidden="true"
            >
              {item.correct ? '✓' : '✗'}
            </span>
            {!item.correct && Number.isFinite(item.expected) && (
              <span
                dir="ltr"
                className="font-mono text-[11px] text-zinc-400"
                title="جواب درست"
              >
                <span className="sr-only">پاسخ درست: </span>
                {formatNumberForDisplay(item.expected)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}