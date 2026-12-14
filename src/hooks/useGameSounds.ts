import { useEffect } from 'react';
import type { GameEngine } from '../game/useGameEngine';
import type { GameEvent } from '../game/types';
import { soundEngine, type SfxName } from '../lib/sfx';
import { usePreferences } from '../preferences/PreferencesContext';


export function eventToSfx(event: GameEvent): SfxName | null {
  switch (event.type) {
    case 'answer-correct':
      return 'correct';
    case 'answer-wrong':
      return 'wrong';
    case 'answer-timeout':
      return 'timeout';
    case 'answer-skip':
      return 'skip';
    case 'question-appear':
      return 'question';
    case 'item-show':
    case 'equation-show':
      return 'item';
    case 'round-start':
      return 'start';
    case 'round-end':
      return 'end';
    case 'streak-milestone':
      return 'streak';
    default:
      return null;
  }
}


export function useGameSounds(engine: GameEngine): void {
  const { preferences } = usePreferences();

  useEffect(() => {
    soundEngine.configure({
      enabled: preferences.soundEnabled,
      volume: preferences.soundVolume,
    });
  }, [preferences.soundEnabled, preferences.soundVolume]);

  const subscribeToEvents = engine.subscribeToEvents;

  useEffect(() => {
    const unsubscribe = subscribeToEvents((event) => {
      const name = eventToSfx(event);
      if (name) soundEngine.play(name);
    });
    return unsubscribe;
  }, [subscribeToEvents]);
}
