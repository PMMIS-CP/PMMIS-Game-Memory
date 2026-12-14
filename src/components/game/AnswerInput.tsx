import type { GameSettings, Question } from '../../game/types';
import MultiFieldInput from './inputs/MultiFieldInput';
import MultipleChoiceInput from './inputs/MultipleChoiceInput';
import TypedInput from './inputs/TypedInput';

export type AnswerInputProps = {
  question: Question;
  settings: GameSettings;
  options?: number[];
  onSubmit: (answer: number | number[]) => void;
  onSkip: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
};

export default function AnswerInput({
  question,
  settings,
  options,
  onSubmit,
  onSkip,
  disabled = false,
  autoFocus = true,
}: AnswerInputProps) {
  const { answerMode } = settings.common;

  if (answerMode === 'multipleChoice') {
    if (!options || options.length === 0) {
      throw new Error(
        'AnswerInput: options required for multipleChoice mode',
      );
    }
    return (
      <MultipleChoiceInput
        options={options}
        onSubmit={(value) => onSubmit(value)}
        onSkip={onSkip}
        disabled={disabled}
      />
    );
  }

  const { allowDecimal, allowNegative } = resolveInputCapabilities(
    question,
    settings,
  );

  if (question.mode === 'recall') {
    const style = resolveRecallInputStyle(
      settings.recall.inputStyle,
      settings.recall.itemCount,
    );

    if (style === 'individual') {
      return (
        <MultiFieldInput
          count={settings.recall.itemCount}
          digits={settings.recall.operandDigits}
          onSubmit={(values) => onSubmit(values)}
          onSkip={onSkip}
          allowDecimal={allowDecimal}
          allowNegative={allowNegative}
          disabled={disabled}
          autoFocus={autoFocus}
        />
      );
    }

    return (
      <TypedInput
        sequence
        itemCount={settings.recall.itemCount}
        onSubmit={(values) => onSubmit(values)}
        onSkip={onSkip}
        allowDecimal={allowDecimal}
        allowNegative={allowNegative}
        disabled={disabled}
        autoFocus={autoFocus}
        hint={`${settings.recall.itemCount} عدد، با فاصله یا کاما جدا کنید`}
      />
    );
  }

  return (
    <TypedInput
      sequence={false}
      onSubmit={(value) => onSubmit(value)}
      onSkip={onSkip}
      allowDecimal={allowDecimal}
      allowNegative={allowNegative}
      disabled={disabled}
      autoFocus={autoFocus}
    />
  );
}

function resolveRecallInputStyle(
  style: GameSettings['recall']['inputStyle'],
  itemCount: number,
): 'individual' | 'single' {
  if (style === 'auto') {
    return itemCount <= 5 ? 'individual' : 'single';
  }
  return style;
}

function resolveInputCapabilities(
  question: Question,
  settings: GameSettings,
): { allowDecimal: boolean; allowNegative: boolean } {
  if (question.mode === 'recall') {
    return {
      allowDecimal: settings.recall.allowDecimal,
      allowNegative: settings.recall.allowNegative,
    };
  }
  if (question.mode === 'calculation') {
    return {
      allowDecimal:
        question.operation === 'divide' && settings.calculation.allowDecimal,
      allowNegative:
        question.operation === 'subtract' &&
        settings.calculation.allowNegative,
    };
  }
  return {
    allowDecimal: settings.equation.allowDecimalX,
    allowNegative: settings.equation.allowNegativeX,
  };
}