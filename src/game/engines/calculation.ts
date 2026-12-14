import type { CalculationQuestion, EngineContext, Operation } from '../types';
import { formatNumberForDisplay } from '../utils/numbers';
import {
  decomposeIntoProduct,
  decomposeIntoSum,
  operandRange,
  randomIntRng,
} from './decomposition';
import { primeFactorize } from './factoring';



let calcSeq = 0;
function makeId(): string {
  calcSeq += 1;
  return `calc-${calcSeq}-${Date.now().toString(36)}`;
}

export function generateCalculationQuestion(
  ctx: EngineContext,
): CalculationQuestion {
  const { settings } = ctx;
  switch (settings.calculation.operation) {
    case 'sum':
      return generateSum(ctx);
    case 'product':
      return generateProduct(ctx);
    case 'subtract':
      return generateSubtract(ctx);
    case 'divide':
      return generateDivide(ctx);
  }
}

function generateSum(ctx: EngineContext): CalculationQuestion {
  const { settings, rng } = ctx;
  const { operandCount, operandDigits, answerDigits } = settings.calculation;
  const { min: opMin, max: opMax } = operandRange(operandDigits);
  const { min: ansMin, max: ansMax } = operandRange(answerDigits);

  const feasibleMin = operandCount * opMin;
  const feasibleMax = operandCount * opMax;
  const lo = Math.max(ansMin, feasibleMin);
  const hi = Math.min(ansMax, feasibleMax);

  if (lo <= hi) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const target = randomIntRng(rng, lo, hi);
      const operands = decomposeIntoSum(target, operandCount, opMin, opMax, rng);
      if (operands) return buildCalculationQuestion('sum', operands, target);
    }
  }
  let target = Math.max(lo, feasibleMin);
  for (let i = 0; i < 100; i++) {
    if (target >= feasibleMin && target <= feasibleMax) {
      const operands = decomposeIntoSum(target, operandCount, opMin, opMax, rng);
      if (operands) return buildCalculationQuestion('sum', operands, target);
    }
    target += 1;
  }
  const operands: number[] = [];
  for (let i = 0; i < operandCount; i++) {
    operands.push(randomIntRng(rng, opMin, opMax));
  }
  const total = operands.reduce((a, b) => a + b, 0);
  return buildCalculationQuestion('sum', operands, total);
}

function generateProduct(ctx: EngineContext): CalculationQuestion {
  const { settings, rng } = ctx;
  const { operandCount, operandDigits, answerDigits } = settings.calculation;
  const { min: opMin, max: opMax } = operandRange(operandDigits);
  const { min: ansMin, max: ansMax } = operandRange(answerDigits);

  const feasibleMin = Math.pow(opMin, operandCount);
  const feasibleMax = Math.pow(opMax, operandCount);
  const lo = Math.max(ansMin, feasibleMin);
  const hi = Math.min(ansMax, feasibleMax);

  if (lo <= hi) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const target = randomIntRng(rng, lo, hi);
      const operands = decomposeIntoProduct(
        target,
        operandCount,
        opMin,
        opMax,
        rng,
      );
      if (operands) return buildCalculationQuestion('product', operands, target);
    }
  }
  for (let attempt = 0; attempt < 300; attempt++) {
    const operands: number[] = [];
    for (let i = 0; i < operandCount; i++) {
      operands.push(randomIntRng(rng, opMin, opMax));
    }
    const target = operands.reduce((a, b) => a * b, 1);
    if (target >= ansMin && target <= ansMax) {
      return buildCalculationQuestion('product', operands, target);
    }
  }
  const operands: number[] = [];
  let target = 1;
  for (let i = 0; i < operandCount; i++) {
    const op = randomIntRng(rng, opMin, opMax);
    operands.push(op);
    target *= op;
  }
  return buildCalculationQuestion('product', operands, target);
}

function generateSubtract(ctx: EngineContext): CalculationQuestion {
  const { settings, rng } = ctx;
  const {
    operandCount,
    operandDigits,
    answerDigits,
    allowNegative,
  } = settings.calculation;
  const { min: opMin, max: opMax } = operandRange(operandDigits);
  const { min: ansMin, max: ansMax } = operandRange(answerDigits);
  const attempts = 100;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const baseR = randomIntRng(rng, ansMin, ansMax);
    const r = allowNegative && rng() < 0.35 ? -baseR : baseR;
    const sMin = Math.max(opMin - r, (operandCount - 1) * opMin);
    const sMax = Math.min(opMax - r, (operandCount - 1) * opMax);
    if (sMin > sMax) continue;

    const s = randomIntRng(rng, sMin, sMax);
    const others = decomposeIntoSum(
      s,
      operandCount - 1,
      opMin,
      opMax,
      rng,
    );
    if (!others) continue;

    const a = r + s;
    if (a < opMin || a > opMax) continue;

    const operands = [a, ...others];
    const computed = operands.reduce((acc, v) => acc - v);
    if (computed !== r) continue;

    return buildCalculationQuestion('subtract', operands, r);
  }
  if (!allowNegative) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const operands: number[] = [];
      for (let i = 0; i < operandCount; i++) {
        operands.push(randomIntRng(rng, opMin, opMax));
      }
      operands.sort((a, b) => b - a);
      const result = computeOperation('subtract', operands);
      if (result >= 0 && result >= ansMin && result <= ansMax) {
        return buildCalculationQuestion('subtract', operands, result);
      }
    }
  }
  return buildAnswerableSubtract(operandCount, opMin, opMax, rng);
}


function buildAnswerableSubtract(
  operandCount: number,
  opMin: number,
  opMax: number,
  rng: () => number,
): CalculationQuestion {
  const count = Math.max(2, Math.floor(operandCount));
  const minTail = (count - 1) * opMin;

  if (opMax >= minTail) {
    const head = randomIntRng(rng, Math.max(opMin, minTail), opMax);
    const tailSum = randomIntRng(rng, minTail, head);
    const tail = decomposeIntoSum(tailSum, count - 1, opMin, opMax, rng);
    if (tail) {
      const operands = [head, ...tail];
      return buildCalculationQuestion(
        'subtract',
        operands,
        computeOperation('subtract', operands),
      );
    }
  }
  const workable = Math.max(2, Math.floor(opMax / opMin) + 1);
  const operands = [
    opMax,
    ...Array.from({ length: workable - 1 }, () => opMin),
  ];
  return buildCalculationQuestion(
    'subtract',
    operands,
    computeOperation('subtract', operands),
  );
}

function generateDivide(ctx: EngineContext): CalculationQuestion {
  const { settings, rng } = ctx;
  const {
    operandCount,
    operandDigits,
    answerDigits,
    allowDecimal,
  } = settings.calculation;
  const { min: opMin, max: opMax } = operandRange(operandDigits);
  const { min: ansMin, max: ansMax } = operandRange(answerDigits);
  const attempts = 200;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const baseQ = randomIntRng(rng, ansMin, ansMax);
    const q =
      allowDecimal && rng() < 0.3 ? Math.round((baseQ + 0.5) * 10) / 10 : baseQ;
    const others: number[] = [];
    for (let i = 0; i < operandCount - 1; i++) {
      others.push(randomIntRng(rng, opMin, opMax));
    }
    if (!Number.isInteger(q)) {
      if (!others.some((o) => o % 2 === 0)) {
        const idx = randomIntRng(rng, 0, others.length - 1);
        const original = others[idx];
        const adjusted =
          original + 1 <= opMax && (original + 1) % 2 === 0
            ? original + 1
            : original - 1 >= opMin && (original - 1) % 2 === 0
              ? original - 1
              : original + 2 <= opMax
                ? original + 2
                : null;
        if (adjusted === null) continue;
        others[idx] = adjusted;
      }
    }

    const p = others.reduce((acc, v) => acc * v, 1);
    const a = q * p;
    if (!Number.isInteger(a)) continue;
    if (a < opMin || a > opMax) continue;

    const operands = [a, ...others];
    const computed = operands.reduce((acc, v) => acc / v);
    if (Math.abs(computed - q) > 1e-9) continue;

    return buildCalculationQuestion('divide', operands, q);
  }
  if (!allowDecimal) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const q = randomIntRng(rng, ansMin, ansMax);
      const others: number[] = [];
      for (let i = 0; i < operandCount - 1; i++) {
        others.push(randomIntRng(rng, opMin, opMax));
      }
      const product = others.reduce((acc, v) => acc * v, 1);
      const a = q * product;
      if (!Number.isInteger(a)) continue;
      if (a < opMin || a > opMax) continue;
      return buildCalculationQuestion('divide', [a, ...others], q);
    }
  }
  const operands = buildAnswerableDivide(
    operandCount,
    opMin,
    opMax,
    ansMin,
    ansMax,
    rng,
  );
  return buildCalculationQuestion(
    'divide',
    operands,
    computeOperation('divide', operands),
  );
}


function buildAnswerableDivide(
  operandCount: number,
  opMin: number,
  opMax: number,
  ansMin: number,
  ansMax: number,
  rng: () => number,
): number[] {
  const slots = Math.max(1, Math.floor(operandCount) - 1);

  for (let attempt = 0; attempt < 12; attempt++) {
    const product = randomIntRng(rng, opMin, opMax);
    const factors = splitIntoFactors(product, slots);
    if (factors.includes(1) && attempt < 11) continue;

    const quotientHigh = Math.max(1, Math.floor(opMax / product));
    const preferredLow = Math.max(1, Math.min(ansMin, ansMax));
    const preferredHigh = Math.min(Math.max(ansMin, ansMax), quotientHigh);
    const quotient =
      preferredLow <= preferredHigh
        ? randomIntRng(rng, preferredLow, preferredHigh)
        : randomIntRng(rng, 1, quotientHigh);

    return [quotient * product, ...factors];
  }
  const product = Math.max(opMin, 1);
  return [product * 1, ...splitIntoFactors(product, slots)];
}


export function splitIntoFactors(n: number, slots: number): number[] {
  const safeSlots = Math.max(1, Math.floor(slots));
  const factors = primeFactorize(Math.max(1, Math.floor(n)));
  while (factors.length > safeSlots) {
    factors.sort((a, b) => a - b);
    const merged = factors[0] * factors[1];
    factors.splice(0, 2, merged);
  }
  while (factors.length < safeSlots) factors.push(1);
  return factors;
}

const OPERATION_SYMBOL: Record<Operation, string> = {
  sum: '+',
  product: '×',
  subtract: '−',
  divide: '÷',
};


export function computeOperation(
  operation: Operation,
  operands: number[],
): number {
  if (operands.length === 0) {
    throw new Error('computeOperation: empty operands');
  }
  return operands.slice(1).reduce((acc, v) => {
    switch (operation) {
      case 'sum':
        return acc + v;
      case 'product':
        return acc * v;
      case 'subtract':
        return acc - v;
      case 'divide':
        return acc / v;
    }
  }, operands[0]);
}

function buildCalculationQuestion(
  operation: Operation,
  operands: number[],
  answer: number,
): CalculationQuestion {
  const symbol = OPERATION_SYMBOL[operation];
  const expression = `${operands
    .map(formatNumberForDisplay)
    .join(` ${symbol} `)} = ${formatNumberForDisplay(answer)}`;

  return {
    id: makeId(),
    mode: 'calculation',
    displayItems: [...operands],
    correctAnswer: answer,
    expression,
    operation,
    operands: [...operands],
  };
}