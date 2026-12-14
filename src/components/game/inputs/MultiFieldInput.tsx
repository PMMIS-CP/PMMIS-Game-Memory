import { useEffect, useMemo, useRef, useState } from 'react';
import {
  sanitizeSingleInput,
  validateUserInput,
} from '../../../game/utils/numbers';
import {
  BUTTON_ROW,
  CONFIRM_BUTTON,
  HINT_TEXT,
  INPUT_CONTAINER,
  INPUT_FIELD,
  INPUT_LABEL,
  MULTI_FIELD_CELL,
  MULTI_FIELD_ROW,
  SKIP_BUTTON,
  WARNING_TEXT,
} from './inputStyles';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function persianNumeral(n: number): string {
  return String(n)
    .split('')
    .map((d) => PERSIAN_DIGITS[Number(d)] ?? d)
    .join('');
}

type MultiFieldInputProps = {
  count: number;
  onSubmit: (values: number[]) => void;
  onSkip: () => void;
  allowDecimal: boolean;
  allowNegative: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  digits?: number;
  autoAdvance?: boolean;
};

export default function MultiFieldInput({
  count,
  onSubmit,
  onSkip,
  allowDecimal,
  allowNegative,
  disabled = false,
  autoFocus = true,
  digits,
  autoAdvance = true,
}: MultiFieldInputProps) {
  const [values, setValues] = useState<string[]>(() =>
    Array.from({ length: count }, () => ''),
  );
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, count);
  }, [count]);

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  const sanitizedValues = useMemo(
    () =>
      values.map(
        (value) =>
          sanitizeSingleInput(value, { allowDecimal, allowNegative }).value,
      ),
    [values, allowDecimal, allowNegative],
  );

  const issue = useMemo<string | null>(() => {
    for (const value of values) {
      if (!value) continue;
      const { issue: fieldIssue, value: sanitized } = sanitizeSingleInput(
        value,
        { allowDecimal, allowNegative },
      );
      if (fieldIssue) return fieldIssue;
      if (sanitized !== '' && validateUserInput(sanitized, {
        allowDecimal,
        allowNegative,
      }) === null) {
        return 'این عدد درست نیست؛ دوباره نگاه کن.';
      }
    }
    return null;
  }, [values, allowDecimal, allowNegative]);

  const parsedValues = useMemo<Array<number | null>>(
    () =>
      sanitizedValues.map((v) =>
        v === ''
          ? null
          : validateUserInput(v, { allowDecimal, allowNegative }),
      ),
    [sanitizedValues, allowDecimal, allowNegative],
  );

  const allValid = parsedValues.every((v) => v !== null);
  const canSubmit = allValid && !disabled;

  function submit() {
    if (!canSubmit) return;
    onSubmit(parsedValues as number[]);
  }

  function setFieldValue(index: number, next: string) {
    setValues((prev) => {
      const copy = prev.slice();
      copy[index] = next;
      return copy;
    });
  }

  function handleChange(index: number, raw: string) {
    setFieldValue(index, raw);

    if (
      disabled ||
      !autoAdvance ||
      allowDecimal ||
      index >= count - 1 ||
      typeof digits !== 'number' ||
      !Number.isFinite(digits) ||
      digits < 1
    ) {
      return;
    }

    const { value: sanitized, issue: fieldIssue } = sanitizeSingleInput(raw, {
      allowDecimal,
      allowNegative,
    });
    if (fieldIssue) return;

    const digitCount = sanitized.replace(/[^0-9]/g, '').length;
    if (
      digitCount >= Math.floor(digits) &&
      validateUserInput(sanitized, { allowDecimal, allowNegative }) !== null
    ) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (index < count - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        submit();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onSkip();
      return;
    }
    if (e.key === 'Backspace' && values[index] === '' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }
  }

  return (
    <div className={INPUT_CONTAINER}>
      <div className={MULTI_FIELD_ROW} dir="ltr">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={MULTI_FIELD_CELL}>
            <label className={INPUT_LABEL}>{persianNumeral(i + 1)}</label>
            <input
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              dir="ltr"
              inputMode={allowDecimal ? 'decimal' : 'numeric'}
              value={sanitizedValues[i]}
              disabled={disabled}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={INPUT_FIELD}
              aria-label={`عدد ${persianNumeral(i + 1)}`}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        ))}
      </div>

      {issue ? (
        <p className={WARNING_TEXT} role="status" aria-live="polite">
          {issue}
        </p>
      ) : (
        <p className={HINT_TEXT}>
          هر عدد رو که تایپ کنی، خودش می‌ره خونهٔ بعدی؛ با Enter هم می‌تونی
          بری جلو.
        </p>
      )}

      <div className={BUTTON_ROW}>
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          title={!canSubmit ? 'همه‌ی فیلدها را کامل کنید' : undefined}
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

