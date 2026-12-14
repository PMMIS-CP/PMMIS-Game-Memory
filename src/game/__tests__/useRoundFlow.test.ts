import { describe, it, expect } from 'vitest';
import { createContinueGuard, type ContinueGuard } from '../useRoundFlow';

describe('createContinueGuard', () => {
  it('allows the first acquire', () => {
    const guard: ContinueGuard = createContinueGuard();
    expect(guard.tryAcquire()).toBe(true);
  });

  it('blocks a second acquire without release', () => {
    const guard = createContinueGuard();
    expect(guard.tryAcquire()).toBe(true);
    expect(guard.tryAcquire()).toBe(false);
    expect(guard.tryAcquire()).toBe(false);
  });

  it('allows acquire again after release', () => {
    const guard = createContinueGuard();
    expect(guard.tryAcquire()).toBe(true);
    guard.release();
    expect(guard.tryAcquire()).toBe(true);
  });

  it('isHeld reflects the current state', () => {
    const guard = createContinueGuard();
    expect(guard.isHeld()).toBe(false);
    guard.tryAcquire();
    expect(guard.isHeld()).toBe(true);
    guard.release();
    expect(guard.isHeld()).toBe(false);
  });

  it('release on a non-held guard is a safe no-op', () => {
    const guard = createContinueGuard();
    guard.release();
    guard.release();
    expect(guard.isHeld()).toBe(false);
    expect(guard.tryAcquire()).toBe(true);
  });

  it('supports sequential acquire/release cycles', () => {
    const guard = createContinueGuard();
    for (let i = 0; i < 10; i++) {
      expect(guard.tryAcquire()).toBe(true);
      expect(guard.tryAcquire()).toBe(false);
      guard.release();
    }
  });
});