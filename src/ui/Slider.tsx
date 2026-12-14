import { useId } from 'react';
import { cn } from './cn';

export function SliderField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
  hint,
  disabled = false,
  unit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  unit?: string;
}) {
  const id = useId();
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const display = formatValue
    ? formatValue(value)
    : `${Number.isInteger(value) ? value : Number(value.toFixed(2))}${
        unit ? ` ${unit}` : ''
      }`;

  return (
    <div className={cn('space-y-1.5', disabled && 'opacity-60')}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs text-zinc-300">
          {label}
        </label>
        <output
          htmlFor={id}
          dir="ltr"
          className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-200"
        >
          {display}
        </output>
      </div>

      <input
        id={id}
        type="range"
        dir="ltr"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={display}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-indigo-500 outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 disabled:cursor-not-allowed"
        style={{
          background: `linear-gradient(to right, rgb(99 102 241) ${percent}%, rgba(255,255,255,0.10) ${percent}%)`,
        }}
      />

      {hint ? (
        <p className="text-[10px] leading-relaxed text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}
