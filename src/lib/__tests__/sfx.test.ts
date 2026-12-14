import { describe, expect, it } from 'vitest';
import { eventToSfx } from '../../hooks/useGameSounds';
import { SFX_TRACKS } from '../sfx';
import type { GameEvent } from '../../game/types';

describe('eventToSfx — نگاشت رویداد به صدا', () => {
  it('maps verdict events to distinct sounds', () => {
    expect(eventToSfx({ type: 'answer-correct' })).toBe('correct');
    expect(eventToSfx({ type: 'answer-wrong' })).toBe('wrong');
    expect(eventToSfx({ type: 'answer-timeout' })).toBe('timeout');
    expect(eventToSfx({ type: 'answer-skip' })).toBe('skip');
  });

  it('maps round and item events', () => {
    expect(eventToSfx({ type: 'round-start' })).toBe('start');
    expect(eventToSfx({ type: 'round-end' })).toBe('end');
    expect(eventToSfx({ type: 'question-appear' })).toBe('question');
    expect(eventToSfx({ type: 'item-show', index: 0, total: 3 })).toBe('item');
    expect(eventToSfx({ type: 'item-hide', index: 0 })).toBeNull();
    expect(eventToSfx({ type: 'equation-show' })).toBe('item');
  });

  it('maps streak milestones and ignores silent events', () => {
    expect(eventToSfx({ type: 'streak-milestone', level: 3 })).toBe('streak');
    expect(eventToSfx({ type: 'timer-start', durationMs: 1000 })).toBeNull();
    expect(eventToSfx({ type: 'timer-stop' })).toBeNull();
  });

  it('covers every catalogue track with a non-empty name', () => {
    for (const [name, track] of Object.entries(SFX_TRACKS)) {
      expect(track.length, name).toBeGreaterThan(0);
    }
  });

  it('never throws for any game event', () => {
    const events: GameEvent[] = [
      { type: 'item-show', index: 1, total: 3 },
      { type: 'item-hide', index: 1 },
      { type: 'equation-show' },
      { type: 'question-appear' },
      { type: 'timer-start', durationMs: 5000 },
      { type: 'timer-stop' },
      { type: 'answer-correct' },
      { type: 'answer-wrong' },
      { type: 'answer-timeout' },
      { type: 'answer-skip' },
      { type: 'streak-milestone', level: 5 },
      { type: 'round-start' },
      { type: 'round-end' },
    ];

    for (const event of events) {
      expect(() => eventToSfx(event)).not.toThrow();
    }
  });
});
