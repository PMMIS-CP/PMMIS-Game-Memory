import type { GameMode } from '../types';
import { calculationModeHandler } from './calculationMode';
import { equationModeHandler } from './equationMode';
import { recallModeHandler } from './recallMode';
import type { ModeHandler } from './types';

export const MODE_HANDLERS: Record<GameMode, ModeHandler> = {
  recall: recallModeHandler,
  calculation: calculationModeHandler,
  equation: equationModeHandler,
};

export function getModeHandler(mode: GameMode): ModeHandler {
  return MODE_HANDLERS[mode];
}

export type { ModeHandler, PromptOptions, ShowContent } from './types';