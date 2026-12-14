import { useState, type ReactNode, type RefObject } from 'react';
import { ChevronDown, FlaskConical, Lock, X } from 'lucide-react';
import type { BehaviorName } from './types';
import type { GameOrbRef, OrbEventName } from '../../game/effects/types';
import { Dialog } from '../../ui/Dialog';
import { Button } from '../../ui/Button';
import { SliderField } from '../../ui/Slider';
import { cn } from '../../ui/cn';

const EVENTS: ReadonlyArray<{ name: OrbEventName; label: string }> = [
  { name: 'item-show', label: 'نمایش آیتم' },
  { name: 'item-hide', label: 'پنهان آیتم' },
  { name: 'equation-show', label: 'نمایش معادله' },
  { name: 'question-appear', label: 'ظهور سوال' },
  { name: 'timer-start', label: 'شروع تایمر' },
  { name: 'timer-stop', label: 'توقف تایمر' },
  { name: 'answer-correct', label: 'پاسخ درست' },
  { name: 'answer-wrong', label: 'پاسخ غلط' },
  { name: 'answer-timeout', label: 'تایم‌اوت' },
  { name: 'answer-skip', label: 'رد کردن' },
  { name: 'streak-milestone', label: 'استریک' },
  { name: 'round-start', label: 'شروع راند' },
  { name: 'round-end', label: 'پایان راند' },
];

const BEHAVIORS: ReadonlyArray<{ name: BehaviorName; label: string }> = [
  { name: 'reverse-flow', label: 'معکوس' },
  { name: 'slow-flow', label: 'کند' },
  { name: 'fast-flow', label: 'سریع' },
  { name: 'freeze-flow', label: 'توقف' },
  { name: 'dim', label: 'تاریک' },
  { name: 'pulse', label: 'پالس' },
];

const TIMER_PRESETS_MS = [3000, 5000, 10000, 30000] as const;

type OrbDevPanelProps = {
  orbRef: RefObject<GameOrbRef | null>;
  enabled: boolean;
  onEnableRequest: () => void;
};

export default function OrbDevPanel({
  orbRef,
  enabled,
  onEnableRequest,
}: OrbDevPanelProps) {
  const [open, setOpen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [timerDuration, setTimerDuration] = useState<number>(10000);
  const [behaviorIntensity, setBehaviorIntensity] = useState<number>(1.5);
  const [behaviorDuration, setBehaviorDuration] = useState<number>(800);

  function triggerEvent(name: OrbEventName): void {
    const ref = orbRef.current;
    if (!ref) return;
    ref.trigger(
      name,
      name === 'timer-start' ? { durationMs: timerDuration } : undefined,
    );
  }

  function triggerBehavior(name: BehaviorName): void {
    orbRef.current?.setBehavior(name, {
      durationMs: behaviorDuration,
      intensity: behaviorIntensity,
    });
  }

  return (
    <>
      <button
        type="button"
        data-orb-native-cursor
        data-dev-panel-toggle
        aria-expanded={enabled ? open : false}
        aria-label={
          enabled
            ? open
              ? 'بستن پنل تست رویدادهای اورب'
              : 'باز کردن پنل تست رویدادهای اورب'
            : 'پنل توسعه — نیازمند فعال‌سازی حالت توسعه'
        }
        title={
          enabled
            ? 'پنل تست رویدادهای اورب'
            : 'حالت توسعه غیرفعال است — از تنظیمات، تب توسعه فعال کنید'
        }
        onClick={() => {
          if (!enabled) {
            setShowPrompt(true);
            return;
          }
          setOpen((value) => !value);
        }}
        className={cn(
          'fixed bottom-4 left-4 z-30 inline-flex h-9 items-center rounded-full border text-[11px] shadow-lg backdrop-blur transition',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400',
          enabled
            ? 'gap-1.5 px-3 border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-100 hover:bg-fuchsia-500/25'
            : 'w-9 justify-center border-white/10 bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200',
        )}
      >
        {enabled ? (
          open ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          )
        ) : (
          <Lock className="h-3 w-3" aria-hidden="true" />
        )}
        {enabled ? 'پنل توسعه' : <span className="sr-only">پنل توسعه (غیرفعال)</span>}
      </button>

      {enabled && open ? (
        <div
          data-orb-native-cursor
          data-orb-modal="true"
          dir="rtl"
          className="fixed bottom-16 left-4 z-40 flex max-h-[70vh] w-72 flex-col rounded-2xl border border-fuchsia-400/20 bg-zinc-950/95 text-white shadow-2xl backdrop-blur-xl"
        >
          <header className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <h3 className="text-xs font-semibold">اورب — پنل تست</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => orbRef.current?.reset()}
                className="rounded bg-white/5 px-2 py-1 text-[10px] text-zinc-300 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-fuchsia-400"
              >
                ریست
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن پنل تست"
                className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-fuchsia-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-3">
            <Section title="رویدادها">
              <div className="grid grid-cols-2 gap-1">
                {EVENTS.map((event) => (
                  <button
                    key={event.name}
                    type="button"
                    onClick={() => triggerEvent(event.name)}
                    className="rounded-md bg-white/5 px-2 py-1.5 text-[10px] text-zinc-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-fuchsia-400"
                  >
                    {event.label}
                  </button>
                ))}
              </div>

              <div className="mt-2 space-y-1">
                <label className="flex items-center justify-between text-[10px] text-zinc-400">
                  <span>مدت تایمر (ms)</span>
                  <input
                    type="number"
                    dir="ltr"
                    min={500}
                    step={500}
                    value={timerDuration}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (Number.isFinite(next) && next >= 0) {
                        setTimerDuration(next);
                      }
                    }}
                    className="w-20 rounded bg-white/5 px-1 py-0.5 text-right font-mono text-white outline-none focus:ring-1 focus:ring-fuchsia-400"
                  />
                </label>
                <div className="flex flex-wrap gap-1">
                  {TIMER_PRESETS_MS.map((ms) => (
                    <button
                      key={ms}
                      type="button"
                      onClick={() => setTimerDuration(ms)}
                      className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-zinc-400 transition hover:bg-white/10"
                    >
                      {ms / 1000}s
                    </button>
                  ))}
                </div>
              </div>
            </Section>

            <Section title="رفتارها">
              <div className="grid grid-cols-2 gap-1">
                {BEHAVIORS.map((behavior) => (
                  <button
                    key={behavior.name}
                    type="button"
                    onClick={() => triggerBehavior(behavior.name)}
                    className="rounded-md bg-white/5 px-2 py-1.5 text-[10px] text-zinc-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-fuchsia-400"
                  >
                    {behavior.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 space-y-2">
                <SliderField
                  label="شدت"
                  value={behaviorIntensity}
                  min={0}
                  max={2}
                  step={0.1}
                  onChange={setBehaviorIntensity}
                  formatValue={(value) => value.toFixed(1)}
                />
                <SliderField
                  label="مدت (ms)"
                  value={behaviorDuration}
                  min={100}
                  max={3000}
                  step={100}
                  onChange={setBehaviorDuration}
                />
              </div>
            </Section>
          </div>
        </div>
      ) : null}

      <Dialog
        open={showPrompt}
        onClose={() => setShowPrompt(false)}
        title="پنل توسعه غیرفعال است"
        description="این پنل برای تست رویدادها و افکت‌هاست و در حالت عادی غیرفعال می‌ماند. با روشن‌کردن «حالت توسعه» در تنظیمات فعال می‌شود."
        footer={
          <div className="flex gap-2">
            <Button
              block
              onClick={() => {
                setShowPrompt(false);
                onEnableRequest();
              }}
              data-autofocus
            >
              رفتن به تنظیمات
            </Button>
            <Button
              variant="secondary"
              block
              onClick={() => setShowPrompt(false)}
            >
              انصراف
            </Button>
          </div>
        }
      />
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-3 border-t border-white/10 pt-2 first:mt-0 first:border-t-0 first:pt-0">
      <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
        {title}
      </h4>
      {children}
    </section>
  );
}
