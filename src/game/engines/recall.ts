import type { EngineContext, RecallQuestion } from '../types';
import { formatNumberForDisplay } from '../utils/numbers';
import { randomIntRng } from './decomposition';



let recallSeq = 0;
function makeId(): string {
  recallSeq += 1;
  return `recall-${recallSeq}-${Date.now().toString(36)}`;
}

export function generateRecallQuestion(ctx: EngineContext): RecallQuestion {
  const { settings, rng } = ctx;
  const {
    itemCount,
    operandDigits,
    allowNegative,
    allowDecimal,
  } = settings.recall;

  const items: number[] = [];
  for (let i = 0; i < itemCount; i++) {
    items.push(
      generateNumberInDigitRange(
        operandDigits,
        allowNegative,
        allowDecimal,
        rng,
      ),
    );
  }

  return {
    id: makeId(),
    mode: 'recall',
    displayItems: [...items],
    correctAnswer: [...items],
    expression: items.map(formatNumberForDisplay).join(' , '),
  };
}


function generateNumberInDigitRange(
  digits: number,
  allowNegative: boolean,
  allowDecimal: boolean,
  rng: () => number,
): number {
  const min = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  const integer = randomIntRng(rng, min, max);

  const signed = allowNegative && rng() < 0.5 ? -integer : integer;
  if (!allowDecimal) return signed;

  const decimalFraction = (randomIntRng(rng, 1, 9)) / 10;
  const magnitude = Math.abs(signed) + decimalFraction;
  const result = signed < 0 ? -magnitude : magnitude;
  return Math.round(result * 10) / 10;
}