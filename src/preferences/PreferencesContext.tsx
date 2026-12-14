import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_PREFERENCES,
  parseStoredPreferences,
  type Preferences,
} from '../data/schemas';
import {
  DEFAULT_ORB_SETTINGS,
  type OrbSettings,
} from '../components/orb/orbSettings';
import { readJson, writeJson } from '../lib/storage';



const PREFERENCES_KEY = 'preferences.app';
const WRITE_DEBOUNCE_MS = 200;

export type PreferencesContextValue = {
  preferences: Preferences;
  hydrated: boolean;
  setDeveloperMode: (enabled: boolean) => void;
  toggleDeveloperMode: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setShowOrb: (show: boolean) => void;
  markHelpSeen: () => void;
  updateOrb: (patch: Partial<OrbSettings>) => void;
  setOrbSettings: (settings: OrbSettings) => void;
  resetOrb: () => void;
  resetPreferences: () => void;
  replacePreferences: (next: Preferences) => void;
};

const noop = () => {};

const FALLBACK: PreferencesContextValue = {
  preferences: DEFAULT_PREFERENCES,
  hydrated: true,
  setDeveloperMode: noop,
  toggleDeveloperMode: noop,
  setSoundEnabled: noop,
  setSoundVolume: noop,
  setShowOrb: noop,
  markHelpSeen: noop,
  updateOrb: noop,
  setOrbSettings: noop,
  resetOrb: noop,
  resetPreferences: noop,
  replacePreferences: noop,
};

const PreferencesContext = createContext<PreferencesContextValue>(FALLBACK);

export function PreferencesProvider({
  children,
  initialPreferences,
  disablePersistence = false,
}: {
  children: ReactNode;
  initialPreferences?: Preferences;
  disablePersistence?: boolean;
}) {
  const [preferences, setPreferences] = useState<Preferences>(
    initialPreferences ?? DEFAULT_PREFERENCES,
  );
  const [hydrated, setHydrated] = useState(
    Boolean(initialPreferences) || disablePersistence,
  );
  const writeTimer = useRef<number | null>(null);
  const latest = useRef(preferences);

  useEffect(() => {
    latest.current = preferences;
  }, [preferences]);

  useEffect(() => {
    if (disablePersistence || initialPreferences) return;
    let cancelled = false;

    void (async () => {
      const stored = await readJson(PREFERENCES_KEY, parseStoredPreferences);
      if (cancelled) return;
      if (stored) setPreferences(stored.preferences);
      setHydrated(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [disablePersistence, initialPreferences]);

  useEffect(() => {
    if (!hydrated || disablePersistence) return;
    if (writeTimer.current !== null) window.clearTimeout(writeTimer.current);
    writeTimer.current = window.setTimeout(() => {
      void writeJson(PREFERENCES_KEY, {
        version: 1,
        preferences: latest.current,
      });
    }, WRITE_DEBOUNCE_MS);

    return () => {
      if (writeTimer.current !== null) {
        window.clearTimeout(writeTimer.current);
        writeTimer.current = null;
      }
    };
  }, [preferences, hydrated, disablePersistence]);

  const patch = useCallback((changes: Partial<Preferences>) => {
    setPreferences((prev) => ({ ...prev, ...changes }));
  }, []);

  const setDeveloperMode = useCallback(
    (enabled: boolean) => patch({ developerMode: enabled }),
    [patch],
  );

  const toggleDeveloperMode = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      developerMode: !prev.developerMode,
    }));
  }, []);

  const setSoundEnabled = useCallback(
    (enabled: boolean) => patch({ soundEnabled: enabled }),
    [patch],
  );

  const setSoundVolume = useCallback(
    (volume: number) =>
      patch({
        soundVolume: Number.isFinite(volume)
          ? Math.min(1, Math.max(0, volume))
          : DEFAULT_PREFERENCES.soundVolume,
      }),
    [patch],
  );

  const setShowOrb = useCallback(
    (show: boolean) => patch({ showOrb: show }),
    [patch],
  );

  const markHelpSeen = useCallback(() => patch({ helpSeen: true }), [patch]);

  const updateOrb = useCallback((changes: Partial<OrbSettings>) => {
    setPreferences((prev) => ({
      ...prev,
      orb: { ...prev.orb, ...changes },
    }));
  }, []);

  const setOrbSettings = useCallback((settings: OrbSettings) => {
    setPreferences((prev) => ({ ...prev, orb: settings }));
  }, []);

  const resetOrb = useCallback(() => {
    setPreferences((prev) => ({ ...prev, orb: { ...DEFAULT_ORB_SETTINGS } }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences({ ...DEFAULT_PREFERENCES });
  }, []);

  const replacePreferences = useCallback((next: Preferences) => {
    setPreferences({ ...next });
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      hydrated,
      setDeveloperMode,
      toggleDeveloperMode,
      setSoundEnabled,
      setSoundVolume,
      setShowOrb,
      markHelpSeen,
      updateOrb,
      setOrbSettings,
      resetOrb,
      resetPreferences,
      replacePreferences,
    }),
    [
      preferences,
      hydrated,
      setDeveloperMode,
      toggleDeveloperMode,
      setSoundEnabled,
      setSoundVolume,
      setShowOrb,
      markHelpSeen,
      updateOrb,
      setOrbSettings,
      resetOrb,
      resetPreferences,
      replacePreferences,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
export function usePreferences(): PreferencesContextValue {
  return useContext(PreferencesContext);
}
