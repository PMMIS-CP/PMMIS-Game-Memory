import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  HistoryProvider,
  useHistory,
} from '../HistoryContext';
import type { RoundRecord } from '../../data/schemas';

function makeRecord(id: string, finishedAt = '2026-12-13T10:00:00.000Z'): RoundRecord {
  return {
    id,
    mode: 'recall',
    preset: 'normal',
    startedAt: finishedAt,
    finishedAt,
    durationMs: 1000,
    score: 50,
    stats: {
      total: 2,
      correct: 1,
      wrong: 1,
      timeout: 0,
      skip: 0,
      averageCorrectTimeMs: 900,
      bestStreak: 1,
      perQuestion: [],
    },
    settingsSummary: {
      roundQuestionCount: 2,
      answerTimeLimit: 10_000,
      answerMode: 'type',
      displayDuration: 1000,
    },
  };
}

function wrapper({ children }: { children: ReactNode }) {
  return <HistoryProvider disablePersistence>{children}</HistoryProvider>;
}

describe('HistoryProvider', () => {
  it('adds rounds without duplicates', () => {
    const { result } = renderHook(() => useHistory(), { wrapper });

    act(() => result.current.addRound(makeRecord('a')));
    act(() => result.current.addRound(makeRecord('a')));
    act(() => result.current.addRound(makeRecord('b')));

    expect(result.current.rounds.map((round) => round.id)).toEqual(['b', 'a']);
  });

  it('removes a round by id', () => {
    const { result } = renderHook(() => useHistory(), { wrapper });
    act(() => {
      result.current.addRound(makeRecord('a'));
      result.current.addRound(makeRecord('b'));
    });
    act(() => result.current.removeRound('a'));
    expect(result.current.rounds.map((round) => round.id)).toEqual(['b']);
  });

  it('exports and imports JSON', () => {
    const { result } = renderHook(() => useHistory(), { wrapper });
    act(() => result.current.addRound(makeRecord('a')));

    const exported = result.current.exportJson();
    expect(JSON.parse(exported).version).toBe(1);

    let importResult = { ok: false, imported: 0, message: '' };
    act(() => {
      importResult = result.current.importJson(
        JSON.stringify({
          version: 1,
          history: { rounds: [makeRecord('c')] },
        }),
      );
    });

    expect(importResult.ok).toBe(true);
    expect(importResult.imported).toBe(1);
    expect(result.current.rounds.map((round) => round.id)).toEqual(['c', 'a']);
  });

  it('rejects malformed imports', () => {
    const { result } = renderHook(() => useHistory(), { wrapper });
    let importResult = { ok: false, imported: 0, message: '' };
    act(() => {
      importResult = result.current.importJson('{oops');
    });
    expect(importResult.ok).toBe(false);
    expect(importResult.message).toMatch(/JSON/);

    act(() => {
      importResult = result.current.importJson(
        JSON.stringify({ version: 99, history: { rounds: [] } }),
      );
    });
    expect(importResult.ok).toBe(false);
  });

  it('clears the history', async () => {
    const { result } = renderHook(() => useHistory(), { wrapper });
    act(() => result.current.addRound(makeRecord('a')));

    await act(async () => {
      await result.current.clear();
    });

    expect(result.current.rounds).toHaveLength(0);
  });

  it('provides ids', () => {
    const { result } = renderHook(() => useHistory(), { wrapper });
    const first = result.current.makeId();
    const second = result.current.makeId();
    expect(first).not.toBe(second);
    expect(first.length).toBeGreaterThan(6);
  });

  it('uses a safe fallback without a provider', () => {
    const { result } = renderHook(() => useHistory());
    expect(result.current.rounds).toEqual([]);
    expect(() => result.current.addRound(makeRecord('a'))).not.toThrow();
    expect(result.current.rounds).toEqual([]);
  });
});
