
import { format } from 'date-fns-jalali/format';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];


export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}


export function toLatinDigits(input: string): string {
  return input
    .replace(/[\u06F0-\u06F9]/g, (d) =>
      String.fromCharCode(d.charCodeAt(0) - 0x06f0 + 0x30),
    )
    .replace(/[\u0660-\u0669]/g, (d) =>
      String.fromCharCode(d.charCodeAt(0) - 0x0660 + 0x30),
    );
}


export function faNumber(value: number, maximumFractionDigits = 1): string {
  if (!Number.isFinite(value)) return '—';
  const text = new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
  }).format(value);
  return toPersianDigits(text)
    .replace(/,/g, '٬')
    .replace(/\./g, '٫');
}


export function faPercent(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${faNumber(Math.round(value))}٪`;
}


export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  if (ms < 1000) return `${faNumber(Math.round(ms))} میلی‌ثانیه`;
  const seconds = ms / 1000;
  if (seconds < 60) {
    return `${faNumber(seconds, 1)} ثانیه`;
  }
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  if (rest === 0) return `${faNumber(minutes)} دقیقه`;
  return `${faNumber(minutes)} دقیقه و ${faNumber(rest)} ثانیه`;
}


export function formatSeconds(tenths: number): string {
  if (!Number.isFinite(tenths) || tenths < 0) return '۰٫۰';
  return toPersianDigits(tenths.toFixed(1)).replace('.', '٫');
}


export function formatJalaliDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return toPersianDigits(format(date, 'd MMMM yyyy، HH:mm'));
}


export function formatJalaliDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return toPersianDigits(format(date, 'd MMMM yyyy'));
}


export function formatRelativeDay(
  iso: string,
  now: Date = new Date(),
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  const dayDiff = Math.round(
    (startOfDay(now) - startOfDay(date)) / 86_400_000,
  );

  if (dayDiff === 0) return 'امروز';
  if (dayDiff === 1) return 'دیروز';
  return formatJalaliDate(iso);
}
