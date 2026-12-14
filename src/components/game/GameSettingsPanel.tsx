import { useMemo } from 'react';
import { useGameSettings } from '../../game/settingsContext';
import { getSettingsWarnings } from '../../game/warnings';
import CommonSettingsPanel from './panels/CommonSettingsPanel';
import RecallSettingsPanel from './panels/RecallSettingsPanel';
import CalculationSettingsPanel from './panels/CalculationSettingsPanel';
import EquationSettingsPanel from './panels/EquationSettingsPanel';
import PresetSelector from './PresetSelector';
import WarningsBanner from './WarningsBanner';
import StartRoundButton from './StartRoundButton';
import { SegmentedField } from './panels/_shared';
import { Lock } from 'lucide-react';

const MODE_LABELS = {
  recall: 'یادآوری',
  calculation: 'محاسبه',
  equation: 'معادله',
} as const;

const MODE_HINTS = {
  recall: 'اعداد را ببینید و به ترتیب یادآوری کنید.',
  calculation: 'عملوندها را حفظ کنید و حاصل را حساب کنید.',
  equation: 'مقدار x را در معادله پیدا کنید.',
} as const;

export default function GameSettingsPanel({
  onStartRound,
  showStartButton = false,
}: {
  onStartRound?: () => void;
  showStartButton?: boolean;
}) {
  const { state, setMode } = useGameSettings();
  const { settings, locked } = state;

  const warnings = useMemo(() => getSettingsWarnings(settings), [settings]);

  const modeSectionTitle =
    settings.mode === 'recall'
      ? 'تنظیمات حالت یادآوری'
      : settings.mode === 'calculation'
        ? 'تنظیمات حالت محاسبه'
        : 'تنظیمات حالت معادله';

  return (
    <div className="space-y-4">
      {locked && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs leading-relaxed text-amber-200"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            راند داره اجرا می‌شه؛ برای تغییر تنظیمات اول راند رو تموم کن یا
            از بازی بیا بیرون.
          </span>
        </div>
      )}

      <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
        <PresetSelector />
        <p className="mt-3 rounded-lg bg-white/[0.03] px-3 py-2 text-[10px] leading-relaxed text-zinc-500">
          پریست یه عکس لحظه‌ای از همهٔ تنظیماته؛ هر تغییر دستی، وضعیت رو
          می‌بره روی «سفارشی».
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
        <SegmentedField
          label="حالت بازی"
          value={settings.mode}
          options={[
            { value: 'recall', label: MODE_LABELS.recall },
            { value: 'calculation', label: MODE_LABELS.calculation },
            { value: 'equation', label: MODE_LABELS.equation },
          ]}
          disabled={locked}
          onChange={(value) => setMode(value)}
        />
        <p className="text-[10px] leading-relaxed text-zinc-500">
          {MODE_HINTS[settings.mode]}
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
        <h2 className="text-sm font-semibold text-zinc-100">تنظیمات مشترک</h2>
        <CommonSettingsPanel />
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
        <h2 className="text-sm font-semibold text-zinc-100">
          {modeSectionTitle}
        </h2>
        {settings.mode === 'recall' && <RecallSettingsPanel />}
        {settings.mode === 'calculation' && <CalculationSettingsPanel />}
        {settings.mode === 'equation' && <EquationSettingsPanel />}
      </section>

      <WarningsBanner warnings={warnings} />

      {showStartButton && (
        <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-3">
          <StartRoundButton onStart={onStartRound} />
        </div>
      )}
    </div>
  );
}
