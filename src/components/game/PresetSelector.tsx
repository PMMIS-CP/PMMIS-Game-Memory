import { PRESET_LABELS, PRESET_ORDER } from '../../game/presets';
import { useGameSettings } from '../../game/settingsContext';

export default function PresetSelector() {
  const { state, applyPreset } = useGameSettings();
  const { settings, locked } = state;
  const currentPreset = settings.common.preset;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-zinc-300">پریست</span>
        {currentPreset === 'custom' && (
          <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-[10px] text-yellow-400">
            سفارشی
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        {PRESET_ORDER.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={locked}
            onClick={() => applyPreset(preset)}
            className={`rounded-lg px-2 py-2 text-xs transition ${
              currentPreset === preset
                ? 'bg-indigo-500 text-white'
                : 'bg-white/5 text-zinc-300 hover:bg-white/10'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {PRESET_LABELS[preset]}
          </button>
        ))}
      </div>
    </div>
  );
}