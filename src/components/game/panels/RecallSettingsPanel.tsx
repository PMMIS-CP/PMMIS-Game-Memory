import { SLIDER_RANGES, WARNING_THRESHOLDS } from '../../../game/constants';
import { useGameSettings } from '../../../game/settingsContext';
import { RangeField, SegmentedField, ToggleField } from './_shared';

export default function RecallSettingsPanel() {
  const { state, updateRecall } = useGameSettings();
  const { settings, locked } = state;
  const { recall } = settings;

  const itemWarning: 'yellow' | 'red' | undefined =
    recall.itemCount > WARNING_THRESHOLDS.itemCountRed
      ? 'red'
      : recall.itemCount > WARNING_THRESHOLDS.itemCountYellow
        ? 'yellow'
        : undefined;

  return (
    <div className="space-y-3">
      <RangeField
        label="تعداد آیتم‌ها"
        value={recall.itemCount}
        min={SLIDER_RANGES.itemCount.min}
        max={SLIDER_RANGES.itemCount.max}
        step={SLIDER_RANGES.itemCount.step}
        warning={itemWarning}
        disabled={locked}
        onChange={(v) => updateRecall('itemCount', v)}
      />
      <RangeField
        label="تعداد ارقام هر آیتم"
        value={recall.operandDigits}
        min={SLIDER_RANGES.operandDigits.min}
        max={SLIDER_RANGES.operandDigits.max}
        step={SLIDER_RANGES.operandDigits.step}
        disabled={locked}
        onChange={(v) => updateRecall('operandDigits', v)}
      />
      <ToggleField
        label="اعداد منفی مجاز"
        checked={recall.allowNegative}
        disabled={locked}
        onChange={(v) => updateRecall('allowNegative', v)}
      />
      <ToggleField
        label="اعداد اعشاری مجاز"
        checked={recall.allowDecimal}
        disabled={locked}
        onChange={(v) => updateRecall('allowDecimal', v)}
      />
      <SegmentedField
        label="نحوه‌ی ورود"
        value={recall.inputStyle}
        options={[
          { value: 'auto', label: 'خودکار' },
          { value: 'individual', label: 'فیلد جدا' },
          { value: 'single', label: 'یک فیلد' },
        ]}
        disabled={locked}
        onChange={(v) => updateRecall('inputStyle', v)}
      />
    </div>
  );
}