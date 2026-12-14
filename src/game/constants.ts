import type {
  AnswerMode,
  CalculationSettings,
  CommonSettings,
  EquationSettings,
  EquationTemplate,
  GameMode,
  GameSettings,
  InputStyle,
  Operation,
  Preset,
  RecallSettings,
} from './types';

export const TOLERANCE = 1e-9;

export const MIN_DISPLAY_DURATION = 100;
export const MIN_ANSWER_TIME_LIMIT = 1000;
export const MIN_ITEM_COUNT = 2;
export const MIN_DIGITS = 1;
export const MIN_OPERAND_COUNT = 2;
export const MAX_OPERAND_COUNT = 5;
export const MIN_ROUND_QUESTION_COUNT = 1;


export const MAX_TIME_MS = 60_000;

export const DEFAULT_COMMON: CommonSettings = {
  displayDuration: 1000,
  gapDuration: 300,
  pauseBeforeQuestion: 400,
  answerTimeLimit: 10000,
  showAnswerTimer: true,
  roundQuestionCount: 10,
  answerMode: 'type',
  preset: 'normal',
};

export const DEFAULT_RECALL: RecallSettings = {
  itemCount: 3,
  operandDigits: 1,
  allowNegative: false,
  allowDecimal: false,
  inputStyle: 'auto',
};

export const DEFAULT_CALCULATION: CalculationSettings = {
  operation: 'sum',
  operandCount: 3,
  operandDigits: 1,
  answerDigits: 2,
  allowNegative: false,
  allowDecimal: false,
};

export const DEFAULT_EQUATION: EquationSettings = {
  template: 'ax+b=c',
  xDigits: 1,
  coefficientDigits: 1,
  allowDecimalX: false,
  allowNegativeX: false,
};


export const DEFAULT_SETTINGS: GameSettings = {
  mode: 'calculation',
  common: DEFAULT_COMMON,
  recall: DEFAULT_RECALL,
  calculation: DEFAULT_CALCULATION,
  equation: DEFAULT_EQUATION,
};

export const OPERATIONS: readonly Operation[] = [
  'sum',
  'product',
  'subtract',
  'divide',
];

export const EQUATION_TEMPLATES: readonly EquationTemplate[] = [
  'ax+b=c',
  'x+(x-a)=b',
];

export const GAME_MODES: readonly GameMode[] = [
  'recall',
  'calculation',
  'equation',
];

export const ANSWER_MODES: readonly AnswerMode[] = ['type', 'multipleChoice'];

export const INPUT_STYLES: readonly InputStyle[] = [
  'individual',
  'single',
  'auto',
];

export const WARNING_THRESHOLDS = {
  itemCountYellow: 10,
  itemCountRed: 30,
  answerDigitsYellow: 4,
  answerDigitsRed: 6,
  displayDurationYellow: 300,
  answerTimeLimitYellow: 3000,
} as const;

export const SLIDER_RANGES = {
  displayDuration: { min: 100, max: MAX_TIME_MS, step: 100 },
  gapDuration: { min: 0, max: MAX_TIME_MS, step: 100 },
  pauseBeforeQuestion: { min: 0, max: MAX_TIME_MS, step: 100 },
  answerTimeLimit: { min: 1000, max: MAX_TIME_MS, step: 1000 },
  roundQuestionCount: { min: 1, max: 50, step: 1 },
  itemCount: { min: 2, max: 50, step: 1 },
  operandDigits: { min: 1, max: 6, step: 1 },
  answerDigits: { min: 1, max: 8, step: 1 },
  xDigits: { min: 1, max: 6, step: 1 },
  coefficientDigits: { min: 1, max: 6, step: 1 },
} as const;

export type PresetSnapshot = {
  mode: GameMode;
  common: CommonSettings;
  recall: RecallSettings;
  calculation: CalculationSettings;
  equation: EquationSettings;
};

export const PRESET_SNAPSHOTS: Record<
  Exclude<Preset, 'custom'>,
  PresetSnapshot
> = {
  easy: {
    mode: 'recall',
    common: {
      ...DEFAULT_COMMON,
      displayDuration: 2000,
      gapDuration: 400,
      pauseBeforeQuestion: 500,
      answerTimeLimit: 'infinity',
      showAnswerTimer: false,
      answerMode: 'type',
      preset: 'easy',
    },
    recall: {
      ...DEFAULT_RECALL,
      itemCount: 3,
      operandDigits: 1,
      inputStyle: 'auto',
    },
    calculation: { ...DEFAULT_CALCULATION },
    equation: { ...DEFAULT_EQUATION },
  },
  normal: {
    mode: 'calculation',
    common: {
      ...DEFAULT_COMMON,
      displayDuration: 1000,
      answerTimeLimit: 10000,
      showAnswerTimer: true,
      answerMode: 'type',
      preset: 'normal',
    },
    recall: { ...DEFAULT_RECALL },
    calculation: {
      operation: 'sum',
      operandCount: 3,
      operandDigits: 1,
      answerDigits: 2,
      allowNegative: false,
      allowDecimal: false,
    },
    equation: { ...DEFAULT_EQUATION },
  },
  hard: {
    mode: 'calculation',
    common: {
      ...DEFAULT_COMMON,
      displayDuration: 800,
      answerTimeLimit: 8000,
      showAnswerTimer: true,
      answerMode: 'type',
      preset: 'hard',
    },
    recall: { ...DEFAULT_RECALL },
    calculation: {
      operation: 'product',
      operandCount: 3,
      operandDigits: 2,
      answerDigits: 4,
      allowNegative: false,
      allowDecimal: false,
    },
    equation: { ...DEFAULT_EQUATION },
  },
  insane: {
    mode: 'equation',
    common: {
      ...DEFAULT_COMMON,
      displayDuration: 500,
      answerTimeLimit: 5000,
      showAnswerTimer: true,
      answerMode: 'multipleChoice',
      preset: 'insane',
    },
    recall: { ...DEFAULT_RECALL },
    calculation: { ...DEFAULT_CALCULATION },
    equation: {
      template: 'x+(x-a)=b',
      xDigits: 2,
      coefficientDigits: 1,
      allowDecimalX: false,
      allowNegativeX: false,
    },
  },
};