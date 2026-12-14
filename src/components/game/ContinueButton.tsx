import { useEffect, useRef } from 'react';
import { CONFIRM_BUTTON } from './inputs/inputStyles';

export default function ContinueButton({
  onContinue,
  disabled = false,
  autoFocus = true,
  label = 'ادامه',
}: {
  onContinue: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!autoFocus) return;
    buttonRef.current?.focus();
  }, [autoFocus]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onContinue();
    }
  }

  function handleClick() {
    if (disabled) return;
    onContinue();
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      className={CONFIRM_BUTTON}
    >
      {label}
    </button>
  );
}