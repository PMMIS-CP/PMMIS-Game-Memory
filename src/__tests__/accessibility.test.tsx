import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MainMenuScreen from '../screens/MainMenuScreen';
import ContinueButton from '../components/game/ContinueButton';
import SkipButton from '../components/game/SkipButton';
import { createEventOrchestrator } from '../game/effects/effectOrchestrator';
import type { GameOrbRef } from '../game/effects/types';

function makeMockOrb(): GameOrbRef {
  return {
    trigger: vi.fn(),
    setPalette: vi.fn(),
    resetPalette: vi.fn(),
    setBehavior: vi.fn(),
    clearBehavior: vi.fn(),
    setTimerRing: vi.fn(),
    reset: vi.fn(),
  };
}

describe('Accessibility — MainMenuScreen', () => {
  it('renders primary controls as native buttons with accessible names', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: /شروع راند/ }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: /تنظیمات/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /راهنما/ })).toBeTruthy();
  });

  it('help modal exposes dialog semantics', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /راهنما/ }));

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy();
    const labelId = dialog.getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelId)).toBeTruthy();
  });

  it('moves initial focus to the confirm button when modal opens', async () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /راهنما/ }));

    await waitFor(() => {
      const confirm = screen.getByRole('button', { name: /متوجه شدم/ });
      expect(document.activeElement).toBe(confirm);
    });
  });

  it('modal can be closed via Esc', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /راهنما/ }));
    expect(screen.queryByRole('dialog')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Accessibility — ContinueButton and SkipButton', () => {
  it('ContinueButton has an accessible name', () => {
    render(<ContinueButton onContinue={vi.fn()} />);
    expect(screen.getByRole('button', { name: /ادامه/ })).toBeTruthy();
  });

  it('SkipButton has a descriptive aria-label', () => {
    render(<SkipButton onSkip={vi.fn()} />);
    expect(
      screen.getByRole('button', { name: /رد کردن سؤال/ }),
    ).toBeTruthy();
  });
});

describe('Accessibility — prefers-reduced-motion', () => {
  it('removes decorative effects (trigger) and reduces behavior intensity', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);

    orch.applyEvent({ type: 'answer-wrong' }, { reducedMotion: true });
    expect(orb.trigger).not.toHaveBeenCalled();
    expect(orb.setPalette).toHaveBeenCalled();
    const reverseCall = (orb.setBehavior as ReturnType<typeof vi.fn>).mock
      .calls.find((c: unknown[]) => c[0] === 'reverse-flow');
    expect(reverseCall).toBeDefined();
    expect((reverseCall![1] as { intensity: number }).intensity).toBeCloseTo(
      0.3,
      5,
    );
    expect(orb.trigger).not.toHaveBeenCalledWith('answer-wrong');

    orch.reset();
  });

  it('preserves informational timerRing for timer-start in reduced-motion', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);

    orch.applyEvent(
      { type: 'timer-start', durationMs: 5000 },
      { reducedMotion: true },
    );
    expect(orb.setTimerRing).toHaveBeenCalledWith({
      active: true,
      durationMs: 5000,
    });

    orch.reset();
  });

  it('reduces fast-flow intensity toward the neutral point (not inverted)', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);

    orch.applyEvent({ type: 'answer-correct' }, { reducedMotion: true });

    const fastCall = (orb.setBehavior as ReturnType<typeof vi.fn>).mock
      .calls.find((c: unknown[]) => c[0] === 'fast-flow');
    expect(fastCall).toBeDefined();
    const intensity = (fastCall![1] as { intensity: number }).intensity;
    expect(intensity).toBeGreaterThan(1);
    expect(intensity).toBeLessThan(1.6);

    orch.reset();
  });
});