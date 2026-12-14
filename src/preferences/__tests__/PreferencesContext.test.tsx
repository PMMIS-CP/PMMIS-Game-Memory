import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  PreferencesProvider,
  usePreferences,
} from '../PreferencesContext';
import { DEFAULT_PREFERENCES } from '../../data/schemas';

function wrapper({ children }: { children: ReactNode }) {
  return (
    <PreferencesProvider disablePersistence>{children}</PreferencesProvider>
  );
}

describe('PreferencesProvider', () => {
  it('starts with developer mode disabled', () => {
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(result.current.preferences.developerMode).toBe(false);
    expect(result.current.preferences.orb).toEqual(DEFAULT_PREFERENCES.orb);
  });

  it('toggles developer mode', () => {
    const { result } = renderHook(() => usePreferences(), { wrapper });
    act(() => result.current.setDeveloperMode(true));
    expect(result.current.preferences.developerMode).toBe(true);
    act(() => result.current.toggleDeveloperMode());
    expect(result.current.preferences.developerMode).toBe(false);
  });

  it('clamps sound volume into [0, 1]', () => {
    const { result } = renderHook(() => usePreferences(), { wrapper });
    act(() => result.current.setSoundVolume(3));
    expect(result.current.preferences.soundVolume).toBe(1);
    act(() => result.current.setSoundVolume(-2));
    expect(result.current.preferences.soundVolume).toBe(0);
    act(() => result.current.setSoundVolume(Number.NaN));
    expect(result.current.preferences.soundVolume).toBe(
      DEFAULT_PREFERENCES.soundVolume,
    );
  });

  it('updates orb settings without touching game settings', () => {
    const { result } = renderHook(() => usePreferences(), { wrapper });
    act(() => result.current.updateOrb({ orbRadiusPx: 240 }));
    expect(result.current.preferences.orb.orbRadiusPx).toBe(240);
    act(() => result.current.resetOrb());
    expect(result.current.preferences.orb.orbRadiusPx).toBe(
      DEFAULT_PREFERENCES.orb.orbRadiusPx,
    );
  });

  it('resets all preferences', () => {
    const { result } = renderHook(() => usePreferences(), { wrapper });
    act(() => {
      result.current.setDeveloperMode(true);
      result.current.setSoundEnabled(false);
      result.current.updateOrb({ dark: false });
    });
    act(() => result.current.resetPreferences());
    expect(result.current.preferences).toEqual(DEFAULT_PREFERENCES);
  });

  it('works without a provider (safe fallback)', () => {
    const { result } = renderHook(() => usePreferences());
    expect(result.current.preferences).toEqual(DEFAULT_PREFERENCES);
    expect(() => result.current.setDeveloperMode(true)).not.toThrow();
  });
});

describe('SettingsProvider hydration action', () => {
  it('applies settings even while settings are locked', async () => {
    const { settingsReducer, initialSettingsState } = await import(
      '../../game/settings'
    );
    const { DEFAULT_SETTINGS } = await import('../../game/constants');

    const locked = settingsReducer(initialSettingsState, { type: 'lock' });
    const hydrated = settingsReducer(locked, {
      type: 'hydrate',
      settings: {
        ...DEFAULT_SETTINGS,
        mode: 'recall',
      },
    });

    expect(hydrated.locked).toBe(true);
    expect(hydrated.settings.mode).toBe('recall');
    expect(hydrated.rejectionTick).toBe(0);
  });
});
