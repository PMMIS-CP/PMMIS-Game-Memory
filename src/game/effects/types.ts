

import type {
  BehaviorName,
  EffectDefinition,
  OrbPalette,
  OrbRef,
} from '../../components/orb/types';

export type {
  BehaviorName,
  EffectBehaviorConfig,
  EffectBurstConfig,
  EffectDefinition,
  EffectPaletteConfig,
  EffectPokeConfig,
  EffectRippleConfig,
  EffectShakeConfig,
  EffectTimerRingConfig,
  OrbPalette,
} from '../../components/orb/types';


export type OrbEventName =
  | 'item-show'
  | 'item-hide'
  | 'equation-show'
  | 'question-appear'
  | 'timer-start'
  | 'timer-stop'
  | 'answer-correct'
  | 'answer-wrong'
  | 'answer-timeout'
  | 'answer-skip'
  | 'streak-milestone'
  | 'round-start'
  | 'round-end';


export type GameOrbRef = OrbRef<OrbEventName>;


export type TypedEffectMap = Record<OrbEventName, EffectDefinition>;


export type GenericEffectMap = Readonly<
  Record<string, EffectDefinition | undefined>
>;


export type { BehaviorName as EffectBehaviorName };
export type { OrbPalette as EffectPalette };