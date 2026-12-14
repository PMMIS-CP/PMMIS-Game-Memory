import { describe, expect, it } from 'vitest';
import {
  faNumber,
  faPercent,
  formatDuration,
  formatJalaliDate,
  formatRelativeDay,
  formatSeconds,
  toLatinDigits,
  toPersianDigits,
} from '../format';

describe('digit conversion', () => {
  it('converts latin digits to Persian', () => {
    expect(toPersianDigits('1.0.0')).toBe('۱.۰.۰');
    expect(toPersianDigits(1405)).toBe('۱۴۰۵');
  });

  it('converts Persian and Arabic digits back to latin', () => {
    expect(toLatinDigits('۱۴۰۵')).toBe('1405');
    expect(toLatinDigits('٤٥٦')).toBe('456');
  });
});

describe('faNumber / faPercent', () => {
  it('formats with Persian group and decimal separators', () => {
    expect(faNumber(1234.5)).toBe('۱٬۲۳۴٫۵');
    expect(faNumber(0)).toBe('۰');
    expect(faNumber(Number.NaN)).toBe('—');
  });

  it('formats percentages', () => {
    expect(faPercent(67.4)).toBe('۶۷٪');
    expect(faPercent(Number.POSITIVE_INFINITY)).toBe('—');
  });
});

describe('formatDuration', () => {
  it('formats sub-second, seconds and minutes', () => {
    expect(formatDuration(250)).toBe('۲۵۰ میلی‌ثانیه');
    expect(formatDuration(1500)).toBe('۱٫۵ ثانیه');
    expect(formatDuration(65_000)).toBe('۱ دقیقه و ۵ ثانیه');
    expect(formatDuration(120_000)).toBe('۲ دقیقه');
  });

  it('handles invalid values', () => {
    expect(formatDuration(-1)).toBe('—');
    expect(formatDuration(Number.NaN)).toBe('—');
  });
});

describe('formatSeconds', () => {
  it('uses Persian digits and decimal separator', () => {
    expect(formatSeconds(10)).toBe('۱۰٫۰');
    expect(formatSeconds(4.94)).toBe('۴٫۹');
  });

  it('clamps invalid values', () => {
    expect(formatSeconds(-2)).toBe('۰٫۰');
    expect(formatSeconds(Number.NaN)).toBe('۰٫۰');
  });
});

describe('Jalali dates', () => {
  it('formats Gregorian ISO dates in the Jalali calendar', () => {
    expect(formatJalaliDate('2026-03-21T12:00:00.000Z')).toBe('۱ فروردین ۱۴۰۵');
  });

  it('returns an em dash for invalid dates', () => {
    expect(formatJalaliDate('not-a-date')).toBe('—');
  });

  it('labels today and yesterday', () => {
    const now = new Date(2026, 11, 13, 12, 0, 0);
    expect(formatRelativeDay(now.toISOString(), now)).toBe('امروز');

    const yesterday = new Date(2026, 11, 12, 12, 0, 0);
    expect(formatRelativeDay(yesterday.toISOString(), now)).toBe('دیروز');
  });
});
