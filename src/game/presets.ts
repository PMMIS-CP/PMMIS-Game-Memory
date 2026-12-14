import { PRESET_SNAPSHOTS } from './constants';
import type { GameSettings, Preset } from './types';

export type ApplyablePreset = Exclude<Preset, 'custom'>;

export const PRESET_ORDER: readonly ApplyablePreset[] = [
  'easy',
  'normal',
  'hard',
  'insane',
];

export const PRESET_LABELS: Record<Preset, string> = {
  easy: 'آسان',
  normal: 'معمولی',
  hard: 'سخت',
  insane: 'دیوانه',
  custom: 'سفارشی',
};


export function buildPresetSettings(preset: ApplyablePreset): GameSettings {
  const snapshot = PRESET_SNAPSHOTS[preset];
  return {
    mode: snapshot.mode,
    common: { ...snapshot.common },
    recall: { ...snapshot.recall },
    calculation: { ...snapshot.calculation },
    equation: { ...snapshot.equation },
  };
}

export function getPresetLabel(preset: Preset): string {
  return PRESET_LABELS[preset];
}