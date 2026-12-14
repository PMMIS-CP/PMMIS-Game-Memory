import { toPersianDigits } from '../../lib/format';

export default function ProgressBar({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.min(Math.max(1, current), safeTotal);
  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div dir="rtl" className="flex w-full items-center gap-2.5 text-[11px]">
      <span className="shrink-0 whitespace-nowrap text-zinc-300">
        سؤال{' '}
        <span dir="ltr" className="font-mono tabular-nums text-zinc-100">
          {toPersianDigits(safeCurrent)}
        </span>{' '}
        از{' '}
        <span dir="ltr" className="font-mono tabular-nums text-zinc-400">
          {toPersianDigits(safeTotal)}
        </span>
      </span>
      <div
        className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`پیشرفت راند: سؤال ${toPersianDigits(
          safeCurrent,
        )} از ${toPersianDigits(safeTotal)}`}
      >
        <div
          className="absolute inset-y-0 right-0 rounded-full bg-gradient-to-l from-indigo-400 to-fuchsia-500 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
