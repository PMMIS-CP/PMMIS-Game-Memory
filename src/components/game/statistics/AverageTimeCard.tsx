import { formatDurationMs } from '../../../game/roundStats';

export default function AverageTimeCard({
  averageCorrectTimeMs,
  correctCount,
}: {
  averageCorrectTimeMs: number;
  correctCount: number;
}) {
  const hasData = correctCount > 0 && averageCorrectTimeMs > 0;
  const display = hasData ? formatDurationMs(averageCorrectTimeMs) : '—';
  const hint = hasData ? `از ${correctCount} پاسخ درست` : 'بدون پاسخ درست';

  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-center">
      <span className="text-lg leading-none" aria-hidden="true">
        ⏱
      </span>
      <span
        dir="ltr"
        className="font-mono text-xl font-semibold tabular-nums leading-tight text-zinc-100"
      >
        {display}
      </span>
      <span className="text-[11px] leading-tight text-zinc-400">
        متوسط زمان
      </span>
      <span className="text-[10px] leading-tight text-zinc-500">{hint}</span>
    </div>
  );
}