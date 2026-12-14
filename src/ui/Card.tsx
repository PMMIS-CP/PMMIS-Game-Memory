import type { ReactNode } from 'react';
import { cn } from './cn';

export function Card({
  children,
  className,
  tone = 'default',
}: {
  children: ReactNode;
  className?: string;
  tone?: 'default' | 'muted' | 'accent';
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border p-4 sm:p-5',
        tone === 'default' &&
          'border-white/10 bg-zinc-900/70 shadow-lg shadow-black/20 backdrop-blur-xl',
        tone === 'muted' && 'border-white/5 bg-zinc-900/40',
        tone === 'accent' &&
          'border-indigo-400/20 bg-indigo-500/[0.07] shadow-lg shadow-indigo-950/30',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-3 flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
        {description ? (
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function SectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500',
        className,
      )}
    >
      {children}
    </p>
  );
}
