import { describe, expect, it } from 'vitest';
import {
  normalizeNumericText,
  parseUserNumber,
  sanitizeSequenceInput,
  sanitizeSingleInput,
  splitSequenceInput,
  validateUserInput,
} from '../utils/numbers';

describe('normalizeNumericText', () => {
  it('converts Persian and Arabic digits to latin', () => {
    expect(normalizeNumericText('۱۲۳')).toBe('123');
    expect(normalizeNumericText('٤٥٦')).toBe('456');
    expect(normalizeNumericText('۷-')).toBe('7-');
  });

  it('normalizes Arabic decimal separator and comma', () => {
    expect(normalizeNumericText('۱٫۵')).toBe('1.5');
    expect(normalizeNumericText('۱،۵')).toBe('1,5');
  });
});

describe('sanitizeSingleInput', () => {
  it('accepts Persian digits when decimals and negatives are allowed', () => {
    const result = sanitizeSingleInput('۱۲٫۵', {
      allowDecimal: true,
      allowNegative: true,
    });
    expect(result.value).toBe('12.5');
    expect(result.issue).toBeNull();
  });

  it('keeps only the first decimal separator', () => {
    expect(
      sanitizeSingleInput('1.5.5', { allowDecimal: true, allowNegative: false })
        .value,
    ).toBe('1.55');
  });

  it('keeps a leading minus and removes the others', () => {
    expect(
      sanitizeSingleInput('--5-3', {
        allowDecimal: false,
        allowNegative: true,
      }).value,
    ).toBe('-53');
  });

  it('keeps a disallowed decimal so validation can reject it', () => {
    const result = sanitizeSingleInput('۲٫۵', {
      allowDecimal: false,
      allowNegative: false,
    });
    expect(result.value).toBe('2.5');
    expect(result.issue).toMatch(/اعشاری/);
    expect(
      validateUserInput(result.value, {
        allowDecimal: false,
        allowNegative: false,
      }),
    ).toBeNull();
  });

  it('keeps a disallowed minus so validation can reject it', () => {
    const result = sanitizeSingleInput('-۷', {
      allowDecimal: false,
      allowNegative: false,
    });
    expect(result.value).toBe('-7');
    expect(result.issue).toMatch(/منفی/);
  });

  it('drops characters that are not part of a number', () => {
    expect(
      sanitizeSingleInput('a1b2', { allowDecimal: true, allowNegative: true })
        .value,
    ).toBe('12');
  });
});

describe('sequence sanitization', () => {
  it('normalizes digits and keeps separators', () => {
    expect(sanitizeSequenceInput('۱، ۲;۳')).toBe('1, 2;3');
  });

  it('splits on spaces, commas and semicolons', () => {
    expect(splitSequenceInput('1, 2;3  4')).toEqual(['1', '2', '3', '4']);
  });

  it('parses Persian digits end-to-end', () => {
    const raw = sanitizeSequenceInput('۴ ۵ ۶');
    const parts = splitSequenceInput(raw);
    expect(
      parts.map((part) =>
        parseUserNumber(part),
      ),
    ).toEqual([4, 5, 6]);
  });

  it('validates Persian decimal input directly (including Arabic separator)', () => {
    expect(validateUserInput('۱٫۵', { allowDecimal: true, allowNegative: false })).toBe(
      1.5,
    );
    expect(
      validateUserInput('۱٫۵', { allowDecimal: false, allowNegative: false }),
    ).toBeNull();
    expect(validateUserInput('۱۲', { allowDecimal: false, allowNegative: false })).toBe(
      12,
    );
  });

  it('rejects a Persian negative when negatives are disallowed', () => {
    expect(
      validateUserInput('-۲', { allowDecimal: true, allowNegative: false }),
    ).toBeNull();
    expect(
      validateUserInput('-۲', { allowDecimal: true, allowNegative: true }),
    ).toBe(-2);
  });
});
