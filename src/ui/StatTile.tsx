import { cn } from './cn';

export function StatTile({
  label,
  value,
  hint,
  icon,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'accent';
}) {
  const tones = {
    neutral: 'text-zinc-100',
    success: 'text-emerald-300',
    warning: 'text-amber-300',
    danger: 'text-red-300',
    accent: 'text-indigo-300',
  } as const;

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-3 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-zinc-400">{label}</p>
        {icon ? (
          <span aria-hidden="true" className="text-zinc-500">
            {icon}
          </span>
        ) : null}
      </div>
      <p
        dir="ltr"
        className={cn(
          'mt-1.5 font-mono text-xl font-semibold tabular-nums',
          tones[tone],
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-[10px] text-zinc-500">{hint}</p> : null}
    </div>
  );
}
