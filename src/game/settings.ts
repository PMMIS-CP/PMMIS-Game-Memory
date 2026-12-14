import {
  DEFAULT_SETTINGS,
  MIN_ANSWER_TIME_LIMIT,
  MIN_DIGITS,
  MIN_DISPLAY_DURATION,
  MIN_ITEM_COUNT,
  MIN_OPERAND_COUNT,
  MIN_ROUND_QUESTION_COUNT,
  MAX_TIME_MS,
  PRESET_SNAPSHOTS,
} from './constants';
import type {
  CalculationSettings,
  CommonSettings,
  EquationSettings,
  GameMode,
  GameSettings,
  Preset,
  RecallSettings,
} from './types';


export type CommonSettingKeys = Exclude<keyof CommonSettings, 'preset'>;

export type SettingsState = {
  settings: GameSettings;
  locked: boolean;
  
  rejectionTick: number;
};

export type SettingsAction =
  | { type: 'setMode'; mode: GameMode }
  | { type: 'applyPreset'; preset: Exclude<Preset, 'custom'> }
  | { type: 'setCommon'; patch: Partial<CommonSettings> }
  | { type: 'setRecall'; patch: Partial<RecallSettings> }
  | { type: 'setCalculation'; patch: Partial<CalculationSettings> }
  | { type: 'setEquation'; patch: Partial<EquationSettings> }
  | { type: 'lock' }
  | { type: 'unlock' }
  | { type: 'reset' }
  
  | { type: 'hydrate'; settings: GameSettings };

export const initialSettingsState: SettingsState = {
  settings: DEFAULT_SETTINGS,
  locked: false,
  rejectionTick: 0,
};

const MUTATION_TYPES: ReadonlySet<SettingsAction['type']> = new Set([
  'setMode',
  'applyPreset',
  'setCommon',
  'setRecall',
  'setCalculation',
  'setEquation',
  'reset',
]);

function isMutationAction(action: SettingsAction): boolean {
  return MUTATION_TYPES.has(action.type);
}


function clampFiniteInt(v: unknown, min: number): number | undefined {
  if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
  return Math.max(min, Math.floor(v));
}


function clampFiniteRange(
  v: unknown,
  min: number,
  max: number,
): number | undefined {
  if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
  return Math.min(max, Math.max(min, v));
}

function sanitizeCommonPatch(
  patch: Partial<CommonSettings>,
): Partial<CommonSettings> {
  const out: Partial<CommonSettings> = { ...patch };

  if (out.displayDuration !== undefined) {
    const v = clampFiniteRange(
      out.displayDuration,
      MIN_DISPLAY_DURATION,
      MAX_TIME_MS,
    );
    if (v === undefined) delete out.displayDuration;
    else out.displayDuration = v;
  }
  if (out.gapDuration !== undefined) {
    const v = clampFiniteRange(out.gapDuration, 0, MAX_TIME_MS);
    if (v === undefined) delete out.gapDuration;
    else out.gapDuration = v;
  }
  if (out.pauseBeforeQuestion !== undefined) {
    const v = clampFiniteRange(out.pauseBeforeQuestion, 0, MAX_TIME_MS);
    if (v === undefined) delete out.pauseBeforeQuestion;
    else out.pauseBeforeQuestion = v;
  }
  if (out.answerTimeLimit !== undefined && out.answerTimeLimit !== 'infinity') {
    const v = clampFiniteRange(
      out.answerTimeLimit,
      MIN_ANSWER_TIME_LIMIT,
      MAX_TIME_MS,
    );
    if (v === undefined) delete out.answerTimeLimit;
    else out.answerTimeLimit = v;
  }
  if (out.roundQuestionCount !== undefined) {
    const v = clampFiniteInt(out.roundQuestionCount, MIN_ROUND_QUESTION_COUNT);
    if (v === undefined) delete out.roundQuestionCount;
    else out.roundQuestionCount = v;
  }

  return out;
}

function sanitizeRecallPatch(patch: Partial<RecallSettings>): Partial<RecallSettings> {
  const out: Partial<RecallSettings> = { ...patch };

  if (out.itemCount !== undefined) {
    const v = clampFiniteInt(out.itemCount, MIN_ITEM_COUNT);
    if (v === undefined) delete out.itemCount;
    else out.itemCount = v;
  }
  if (out.operandDigits !== undefined) {
    const v = clampFiniteInt(out.operandDigits, MIN_DIGITS);
    if (v === undefined) delete out.operandDigits;
    else out.operandDigits = v;
  }

  return out;
}

function sanitizeCalculationPatch(
  patch: Partial<CalculationSettings>,
): Partial<CalculationSettings> {
  const out: Partial<CalculationSettings> = { ...patch };

  if (out.operandCount !== undefined) {
    const v = clampFiniteInt(out.operandCount, MIN_OPERAND_COUNT);
    if (v === undefined) delete out.operandCount;
    else out.operandCount = v;
  }
  if (out.operandDigits !== undefined) {
    const v = clampFiniteInt(out.operandDigits, MIN_DIGITS);
    if (v === undefined) delete out.operandDigits;
    else out.operandDigits = v;
  }
  if (out.answerDigits !== undefined) {
    const v = clampFiniteInt(out.answerDigits, MIN_DIGITS);
    if (v === undefined) delete out.answerDigits;
    else out.answerDigits = v;
  }

  return out;
}

function sanitizeEquationPatch(
  patch: Partial<EquationSettings>,
): Partial<EquationSettings> {
  const out: Partial<EquationSettings> = { ...patch };

  if (out.xDigits !== undefined) {
    const v = clampFiniteInt(out.xDigits, MIN_DIGITS);
    if (v === undefined) delete out.xDigits;
    else out.xDigits = v;
  }
  if (out.coefficientDigits !== undefined) {
    const v = clampFiniteInt(out.coefficientDigits, MIN_DIGITS);
    if (v === undefined) delete out.coefficientDigits;
    else out.coefficientDigits = v;
  }

  return out;
}

export function settingsReducer(
  state: SettingsState,
  action: SettingsAction,
): SettingsState {
  if (state.locked && isMutationAction(action)) {
    return { ...state, rejectionTick: state.rejectionTick + 1 };
  }

  switch (action.type) {
    case 'setMode':
      return {
        ...state,
        settings: {
          ...state.settings,
          mode: action.mode,
          common: { ...state.settings.common, preset: 'custom' },
        },
      };

    case 'applyPreset': {
      const snapshot = PRESET_SNAPSHOTS[action.preset];
      return {
        ...state,
        settings: {
          mode: snapshot.mode,
          common: { ...snapshot.common },
          recall: { ...snapshot.recall },
          calculation: { ...snapshot.calculation },
          equation: { ...snapshot.equation },
        },
      };
    }

    case 'setCommon': {
      const sanitized = sanitizeCommonPatch(action.patch);
      return {
        ...state,
        settings: {
          ...state.settings,
          common: {
            ...state.settings.common,
            ...sanitized,
            preset: 'custom',
          },
        },
      };
    }

    case 'setRecall': {
      const sanitized = sanitizeRecallPatch(action.patch);
      return {
        ...state,
        settings: {
          ...state.settings,
          recall: { ...state.settings.recall, ...sanitized },
          common: { ...state.settings.common, preset: 'custom' },
        },
      };
    }

    case 'setCalculation': {
      const sanitized = sanitizeCalculationPatch(action.patch);
      return {
        ...state,
        settings: {
          ...state.settings,
          calculation: { ...state.settings.calculation, ...sanitized },
          common: { ...state.settings.common, preset: 'custom' },
        },
      };
    }

    case 'setEquation': {
      const sanitized = sanitizeEquationPatch(action.patch);
      return {
        ...state,
        settings: {
          ...state.settings,
          equation: { ...state.settings.equation, ...sanitized },
          common: { ...state.settings.common, preset: 'custom' },
        },
      };
    }

    case 'lock':
      return { ...state, locked: true };

    case 'unlock':
      return { ...state, locked: false };

    case 'reset':
      return { ...state, settings: DEFAULT_SETTINGS };

    case 'hydrate':
      return { ...state, settings: action.settings };

    default:
      return state;
  }
}