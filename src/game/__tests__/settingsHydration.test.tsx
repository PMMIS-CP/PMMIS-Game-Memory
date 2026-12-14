import { StrictMode, type ReactNode } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { SettingsProvider, useGameSettings } from '../settingsContext';
import { __resetStorageCache } from '../../lib/storage';
import { DEFAULT_SETTINGS } from '../constants';

const STORAGE_KEY = 'gm.v1.settings.game';

function wrapper({ children }: { children: ReactNode }) {
  return (
    <StrictMode>
      <SettingsProvider>{children}</SettingsProvider>
    </StrictMode>
  );
}

describe('SettingsProvider persistence under StrictMode', () => {
  beforeEach(() => {
    __resetStorageCache();
    window.localStorage.clear();
  });

  it('hydrates stored settings despite the StrictMode double mount', async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        settings: { ...DEFAULT_SETTINGS, mode: 'recall' },
      }),
    );

    const { result } = renderHook(() => useGameSettings(), { wrapper });

    await waitFor(() => {
      expect(result.current.hydrated).toBe(true);
    });
    expect(result.current.state.settings.mode).toBe('recall');
  });

  it('persists changes after the debounce window', async () => {
    const { result } = renderHook(() => useGameSettings(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => result.current.setMode('equation'));

    await waitFor(
      () => {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        expect(raw).toBeTruthy();
        expect(JSON.parse(raw!).settings.mode).toBe('equation');
      },
      { timeout: 2000 },
    );
  });

  it('keeps the lock state out of storage', async () => {
    const { result } = renderHook(() => useGameSettings(), { wrapper });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => result.current.lock());

    await waitFor(
      () => {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        expect(raw).toBeTruthy();
        expect(Object.keys(JSON.parse(raw!))).toEqual(['version', 'settings']);
      },
      { timeout: 2000 },
    );
  });
});
