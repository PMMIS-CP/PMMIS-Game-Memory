import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg' | 'icon';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-950/40 hover:brightness-110 active:brightness-95',
  secondary:
    'border border-white/10 bg-white/5 text-zinc-100 backdrop-blur hover:border-white/20 hover:bg-white/10',
  ghost:
    'text-zinc-300 hover:bg-white/5 hover:text-zinc-100',
  danger:
    'border border-red-500/30 bg-red-500/10 text-red-200 hover:bg-red-500/20',
  outline:
    'border border-indigo-400/40 bg-indigo-500/5 text-indigo-200 hover:bg-indigo-500/15',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-11 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-13 gap-2.5 rounded-2xl px-6 text-base sm:h-14',
  icon: 'h-10 w-10 rounded-full',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      block = false,
      leadingIcon,
      trailingIcon,
      className,
      type = 'button',
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex select-none items-center justify-center font-medium transition',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
          'disabled:pointer-events-none disabled:opacity-45',
          VARIANTS[variant],
          SIZES[size],
          block && 'w-full',
          className,
        )}
        {...rest}
      >
        {leadingIcon ? (
          <span aria-hidden="true" className="shrink-0">
            {leadingIcon}
          </span>
        ) : null}
        {children}
        {trailingIcon ? (
          <span aria-hidden="true" className="shrink-0">
            {trailingIcon}
          </span>
        ) : null}
      </button>
    );
  },
);
