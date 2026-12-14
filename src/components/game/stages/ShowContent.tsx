import type { Question } from '../../../game/types';
import NumericDisplay from '../NumericDisplay';

type Props = {
  question: Question;
  index: number;
  visible: boolean;
};

export default function ShowContent({ question, index, visible }: Props) {
  const visibilityClass = visible
    ? 'opacity-100 scale-100'
    : 'opacity-0 scale-90';

  const transitionClass = 'transition-all duration-200 ease-out';

  if (question.mode === 'equation') {
    return (
      <div className="flex w-full items-center justify-center">
        <div
          dir="ltr"
          className={`${transitionClass} ${visibilityClass} rounded-2xl border border-white/10 bg-zinc-900/60 px-6 py-4 font-mono text-3xl text-zinc-100 sm:text-4xl`}
        >
          {question.expression}
        </div>
      </div>
    );
  }

  const items = question.displayItems;
  const current = index < items.length ? items[index] : null;

  return (
    <div className="flex min-h-[7rem] w-full items-center justify-center">
      <div className={`${transitionClass} ${visibilityClass}`}>
        {current !== null ? (
          <NumericDisplay value={current} size="xl" />
        ) : (
          <span className="text-7xl text-zinc-700">·</span>
        )}
      </div>
    </div>
  );
}