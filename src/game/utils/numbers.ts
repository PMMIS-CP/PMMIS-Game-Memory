import { TOLERANCE } from '../constants';
import type { NumericOptions } from '../types';



const PERSIAN_DIGITS = /[\u06F0-\u06F9]/g;
const ARABIC_DIGITS = /[\u0660-\u0669]/g;


export function normalizeNumericText(input: string): string {
  return normalizeDigits(input)
    .replace(/\u066B/g, '.')
    .replace(/\u060C/g, ',');
}

function normalizeDigits(input: string): string {
  return input
    .replace(PERSIAN_DIGITS, (d) =>
      String.fromCharCode(d.charCodeAt(0) - 0x06f0 + 0x30),
    )
    .replace(ARABIC_DIGITS, (d) =>
      String.fromCharCode(d.charCodeAt(0) - 0x0660 + 0x30),
    );
}


export function sanitizeSingleInput(
  raw: string,
  opts: NumericOptions,
): { value: string; issue: string | null } {
  let text = normalizeNumericText(raw).replace(/[^0-9.,-]/g, '');
  text = text.replace(/,/g, '.');

  const firstDot = text.indexOf('.');
  if (firstDot >= 0) {
    text =
      text.slice(0, firstDot + 1) +
      text.slice(firstDot + 1).replace(/\./g, '');
  }

  const hasLeadingMinus = text.startsWith('-');
  text = text.replace(/-/g, '');
  if (hasLeadingMinus) text = `-${text}`;

  let issue: string | null = null;
  if (!opts.allowDecimal && text.includes('.')) {
    issue = 'اینجا جواب اعشاری نداریم؛ عدد صحیح بنویس.';
  } else if (!opts.allowNegative && text.startsWith('-')) {
    issue = 'اینجا جواب منفی نداریم؛ علامت منفی رو بردار.';
  }

  return { value: text, issue };
}


export function sanitizeSequenceInput(raw: string): string {
  return normalizeNumericText(raw).replace(/[^0-9.\-\s,;]/g, '');
}


export function splitSequenceInput(raw: string): string[] {
  return raw.split(/[\s,;]+/).filter((part) => part !== '');
}


export function parseUserNumber(raw: string): number | null {
  if (typeof raw !== 'string') return null;

  let text = normalizeNumericText(raw).trim();
  if (text === '') return null;
  text = text.replace(/,/g, '.');
  if (text.startsWith('+')) text = text.slice(1);
  if (!/^-?\d*\.?\d*$/.test(text)) return null;
  if (!/\d/.test(text)) return null;

  const value = Number(text);
  if (!Number.isFinite(value)) return null;

  return Object.is(value, -0) ? 0 : value;
}


export function validateUserInput(
  raw: string,
  opts: NumericOptions,
): number | null {
  if (typeof raw !== 'string') return null;
  const text = normalizeNumericText(raw).trim();
  if (text === '') return null;

  if (!opts.allowDecimal && /[.,]/.test(text)) return null;
  if (!opts.allowNegative && text.includes('-')) return null;

  return parseUserNumber(text);
}


export function formatNumberForDisplay(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Number.isInteger(n)) return String(n);
  const rounded = Number(n.toFixed(10));
  return String(rounded);
}


export function numbersEqual(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) < TOLERANCE;
}

export function isInteger(n: number): boolean {
  return Number.isInteger(n);
}

export function hasDecimalPart(n: number): boolean {
  return !Number.isInteger(n);
}