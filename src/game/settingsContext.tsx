import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { parseStoredSettings, type StoredSettings } from '../data/schemas';
import { readJson, writeJson } from '../lib/storage';
import {
  initialSettingsState,
  settingsReducer,
  type CommonSettingKeys,
  type SettingsAction,
  type SettingsState,
} from './settings';
import type {
  CalculationSettings,
  CommonSettings,
  EquationSettings,
  GameMode,
  GameSettings,
  Preset,
  RecallSettings,
} from './types';

const SETTINGS_KEY = 'settings.game';
const WRITE_DEBOUNCE_MS = 250;

type SettingsContextValue = {
  state: SettingsState;
  dispatch: Dispatch<SettingsAction>;
  hydrated: boolean;
  replaceSettings: (settings: GameSettings) => void;
  setMode: (mode: GameMode) => void;
  applyPreset: (preset: Exclude<Preset, 'custom'>) => void;
  updateCommon: <K extends CommonSettingKeys>(
    key: K,
    value: CommonSettings[K],
  ) => void;
  updateRecall: <K extends keyof RecallSettings>(
    key: K,
    value: RecallSettings[K],
  ) => void;
  updateCalculation: <K extends keyof CalculationSettings>(
    key: K,
    value: CalculationSettings[K],
  ) => void;
  updateEquation: <K extends keyof EquationSettings>(
    key: K,
    value: EquationSettings[K],
  ) => void;
  lock: () => void;
  unlock: () => void;
  reset: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({
  children,
  disablePersistence = false,
}: {
  children: ReactNode;
  
  disablePersistence?: boolean;
}) {
  const [state, dispatch] = useReducer(settingsReducer, initialSettingsState);
  const [hydrated, setHydrated] = useState(disablePersistence);
  const hydrationDone = useRef(disablePersistence);
  useEffect(() => {
    if (disablePersistence) return undefined;
    let cancelled = false;

    void (async () => {
      const stored = await readJson<StoredSettings>(
        SETTINGS_KEY,
        parseStoredSettings,
      );
      if (cancelled || hydrationDone.current) return;
      hydrationDone.current = true;
      if (stored) {
        dispatch({ type: 'hydrate', settings: stored.settings });
      }
      setHydrated(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [disablePersistence]);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!hydrated || disablePersistence) return;
    const timer = window.setTimeout(() => {
      void writeJson(SETTINGS_KEY, {
        version: 1,
        settings: stateRef.current.settings,
      });
    }, WRITE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [state.settings, hydrated, disablePersistence]);

  const replaceSettings = useCallback(
    (settings: GameSettings) => dispatch({ type: 'hydrate', settings }),
    [],
  );

  const setMode = useCallback(
    (mode: GameMode) => dispatch({ type: 'setMode', mode }),
    [],
  );

  const applyPreset = useCallback(
    (preset: Exclude<Preset, 'custom'>) =>
      dispatch({ type: 'applyPreset', preset }),
    [],
  );

  const updateCommon = useCallback(
    <K extends CommonSettingKeys>(key: K, value: CommonSettings[K]) => {
      const patch: Partial<CommonSettings> = {};
      patch[key] = value;
      dispatch({ type: 'setCommon', patch });
    },
    [],
  );

  const updateRecall = useCallback(
    <K extends keyof RecallSettings>(key: K, value: RecallSettings[K]) => {
      const patch: Partial<RecallSettings> = {};
      patch[key] = value;
      dispatch({ type: 'setRecall', patch });
    },
    [],
  );

  const updateCalculation = useCallback(
    <K extends keyof CalculationSettings>(
      key: K,
      value: CalculationSettings[K],
    ) => {
      const patch: Partial<CalculationSettings> = {};
      patch[key] = value;
      dispatch({ type: 'setCalculation', patch });
    },
    [],
  );

  const updateEquation = useCallback(
    <K extends keyof EquationSettings>(
      key: K,
      value: EquationSettings[K],
    ) => {
      const patch: Partial<EquationSettings> = {};
      patch[key] = value;
      dispatch({ type: 'setEquation', patch });
    },
    [],
  );

  const lock = useCallback(() => dispatch({ type: 'lock' }), []);
  const unlock = useCallback(() => dispatch({ type: 'unlock' }), []);
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      state,
      dispatch,
      hydrated,
      replaceSettings,
      setMode,
      applyPreset,
      updateCommon,
      updateRecall,
      updateCalculation,
      updateEquation,
      lock,
      unlock,
      reset,
    }),
    [
      state,
      dispatch,
      hydrated,
      replaceSettings,
      setMode,
      applyPreset,
      updateCommon,
      updateRecall,
      updateCalculation,
      updateEquation,
      lock,
      unlock,
      reset,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
export function useGameSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error(
      'useGameSettings must be used inside <SettingsProvider>',
    );
  }
  return ctx;
}