import { SLIDER_RANGES } from '../../../game/constants';
import { useGameSettings } from '../../../game/settingsContext';
import { RangeField, SegmentedField, ToggleField } from './_shared';

export default function EquationSettingsPanel() {
  const { state, updateEquation } = useGameSettings();
  const { settings, locked } = state;
  const { equation } = settings;

  return (
    <div className="space-y-3">
      <SegmentedField
        label="قالب معادله"
        value={equation.template}
        options={[
          { value: 'ax+b=c', label: 'ax + b = c' },
          { value: 'x+(x-a)=b', label: 'x + (x - a) = b' },
        ]}
        disabled={locked}
        onChange={(v) => updateEquation('template', v)}
      />
      <RangeField
        label="تعداد ارقام x"
        value={equation.xDigits}
        min={SLIDER_RANGES.xDigits.min}
        max={SLIDER_RANGES.xDigits.max}
        step={SLIDER_RANGES.xDigits.step}
        disabled={locked}
        onChange={(v) => updateEquation('xDigits', v)}
      />
      <RangeField
        label="تعداد ارقام ضریب"
        value={equation.coefficientDigits}
        min={SLIDER_RANGES.coefficientDigits.min}
        max={SLIDER_RANGES.coefficientDigits.max}
        step={SLIDER_RANGES.coefficientDigits.step}
        disabled={locked}
        onChange={(v) => updateEquation('coefficientDigits', v)}
      />
      <ToggleField
        label="x اعشاری مجاز"
        checked={equation.allowDecimalX}
        disabled={locked}
        onChange={(v) => updateEquation('allowDecimalX', v)}
      />
      <ToggleField
        label="x منفی مجاز"
        checked={equation.allowNegativeX}
        disabled={locked}
        onChange={(v) => updateEquation('allowNegativeX', v)}
      />
    </div>
  );
}