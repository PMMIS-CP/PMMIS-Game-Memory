import type {
  EngineContext,
  EquationQuestion,
  EquationTemplate,
} from '../types';
import { formatNumberForDisplay } from '../utils/numbers';
import { randomIntRng } from './decomposition';



let equationSeq = 0;
function makeId(): string {
  equationSeq += 1;
  return `eq-${equationSeq}-${Date.now().toString(36)}`;
}

export function generateEquationQuestion(
  ctx: EngineContext,
): EquationQuestion {
  const { settings } = ctx;
  return settings.equation.template === 'ax+b=c'
    ? generateAxPlusB(ctx)
    : generateXPlusXMinusA(ctx);
}

function generateAxPlusB(ctx: EngineContext): EquationQuestion {
  const { settings, rng } = ctx;
  const {
    xDigits,
    coefficientDigits,
    allowDecimalX,
    allowNegativeX,
  } = settings.equation;

  const x = generateX(xDigits, allowNegativeX, allowDecimalX, rng);
  const a = generatePositiveCoefficient(coefficientDigits, rng);
  const b = generateSignedCoefficient(coefficientDigits, rng);
  const c = roundIfDecimal(a * x + b);

  return {
    id: makeId(),
    mode: 'equation',
    displayItems: [],
    correctAnswer: x,
    expression: formatAxPlusBExpression(a, b, c),
    template: 'ax+b=c',
    params: { a, b, c },
  };
}

function generateXPlusXMinusA(ctx: EngineContext): EquationQuestion {
  const { settings, rng } = ctx;
  const {
    xDigits,
    coefficientDigits,
    allowDecimalX,
    allowNegativeX,
  } = settings.equation;

  const x = generateX(xDigits, allowNegativeX, allowDecimalX, rng);
  const a = generateSignedCoefficient(coefficientDigits, rng);
  const b = roundIfDecimal(2 * x - a);

  return {
    id: makeId(),
    mode: 'equation',
    displayItems: [],
    correctAnswer: x,
    expression: formatXPlusXMinusAExpression(a, b),
    template: 'x+(x-a)=b',
    params: { a, b },
  };
}


function generateX(
  xDigits: number,
  allowNegative: boolean,
  allowDecimal: boolean,
  rng: () => number,
): number {
  const min = xDigits === 1 ? 1 : Math.pow(10, xDigits - 1);
  const max = Math.pow(10, xDigits) - 1;
  const integer = randomIntRng(rng, min, max);

  const signed = allowNegative && rng() < 0.5 ? -integer : integer;
  if (!allowDecimal) return signed;

  const decimalFraction = randomIntRng(rng, 1, 9) / 10;
  const magnitude = Math.abs(signed) + decimalFraction;
  const result = signed < 0 ? -magnitude : magnitude;
  return roundIfDecimal(result);
}


function generatePositiveCoefficient(
  coefficientDigits: number,
  rng: () => number,
): number {
  const min = coefficientDigits === 1 ? 1 : Math.pow(10, coefficientDigits - 1);
  const max = Math.pow(10, coefficientDigits) - 1;
  return randomIntRng(rng, min, max);
}


function generateSignedCoefficient(
  coefficientDigits: number,
  rng: () => number,
): number {
  const magnitude = generatePositiveCoefficient(coefficientDigits, rng);
  return rng() < 0.5 ? -magnitude : magnitude;
}


function roundIfDecimal(n: number): number {
  if (Number.isInteger(n)) return n;
  return Math.round(n * 1e10) / 1e10;
}

function formatAxPlusBExpression(a: number, b: number, c: number): string {
  const aStr = formatNumberForDisplay(a);
  const bStr = formatNumberForDisplay(Math.abs(b));
  const sign = b >= 0 ? '+' : '−';
  return `${aStr}·x ${sign} ${bStr} = ${formatNumberForDisplay(c)}`;
}

function formatXPlusXMinusAExpression(a: number, b: number): string {
  const aStr = formatNumberForDisplay(Math.abs(a));
  const innerSign = a >= 0 ? '−' : '+';
  const bStr = formatNumberForDisplay(b);
  return `x + (x ${innerSign} ${aStr}) = ${bStr}`;
}


export function formatEquationWithX(question: EquationQuestion): string {
  const { template, params, correctAnswer } = question;
  const x = correctAnswer;
  const xStr = formatNumberForDisplay(x);

  if (template === 'ax+b=c') {
    const a = params.a;
    const b = params.b;
    const c = params.c;
    const aStr = formatNumberForDisplay(a);
    const bStr = formatNumberForDisplay(Math.abs(b));
    const sign = b >= 0 ? '+' : '−';
    const xDisplay = x < 0 ? `(${xStr})` : xStr;
    return `${aStr}·${xDisplay} ${sign} ${bStr} = ${formatNumberForDisplay(c)}`;
  }

  if (template === 'x+(x-a)=b') {
    const a = params.a;
    const b = params.b;
    const aStr = formatNumberForDisplay(Math.abs(a));
    const innerSign = a >= 0 ? '−' : '+';
    const xDisplay = x < 0 ? `(${xStr})` : xStr;
    return `${xDisplay} + (${xDisplay} ${innerSign} ${aStr}) = ${formatNumberForDisplay(b)}`;
  }

  const _exhaustive: EquationTemplate = template;
  throw new Error(`Unknown equation template: ${_exhaustive}`);
}