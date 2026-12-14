import { useEffect, useRef, useState } from 'react';
import { formatNumberForDisplay, normalizeNumericText } from '../../../game/utils/numbers';
import {
  BUTTON_ROW,
  CONFIRM_BUTTON,
  HINT_TEXT,
  INPUT_CONTAINER,
  OPTION_BUTTON,
  OPTION_BUTTON_SELECTED,
  OPTIONS_GRID,
  SKIP_BUTTON,
  WARNING_TEXT,
} from './inputStyles';

type MultipleChoiceInputProps = {
  options: number[];
  onSubmit: (value: number) => void;
  onSkip: () => void;
  disabled?: boolean;
};

export default function MultipleChoiceInput({
  options,
  onSubmit,
  onSkip,
  disabled = false,
}: MultipleChoiceInputProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormField =
        target !== null &&
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);

      if (e.key === 'Enter') {
        if (isFormField) return;
        const active = document.activeElement;
        if (containerRef.current?.contains(active)) {
          e.preventDefault();
        }
        return;
      }

      if (disabled) return;
      if (document.querySelector('[data-orb-modal="true"]')) return;
      if (isFormField) return;

      const key = normalizeNumericText(e.key);
      const index = Number(key) - 1;
      if (
        Number.isInteger(index) &&
        index >= 0 &&
        index < options.length &&
        /^[1-9]$/.test(key)
      ) {
        e.preventDefault();
        setSelectedIndex(index);
        setShowWarning(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [disabled, options.length]);

  useEffect(() => {
    if (!showWarning) return;
    const t = window.setTimeout(() => setShowWarning(false), 2000);
    return () => window.clearTimeout(t);
  }, [showWarning]);

  function handleConfirm() {
    if (disabled) return;
    if (selectedIndex === null) {
      setShowWarning(true);
      return;
    }
    onSubmit(options[selectedIndex]);
  }

  function handleSelect(index: number) {
    if (disabled) return;
    setSelectedIndex(index);
    setShowWarning(false);
  }

  return (
    <div className={INPUT_CONTAINER} ref={containerRef}>
      <div className={OPTIONS_GRID} role="radiogroup" aria-label="گزینه‌ها">
        {options.map((value, i) => {
          const selected = selectedIndex === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-keyshortcuts={String(i + 1)}
              disabled={disabled}
              onClick={() => handleSelect(i)}
              className={`${selected ? OPTION_BUTTON_SELECTED : OPTION_BUTTON} relative`}
            >
              <span
                aria-hidden="true"
                className="absolute left-2 top-1.5 font-mono text-[9px] text-zinc-500"
              >
                {i + 1}
              </span>
              <span dir="ltr">{formatNumberForDisplay(value)}</span>
            </button>
          );
        })}
      </div>

      {showWarning ? (
        <p className={WARNING_TEXT} role="alert" aria-live="polite">
          یک گزینه انتخاب کنید.
        </p>
      ) : (
        <p className={HINT_TEXT}>
          گزینهٔ درست رو انتخاب کن و تایید بزن (۱ تا ۴ هم میانبرن).
        </p>
      )}

      <div className={BUTTON_ROW}>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={disabled}
          className={CONFIRM_BUTTON}
        >
          تایید
        </button>
        <button type="button" onClick={onSkip} className={SKIP_BUTTON}>
          رد کن (Esc)
        </button>
      </div>
    </div>
  );
}