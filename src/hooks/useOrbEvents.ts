import { useEffect, useState, type RefObject } from 'react';
import type { GameOrbRef } from '../game/effects/types';
import type { GameEngine } from '../game/useGameEngine';
import {
  createEventOrchestrator,
  type EventOrchestrator,
} from '../game/effects/effectOrchestrator';


export function useOrbEvents(
  engine: GameEngine,
  orbRef: RefObject<GameOrbRef | null>,
): void {
  const reducedMotion = usePrefersReducedMotion();
  const subscribeToEvents = engine.subscribeToEvents;

  useEffect(() => {
    let orchestrator: EventOrchestrator | null = null;

    const getOrchestrator = (): EventOrchestrator | null => {
      if (orchestrator) return orchestrator;
      const orb = orbRef.current;
      if (!orb) return null;
      orchestrator = createEventOrchestrator(orb);
      return orchestrator;
    };

    const unsubscribe = subscribeToEvents((event) => {
      const orch = getOrchestrator();
      if (!orch) return;
      orch.applyEvent(event, { reducedMotion });
    });

    return () => {
      unsubscribe();
      orchestrator?.reset();
      orchestrator = null;
    };
  }, [subscribeToEvents, orbRef, reducedMotion]);
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';


function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);

    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return reduced;
}