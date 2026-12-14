import { beforeEach, describe, expect, it } from 'vitest';
import {
  __resetStorageCache,
  getStorageBackendLabel,
  readJson,
  readRaw,
  removeRaw,
  writeJson,
  writeRaw,
} from '../storage';
import {
  parseStoredPreferences,
  parseStoredSettings,
} from '../../data/schemas';

describe('storage', () => {
  beforeEach(() => {
    __resetStorageCache();
    window.localStorage.clear();
  });

  it('roundtrips validated JSON', async () => {
    await writeJson('unit.settings', {
      version: 1,
      settings: { mode: 'recall' },
    });

    const stored = await readJson('unit.settings', parseStoredSettings);
    expect(stored?.settings.mode).toBe('recall');
  });

  it('returns null for corrupt JSON', async () => {
    await writeRaw('unit.corrupt', '{not json');
    await expect(readJson('unit.corrupt', parseStoredSettings)).resolves.toBeNull();
  });

  it('returns null for unknown schema versions', async () => {
    await writeJson('unit.version', { version: 7, settings: {} });
    await expect(readJson('unit.version', parseStoredSettings)).resolves.toBeNull();
  });

  it('removes keys', async () => {
    await writeJson('unit.remove', {
      version: 1,
      preferences: { developerMode: true },
    });
    await removeRaw('unit.remove');
    await expect(readRaw('unit.remove')).resolves.toBeNull();
  });

  it('does not throw for invalid JSON serialization', async () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    await expect(writeJson('unit.circular', circular)).resolves.toBeUndefined();
  });

  it('validates preferences payloads', async () => {
    await writeJson('unit.prefs', {
      version: 1,
      preferences: { developerMode: true, soundVolume: 2 },
    });
    const stored = await readJson('unit.prefs', parseStoredPreferences);
    expect(stored?.preferences.developerMode).toBe(true);
    expect(stored?.preferences.soundVolume).toBe(1);
  });

  it('reports the active backend', () => {
    expect(['localStorage', 'IndexedDB', 'حافظه‌ی موقت']).toContain(
      getStorageBackendLabel(),
    );
  });
});
