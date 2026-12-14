import { useEffect, useMemo, useRef, useState } from 'react';
import {
  sanitizeSequenceInput,
  sanitizeSingleInput,
  splitSequenceInput,
  validateUserInput,
} from '../../../game/utils/numbers';
import {
  BUTTON_ROW,
  CONFIRM_BUTTON,
  HINT_TEXT,
  INPUT_CONTAINER,
  INPUT_SINGLE,
  SKIP_BUTTON,
  WARNING_TEXT,
} from './inputStyles';

type TypedInputSingleProps = {
  sequence?: false;
  onSubmit: (value: number) => void;
  onSkip: () => void;
  allowDecimal: boolean;
  allowNegative: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  hint?: string;
};

type TypedInputSequenceProps = {
  sequence: true;
  itemCount: number;
  onSubmit: (values: number[]) => void;
  onSkip: () => void;
  allowDecimal: boolean;
  allowNegative: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  hint?: string;
};

export type TypedInputProps =
  | TypedInputSingleProps
  | TypedInputSequenceProps;

export default function TypedInput(props: TypedInputProps) {
  const {
    allowDecimal,
    allowNegative,
    disabled = false,
    autoFocus = true,
    hint,
    onSkip,
  } = props;
  const sequence = props.sequence === true;
  const itemCount = sequence ? props.itemCount : 0;

  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRef.current?.focus();
    }
  }, [autoFocus, disabled]);

  const sanitized = useMemo(
    () =>
      sequence
        ? { value: sanitizeSequenceInput(value), issue: null }
        : sanitizeSingleInput(value, { allowDecimal, allowNegative }),
    [value, sequence, allowDecimal, allowNegative],
  );

  const sanitizedValue = sanitized.value;

  const parsed = useMemo<number | number[] | null>(() => {
    if (sanitizedValue.trim() === '') return null;
    if (sequence) {
      return parseSequence(
        sanitizedValue,
        itemCount,
        allowDecimal,
        allowNegative,
      );
    }
    return validateUserInput(sanitizedValue, {
      allowDecimal,
      allowNegative,
    });
  }, [sanitizedValue, sequence, itemCount, allowDecimal, allowNegative]);

  const issue = useMemo<string | null>(() => {
    if (sanitized.issue) return sanitized.issue;
    if (!sequence) return null;
    const parts = splitSequenceInput(sanitizedValue);
    if (parts.length === 0) return null;
    if (!allowDecimal && parts.some((part) => part.includes('.'))) {
      return 'اینجا جواب اعشاری نداریم؛ عدد صحیح بنویس.';
    }
    if (!allowNegative && parts.some((part) => part.startsWith('-'))) {
      return 'اینجا جواب منفی نداریم؛ علامت منفی رو بردار.';
    }
    if (parts.length > itemCount) {
      return `${itemCount} عدد لازمه؛ فعلاً ${parts.length} تا نوشتی.`;
    }
    return null;
  }, [sanitized.issue, sequence, sanitizedValue, allowDecimal, allowNegative, itemCount]);

  const canSubmit = parsed !== null && !disabled;

  function submit() {
    if (!canSubmit || parsed === null) return;
    if (sequence) {
      props.onSubmit(parsed as number[]);
    } else {
      props.onSubmit(parsed as number);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  }

  const placeholder = sequence
    ? itemCount === 1
      ? 'یه عدد بنویس'
      : `${itemCount} عدد، با فاصله یا کاما`
    : 'جوابت رو بنویس';

  return (
    <div className={INPUT_CONTAINER}>
      <div className="flex w-full items-center justify-center gap-2">
        <input
          ref={inputRef}
          type="text"
          dir="ltr"
          inputMode={allowDecimal ? 'decimal' : 'numeric'}
          value={sanitizedValue}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={INPUT_SINGLE}
          aria-label="پاسخ"
          autoComplete="off"
          spellCheck={false}
        />
        {allowNegative && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => toggleSign()}
            className="rounded-xl border border-white/15 bg-zinc-900/80 px-3 py-3 text-lg font-mono text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="تغییر علامت"
          >
            ±
          </button>
        )}
      </div>

      {issue ? (
        <p className={WARNING_TEXT} role="status" aria-live="polite">
          {issue}
        </p>
      ) : hint ? (
        <p className={HINT_TEXT}>{hint}</p>
      ) : null}

      <div className={BUTTON_ROW}>
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          title={!canSubmit ? 'پاسخ معتبر وارد کنید' : undefined}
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

  function toggleSign() {
    setValue((prev) => {
      if (prev.startsWith('-')) return prev.slice(1);
      if (prev === '') return '-';
      return '-' + prev;
    });
  }
}

function parseSequence(
  raw: string,
  expectedCount: number,
  allowDecimal: boolean,
  allowNegative: boolean,
): number[] | null {
  const parts = splitSequenceInput(raw);
  if (parts.length !== expectedCount) return null;

  const parsed: number[] = [];
  for (const part of parts) {
    const num = validateUserInput(part, { allowDecimal, allowNegative });
    if (num === null) return null;
    parsed.push(num);
  }
  return parsed;
}
