import { useId } from 'react';
import { cn } from './cn';

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}) {
  const autoId = useId();
  const switchId = id ?? autoId;

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5',
        disabled && 'opacity-60',
      )}
    >
      <div className="min-w-0">
        <label
          htmlFor={switchId}
          className="block cursor-pointer text-xs font-medium text-zinc-200"
        >
          {label}
        </label>
        {description ? (
          <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">
            {description}
          </p>
        ) : null}
      </div>

      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
          'disabled:cursor-not-allowed',
          checked
            ? 'border-indigo-400/40 bg-indigo-500'
            : 'border-white/10 bg-zinc-700',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all',
            checked ? 'right-0.5' : 'right-5.5',
          )}
          style={{ height: 18, width: 18 }}
        />
      </button>
    </div>
  );
}
