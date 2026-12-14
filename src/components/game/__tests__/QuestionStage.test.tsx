import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import QuestionStage from '../stages/QuestionStage';
import { DEFAULT_SETTINGS } from '../../../game/constants';
import type { GameSettings } from '../../../game/types';

function makeSettings(overrides: Partial<GameSettings['common']> = {}): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    common: {
      ...DEFAULT_SETTINGS.common,
      answerTimeLimit: 10_000,
      showAnswerTimer: true,
      ...overrides,
    },
  };
}

describe('QuestionStage — timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders prompt and countdown with Persian digits', () => {
    render(<QuestionStage prompt="حاصل چقدر است؟" settings={makeSettings()} />);

    expect(screen.getByText('حاصل چقدر است؟')).toBeTruthy();
    const timer = screen.getByLabelText('زمان باقی‌مانده');
    expect(timer.textContent).toContain('۱۰٫۰');
  });

  it('counts down and announces the halfway point', () => {
    const { container } = render(
      <QuestionStage prompt="حاصل چقدر است؟" settings={makeSettings()} />,
    );

    act(() => {
      vi.advanceTimersByTime(5_100);
    });

    const timer = screen.getByLabelText('زمان باقی‌مانده');
    expect(timer.textContent).not.toContain('۱۰٫۰');
    expect(timer.textContent).toMatch(/[۴۵]٫[۰-۹]/);

    const live = container.querySelector('[role="status"]');
    expect(live?.textContent).toMatch(/نیمی از زمان/);
  });

  it('announces the last seconds with urgency', () => {
    const { container } = render(
      <QuestionStage prompt="؟" settings={makeSettings()} />,
    );

    act(() => {
      vi.advanceTimersByTime(9_100);
    });

    const live = container.querySelector('[role="status"]');
    expect(live?.textContent).toMatch(/۱۰ درصد|۵ ثانیه/);
  });

  it('hides the timer when showAnswerTimer is false', () => {
    render(
      <QuestionStage
        prompt="؟"
        settings={makeSettings({ showAnswerTimer: false })}
      />,
    );
    expect(screen.queryByLabelText('زمان باقی‌مانده')).toBeNull();
  });

  it('hides the timer for an infinite time limit', () => {
    render(
      <QuestionStage
        prompt="؟"
        settings={makeSettings({ answerTimeLimit: 'infinity' })}
      />,
    );
    expect(screen.queryByLabelText('زمان باقی‌مانده')).toBeNull();
  });
});
