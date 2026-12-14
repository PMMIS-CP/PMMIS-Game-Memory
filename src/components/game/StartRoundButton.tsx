import { Lock } from 'lucide-react';
import { useGameSettings } from '../../game/settingsContext';

export default function StartRoundButton({
  onStart,
}: {
  onStart?: () => void;
}) {
  const { state, lock } = useGameSettings();
  const { locked } = state;

  function handleClick() {
    if (locked) return;
    lock();
    onStart?.();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={locked}
      className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 sm:h-13"
    >
      {locked ? (
        <>
          <Lock className="h-4 w-4" aria-hidden="true" />
          راند داره اجرا می‌شه…
        </>
      ) : (
        'شروع راند'
      )}
    </button>
  );
}
