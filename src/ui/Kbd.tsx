import { cn } from './cn';

export function Kbd({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <kbd
      dir="ltr"
      className={cn(
        'inline-flex min-w-6 items-center justify-center rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-300',
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'dev';
  className?: string;
}) {
  const tones = {
    neutral: 'border-white/10 bg-white/5 text-zinc-300',
    success: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
    warning: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
    danger: 'border-red-400/25 bg-red-400/10 text-red-300',
    dev: 'border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-200',
  } as const;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
