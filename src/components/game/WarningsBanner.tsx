import type { SettingsWarning } from '../../game/warnings';

export default function WarningsBanner({
  warnings,
}: {
  warnings: SettingsWarning[];
}) {
  if (warnings.length === 0) return null;

  return (
    <div className="space-y-2" role="status" aria-live="polite">
      {warnings.map((w) => (
        <div
          key={w.id}
          className={`rounded-lg border px-3 py-2 text-xs ${
            w.level === 'red'
              ? 'border-red-500/30 bg-red-500/10 text-red-300'
              : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300'
          }`}
        >
          {w.message}
        </div>
      ))}
    </div>
  );
}