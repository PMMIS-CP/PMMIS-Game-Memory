import { useEffect, useRef, useState } from 'react';
import { Flame, Menu, Play, Square } from 'lucide-react';
import type { GameOrbRef } from '../../game/effects/types';
import { getModeHandler } from '../../game/modes';
import { useGameEngine } from '../../game/useGameEngine';
import { useOrbEvents } from '../../hooks/useOrbEvents';
import { useGameSounds } from '../../hooks/useGameSounds';
import { useGameSettings } from '../../game/settingsContext';
import type { RoundStats } from '../../game/types';
import ProgressBar from './ProgressBar';
import SkipButton from './SkipButton';
import AnswerStage from './stages/AnswerStage';
import FeedbackStage from './stages/FeedbackStage';
import QuestionStage from './stages/QuestionStage';
import ShowStage from './stages/ShowStage';
import { Dialog } from '../../ui/Dialog';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Kbd';

export default function GameScreen({
  orbRef,
  onRoundComplete,
  onExit,
}: {
  orbRef: React.RefObject<GameOrbRef | null>;
  onRoundComplete?: (stats: RoundStats) => void;
  onExit?: () => void;
}) {
  const { state } = useGameSettings();
  const { settings } = state;

  const engine = useGameEngine(settings);
  useOrbEvents(engine, orbRef);
  useGameSounds(engine);

  const [menuOpen, setMenuOpen] = useState(false);

  const startOnce = useRef(false);
  useEffect(() => {
    if (startOnce.current) return;
    startOnce.current = true;
    engine.startRound();
  }, []);

  const completeFired = useRef(false);
  useEffect(() => {
    if (!engine.isRoundComplete || !engine.roundStats) return;
    if (completeFired.current) return;
    completeFired.current = true;
    onRoundComplete?.(engine.roundStats);
  }, [engine.isRoundComplete, engine.roundStats, onRoundComplete]);

  if (engine.isRoundComplete && engine.roundStats) {
    return (
      <div
        data-orb-native-cursor
        className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-center gap-3 p-6 text-center"
      >
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-400" />
        <p className="text-sm font-semibold text-zinc-100">راند تموم شد</p>
        <p className="text-xs text-zinc-400">
          یه لحظه، خلاصه‌ات داره آماده می‌شه…
        </p>
      </div>
    );
  }

  if (!engine.questionInPlay) {
    return (
      <div
        data-orb-native-cursor
        className="mx-auto flex h-full w-full items-center justify-center gap-2 p-6 text-sm text-zinc-400"
      >
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
        یه لحظه، دارم آماده می‌کنم…
      </div>
    );
  }

  const { questionInPlay, phase, lastResult, roundState } = engine;
  const { question } = questionInPlay;
  const modeHandler = getModeHandler(question.mode);
  const prompt = modeHandler.getQuestionPrompt(question, {
    targetIndex: questionInPlay.recallTargetIndex,
  });

  const currentNumber = Math.min(
    roundState.currentIndex + 1,
    Math.max(1, roundState.totalQuestions),
  );

  const canFinish = roundState.results.length > 0 || phase === 'D';

  return (
    <div
      data-orb-native-cursor
      className="mx-auto flex h-full w-full max-w-2xl flex-col"
    >
      <header className="flex items-center gap-2 border-b border-white/10 py-2 pl-3 pr-16 sm:pl-4 sm:pr-16">
        <div className="flex-1">
          <ProgressBar
            current={currentNumber}
            total={roundState.totalQuestions}
          />
        </div>

        {roundState.streak >= 3 ? (
          <Badge tone="warning" className="shrink-0">
            <Flame className="h-3 w-3" aria-hidden="true" />
            {roundState.streak}
          </Badge>
        ) : null}

        {phase === 'B' && (
          <SkipButton onSkip={engine.skipAnswer} registerKeyboard />
        )}

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="منوی راند"
          title="منوی راند"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:bg-white/10 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <main className="flex flex-1 flex-col justify-center gap-4 overflow-y-auto px-2 pb-16 pt-4 sm:px-4">
        {phase === 'A' && (
          <ShowStage question={question} settings={settings} />
        )}

        {phase === 'B' && (
          <div className="flex flex-col gap-5">
            <QuestionStage prompt={prompt} settings={settings} />
            <AnswerStage
              questionInPlay={questionInPlay}
              settings={settings}
              onSubmit={engine.submitAnswer}
              onSkip={engine.skipAnswer}
            />
          </div>
        )}

        {phase === 'D' && lastResult && (
          <FeedbackStage
            question={question}
            result={lastResult}
            onContinue={engine.continueQuestion}
            targetIndex={questionInPlay.recallTargetIndex}
          />
        )}
      </main>

      <Dialog
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="منوی راند"
        description={`سؤال ${currentNumber} از ${roundState.totalQuestions}${
          roundState.results.length > 0
            ? ` · ${roundState.results.length} پاسخ ثبت‌شده`
            : ''
        }`}
        footer={
          <Button
            variant="secondary"
            block
            onClick={() => setMenuOpen(false)}
            leadingIcon={<Play className="h-4 w-4" />}
            data-autofocus
          >
            ادامه‌ی بازی
          </Button>
        }
      >
        <div className="space-y-2">
          <Button
            variant="outline"
            block
            disabled={!canFinish}
            onClick={() => {
              const finished = engine.finishRound();
              setMenuOpen(false);
              if (!finished) onExit?.();
            }}
            leadingIcon={<Square className="h-4 w-4" />}
          >
            پایان راند و دیدن خلاصه
          </Button>
          <p className="px-1 text-[10px] leading-relaxed text-zinc-500">
            با پایان راند، پاسخ‌هایی که دادی ذخیره می‌شن و سؤال نیمه‌کاره توی
            آمار نمی‌آد.
          </p>

          {onExit ? (
            <Button
              variant="danger"
              block
              onClick={() => {
                setMenuOpen(false);
                onExit();
              }}
            >
              خروج بدون ذخیره‌ی راند
            </Button>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
}
