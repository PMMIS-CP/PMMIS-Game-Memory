import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HistoryScreen from '../HistoryScreen';
import { HistoryProvider } from '../../history/HistoryContext';
import type { RoundRecord } from '../../data/schemas';

function makeRecord(
  id: string,
  overrides: Partial<RoundRecord> = {},
): RoundRecord {
  return {
    id,
    mode: 'calculation',
    preset: 'normal',
    startedAt: '2026-12-13T10:00:00.000Z',
    finishedAt: '2026-12-13T10:01:00.000Z',
    durationMs: 60_000,
    score: 70,
    stats: {
      total: 10,
      correct: 7,
      wrong: 2,
      timeout: 1,
      skip: 0,
      averageCorrectTimeMs: 1500,
      bestStreak: 3,
      perQuestion: [],
    },
    settingsSummary: {
      roundQuestionCount: 10,
      answerTimeLimit: 10_000,
      answerMode: 'type',
      displayDuration: 1000,
    },
    ...overrides,
  };
}

function renderScreen(
  rounds: RoundRecord[],
  handlers: { onBack?: () => void; onPlay?: () => void } = {},
) {
  return render(
    <HistoryProvider initialRounds={rounds} disablePersistence>
      <HistoryScreen
        onBack={handlers.onBack ?? (() => {})}
        onPlay={handlers.onPlay ?? (() => {})}
      />
    </HistoryProvider>,
  );
}

describe('HistoryScreen', () => {
  it('shows an empty state without rounds', () => {
    const onPlay = vi.fn();
    renderScreen([], { onPlay });

    expect(screen.getByText('هنوز هیچ راندی ثبت نشده')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'شروع اولین راند' }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it('renders summary, charts and recent rounds', () => {
    renderScreen([
      makeRecord('a'),
      makeRecord('b', {
        mode: 'recall',
        score: 90,
        finishedAt: '2026-12-12T10:00:00.000Z',
      }),
    ]);

    expect(screen.getByText('روند دقت')).toBeTruthy();
    expect(screen.getByText('ترکیب پاسخ‌ها')).toBeTruthy();
    expect(screen.getByText('راندهای اخیر')).toBeTruthy();
    expect(screen.getByText('دقت')).toBeTruthy();
    expect(screen.getAllByText('یادآوری').length).toBeGreaterThan(0);
    expect(screen.getAllByText('محاسبه').length).toBeGreaterThan(0);
  });

  it('filters by mode', () => {
    renderScreen([
      makeRecord('a'),
      makeRecord('b', {
        mode: 'recall',
        finishedAt: '2026-12-12T10:00:00.000Z',
      }),
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'یادآوری' }));
    const deleteButtons = screen.getAllByRole('button', {
      name: /حذف راند/,
    });
    expect(deleteButtons).toHaveLength(1);
  });

  it('removes a round from the list', () => {
    renderScreen([makeRecord('a'), makeRecord('b')]);

    const before = screen.getAllByRole('button', { name: /حذف راند/ });
    expect(before).toHaveLength(2);

    fireEvent.click(before[0]!);

    const after = screen.getAllByRole('button', { name: /حذف راند/ });
    expect(after).toHaveLength(1);
  });

  it('calls onBack from the header', () => {
    const onBack = vi.fn();
    renderScreen([makeRecord('a')], { onBack });

    fireEvent.click(screen.getByRole('button', { name: 'بازگشت به منو' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('marks an early-finished round', () => {
    renderScreen([
      makeRecord('a', {
        stats: {
          ...makeRecord('a').stats,
          total: 3,
          correct: 2,
          wrong: 1,
          endedEarly: true,
        },
      }),
    ]);
    expect(screen.getByText('نیمه‌کاره')).toBeTruthy();
  });
});
