import { formatNumberForDisplay } from '../../game/utils/numbers';

type Size = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASS: Record<Size, string> = {
  sm: 'text-base',
  md: 'text-2xl',
  lg: 'text-4xl',
  xl: 'text-6xl sm:text-7xl',
};

export default function NumericDisplay({
  value,
  size = 'md',
  className = '',
  ariaLabel,
}: {
  value: number | string;
  size?: Size;
  className?: string;
  ariaLabel?: string;
}) {
  const display =
    typeof value === 'number' ? formatNumberForDisplay(value) : value;

  return (
    <span
      dir="ltr"
      aria-label={ariaLabel}
      className={`inline-block font-mono tabular-nums text-zinc-100 ${SIZE_CLASS[size]} ${className}`}
    >
      {display}
    </span>
  );
}