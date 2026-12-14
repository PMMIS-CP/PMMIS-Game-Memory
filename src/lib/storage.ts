

const PREFIX = 'gm.v1.';

type StorageBackend = 'indexeddb' | 'localstorage' | 'memory';

const memory = new Map<string, string>();
let backend: StorageBackend | null = null;

function hasLocalStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const probe = `${PREFIX}__probe__`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function resolveBackend(): StorageBackend {
  if (backend) return backend;
  if (hasIndexedDb()) backend = 'indexeddb';
  else if (hasLocalStorage()) backend = 'localstorage';
  else backend = 'memory';
  return backend;
}

function fullKey(key: string): string {
  return `${PREFIX}${key}`;
}

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(fullKey(key));
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(fullKey(key), value);
  } catch {
    memory.set(key, value);
  }
}

async function idbGet(key: string): Promise<string | null> {
  const { get } = await import('idb-keyval');
  const value = await get<string>(fullKey(key));
  return typeof value === 'string' ? value : null;
}

async function idbSet(key: string, value: string): Promise<void> {
  const { set } = await import('idb-keyval');
  await set(fullKey(key), value);
}

async function idbDel(key: string): Promise<void> {
  const { del } = await import('idb-keyval');
  await del(fullKey(key));
}


export async function readRaw(key: string): Promise<string | null> {
  const mode = resolveBackend();
  try {
    if (mode === 'indexeddb') return await idbGet(key);
    if (mode === 'localstorage') return readLocal(key);
    return memory.get(key) ?? null;
  } catch (error) {
    console.warn('[storage] read failed, falling back to memory:', error);
    return memory.get(key) ?? null;
  }
}


export async function writeRaw(key: string, value: string): Promise<void> {
  const mode = resolveBackend();
  try {
    if (mode === 'indexeddb') {
      await idbSet(key, value);
      return;
    }
    if (mode === 'localstorage') {
      writeLocal(key, value);
      return;
    }
    memory.set(key, value);
  } catch (error) {
    console.warn('[storage] write failed, keeping value in memory:', error);
    memory.set(key, value);
  }
}


export async function removeRaw(key: string): Promise<void> {
  const mode = resolveBackend();
  try {
    if (mode === 'indexeddb') {
      await idbDel(key);
    } else if (mode === 'localstorage') {
      window.localStorage.removeItem(fullKey(key));
    }
  } catch (error) {
    console.warn('[storage] remove failed:', error);
  }
  memory.delete(key);
}


export async function readJson<T>(
  key: string,
  validate: (input: unknown) => T | null,
): Promise<T | null> {
  const raw = await readRaw(key);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed);
  } catch (error) {
    console.warn(`[storage] invalid JSON for "${key}":`, error);
    return null;
  }
}


export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await writeRaw(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[storage] JSON serialization failed for "${key}":`, error);
  }
}


export function __resetStorageCache(): void {
  memory.clear();
  backend = null;
}


export function getStorageBackendLabel(): string {
  const mode = resolveBackend();
  if (mode === 'indexeddb') return 'IndexedDB';
  if (mode === 'localstorage') return 'localStorage';
  return 'حافظه‌ی موقت';
}
