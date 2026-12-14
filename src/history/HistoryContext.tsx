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
import { nanoid } from 'nanoid';
import {
  HISTORY_LIMIT,
  normalizeHistory,
  parseStoredHistory,
  type RoundRecord,
} from '../data/schemas';
import { readJson, writeJson, removeRaw } from '../lib/storage';



const HISTORY_KEY = 'history.rounds';
const WRITE_DEBOUNCE_MS = 250;

export type ImportResult = {
  ok: boolean;
  imported: number;
  message: string;
};

export type HistoryContextValue = {
  rounds: RoundRecord[];
  hydrated: boolean;
  addRound: (record: RoundRecord) => void;
  removeRound: (id: string) => void;
  clear: () => Promise<void>;
  exportJson: () => string;
  importJson: (raw: string) => ImportResult;
  makeId: () => string;
};

const FALLBACK: HistoryContextValue = {
  rounds: [],
  hydrated: true,
  addRound: () => {},
  removeRound: () => {},
  clear: async () => {},
  exportJson: () => JSON.stringify({ version: 1, history: { rounds: [] } }),
  importJson: () => ({
    ok: false,
    imported: 0,
    message: 'تاریخچه در دسترس نیست.',
  }),
  makeId: () => nanoid(),
};

const HistoryContext = createContext<HistoryContextValue>(FALLBACK);

export function HistoryProvider({
  children,
  initialRounds,
  disablePersistence = false,
}: {
  children: ReactNode;
  
  initialRounds?: RoundRecord[];
  disablePersistence?: boolean;
}) {
  const [rounds, setRounds] = useState<RoundRecord[]>(initialRounds ?? []);
  const [hydrated, setHydrated] = useState(
    Boolean(initialRounds) || disablePersistence,
  );
  const writeTimer = useRef<number | null>(null);
  const latest = useRef(rounds);

  
  const commit = useCallback((next: RoundRecord[]) => {
    latest.current = next;
    setRounds(next);
  }, []);

  useEffect(() => {
    if (disablePersistence || initialRounds) return;
    let cancelled = false;

    void (async () => {
      const stored = await readJson(HISTORY_KEY, parseStoredHistory);
      if (cancelled) return;
      if (stored) commit(stored.history.rounds);
      setHydrated(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [disablePersistence, initialRounds, commit]);

  useEffect(() => {
    if (!hydrated || disablePersistence) return;
    if (writeTimer.current !== null) window.clearTimeout(writeTimer.current);
    writeTimer.current = window.setTimeout(() => {
      void writeJson(HISTORY_KEY, {
        version: 1,
        history: { rounds: latest.current },
      });
    }, WRITE_DEBOUNCE_MS);

    return () => {
      if (writeTimer.current !== null) {
        window.clearTimeout(writeTimer.current);
        writeTimer.current = null;
      }
    };
  }, [rounds, hydrated, disablePersistence]);

  const addRound = useCallback(
    (record: RoundRecord) => {
      const prev = latest.current;
      if (prev.some((round) => round.id === record.id)) return;
      commit([record, ...prev].slice(0, HISTORY_LIMIT));
    },
    [commit],
  );

  const removeRound = useCallback(
    (id: string) => {
      commit(latest.current.filter((round) => round.id !== id));
    },
    [commit],
  );

  const clear = useCallback(async () => {
    commit([]);
    await removeRaw(HISTORY_KEY);
  }, [commit]);

  const exportJson = useCallback(() => {
    return JSON.stringify(
      { version: 1, exportedAt: new Date().toISOString(), history: { rounds } },
      null,
      2,
    );
  }, [rounds]);

  const importJson = useCallback((raw: string): ImportResult => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, imported: 0, message: 'فایل JSON معتبر نیست.' };
    }

    const root =
      parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : {};
    if (root.version !== 1) {
      return {
        ok: false,
        imported: 0,
        message: 'نسخه‌ی فایل پشتیبانی نمی‌شود.',
      };
    }

    const normalized = normalizeHistory(root.history);
    if (normalized.rounds.length === 0) {
      return { ok: false, imported: 0, message: 'راند معتبری در فایل نبود.' };
    }

    const current = latest.current;
    const ids = new Set(current.map((round) => round.id));
    const fresh = normalized.rounds.filter((round) => !ids.has(round.id));
    const imported = fresh.length;

    if (fresh.length > 0) {
      const merged = [...fresh, ...current]
        .sort(
          (a, b) =>
            new Date(b.finishedAt).getTime() -
            new Date(a.finishedAt).getTime(),
        )
        .slice(0, HISTORY_LIMIT);
      commit(merged);
    }

    return {
      ok: true,
      imported,
      message:
        imported > 0
          ? `${imported} راند به تاریخچه اضافه شد.`
          : 'همه‌ی راندهای فایل قبلاً وجود داشتند.',
    };
  }, [commit]);

  const makeId = useCallback(() => nanoid(), []);

  const value = useMemo<HistoryContextValue>(
    () => ({
      rounds,
      hydrated,
      addRound,
      removeRound,
      clear,
      exportJson,
      importJson,
      makeId,
    }),
    [
      rounds,
      hydrated,
      addRound,
      removeRound,
      clear,
      exportJson,
      importJson,
      makeId,
    ],
  );

  return (
    <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
  );
}
export function useHistory(): HistoryContextValue {
  return useContext(HistoryContext);
}
