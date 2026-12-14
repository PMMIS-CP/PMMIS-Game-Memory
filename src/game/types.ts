
export type GameMode = 'recall' | 'calculation' | 'equation';

export type Preset = 'easy' | 'normal' | 'hard' | 'insane' | 'custom';

export type Operation = 'sum' | 'product' | 'subtract' | 'divide';

export type EquationTemplate = 'ax+b=c' | 'x+(x-a)=b';

export type InputStyle = 'individual' | 'single' | 'auto';

export type AnswerMode = 'type' | 'multipleChoice';

export type QuestionPhase = 'A' | 'B' | 'C' | 'D';

export type AnswerVerdict = 'correct' | 'wrong' | 'timeout' | 'skip';

export type CommonSettings = {
  displayDuration: number;
  gapDuration: number;
  pauseBeforeQuestion: number;
  answerTimeLimit: number | 'infinity';
  showAnswerTimer: boolean;
  roundQuestionCount: number;
  answerMode: AnswerMode;
  preset: Preset;
};

export type RecallSettings = {
  itemCount: number;
  operandDigits: number;
  allowNegative: boolean;
  allowDecimal: boolean;
  inputStyle: InputStyle;
};

export type CalculationSettings = {
  operation: Operation;
  operandCount: number;
  operandDigits: number;
  answerDigits: number;
  allowNegative: boolean;
  allowDecimal: boolean;
};

export type EquationSettings = {
  template: EquationTemplate;
  xDigits: number;
  coefficientDigits: number;
  allowDecimalX: boolean;
  allowNegativeX: boolean;
};

export type GameSettings = {
  mode: GameMode;
  common: CommonSettings;
  recall: RecallSettings;
  calculation: CalculationSettings;
  equation: EquationSettings;
};

export type NumericOptions = {
  allowNegative: boolean;
  allowDecimal: boolean;
};

export type RecallQuestion = {
  id: string;
  mode: 'recall';
  displayItems: number[];
  correctAnswer: number[];
  expression: string;
};

export type CalculationQuestion = {
  id: string;
  mode: 'calculation';
  displayItems: number[];
  correctAnswer: number;
  expression: string;
  operation: Operation;
  operands: number[];
};

export type EquationQuestion = {
  id: string;
  mode: 'equation';
  displayItems: number[];
  correctAnswer: number;
  expression: string;
  template: EquationTemplate;
  params: Record<string, number>;
};

export type Question = RecallQuestion | CalculationQuestion | EquationQuestion;

export type QuestionWithChoices = Question & {
  options: number[];
  correctIndex: number;
};

export type AnswerResult = {
  verdict: AnswerVerdict;
  userAnswer: number | number[] | null;
  correctAnswer: number | number[];
  timeMs: number;
};

export type PerItemFeedback = {
  expected: number;
  user: number | null;
  correct: boolean;
};

export type FeedbackResult = AnswerResult & {
  perItemFeedback?: PerItemFeedback[];
  displayExpression: string;
};

export type RoundStats = {
  total: number;
  correct: number;
  wrong: number;
  timeout: number;
  skip: number;
  averageCorrectTimeMs: number;
  bestStreak: number;
  perQuestion: AnswerResult[];
  endedEarly?: boolean;
};

export type GameEvent =
  | { type: 'item-show'; index: number; total: number }
  | { type: 'item-hide'; index: number }
  | { type: 'equation-show' }
  | { type: 'question-appear' }
  | { type: 'timer-start'; durationMs: number }
  | { type: 'timer-stop' }
  | { type: 'answer-correct' }
  | { type: 'answer-wrong' }
  | { type: 'answer-timeout' }
  | { type: 'answer-skip' }
  | { type: 'streak-milestone'; level: number }
  | { type: 'round-start' }
  | { type: 'round-end' };

export type EngineContext = {
  settings: GameSettings;
  rng: () => number;
};

export type GenerateQuestionFn = (ctx: EngineContext) => Question;

export type DistractorFn = (question: Question) => number[];