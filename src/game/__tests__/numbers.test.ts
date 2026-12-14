import { describe, it, expect } from 'vitest';
import {
  parseUserNumber,
  validateUserInput,
  formatNumberForDisplay,
  numbersEqual,
  isInteger,
  hasDecimalPart,
} from '../utils/numbers';
import { TOLERANCE } from '../constants';

describe('parseUserNumber', () => {
  it('parses plain integers', () => {
    expect(parseUserNumber('0')).toBe(0);
    expect(parseUserNumber('1')).toBe(1);
    expect(parseUserNumber('42')).toBe(42);
    expect(parseUserNumber('1000')).toBe(1000);
  });

  it('parses negatives', () => {
    expect(parseUserNumber('-1')).toBe(-1);
    expect(parseUserNumber('-42')).toBe(-42);
    expect(parseUserNumber('-0.5')).toBe(-0.5);
  });

  it('parses decimals with dot and comma', () => {
    expect(parseUserNumber('1.5')).toBe(1.5);
    expect(parseUserNumber('1,5')).toBe(1.5);
    expect(parseUserNumber('3,14159')).toBe(3.14159);
  });

  it('accepts leading and trailing dots', () => {
    expect(parseUserNumber('.5')).toBe(0.5);
    expect(parseUserNumber('-.5')).toBe(-0.5);
    expect(parseUserNumber('5.')).toBe(5);
  });

  it('trims leading zeros', () => {
    expect(parseUserNumber('01.50')).toBe(1.5);
    expect(parseUserNumber('007')).toBe(7);
  });

  it('normalizes negative zero to positive zero', () => {
    const v = parseUserNumber('-0');
    expect(v).toBe(0);
    expect(Object.is(v, -0)).toBe(false);
  });

  it('accepts a leading plus sign', () => {
    expect(parseUserNumber('+5')).toBe(5);
    expect(parseUserNumber('+1.5')).toBe(1.5);
  });

  it('converts Persian digits', () => {
    expect(parseUserNumber('۱۲۳')).toBe(123);
    expect(parseUserNumber('۴۲')).toBe(42);
  });

  it('converts Arabic digits', () => {
    expect(parseUserNumber('١٢٣')).toBe(123);
  });

  it('rejects empty and whitespace-only strings', () => {
    expect(parseUserNumber('')).toBeNull();
    expect(parseUserNumber('   ')).toBeNull();
    expect(parseUserNumber('\t\n')).toBeNull();
  });

  it('rejects non-numeric strings', () => {
    expect(parseUserNumber('abc')).toBeNull();
    expect(parseUserNumber('hello')).toBeNull();
    expect(parseUserNumber('12abc')).toBeNull();
    expect(parseUserNumber('12 34')).toBeNull();
  });

  it('rejects fractions', () => {
    expect(parseUserNumber('3/2')).toBeNull();
    expect(parseUserNumber('1/2')).toBeNull();
    expect(parseUserNumber('-3/2')).toBeNull();
  });

  it('rejects multiple decimal separators', () => {
    expect(parseUserNumber('1.5.5')).toBeNull();
    expect(parseUserNumber('1..5')).toBeNull();
    expect(parseUserNumber('1,5,5')).toBeNull();
  });

  it('rejects misplaced minus signs', () => {
    expect(parseUserNumber('--5')).toBeNull();
    expect(parseUserNumber('5-')).toBeNull();
    expect(parseUserNumber('1-5')).toBeNull();
  });

  it('rejects lone signs', () => {
    expect(parseUserNumber('-')).toBeNull();
    expect(parseUserNumber('+')).toBeNull();
    expect(parseUserNumber('.')).toBeNull();
  });
});

describe('validateUserInput', () => {
  it('returns the parsed number for valid integer input', () => {
    expect(
      validateUserInput('42', { allowDecimal: false, allowNegative: false }),
    ).toBe(42);
  });

  it('returns null for empty input', () => {
    expect(
      validateUserInput('', { allowDecimal: false, allowNegative: false }),
    ).toBeNull();
    expect(
      validateUserInput('   ', { allowDecimal: false, allowNegative: false }),
    ).toBeNull();
  });

  it('returns null when input has a decimal separator but allowDecimal = false', () => {
    expect(
      validateUserInput('1.5', { allowDecimal: false, allowNegative: false }),
    ).toBeNull();
    expect(
      validateUserInput('1,5', { allowDecimal: false, allowNegative: false }),
    ).toBeNull();
  });

  it('accepts decimals when allowDecimal = true', () => {
    expect(
      validateUserInput('1.5', { allowDecimal: true, allowNegative: false }),
    ).toBe(1.5);
    expect(
      validateUserInput('1,5', { allowDecimal: true, allowNegative: false }),
    ).toBe(1.5);
  });

  it('returns null when input has a minus sign but allowNegative = false', () => {
    expect(
      validateUserInput('-5', { allowDecimal: false, allowNegative: false }),
    ).toBeNull();
  });

  it('accepts negatives when allowNegative = true', () => {
    expect(
      validateUserInput('-5', { allowDecimal: false, allowNegative: true }),
    ).toBe(-5);
  });

  it('rejects both decimal and negative when neither is allowed', () => {
    expect(
      validateUserInput('-1.5', {
        allowDecimal: false,
        allowNegative: false,
      }),
    ).toBeNull();
  });

  it('rejects when only one of the two restrictions is violated', () => {
    expect(
      validateUserInput('-1.5', {
        allowDecimal: true,
        allowNegative: false,
      }),
    ).toBeNull();
    expect(
      validateUserInput('-1.5', {
        allowDecimal: false,
        allowNegative: true,
      }),
    ).toBeNull();
  });

  it('accepts "-1.5" when both are allowed', () => {
    expect(
      validateUserInput('-1.5', {
        allowDecimal: true,
        allowNegative: true,
      }),
    ).toBe(-1.5);
  });

  it('delegates malformed input to parseUserNumber (returns null)', () => {
    expect(
      validateUserInput('abc', { allowDecimal: true, allowNegative: true }),
    ).toBeNull();
    expect(
      validateUserInput('1.5.5', { allowDecimal: true, allowNegative: true }),
    ).toBeNull();
  });
});

describe('formatNumberForDisplay', () => {
  it('formats integers as plain digits', () => {
    expect(formatNumberForDisplay(0)).toBe('0');
    expect(formatNumberForDisplay(-5)).toBe('-5');
    expect(formatNumberForDisplay(1234)).toBe('1234');
  });

  it('formats decimals without trailing zeros', () => {
    expect(formatNumberForDisplay(1.5)).toBe('1.5');
    expect(formatNumberForDisplay(-3.14)).toBe('-3.14');
  });

  it('cleans floating point noise', () => {
    expect(formatNumberForDisplay(0.1 + 0.2)).toBe('0.3');
  });

  it('normalizes negative zero display', () => {
    expect(formatNumberForDisplay(-0)).toBe('0');
  });

  it('returns em-dash for non-finite values', () => {
    expect(formatNumberForDisplay(NaN)).toBe('—');
    expect(formatNumberForDisplay(Infinity)).toBe('—');
    expect(formatNumberForDisplay(-Infinity)).toBe('—');
  });
});

describe('numbersEqual', () => {
  it('treats values within tolerance as equal', () => {
    expect(numbersEqual(1, 1)).toBe(true);
    expect(numbersEqual(1, 1 + TOLERANCE / 2)).toBe(true);
    expect(numbersEqual(0.1 + 0.2, 0.3)).toBe(true);
  });

  it('treats values beyond tolerance as unequal', () => {
    expect(numbersEqual(1, 1 + TOLERANCE * 10)).toBe(false);
    expect(numbersEqual(1, 2)).toBe(false);
  });

  it('treats non-finite values as unequal', () => {
    expect(numbersEqual(NaN, 1)).toBe(false);
    expect(numbersEqual(1, NaN)).toBe(false);
    expect(numbersEqual(Infinity, Infinity)).toBe(false);
  });
});

describe('isInteger', () => {
  it('returns true for integer numbers', () => {
    expect(isInteger(0)).toBe(true);
    expect(isInteger(-5)).toBe(true);
    expect(isInteger(42)).toBe(true);
  });

  it('returns false for fractional numbers', () => {
    expect(isInteger(1.5)).toBe(false);
    expect(isInteger(-0.1)).toBe(false);
  });
});

describe('hasDecimalPart', () => {
  it('returns false for integers', () => {
    expect(hasDecimalPart(0)).toBe(false);
    expect(hasDecimalPart(-5)).toBe(false);
  });

  it('returns true for fractional numbers', () => {
    expect(hasDecimalPart(1.5)).toBe(true);
    expect(hasDecimalPart(-0.1)).toBe(true);
  });
});