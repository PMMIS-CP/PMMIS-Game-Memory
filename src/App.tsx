import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Toaster } from 'sonner';
import OrbFlowBackground from './components/OrbFlowBackground';
import './components/OrbFlowBackground.css';
import ControlPanel from './components/ControlPanel';
import OrbDevPanel from './components/orb/orbDevPanel';
import MainMenuScreen from './screens/MainMenuScreen';
import SettingsScreen, { type SettingsTab } from './screens/SettingsScreen';
import GameView from './screens/GameView';
import SummaryView from './screens/SummaryView';
import { SettingsProvider, useGameSettings } from './game/settingsContext';
import { PreferencesProvider, usePreferences } from './preferences/PreferencesContext';
import { HistoryProvider, useHistory } from './history/HistoryContext';
import { useScreenRouter } from './routing/useScreenRouter';
import type { GameOrbRef } from './game/effects/types';
import type { GameMode, RoundStats } from './game/types';
import { createRoundRecord } from './history/history';
import { PRESET_LABELS } from './game/presets';
import { soundEngine } from './lib/sfx';

const HistoryScreen = lazy(() => import('./screens/HistoryScreen'));

type LastRound = {
  stats: RoundStats;
  personalBest: number;
  isNewRecord: boolean;
  mode: GameMode;
};

function AppShell() {
  const { state, lock, unlock, setMode } = useGameSettings();
  const {
    preferences,
    setOrbSettings,
    resetOrb,
  } = usePreferences();
  const history = useHistory();
  const router = useScreenRouter('menu');
  const orbRef = useRef<GameOrbRef>(null);

  const [orbPanelOpen, setOrbPanelOpen] = useState(false);
  const [lastRound, setLastRound] = useState<LastRound | null>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('game');

  const startedAtRef = useRef<string>(new Date().toISOString());
  const roundStartRef = useRef<number>(0);

  const dark = preferences.orb.dark;
  useEffect(() => {
    soundEngine.configure({
      enabled: preferences.soundEnabled,
      volume: preferences.soundVolume,
    });
  }, [preferences.soundEnabled, preferences.soundVolume]);

  useEffect(() => soundEngine.attachUnlockListener(), []);

  const beginRound = useCallback(() => {
    startedAtRef.current = new Date().toISOString();
    roundStartRef.current = performance.now();
    lock();
    router.navigate('game');
  }, [lock, router]);

  const startMode = useCallback(
    (mode: GameMode) => {
      setMode(mode);
      beginRound();
    },
    [beginRound, setMode],
  );

  const handleRoundComplete = useCallback(
    (stats: RoundStats) => {
      const mode = state.settings.mode;
      const previousBest = history.rounds
        .filter((round) => round.mode === mode)
        .reduce((best, round) => Math.max(best, round.score), 0);

      const record = createRoundRecord({
        id: history.makeId(),
        settings: state.settings,
        stats,
        startedAt: startedAtRef.current,
        finishedAt: new Date().toISOString(),
        durationMs: performance.now() - roundStartRef.current,
      });

      history.addRound(record);
      setLastRound({
        stats,
        personalBest: previousBest,
        isNewRecord: record.score > previousBest,
        mode,
      });
      router.navigate('summary');
    },
    [state.settings, history, router],
  );

  const exitToMenu = useCallback(() => {
    unlock();
    router.navigate('menu');
  }, [unlock, router]);

  const openSettings = useCallback(
    (tab: SettingsTab = 'game') => {
      setSettingsTab(tab);
      router.navigate('settings');
    },
    [router],
  );

  const { dark: _dark, ...orbProps } = preferences.orb;
  void _dark;
  const hideSystemCursor = preferences.showOrb && preferences.orb.showCursor;

  return (
    <div
      className={`relative isolate h-[100dvh] min-h-0 w-full max-w-full overflow-hidden ${
        hideSystemCursor ? 'cursor-none' : ''
      }`}
      data-theme={dark ? 'dark' : 'light'}
      data-screen={router.screen}
      style={{
        backgroundColor: dark ? '#09090b' : '#f6f6f8',
        colorScheme: dark ? 'dark' : 'light',
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-indigo-500 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        پرش به محتوای اصلی
      </a>

      {preferences.showOrb ? (
        <OrbFlowBackground
          ref={orbRef}
          {...orbProps}
          theme={dark ? 'dark' : 'light'}
          interactiveSelector="button, input, textarea, select, a, [role='button'], [contenteditable='true']"
        />
      ) : null}

      <main id="main-content" className="relative z-10 h-full w-full">
        {router.screen === 'menu' && (
          <MainMenuScreen
            onPlay={beginRound}
            onOpenSettings={() => openSettings('game')}
            onOpenHistory={() => router.navigate('history')}
            onPlayMode={startMode}
            currentMode={state.settings.mode}
            currentPresetLabel={PRESET_LABELS[state.settings.common.preset]}
            devMode={preferences.developerMode}
          />
        )}

        {router.screen === 'settings' && (
          <SettingsScreen
            onStart={beginRound}
            onBack={() => router.back()}
            onOpenOrbPanel={() => setOrbPanelOpen(true)}
            tab={settingsTab}
            onTabChange={setSettingsTab}
          />
        )}

        {router.screen === 'game' && (
          <GameView
            orbRef={orbRef}
            onRoundComplete={handleRoundComplete}
            onExit={exitToMenu}
          />
        )}

        {router.screen === 'summary' && (
          <div className="h-full w-full">
            {lastRound ? (
              <SummaryView
                stats={lastRound.stats}
                personalBest={lastRound.personalBest}
                isNewRecord={lastRound.isNewRecord}
                mode={lastRound.mode}
                onPlayAgain={() => {
                  startedAtRef.current = new Date().toISOString();
                  roundStartRef.current = performance.now();
                  router.navigate('game');
                }}
                onOpenSettings={() => {
                  unlock();
                  openSettings('game');
                }}
                onBackToMenu={exitToMenu}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-zinc-400">
                در حال آماده‌سازی خلاصه…
              </div>
            )}
          </div>
        )}

        {router.screen === 'history' && (
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center gap-2 text-sm text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                در حال بارگذاری آمار…
              </div>
            }
          >
            <HistoryScreen
              onBack={() => router.back()}
              onPlay={beginRound}
            />
          </Suspense>
        )}
      </main>

      <ControlPanel
        settings={preferences.orb}
        onChange={(next) => setOrbSettings(next)}
        onReset={resetOrb}
        open={orbPanelOpen}
        onOpenChange={setOrbPanelOpen}
        enabled={preferences.developerMode}
        onEnableRequest={() => {
          setOrbPanelOpen(false);
          openSettings('dev');
        }}
      />

      <OrbDevPanel
        orbRef={orbRef}
        enabled={preferences.developerMode}
        onEnableRequest={() => {
          setOrbPanelOpen(false);
          openSettings('dev');
        }}
      />

      <Toaster
        theme={dark ? 'dark' : 'light'}
        position="top-center"
        dir="rtl"
        toastOptions={{
          style: {
            background: dark ? '#18181b' : '#ffffff',
            border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)'}`,
            color: dark ? '#f4f4f5' : '#18181b',
            fontSize: '12px',
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <SettingsProvider>
        <HistoryProvider>
          <AppShell />
        </HistoryProvider>
      </SettingsProvider>
    </PreferencesProvider>
  );
}
