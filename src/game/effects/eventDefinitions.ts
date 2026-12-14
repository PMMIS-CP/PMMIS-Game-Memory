import type { EffectDefinition } from '../../components/orb/types';
import type { OrbEventName } from './types';
import { STATUS_PALETTES, THEME_PALETTES } from './palette';



export const EVENT_EFFECTS: Record<OrbEventName, EffectDefinition> = {
  'item-show': {
    poke: { intensity: 0.4 },
  },

  'item-hide': {
    ripple: { intensity: 0.5 },
  },

  'equation-show': {
    poke: { intensity: 0.7 },
  },

  'question-appear': {
    resetPalette: 300,
    behaviors: [{ name: 'pulse', durationMs: 400, intensity: 1 }],
  },

  'timer-start': {
    timerRing: 'start',
  },

  'timer-stop': {
    timerRing: 'stop',
  },

  'answer-correct': {
    palette: { target: STATUS_PALETTES.correct, durationMs: 250 },
    paletteResetAfterMs: 900,
    behaviors: [{ name: 'fast-flow', durationMs: 800, intensity: 1.6 }],
    burst: { color: STATUS_PALETTES.correct.orb, intensity: 1.2 },
    poke: { intensity: 1 },
  },

  'answer-wrong': {
    palette: { target: STATUS_PALETTES.wrong, durationMs: 150 },
    paletteResetAfterMs: 800,
    behaviors: [{ name: 'reverse-flow', durationMs: 900, intensity: 1 }],
    ripple: { color: STATUS_PALETTES.wrong.orb, intensity: 1 },
    shake: { intensity: 1, durationMs: 300 },
  },

  'answer-timeout': {
    palette: { target: STATUS_PALETTES.timeout, durationMs: 500 },
    paletteResetAfterMs: 1200,
    behaviors: [
      { name: 'slow-flow', durationMs: 1200, intensity: 0.3 },
      { name: 'dim', durationMs: 1200, intensity: 1 },
    ],
  },

  'answer-skip': {
    palette: { target: STATUS_PALETTES.skip, durationMs: 200 },
    paletteResetAfterMs: 800,
    ripple: { color: STATUS_PALETTES.skip.orb, intensity: 0.6 },
  },

  'streak-milestone': {
    behaviors: [{ name: 'fast-flow', durationMs: 500, intensity: 1.3 }],
    burst: { color: STATUS_PALETTES.correct.orb, intensity: 0.6 },
  },

  'round-start': {
    resetPalette: 400,
    burst: { color: THEME_PALETTES.dark.base.flow, intensity: 0.5 },
  },

  'round-end': {
    burst: { intensity: 0.4 },
  },
};