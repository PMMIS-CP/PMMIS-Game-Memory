import type { GameOrbRef, OrbEventName } from './types';
import { EVENT_EFFECTS } from './eventDefinitions';
import type { GameEvent } from '../types';
import type {
  BehaviorName,
  TriggerParams,
} from '../../components/orb/types';



export type ApplyGameEventOptions = {
  
  reducedMotion?: boolean;
};


export type EventOrchestrator = {
  applyEvent: (event: GameEvent, options?: ApplyGameEventOptions) => void;
  reset: () => void;
};


export function createEventOrchestrator(
  orb: GameOrbRef,
): EventOrchestrator {
  let pendingPaletteResetTimer: ReturnType<typeof setTimeout> | null = null;

  function cancelPendingReset(): void {
    if (pendingPaletteResetTimer !== null) {
      clearTimeout(pendingPaletteResetTimer);
      pendingPaletteResetTimer = null;
    }
  }

  function scheduleReset(durationMs: number): void {
    cancelPendingReset();
    pendingPaletteResetTimer = setTimeout(() => {
      pendingPaletteResetTimer = null;
      orb.resetPalette();
    }, durationMs);
  }

  function applyEvent(
    event: GameEvent,
    options: ApplyGameEventOptions = {},
  ): void {
    if (!isKnownOrbEvent(event.type)) return;

    const def = EVENT_EFFECTS[event.type];
    if (!def) return;
    cancelPendingReset();

    const reducedMotion = options.reducedMotion ?? false;

    if (reducedMotion) {
      applyReducedMotionEffects(orb, event, def);
    } else {
      const params = buildTriggerParams(event);
      orb.trigger(event.type, params);
    }

    if (typeof def.paletteResetAfterMs === 'number') {
      scheduleReset(def.paletteResetAfterMs);
    }
  }

  function reset(): void {
    cancelPendingReset();
  }

  return { applyEvent, reset };
}


function isKnownOrbEvent(name: string): name is OrbEventName {
  return Object.prototype.hasOwnProperty.call(EVENT_EFFECTS, name);
}


function buildTriggerParams(event: GameEvent): TriggerParams | undefined {
  if (event.type === 'timer-start') {
    return { durationMs: event.durationMs };
  }
  return undefined;
}


const BIPOLAR_BEHAVIORS: ReadonlySet<BehaviorName> = new Set([
  'fast-flow',
  'slow-flow',
]);


function reduceBehaviorIntensity(
  name: BehaviorName,
  intensity: number,
): number {
  if (BIPOLAR_BEHAVIORS.has(name)) {
    return 1 + (intensity - 1) * 0.3;
  }
  return intensity * 0.3;
}


function applyReducedMotionEffects(
  orb: GameOrbRef,
  event: GameEvent,
  def: import('../../components/orb/types').EffectDefinition,
): void {
  if (typeof def.resetPalette === 'number') {
    orb.resetPalette(def.resetPalette);
  } else if (def.palette) {
    orb.setPalette({
      ...def.palette.target,
      durationMs: def.palette.durationMs,
    });
  }
  if (def.behaviors) {
    for (const b of def.behaviors) {
      orb.setBehavior(b.name, {
        durationMs: b.durationMs,
        intensity: reduceBehaviorIntensity(b.name, b.intensity),
      });
    }
  }
  if (def.timerRing === 'start' && event.type === 'timer-start') {
    orb.setTimerRing({ active: true, durationMs: event.durationMs });
  } else if (def.timerRing === 'stop') {
    orb.setTimerRing({ active: false, durationMs: 0 });
  }
}