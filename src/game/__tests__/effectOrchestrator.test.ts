import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createEventOrchestrator } from '../effects/effectOrchestrator';
import type { GameOrbRef, OrbEventName } from '../effects/types';
import type { GameEvent } from '../types';

type MockedOrb = {
  trigger: ReturnType<typeof vi.fn>;
  setPalette: ReturnType<typeof vi.fn>;
  resetPalette: ReturnType<typeof vi.fn>;
  setBehavior: ReturnType<typeof vi.fn>;
  clearBehavior: ReturnType<typeof vi.fn>;
  setTimerRing: ReturnType<typeof vi.fn>;
  reset: ReturnType<typeof vi.fn>;
};

function makeMockOrb(): MockedOrb & GameOrbRef {
  const orb = {
    trigger: vi.fn(),
    setPalette: vi.fn(),
    resetPalette: vi.fn(),
    setBehavior: vi.fn(),
    clearBehavior: vi.fn(),
    setTimerRing: vi.fn(),
    reset: vi.fn(),
  };
  return orb as unknown as MockedOrb & GameOrbRef;
}

function makeEventForName(name: OrbEventName): GameEvent {
  switch (name) {
    case 'item-show':
      return { type: 'item-show', index: 0, total: 3 };
    case 'item-hide':
      return { type: 'item-hide', index: 0 };
    case 'equation-show':
      return { type: 'equation-show' };
    case 'question-appear':
      return { type: 'question-appear' };
    case 'timer-start':
      return { type: 'timer-start', durationMs: 5000 };
    case 'timer-stop':
      return { type: 'timer-stop' };
    case 'answer-correct':
      return { type: 'answer-correct' };
    case 'answer-wrong':
      return { type: 'answer-wrong' };
    case 'answer-timeout':
      return { type: 'answer-timeout' };
    case 'answer-skip':
      return { type: 'answer-skip' };
    case 'streak-milestone':
      return { type: 'streak-milestone', level: 3 };
    case 'round-start':
      return { type: 'round-start' };
    case 'round-end':
      return { type: 'round-end' };
  }
}

describe('createEventOrchestrator — normal path', () => {
  it('triggers each known event via orb.trigger', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);

    const events: OrbEventName[] = [
      'item-show',
      'item-hide',
      'equation-show',
      'question-appear',
      'timer-start',
      'timer-stop',
      'answer-correct',
      'answer-wrong',
      'answer-timeout',
      'answer-skip',
      'streak-milestone',
      'round-start',
      'round-end',
    ];

    for (const name of events) {
      orb.trigger.mockClear();
      orch.applyEvent(makeEventForName(name));
      expect(orb.trigger).toHaveBeenCalledTimes(1);
      expect(orb.trigger.mock.calls[0][0]).toBe(name);
    }
    orch.reset();
  });

  it('passes durationMs for timer-start', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'timer-start', durationMs: 5000 });
    expect(orb.trigger).toHaveBeenCalledWith('timer-start', {
      durationMs: 5000,
    });
    orch.reset();
  });

  it('passes undefined params for timer-stop', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'timer-stop' });
    expect(orb.trigger).toHaveBeenCalledWith('timer-stop', undefined);
    orch.reset();
  });

  it('ignores events that are not registered in EVENT_EFFECTS', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'unregistered' } as unknown as GameEvent);
    expect(orb.trigger).not.toHaveBeenCalled();
    orch.reset();
  });
});

describe('createEventOrchestrator — reduced motion', () => {
  it('does NOT call orb.trigger when reducedMotion is true', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' }, { reducedMotion: true });
    expect(orb.trigger).not.toHaveBeenCalled();
    orch.reset();
  });

  it('applies palette via setPalette in reduced-motion', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' }, { reducedMotion: true });
    expect(orb.setPalette).toHaveBeenCalled();
    orch.reset();
  });

  it('applies resetPalette in reduced-motion for events with resetPalette', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'question-appear' }, { reducedMotion: true });
    expect(orb.resetPalette).toHaveBeenCalledWith(300);
    orch.reset();
  });

  it('applies behaviors at reduced intensity (fast-flow 1.6 → 1.18)', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' }, { reducedMotion: true });

    const fastFlowCall = orb.setBehavior.mock.calls.find(
      (c) => c[0] === 'fast-flow',
    );
    expect(fastFlowCall).toBeDefined();
    expect(fastFlowCall![1].intensity).toBeCloseTo(1.18, 5);
    orch.reset();
  });

  it('applies behaviors at reduced intensity (slow-flow 0.3 → 0.79)', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-timeout' }, { reducedMotion: true });

    const slowFlowCall = orb.setBehavior.mock.calls.find(
      (c) => c[0] === 'slow-flow',
    );
    expect(slowFlowCall).toBeDefined();
    expect(slowFlowCall![1].intensity).toBeCloseTo(0.79, 5);
    orch.reset();
  });

  it('reduces unipolar behaviors (reverse-flow 1 → 0.3)', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-wrong' }, { reducedMotion: true });

    const reverseCall = orb.setBehavior.mock.calls.find(
      (c) => c[0] === 'reverse-flow',
    );
    expect(reverseCall).toBeDefined();
    expect(reverseCall![1].intensity).toBeCloseTo(0.3, 5);
    orch.reset();
  });

  it('reduces unipolar behaviors (dim 1 → 0.3)', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-timeout' }, { reducedMotion: true });

    const dimCall = orb.setBehavior.mock.calls.find((c) => c[0] === 'dim');
    expect(dimCall).toBeDefined();
    expect(dimCall![1].intensity).toBeCloseTo(0.3, 5);
    orch.reset();
  });

  it('does NOT apply shake in reduced-motion', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-wrong' }, { reducedMotion: true });
    expect(orb.trigger).not.toHaveBeenCalled();
    orch.reset();
  });

  it('applies timerRing for timer-start in reduced-motion', () => {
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

  it('clears timerRing for timer-stop in reduced-motion', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'timer-stop' }, { reducedMotion: true });
    expect(orb.setTimerRing).toHaveBeenCalledWith({
      active: false,
      durationMs: 0,
    });
    orch.reset();
  });

  it('reduced fast-flow intensity remains above 1', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' }, { reducedMotion: true });
    const call = orb.setBehavior.mock.calls.find((c) => c[0] === 'fast-flow');
    expect(call).toBeDefined();
    expect(call![1].intensity).toBeGreaterThan(1);
    expect(call![1].intensity).toBeLessThan(1.6);
    orch.reset();
  });

  it('reduced slow-flow intensity remains below 1', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-timeout' }, { reducedMotion: true });
    const call = orb.setBehavior.mock.calls.find((c) => c[0] === 'slow-flow');
    expect(call).toBeDefined();
    expect(call![1].intensity).toBeGreaterThan(0);
    expect(call![1].intensity).toBeLessThan(1);
    orch.reset();
  });
});

describe('createEventOrchestrator — palette reset timing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('schedules palette reset after answer-correct', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' });

    expect(orb.resetPalette).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(orb.resetPalette).toHaveBeenCalled();
    orch.reset();
  });

  it('schedules palette reset after answer-wrong', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-wrong' });
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).toHaveBeenCalled();
    orch.reset();
  });

  it('schedules palette reset after answer-timeout', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-timeout' });
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).toHaveBeenCalled();
    orch.reset();
  });

  it('schedules palette reset after answer-skip', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-skip' });
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).toHaveBeenCalled();
    orch.reset();
  });

  it('does NOT schedule an orchestrator-level reset for question-appear', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'question-appear' });
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).not.toHaveBeenCalled();
    orch.reset();
  });

  it('cancels pending reset when a new event fires', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' });
    vi.advanceTimersByTime(100);
    orch.applyEvent({ type: 'question-appear' });
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).not.toHaveBeenCalled();
    expect(orb.trigger).toHaveBeenCalledTimes(2);
    orch.reset();
  });

  it('reset() cancels pending palette reset', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' });
    orch.reset();
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).not.toHaveBeenCalled();
  });

  it('consecutive verdicts result in exactly one orchestrator-level reset', () => {
    const orb = makeMockOrb();
    const orch = createEventOrchestrator(orb);
    orch.applyEvent({ type: 'answer-correct' });
    vi.advanceTimersByTime(100);
    orch.applyEvent({ type: 'answer-wrong' });
    vi.advanceTimersByTime(2000);
    expect(orb.resetPalette).toHaveBeenCalledTimes(1);
    orch.reset();
  });
});