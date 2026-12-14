import { SLIDER_RANGES, WARNING_THRESHOLDS } from '../../../game/constants';
import { useGameSettings } from '../../../game/settingsContext';
import { RangeField, SegmentedField, ToggleField } from './_shared';

type OperandCountKey = '2' | '3' | '4' | '5';

export default function CalculationSettingsPanel() {
  const { state, updateCalculation } = useGameSettings();
  const { settings, locked } = state;
  const { calculation } = settings;

  const answerWarning: 'yellow' | 'red' | undefined =
    calculation.answerDigits > WARNING_THRESHOLDS.answerDigitsRed
      ? 'red'
      : calculation.answerDigits > WARNING_THRESHOLDS.answerDigitsYellow
        ? 'yellow'
        : undefined;

  const showAllowNegative = calculation.operation === 'subtract';
  const showAllowDecimal = calculation.operation === 'divide';

  return (
    <div className="space-y-3">
      <SegmentedField
        label="عملیات"
        value={calculation.operation}
        options={[
          { value: 'sum', label: 'جمع' },
          { value: 'product', label: 'ضرب' },
          { value: 'subtract', label: 'تفریق' },
          { value: 'divide', label: 'تقسیم' },
        ]}
        disabled={locked}
        onChange={(v) => updateCalculation('operation', v)}
      />
      <SegmentedField<OperandCountKey>
        label="تعداد عملوند"
        value={String(calculation.operandCount) as OperandCountKey}
        options={[
          { value: '2', label: '۲' },
          { value: '3', label: '۳' },
          { value: '4', label: '۴' },
          { value: '5', label: '۵' },
        ]}
        disabled={locked}
        onChange={(v) =>
          updateCalculation('operandCount', Number(v) as 2 | 3 | 4 | 5)
        }
      />
      <RangeField
        label="تعداد ارقام عملوند"
        value={calculation.operandDigits}
        min={SLIDER_RANGES.operandDigits.min}
        max={SLIDER_RANGES.operandDigits.max}
        step={SLIDER_RANGES.operandDigits.step}
        disabled={locked}
        onChange={(v) => updateCalculation('operandDigits', v)}
      />
      <RangeField
        label="تعداد ارقام جواب"
        value={calculation.answerDigits}
        min={SLIDER_RANGES.answerDigits.min}
        max={SLIDER_RANGES.answerDigits.max}
        step={SLIDER_RANGES.answerDigits.step}
        warning={answerWarning}
        disabled={locked}
        onChange={(v) => updateCalculation('answerDigits', v)}
      />
      {showAllowNegative && (
        <ToggleField
          label="اعداد منفی مجاز"
          checked={calculation.allowNegative}
          disabled={locked}
          onChange={(v) => updateCalculation('allowNegative', v)}
        />
      )}
      {showAllowDecimal && (
        <ToggleField
          label="اعداد اعشاری مجاز"
          checked={calculation.allowDecimal}
          disabled={locked}
          onChange={(v) => updateCalculation('allowDecimal', v)}
        />
      )}
    </div>
  );
}