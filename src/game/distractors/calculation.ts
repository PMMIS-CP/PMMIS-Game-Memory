import type { CalculationQuestion } from '../types';


export function buildCalculationDistractors(
  question: CalculationQuestion,
): number[] {
  const { operation, operands, correctAnswer } = question;

  const raw =
    operation === 'sum'
      ? sumDistractors(operands, correctAnswer)
      : operation === 'product'
        ? productDistractors(operands, correctAnswer)
        : operation === 'subtract'
          ? subtractDistractors(operands, correctAnswer)
          : divideDistractors(operands, correctAnswer);

  return raw.filter((v) => Number.isFinite(v));
}

function sumDistractors(operands: number[], answer: number): number[] {
  const result: number[] = [];
  if (operands.length >= 3) {
    result.push(operands[0] + operands[1]);
  }
  for (let i = 0; i < operands.length; i++) {
    const partial = operands.reduce(
      (acc, v, idx) => (idx === i ? acc : acc + v),
      0,
    );
    result.push(partial);
  }
  if (operands.length === 2) {
    result.push(operands[0] * operands[1]);
  }
  result.push(answer + 1, answer - 1, answer + 10, answer - 10);

  return result;
}

function productDistractors(operands: number[], answer: number): number[] {
  const result: number[] = [];
  result.push(operands.reduce((a, v) => a + v, 0));
  if (operands.length >= 3) {
    result.push(operands[0] * operands[1]);
    result.push(operands[operands.length - 2] * operands[operands.length - 1]);
  }
  if (answer !== 0) {
    if (Number.isInteger(answer / 2)) result.push(answer / 2);
    if (Number.isInteger(answer / 3)) result.push(answer / 3);
  }
  result.push(answer + 1, answer - 1, answer + 10, answer - 10);

  return result;
}

function subtractDistractors(operands: number[], answer: number): number[] {
  const result: number[] = [];
  if (operands.length >= 2) {
    result.push(operands[1] - operands[0]);
  }
  if (operands.length === 2) {
    result.push(operands[0] + operands[1]);
  }
  if (operands.length >= 3) {
    result.push(operands[0] - (operands[1] - operands[2]));
  }
  result.push(answer + 1, answer - 1);
  result.push(-answer);

  return result;
}

function divideDistractors(operands: number[], answer: number): number[] {
  const result: number[] = [];
  if (operands[0] !== 0 && operands.length >= 2) {
    result.push(operands[1] / operands[0]);
  }
  if (operands.length === 2) {
    result.push(operands[0] * operands[1]);
  }
  if (
    operands.length >= 3 &&
    operands[1] !== 0 &&
    operands[2] !== 0
  ) {
    result.push(operands[0] / (operands[1] / operands[2]));
  }
  result.push(answer * 2, answer + 0.5, answer - 0.5);

  return result;
}