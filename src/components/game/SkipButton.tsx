import { useEffect } from 'react';
import { SKIP_BUTTON } from './inputs/inputStyles';

export default function SkipButton({
  onSkip,
  disabled = false,
  registerKeyboard = true,
}: {
  onSkip: () => void;
  disabled?: boolean;
  registerKeyboard?: boolean;
}) {
  useEffect(() => {
    if (!registerKeyboard || disabled) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (e.defaultPrevented) return;
      if (document.querySelector('[data-orb-modal="true"]')) return;
      e.preventDefault();
      onSkip();
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onSkip, registerKeyboard, disabled]);

  return (
    <button
      type="button"
      onClick={onSkip}
      disabled={disabled}
      className={SKIP_BUTTON}
      aria-label="رد کردن سؤال (Esc)"
    >
      رد کن (Esc)
    </button>
  );
}