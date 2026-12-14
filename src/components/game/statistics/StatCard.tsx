import type { ReactNode } from 'react';

export type StatCardTone =
  | 'neutral'
  | 'success'
  | 'danger'
  | 'warning'
  | 'muted';

const TONE_CONTAINER: Record<StatCardTone, string> = {
  neutral: 'border-white/10 bg-white/5',
  success: 'border-green-500/25 bg-green-500/5',
  danger: 'border-red-500/25 bg-red-500/5',
  warning: 'border-yellow-500/25 bg-yellow-500/5',
  muted: 'border-zinc-500/25 bg-zinc-500/5',
};

const TONE_VALUE_COLOR: Record<StatCardTone, string> = {
  neutral: 'text-zinc-100',
  success: 'text-green-300',
  danger: 'text-red-300',
  warning: 'text-yellow-300',
  muted: 'text-zinc-300',
};

export type StatCardProps = {
  label: string;
  value: string | number;
  icon?: ReactNode;
  tone?: StatCardTone;
  hint?: string;
};

export default function StatCard({
  label,
  value,
  icon,
  tone = 'neutral',
  hint,
}: StatCardProps) {
  const toneClass = TONE_VALUE_COLOR[tone];
  const containerClass = TONE_CONTAINER[tone];

  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-3 py-3 text-center ${containerClass}`}
    >
      {icon !== undefined && (
        <span className={`text-lg leading-none ${toneClass}`} aria-hidden="true">
          {icon}
        </span>
      )}
      <span
        dir="ltr"
        className={`font-mono text-xl font-semibold tabular-nums leading-tight ${toneClass}`}
      >
        {value}
      </span>
      <span className="text-[11px] leading-tight text-zinc-400">{label}</span>
      {hint && (
        <span className="text-[10px] leading-tight text-zinc-500">{hint}</span>
      )}
    </div>
  );
}