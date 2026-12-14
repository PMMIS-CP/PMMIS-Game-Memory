import { useMemo, useState } from 'react';
import {
  BarChart3,
  Flame,
  HelpCircle,
  Play,
  Settings2,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import type { GameMode } from '../game/types';
import { useHistory } from '../history/HistoryContext';
import {
  bestPerMode,
  summarizeHistory,
} from '../history/history';
import { faNumber, faPercent, toPersianDigits } from '../lib/format';
import { APP_VERSION } from '../config/app';
import { usePreferences } from '../preferences/PreferencesContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Kbd';
import HelpDialog from '../components/help/HelpDialog';
import { cn } from '../ui/cn';

const MODE_CARDS: ReadonlyArray<{
  mode: GameMode;
  title: string;
  hint: string;
}> = [
  { mode: 'recall', title: 'یادآوری', hint: 'اعداد رو حفظ کن' },
  { mode: 'calculation', title: 'محاسبه', hint: 'حاصل رو حساب کن' },
  { mode: 'equation', title: 'معادله', hint: 'x رو پیدا کن' },
];

const MODE_LABELS: Record<GameMode, string> = {
  recall: 'یادآوری',
  calculation: 'محاسبه',
  equation: 'معادله',
};


export default function MainMenuScreen({
  onPlay,
  onOpenSettings,
  onOpenHistory,
  onPlayMode,
  currentMode = 'calculation',
  currentPresetLabel,
  devMode = false,
}: {
  onPlay: () => void;
  onOpenSettings: () => void;
  onOpenHistory?: () => void;
  onPlayMode?: (mode: GameMode) => void;
  currentMode?: GameMode;
  currentPresetLabel?: string;
  devMode?: boolean;
}) {
  const [showHelp, setShowHelp] = useState(false);
  const { rounds } = useHistory();
  const { preferences, markHelpSeen } = usePreferences();

  const summary = useMemo(() => summarizeHistory(rounds), [rounds]);
  const best = useMemo(() => bestPerMode(rounds), [rounds]);

  const openHelp = () => {
    setShowHelp(true);
    markHelpSeen();
  };

  const hasHistory = rounds.length > 0;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-6 pb-20 pt-6">
        <header className="animate-fade-up text-center">
          <div className="mb-3 flex items-center justify-center gap-1.5">
            <Badge tone="neutral">
              نسخه <span dir="ltr">{toPersianDigits(APP_VERSION)}</span>
            </Badge>
            {devMode ? <Badge tone="dev">حالت توسعه</Badge> : null}
          </div>
          <h1 className="bg-gradient-to-br from-indigo-200 via-violet-300 to-fuchsia-300 bg-clip-text text-4xl font-extrabold leading-tight tracking-tight text-transparent sm:text-5xl">
            بازی حافظه
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
            یه چالش قشنگ برای حافظه و حساب ذهنی!
          </p>
        </header>

        {hasHistory ? (
          <div className="animate-fade-up stagger-1 grid w-full grid-cols-3 gap-2">
            <MiniStat
              icon={<Target className="h-3.5 w-3.5" />}
              label="دقت کل"
              value={faPercent(summary.accuracy)}
            />
            <MiniStat
              icon={<Flame className="h-3.5 w-3.5" />}
              label="بهترین استریک"
              value={faNumber(summary.bestStreak)}
            />
            <MiniStat
              icon={<Trophy className="h-3.5 w-3.5" />}
              label="راندها"
              value={faNumber(summary.totalRounds)}
            />
          </div>
        ) : null}

        <div className="animate-fade-up stagger-2 w-full space-y-2.5">
          <Button
            size="lg"
            block
            onClick={onPlay}
            leadingIcon={<Play className="h-5 w-5 fill-current" />}
            trailingIcon={
              <span className="mr-1 text-[11px] font-normal text-indigo-200/90">
                {MODE_LABELS[currentMode]}
                {currentPresetLabel ? ` · ${currentPresetLabel}` : ''}
              </span>
            }
            className="justify-between"
          >
            <span>شروع راند</span>
          </Button>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              size="md"
              onClick={onOpenSettings}
              leadingIcon={<Settings2 className="h-4 w-4" />}
            >
              تنظیمات
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={onOpenHistory ?? onOpenSettings}
              leadingIcon={<BarChart3 className="h-4 w-4" />}
            >
              آمار و تاریخچه
            </Button>
          </div>
        </div>

        <section
          aria-labelledby="quick-modes-title"
          className="animate-fade-up stagger-3 w-full"
        >
          <h2
            id="quick-modes-title"
            className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500"
          >
            شروع سریع یک حالت
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {MODE_CARDS.map((card) => {
              const record = best[card.mode];
              const active = currentMode === card.mode;
              return (
                <button
                  key={card.mode}
                  type="button"
                  onClick={() => {
                    if (onPlayMode) onPlayMode(card.mode);
                    else onOpenSettings();
                  }}
                  aria-label={`شروع حالت ${card.title}`}
                  className={cn(
                    'group flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-center transition',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                    active
                      ? 'border-indigo-400/40 bg-indigo-500/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]',
                  )}
                >
                  <span className="text-xs font-semibold text-zinc-100">
                    {card.title}
                  </span>
                  <span className="text-[9px] leading-tight text-zinc-500">
                    {card.hint}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                    {record ? (
                      <>
                        <Sparkles className="h-2.5 w-2.5 text-amber-300" />
                        {faPercent(record.score)}
                      </>
                    ) : (
                      '—'
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="animate-fade-up stagger-4 flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={openHelp}
            leadingIcon={<HelpCircle className="h-4 w-4" />}
          >
            راهنما
            {!preferences.helpSeen ? (
              <span
                aria-hidden="true"
                className="mr-0.5 h-1.5 w-1.5 rounded-full bg-indigo-400"
              />
            ) : null}
          </Button>
          <span className="text-zinc-700" aria-hidden="true">
            ·
          </span>
          <span className="text-[10px] text-zinc-600">
            حافظه، حساب، تمرکز
          </span>
        </div>
      </div>

      {showHelp ? (
        <HelpDialog open onClose={() => setShowHelp(false)} />
      ) : null}
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-2.5 py-2 backdrop-blur">
      <div className="flex items-center gap-1 text-[10px] text-zinc-500">
        <span aria-hidden="true">{icon}</span>
        <span className="truncate">{label}</span>
      </div>
      <p
        dir="ltr"
        className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-100"
      >
        {value}
      </p>
    </div>
  );
}
