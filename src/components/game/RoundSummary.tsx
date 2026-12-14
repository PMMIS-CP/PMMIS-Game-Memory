import { useMemo } from 'react';
import { Copy, RotateCcw, Settings2, Home, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import type { GameMode, RoundStats } from '../../game/types';
import {
  formatSuccessRate,
  getPerformanceMessage,
  getPerformanceTier,
  type PerformanceTier,
} from '../../game/roundStats';
import { faNumber, faPercent } from '../../lib/format';
import StatCard from './statistics/StatCard';
import AverageTimeCard from './statistics/AverageTimeCard';
import { Badge } from '../../ui/Kbd';
import { Button } from '../../ui/Button';
import { cn } from '../../ui/cn';

const TIER_TEXT_CLASS: Record<PerformanceTier, string> = {
  perfect: 'text-green-300',
  great: 'text-emerald-300',
  good: 'text-emerald-300',
  fair: 'text-yellow-300',
  poor: 'text-red-300',
};

const MODE_LABELS: Record<GameMode, string> = {
  recall: 'یادآوری',
  calculation: 'محاسبه',
  equation: 'معادله',
};

const VERDICT_DOT: Record<string, string> = {
  correct: 'bg-emerald-400',
  wrong: 'bg-red-400',
  timeout: 'bg-zinc-400',
  skip: 'bg-amber-400',
};

const VERDICT_LABEL: Record<string, string> = {
  correct: 'درست',
  wrong: 'غلط',
  timeout: 'تایم‌اوت',
  skip: 'رد شده',
};

export type RoundSummaryProps = {
  stats: RoundStats;
  onPlayAgain: () => void;
  onOpenSettings: () => void;
  onBackToMenu: () => void;
  
  personalBest?: number;
  isNewRecord?: boolean;
  mode?: GameMode;
};

export default function RoundSummary({
  stats,
  onPlayAgain,
  onOpenSettings,
  onBackToMenu,
  personalBest,
  isNewRecord = false,
  mode,
}: RoundSummaryProps) {
  const tier = useMemo(() => getPerformanceTier(stats), [stats]);
  const message = useMemo(() => getPerformanceMessage(stats), [stats]);
  const rate = useMemo(() => formatSuccessRate(stats), [stats]);

  const statsLine = [
    `${stats.correct} از ${stats.total} پاسخ درست`,
    `دقت ${rate}`,
    `بهترین استریک ${stats.bestStreak}`,
  ].join(' · ');

  const copyResult = async () => {
    const text = [
      `بازی حافظه — ${mode ? MODE_LABELS[mode] : 'راند'}`,
      statsLine,
      `میانگین زمان پاسخ درست: ${
        stats.correct > 0 ? `${Math.round(stats.averageCorrectTimeMs)}ms` : '—'
      }`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      toast.success('کپی شد! هر جا خواستی بچسبونش.');
    } catch {
      toast.error('کپی نشد؛ مرورگر اجازه نداد. یه بار دیگه امتحان کن.');
    }
  };

  return (
    <div
      data-orb-native-cursor
      className="h-full w-full overflow-y-auto p-4 sm:p-6"
    >
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center justify-center gap-5">
        <header className="animate-fade-up flex flex-col items-center gap-2 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {mode ? <Badge tone="neutral">{MODE_LABELS[mode]}</Badge> : null}
            {isNewRecord ? (
              <Badge tone="success">
                <Trophy className="h-3 w-3" aria-hidden="true" />
                رکورد شخصی جدید
              </Badge>
            ) : personalBest !== undefined && personalBest > 0 ? (
              <Badge tone="neutral">
                بهترین قبلی: {faPercent(personalBest)}
              </Badge>
            ) : null}
            {stats.endedEarly ? <Badge tone="warning">پایان زودهنگام</Badge> : null}
          </div>

          <p
            className={`text-xl font-bold sm:text-2xl ${TIER_TEXT_CLASS[tier]}`}
          >
            {message}
          </p>
          <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-zinc-400">
            <span dir="ltr" className="font-mono tabular-nums text-zinc-100">
              {faNumber(stats.correct)} / {faNumber(stats.total)}
            </span>
            <span className="text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span dir="ltr" className="font-mono tabular-nums text-zinc-100">
              {faPercent(Math.round((stats.correct / Math.max(1, stats.total)) * 100))}
            </span>
          </p>
        </header>

        {stats.perQuestion.length > 0 ? (
          <div
            className="animate-fade-up stagger-1 flex w-full flex-wrap items-center justify-center gap-1.5"
            dir="ltr"
            role="list"
            aria-label="نتیجه‌ی هر سؤال"
          >
            {stats.perQuestion.map((result, index) => (
              <span
                key={index}
                role="listitem"
                title={`سؤال ${faNumber(index + 1)}: ${
                  VERDICT_LABEL[result.verdict] ?? result.verdict
                }`}
                aria-label={`سؤال ${faNumber(index + 1)}: ${
                  VERDICT_LABEL[result.verdict] ?? result.verdict
                }`}
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  VERDICT_DOT[result.verdict] ?? 'bg-zinc-500',
                )}
              />
            ))}
          </div>
        ) : null}

        <div className="animate-fade-up stagger-2 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard label="درست" value={stats.correct} icon="✓" tone="success" />
          <StatCard label="غلط" value={stats.wrong} icon="✗" tone="danger" />
          <StatCard label="تایم‌اوت" value={stats.timeout} icon="⏱" tone="muted" />
          <StatCard label="رد شد" value={stats.skip} icon="→" tone="warning" />
          <AverageTimeCard
            averageCorrectTimeMs={stats.averageCorrectTimeMs}
            correctCount={stats.correct}
          />
          <StatCard
            label="بهترین استریک"
            value={stats.bestStreak}
            icon="🔥"
            tone="neutral"
            hint={stats.bestStreak >= 3 ? 'عالی!' : undefined}
          />
        </div>

        <div className="animate-fade-up stagger-3 grid w-full grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
          <Button
            size="lg"
            onClick={onPlayAgain}
            leadingIcon={<RotateCcw className="h-4 w-4" />}
            className="sm:col-span-1"
          >
            راند جدید
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={onOpenSettings}
            leadingIcon={<Settings2 className="h-4 w-4" />}
          >
            تنظیمات
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={onBackToMenu}
            leadingIcon={<Home className="h-4 w-4" />}
          >
            بازگشت به منو
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => void copyResult()}
          leadingIcon={<Copy className="h-3.5 w-3.5" />}
          className="text-zinc-500"
        >
          کپی نتیجه
        </Button>
      </div>
    </div>
  );
}
