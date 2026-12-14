import { SLIDER_RANGES, WARNING_THRESHOLDS } from '../../../game/constants';
import { useGameSettings } from '../../../game/settingsContext';
import {
  InfinityNumberField,
  RangeField,
  SegmentedField,
  ToggleField,
} from './_shared';

export default function CommonSettingsPanel() {
  const { state, updateCommon } = useGameSettings();
  const { settings, locked } = state;
  const { common } = settings;

  const displayWarning =
    common.displayDuration < WARNING_THRESHOLDS.displayDurationYellow
      ? 'yellow'
      : undefined;

  return (
    <div className="space-y-3">
      <RangeField
        label="مدت نمایش هر آیتم"
        value={common.displayDuration}
        min={SLIDER_RANGES.displayDuration.min}
        max={SLIDER_RANGES.displayDuration.max}
        step={SLIDER_RANGES.displayDuration.step}
        unit="ms"
        warning={displayWarning}
        disabled={locked}
        onChange={(v) => updateCommon('displayDuration', v)}
      />
      <RangeField
        label="فاصله بین آیتم‌ها"
        value={common.gapDuration}
        min={SLIDER_RANGES.gapDuration.min}
        max={SLIDER_RANGES.gapDuration.max}
        step={SLIDER_RANGES.gapDuration.step}
        unit="ms"
        disabled={locked}
        onChange={(v) => updateCommon('gapDuration', v)}
      />
      <RangeField
        label="مکث قبل از سؤال"
        value={common.pauseBeforeQuestion}
        min={SLIDER_RANGES.pauseBeforeQuestion.min}
        max={SLIDER_RANGES.pauseBeforeQuestion.max}
        step={SLIDER_RANGES.pauseBeforeQuestion.step}
        unit="ms"
        disabled={locked}
        onChange={(v) => updateCommon('pauseBeforeQuestion', v)}
      />
      <InfinityNumberField
        label="زمان مجاز پاسخ"
        value={common.answerTimeLimit}
        min={SLIDER_RANGES.answerTimeLimit.min}
        max={SLIDER_RANGES.answerTimeLimit.max}
        step={SLIDER_RANGES.answerTimeLimit.step}
        disabled={locked}
        onChange={(v) => updateCommon('answerTimeLimit', v)}
      />
      <ToggleField
        label="نمایش تایمر پاسخ"
        checked={common.showAnswerTimer}
        disabled={locked}
        onChange={(v) => updateCommon('showAnswerTimer', v)}
      />
      <RangeField
        label="تعداد سؤال در راند"
        value={common.roundQuestionCount}
        min={SLIDER_RANGES.roundQuestionCount.min}
        max={SLIDER_RANGES.roundQuestionCount.max}
        step={SLIDER_RANGES.roundQuestionCount.step}
        disabled={locked}
        onChange={(v) => updateCommon('roundQuestionCount', v)}
      />
      <SegmentedField
        label="حالت پاسخ"
        value={common.answerMode}
        options={[
          { value: 'type', label: 'تایپ' },
          { value: 'multipleChoice', label: 'چندگزینه‌ای' },
        ]}
        disabled={locked}
        onChange={(v) => updateCommon('answerMode', v)}
      />
    </div>
  );
}