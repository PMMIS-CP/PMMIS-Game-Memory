import { useEffect, useRef, useState } from 'react';
import type { GameSettings } from '../../../game/types';
import { formatSeconds } from '../../../lib/format';

export default function QuestionStage({
  prompt,
  settings,
}: {
  prompt: string;
  settings: GameSettings;
}) {
  const { answerTimeLimit, showAnswerTimer } = settings.common;

  const finiteLimit: number | null =
    answerTimeLimit === 'infinity' ? null : answerTimeLimit;

  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const announcedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!showAnswerTimer || finiteLimit === null) {
      setRemainingMs(null);
      setAnnouncement('');
      announcedRef.current.clear();
      return undefined;
    }

    const deadline = Date.now() + finiteLimit;
    let rafId: number | null = null;
    let timeoutId: number | null = null;
    let lastBucket = -1;

    announcedRef.current.clear();

    const schedule =
      typeof requestAnimationFrame === 'function'
        ? (callback: FrameRequestCallback) => requestAnimationFrame(callback)
        : (callback: () => void) =>
            window.setTimeout(() => callback(), 50) as unknown as number;

    const cancel =
      typeof cancelAnimationFrame === 'function'
        ? (id: number) => cancelAnimationFrame(id)
        : (id: number) => window.clearTimeout(id);

    const announce = (key: string, text: string) => {
      if (announcedRef.current.has(key)) return;
      announcedRef.current.add(key);
      setAnnouncement(text);
    };

    const frame = () => {
      const remaining = Math.max(0, deadline - Date.now());
      const bucket = Math.ceil(remaining / 100);

      if (bucket !== lastBucket) {
        lastBucket = bucket;
        setRemainingMs(remaining);
      }

      if (remaining <= 0) {
        announce('zero', 'زمان تمام شد.');
        return;
      }

      if (remaining <= finiteLimit * 0.5) {
        announce('half', 'نیمی از زمان پاسخ گذشته است.');
      }
      if (remaining <= finiteLimit * 0.2) {
        announce('fifth', '۲۰ درصد زمان پاسخ باقی مانده است.');
      }
      if (finiteLimit >= 15_000 && remaining <= 5000) {
        announce('five', '۵ ثانیه مانده است.');
      }
      if (remaining <= finiteLimit * 0.1) {
        announce('tenth', 'کمتر از ۱۰ درصد زمان باقی است.');
      }

      rafId = schedule(frame);
    };

    setRemainingMs(finiteLimit);
    rafId = schedule(frame);
    timeoutId = window.setTimeout(() => {
      if (rafId !== null) cancel(rafId);
    }, finiteLimit + 250);

    return () => {
      if (rafId !== null) cancel(rafId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [finiteLimit, showAnswerTimer]);

  let timerTone = 'text-emerald-400';
  let ringColor = '#34d399';
  let ratio = 1;

  if (showAnswerTimer && finiteLimit !== null && remainingMs !== null) {
    ratio = Math.max(0, Math.min(1, remainingMs / finiteLimit));
    if (ratio < 0.2) {
      timerTone = 'text-red-400';
      ringColor = '#f87171';
    } else if (ratio < 0.5) {
      timerTone = 'text-amber-300';
      ringColor = '#fbbf24';
    }
  }

  const showTimer =
    showAnswerTimer && finiteLimit !== null && remainingMs !== null;
  const circumference = 2 * Math.PI * 46;

  return (
    <div
      data-orb-native-cursor
      className="flex w-full flex-col items-center gap-4 px-4 pt-2"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="3"
          />
          {showTimer ? (
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke={ringColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - ratio)}
              style={{
                transition: 'stroke-dashoffset 120ms linear, stroke 240ms linear',
              }}
            />
          ) : null}
        </svg>
        <div className="flex h-[4.75rem] w-[4.75rem] items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/10 shadow-[0_0_40px_rgba(99,102,241,0.28)]">
          <span className="text-4xl font-light text-indigo-300">؟</span>
        </div>
      </div>

      <p className="max-w-md text-center text-base font-medium leading-relaxed text-zinc-200">
        {prompt}
      </p>

      {showTimer ? (
        <div className="flex items-center gap-2">
          <output
            dir="ltr"
            aria-label="زمان باقی‌مانده"
            className={`font-mono text-lg tabular-nums ${timerTone}`}
          >
            {formatSeconds(remainingMs / 1000)}s
          </output>
        </div>
      ) : null}

      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
