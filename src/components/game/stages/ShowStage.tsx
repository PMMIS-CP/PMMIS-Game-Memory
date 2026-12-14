import { useEffect, useState } from 'react';
import type { GameSettings, Question } from '../../../game/types';
import { getCalculationOperationInfo } from '../../../game/modes/calculationMode';
import ShowContent from './ShowContent';

export default function ShowStage({
  question,
  settings,
}: {
  question: Question;
  settings: GameSettings;
}) {
  const { displayDuration, gapDuration } = settings.common;
  const totalCycle = displayDuration + gapDuration;

  const isEquation = question.mode === 'equation';
  const totalItems = isEquation ? 1 : question.displayItems.length;
  const operationInfo =
    question.mode === 'calculation'
      ? getCalculationOperationInfo(question.operation)
      : null;

  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (totalItems === 0) return;

    setVisible(true);

    const hideId = window.setTimeout(() => {
      setVisible(false);
    }, displayDuration);

    let advanceId: number | undefined;
    if (!isEquation) {
      advanceId = window.setTimeout(() => {
        setIndex((prev) => (prev + 1 < totalItems ? prev + 1 : prev));
      }, totalCycle);
    }

    return () => {
      window.clearTimeout(hideId);
      if (advanceId !== undefined) window.clearTimeout(advanceId);
    };
  }, [index, totalItems, displayDuration, totalCycle, isEquation]);

  return (
    <div
      data-orb-native-cursor
      className="flex w-full flex-col items-center gap-6 px-4 py-6"
    >
      {operationInfo ? (
        <div
          dir="rtl"
          data-operation={question.mode === 'calculation' ? question.operation : undefined}
          role="note"
          aria-label={`عملیات: ${operationInfo.label}`}
          className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5"
        >
          <span
            dir="ltr"
            aria-hidden="true"
            className="font-mono text-base leading-none text-indigo-200"
          >
            {operationInfo.symbol}
          </span>
          <span className="text-[11px] font-medium text-indigo-100">
            محاسبهٔ {operationInfo.label}
          </span>
        </div>
      ) : null}

      <ShowContent question={question} index={index} visible={visible} />

      {!isEquation && totalItems > 1 && (
        <div
          dir="ltr"
          className="flex items-center gap-1.5"
          aria-label={`آیتم ${index + 1} از ${totalItems}`}
        >
          {Array.from({ length: totalItems }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === index
                  ? 'w-6 bg-indigo-400'
                  : i < index
                    ? 'w-1.5 bg-indigo-500/40'
                    : 'w-1.5 bg-zinc-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}