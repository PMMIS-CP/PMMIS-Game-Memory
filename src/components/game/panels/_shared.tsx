import type { ReactNode } from 'react';

export function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
      <header>
        <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
        {description && (
          <p className="mt-1 text-xs text-zinc-400">{description}</p>
        )}
      </header>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="flex-1 text-xs text-zinc-300">{label}</label>
      <div className="flex items-center gap-1">
        <input
          type="number"
          dir="ltr"
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') return;
            const next = Number(raw);
            if (Number.isFinite(next)) onChange(next);
          }}
          className="w-24 rounded-md border border-white/10 bg-zinc-950/60 px-2 py-1 text-right font-mono text-sm text-zinc-100 outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
        />
        {unit && <span className="w-7 text-xs text-zinc-500">{unit}</span>}
      </div>
    </div>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  disabled,
  warning,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  warning?: 'yellow' | 'red';
}) {
  const valueClass =
    warning === 'red'
      ? 'text-red-400'
      : warning === 'yellow'
        ? 'text-yellow-400'
        : 'text-zinc-400';

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <label className="text-zinc-300">{label}</label>
        <span className={`font-mono ${valueClass}`} dir="ltr">
          {value}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
      <input
        type="range"
        dir="ltr"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (Number.isFinite(next)) onChange(next);
        }}
        className="w-full cursor-pointer accent-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
      />
    </div>
  );
}

export function ToggleField({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span>{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${
          checked ? 'bg-indigo-500' : 'bg-zinc-700'
        }`}
      >
        <span
          className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all"
          style={{ right: checked ? '1.125rem' : '0.125rem' }}
        />
      </span>
    </button>
  );
}

export function SegmentedField<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 text-xs text-zinc-300">{label}</div>
      <div className="flex flex-wrap gap-1 rounded-lg bg-white/5 p-1">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-md px-2 py-1.5 text-xs transition ${
              value === opt.value
                ? 'bg-indigo-500 text-white'
                : 'text-zinc-400 hover:text-white'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function InfinityNumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  disabled,
}: {
  label: string;
  value: number | 'infinity';
  min: number;
  max?: number;
  step?: number;
  onChange: (value: number | 'infinity') => void;
  disabled?: boolean;
}) {
  const isInfinite = value === 'infinity';
  const inputId = `infinity-field-${label.replace(/\s+/g, '-')}`;

  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={inputId} className="flex-1 text-xs text-zinc-300">
        {label}
      </label>
      <div className="flex items-center gap-2">
        {isInfinite ? (
          <span
            id={inputId}
            aria-label={label}
            className="w-24 text-center font-mono text-sm text-indigo-400"
          >
            ∞
          </span>
        ) : (
          <input
            id={inputId}
            type="number"
            dir="ltr"
            aria-label={label}
            value={value}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') return;
              const next = Number(raw);
              if (Number.isFinite(next)) onChange(next);
            }}
            className="w-24 rounded-md border border-white/10 bg-zinc-950/60 px-2 py-1 text-right font-mono text-sm text-zinc-100 outline-none focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          />
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(isInfinite ? min : 'infinity')}
          title={isInfinite ? 'تبدیل به عدد' : 'حالت بی‌نهایت'}
          className={`rounded-md px-2 py-1 text-sm transition ${
            isInfinite
              ? 'bg-indigo-500 text-white'
              : 'bg-white/5 text-zinc-300 hover:bg-white/10'
          } disabled:cursor-not-allowed disabled:opacity-40`}
        >
          ∞
        </button>
      </div>
    </div>
  );
}