import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarDays,
  Clock3,
  Flame,
  Play,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import type { GameMode } from '../game/types';
import { GAME_MODES } from '../game/constants';
import { useHistory } from '../history/HistoryContext';
import {
  accuracySeries,
  summarizeHistory,
  verdictBreakdown,
} from '../history/history';
import {
  faNumber,
  faPercent,
  formatDuration,
  formatJalaliDateTime,
  formatRelativeDay,
} from '../lib/format';
import { PageHeader } from '../ui/PageHeader';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Kbd';
import { EmptyState } from '../ui/EmptyState';
import { StatTile } from '../ui/StatTile';
import { cn } from '../ui/cn';

const MODE_LABELS: Record<GameMode, string> = {
  recall: 'یادآوری',
  calculation: 'محاسبه',
  equation: 'معادله',
};

type Filter = 'all' | GameMode;

const FILTERS: ReadonlyArray<{ id: Filter; label: string }> = [
  { id: 'all', label: 'همه' },
  { id: 'recall', label: 'یادآوری' },
  { id: 'calculation', label: 'محاسبه' },
  { id: 'equation', label: 'معادله' },
];

const AXIS_STYLE = { fill: '#a1a1aa', fontSize: 10 } as const;

export default function HistoryScreen({
  onBack,
  onPlay,
}: {
  onBack: () => void;
  onPlay: () => void;
}) {
  const { rounds, removeRound } = useHistory();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? rounds : rounds.filter((r) => r.mode === filter)),
    [rounds, filter],
  );

  const summary = useMemo(() => summarizeHistory(filtered), [filtered]);
  const series = useMemo(() => accuracySeries(filtered, 14), [filtered]);
  const verdicts = useMemo(() => verdictBreakdown(filtered), [filtered]);
  const modeData = useMemo(
    () =>
      GAME_MODES.map((mode) => ({
        mode,
        label: MODE_LABELS[mode],
        دقت: summary.perMode[mode].accuracy,
        راند: summary.perMode[mode].rounds,
      })),
    [summary],
  );

  const recent = filtered.slice(0, 30);

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 pb-24 sm:px-6">
          <PageHeader
            title="آمار و تاریخچه"
            subtitle={`${faNumber(rounds.length)} راند ذخیره‌شده`}
            onBack={onBack}
            backLabel="بازگشت به منو"
            actions={
              <Button
                size="sm"
                onClick={onPlay}
                leadingIcon={<Play className="h-3.5 w-3.5 fill-current" />}
              >
                راند جدید
              </Button>
            }
          />

          {rounds.length === 0 ? (
            <EmptyState
              icon={<BarChart3 className="h-5 w-5" />}
              title="هنوز هیچ راندی ثبت نشده"
              description="بعد از اولین راند، دقت و روند پیشرفتت اینجا جمع می‌شه."
              action={
                <Button size="sm" onClick={onPlay}>
                  شروع اولین راند
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              {rounds.length > 1 ? (
                <div
                  role="group"
                  aria-label="فیلتر حالت بازی"
                  className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.03] p-1"
                >
                  {FILTERS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={filter === item.id}
                      onClick={() => setFilter(item.id)}
                      className={cn(
                        'flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs transition',
                        filter === item.id
                          ? 'bg-indigo-500/90 text-white'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100',
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {filtered.length === 0 ? (
                <EmptyState
                  icon={<BarChart3 className="h-5 w-5" />}
                  title="توی این حالت هنوز راندی نداری"
                  description="فیلتر رو عوض کن یا یه راند توی همین حالت بازی کن."
                  action={
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setFilter('all')}
                    >
                      نمایش همه‌ی راندها
                    </Button>
                  }
                />
              ) : (
                <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <StatTile
                  label="دقت"
                  value={faPercent(summary.accuracy)}
                  icon={<Target className="h-3.5 w-3.5" />}
                  tone="success"
                />
                <StatTile
                  label="راندها"
                  value={faNumber(summary.totalRounds)}
                  icon={<Trophy className="h-3.5 w-3.5" />}
                />
                <StatTile
                  label="بهترین استریک"
                  value={faNumber(summary.bestStreak)}
                  icon={<Flame className="h-3.5 w-3.5" />}
                  tone="warning"
                />
                <StatTile
                  label="میانگین پاسخ"
                  value={
                    summary.averageTimeMs > 0
                      ? formatDuration(summary.averageTimeMs)
                      : '—'
                  }
                  icon={<Clock3 className="h-3.5 w-3.5" />}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 sm:col-span-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <CalendarDays className="h-3.5 w-3.5" />
                    زنجیره‌ی روزهای فعال
                  </div>
                  <p
                    dir="ltr"
                    className="mt-0.5 font-mono text-lg font-semibold text-zinc-100"
                  >
                    {faNumber(summary.dailyStreak)} روز
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <Activity className="h-3.5 w-3.5" />
                    کل سؤال‌ها
                  </div>
                  <p
                    dir="ltr"
                    className="mt-0.5 font-mono text-lg font-semibold text-zinc-100"
                  >
                    {faNumber(summary.totalQuestions)}
                  </p>
                </div>
              </div>

              <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-100">
                    روند دقت
                  </h2>
                  <Badge tone="neutral">{faNumber(series.length)} راند</Badge>
                </div>
                {series.length >= 2 ? (
                  <div dir="ltr" className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={series}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                        />
                        <XAxis
                          dataKey="index"
                          tick={AXIS_STYLE}
                          stroke="rgba(255,255,255,0.12)"
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={AXIS_STYLE}
                          stroke="rgba(255,255,255,0.12)"
                          width={30}
                        />
                        <Tooltip
                          contentStyle={{
                            background: '#18181b',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: 12,
                            fontSize: 11,
                            direction: 'rtl',
                          }}
                          formatter={(value) => [
                            `${faNumber(Number(value))}٪`,
                            'دقت',
                          ]}
                          labelFormatter={(label) => `راند ${faNumber(Number(label))}`}
                        />
                        <Line
                          type="monotone"
                          dataKey="accuracy"
                          stroke="#818cf8"
                          strokeWidth={2}
                          dot={{ r: 3, fill: '#818cf8' }}
                          activeDot={{ r: 5 }}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="rounded-xl bg-white/[0.03] px-3 py-6 text-center text-[11px] text-zinc-500">
                    برای دیدن نمودار روند، حداقل دو راند ثبت کنید.
                  </p>
                )}
              </section>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                  <h2 className="mb-2 text-sm font-semibold text-zinc-100">
                    ترکیب پاسخ‌ها
                  </h2>
                  <div dir="ltr" className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={verdicts.filter((v) => v.count > 0)}
                          dataKey="count"
                          nameKey="label"
                          innerRadius={38}
                          outerRadius={62}
                          paddingAngle={2}
                          isAnimationActive={false}
                        >
                          {verdicts
                            .filter((v) => v.count > 0)
                            .map((entry) => (
                              <Cell key={entry.verdict} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: '#18181b',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: 12,
                            fontSize: 11,
                            direction: 'rtl',
                          }}
                          formatter={(value, name) => [
                            faNumber(Number(value)),
                            String(name),
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-1">
                    {verdicts.map((item) => (
                      <li
                        key={item.verdict}
                        className="flex items-center gap-1 text-[10px] text-zinc-400"
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.label} ({faNumber(item.count)})
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                  <h2 className="mb-2 text-sm font-semibold text-zinc-100">
                    دقت به تفکیک حالت
                  </h2>
                  <div dir="ltr" className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={modeData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.08)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tick={AXIS_STYLE}
                          stroke="rgba(255,255,255,0.12)"
                          interval={0}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={AXIS_STYLE}
                          stroke="rgba(255,255,255,0.12)"
                          width={30}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                          contentStyle={{
                            background: '#18181b',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: 12,
                            fontSize: 11,
                            direction: 'rtl',
                          }}
                          formatter={(value) => [
                            `${faNumber(Number(value))}٪`,
                            'دقت',
                          ]}
                        />
                        <Bar
                          dataKey="دقت"
                          fill="#818cf8"
                          radius={[6, 6, 0, 0]}
                          isAnimationActive={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              </div>

              <section className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-100">
                    راندهای اخیر
                  </h2>
                  <span className="text-[10px] text-zinc-500">
                    {faNumber(recent.length)} از {faNumber(filtered.length)}
                  </span>
                </div>

                <ul className="divide-y divide-white/5">
                  {recent.map((round) => (
                    <li
                      key={round.id}
                      className="flex items-center gap-2 py-2.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 font-mono text-xs font-semibold text-indigo-300" dir="ltr">
                        {faNumber(round.score)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-200">
                          <span className="font-medium">
                            {MODE_LABELS[round.mode]}
                          </span>
                          <span className="text-zinc-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-zinc-400" dir="ltr">
                            {faNumber(round.stats.correct)}/
                            {faNumber(round.stats.total)}
                          </span>
                          {round.stats.endedEarly ? (
                            <Badge tone="warning">نیمه‌کاره</Badge>
                          ) : null}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                          {formatRelativeDay(round.finishedAt)} ·{' '}
                          {formatJalaliDateTime(round.finishedAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`حذف راند ${formatJalaliDateTime(
                          round.finishedAt,
                        )}`}
                        title="حذف این راند"
                        onClick={() => {
                          removeRound(round.id);
                          toast.success('راند از تاریخچه حذف شد.');
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
