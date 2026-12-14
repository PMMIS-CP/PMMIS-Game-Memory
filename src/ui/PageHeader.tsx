import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';

export function PageHeader({
  title,
  subtitle,
  onBack,
  backLabel = 'بازگشت',
  actions,
  className,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        'sticky top-0 z-20 -mx-4 mb-4 flex items-center gap-3 border-b border-white/10 bg-zinc-950/80 py-3 pl-4 pr-16 backdrop-blur-xl sm:-mx-6 sm:pl-6 sm:pr-20',
        className,
      )}
    >
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          title={backLabel}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:bg-white/10 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-semibold text-zinc-100 sm:text-base">
          {title}
        </h1>
        {subtitle ? (
          <p className="truncate text-[11px] text-zinc-500">{subtitle}</p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
