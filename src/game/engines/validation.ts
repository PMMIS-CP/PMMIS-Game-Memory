import { TOLERANCE } from '../constants';
import type {
  CalculationQuestion,
  EquationQuestion,
  GameSettings,
  Question,
  RecallQuestion,
} from '../types';
import { computeOperation } from './calculation';
import { operandRange } from './decomposition';


export function checkEngineInvariants(
  question: Question,
  settings: GameSettings,
): string[] {
  switch (question.mode) {
    case 'recall':
      return checkRecallInvariants(question, settings);
    case 'calculation':
      return checkCalculationInvariants(question, settings);
    case 'equation':
      return checkEquationInvariants(question, settings);
  }
}

export function assertEngineInvariants(
  question: Question,
  settings: GameSettings,
): void {
  const violations = checkEngineInvariants(question, settings);
  if (violations.length > 0) {
    throw new Error(
      `Engine invariant violations:\n${violations.map((v) => `- ${v}`).join('\n')}`,
    );
  }
}

function checkRecallInvariants(
  q: RecallQuestion,
  settings: GameSettings,
): string[] {
  const violations: string[] = [];
  const { itemCount, operandDigits, allowDecimal, allowNegative } =
    settings.recall;

  if (q.displayItems.length !== itemCount) {
    violations.push(
      `recall: displayItems.length=${q.displayItems.length}, expected ${itemCount}`,
    );
  }
  if (q.correctAnswer.length !== itemCount) {
    violations.push(
      `recall: correctAnswer.length=${q.correctAnswer.length}, expected ${itemCount}`,
    );
  }
  if (q.displayItems.length !== q.correctAnswer.length) {
    violations.push(`recall: displayItems/correctAnswer length mismatch`);
  }
  for (let i = 0; i < q.displayItems.length; i++) {
    if (q.displayItems[i] !== q.correctAnswer[i]) {
      violations.push(
        `recall: item ${i} differs between displayItems and correctAnswer`,
      );
    }
  }

  const { min: opMin, max: opMax } = operandRange(operandDigits);
  for (const item of q.displayItems) {
    if (!Number.isFinite(item)) {
      violations.push(`recall: non-finite item ${item}`);
      continue;
    }
    const absInt = Math.trunc(Math.abs(item));
    if (absInt < opMin || absInt > opMax) {
      violations.push(
        `recall: item ${item} outside digit range [${opMin}, ${opMax}]`,
      );
    }
    if (operandDigits === 1 && item === 0) {
      violations.push(`recall: zero is not allowed for single-digit operands`);
    }
    if (!allowDecimal && !Number.isInteger(item)) {
      violations.push(
        `recall: decimal item ${item} not allowed when allowDecimal=false`,
      );
    }
    if (!allowNegative && item < 0) {
      violations.push(
        `recall: negative item ${item} not allowed when allowNegative=false`,
      );
    }
  }

  return violations;
}

function checkCalculationInvariants(
  q: CalculationQuestion,
  settings: GameSettings,
): string[] {
  const violations: string[] = [];
  const {
    operation,
    operandCount,
    operandDigits,
    answerDigits,
    allowDecimal,
    allowNegative,
  } = settings.calculation;

  if (q.operands.length !== operandCount) {
    violations.push(
      `calc: operands.length=${q.operands.length}, expected ${operandCount}`,
    );
  }
  if (q.operation !== operation) {
    violations.push(
      `calc: operation="${q.operation}" != settings="${operation}"`,
    );
  }

  const { min: opMin, max: opMax } = operandRange(operandDigits);
  for (const op of q.operands) {
    if (!Number.isInteger(op)) {
      violations.push(`calc: non-integer operand ${op}`);
      continue;
    }
    const abs = Math.abs(op);
    if (abs < opMin || abs > opMax) {
      violations.push(`calc: operand ${op} outside [${opMin}, ${opMax}]`);
    }
  }

  const computed = computeOperation(operation, q.operands);
  if (!Number.isFinite(computed)) {
    violations.push(`calc: computed non-finite (${computed})`);
  } else if (Math.abs(computed - q.correctAnswer) > TOLERANCE) {
    violations.push(
      `calc: answer mismatch. computed=${computed}, stored=${q.correctAnswer}`,
    );
  }

  if (Math.abs(q.correctAnswer) > Number.MAX_SAFE_INTEGER) {
    violations.push(
      `calc: answer ${q.correctAnswer} exceeds MAX_SAFE_INTEGER (unsafe integer)`,
    );
  }

  const { min: ansMin, max: ansMax } = operandRange(answerDigits);
  const answerIntPart = Math.trunc(Math.abs(q.correctAnswer));
  if (answerIntPart < ansMin || answerIntPart > ansMax) {
    violations.push(
      `calc: answer ${q.correctAnswer} outside answerDigits range [${ansMin}, ${ansMax}]`,
    );
  }

  if (operation === 'divide' && !allowDecimal && !Number.isInteger(q.correctAnswer)) {
    violations.push(
      `calc: decimal answer ${q.correctAnswer} not allowed when allowDecimal=false`,
    );
  }

  if (
    operation === 'subtract' &&
    !allowNegative &&
    q.correctAnswer < 0
  ) {
    violations.push(
      `calc: negative answer ${q.correctAnswer} not allowed when allowNegative=false`,
    );
  }

  return violations;
}

function checkEquationInvariants(
  q: EquationQuestion,
  settings: GameSettings,
): string[] {
  const violations: string[] = [];
  const { template, xDigits, allowDecimalX, allowNegativeX } =
    settings.equation;

  if (q.template !== template) {
    violations.push(`eq: template="${q.template}" != settings="${template}"`);
  }
  if (!Number.isFinite(q.correctAnswer)) {
    violations.push(`eq: non-finite answer ${q.correctAnswer}`);
  }
  if (Math.abs(q.correctAnswer) > Number.MAX_SAFE_INTEGER) {
    violations.push(
      `eq: answer ${q.correctAnswer} exceeds MAX_SAFE_INTEGER (unsafe integer)`,
    );
  }

  if (template === 'ax+b=c') {
    const { a, b, c } = q.params;
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
      violations.push(`eq: non-finite params a=${a} b=${b} c=${c}`);
      return violations;
    }
    if (a === 0) {
      violations.push(`eq: coefficient a must be non-zero`);
    }
    const computed = a * q.correctAnswer + b;
    if (Math.abs(computed - c) > TOLERANCE) {
      violations.push(
        `eq: ${a}*${q.correctAnswer}+${b} != ${c} (got ${computed})`,
      );
    }
  } else {
    const { a, b } = q.params;
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      violations.push(`eq: non-finite params a=${a} b=${b}`);
      return violations;
    }
    const computed = 2 * q.correctAnswer - a;
    if (Math.abs(computed - b) > TOLERANCE) {
      violations.push(
        `eq: 2*${q.correctAnswer}-${a} != ${b} (got ${computed})`,
      );
    }
  }

  const { min: xMin, max: xMax } = operandRange(xDigits);
  const xIntPart = Math.trunc(Math.abs(q.correctAnswer));
  if (xIntPart < xMin || xIntPart > xMax) {
    violations.push(
      `eq: x=${q.correctAnswer} outside xDigits range [${xMin}, ${xMax}]`,
    );
  }
  if (!allowDecimalX && !Number.isInteger(q.correctAnswer)) {
    violations.push(
      `eq: decimal x=${q.correctAnswer} not allowed when allowDecimalX=false`,
    );
  }
  if (!allowNegativeX && q.correctAnswer < 0) {
    violations.push(
      `eq: negative x=${q.correctAnswer} not allowed when allowNegativeX=false`,
    );
  }

  return violations;
}