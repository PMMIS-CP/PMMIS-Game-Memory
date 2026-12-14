import type { RoundStats } from './types';




export { computeRoundStats } from './roundManager';


export function formatDurationMs(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  const rounded = Math.round(seconds * 10) / 10;
  return `${rounded}s`;
}


export function getSuccessRate(stats: RoundStats): number {
  if (stats.total <= 0) return 0;
  const rate = stats.correct / stats.total;
  if (!Number.isFinite(rate)) return 0;
  return Math.max(0, Math.min(1, rate));
}


export function formatSuccessRate(stats: RoundStats): string {
  return `${Math.round(getSuccessRate(stats) * 100)}%`;
}

export type PerformanceTier =
  | 'perfect'
  | 'great'
  | 'good'
  | 'fair'
  | 'poor';


export function getPerformanceTier(stats: RoundStats): PerformanceTier {
  const rate = getSuccessRate(stats);
  if (rate >= 0.9) return 'perfect';
  if (rate >= 0.7) return 'great';
  if (rate >= 0.5) return 'good';
  if (rate >= 0.25) return 'fair';
  return 'poor';
}

const PERFORMANCE_MESSAGES: Record<PerformanceTier, string> = {
  perfect: 'ترکوندی! همه‌ش درست بود.',
  great: 'عالی بود، ادامه بده!',
  good: 'خوب بود، داری بهتر می‌شی!',
  fair: 'بد نبود؛ یه کم تمرین بیشتر لازم داری.',
  poor: 'نگران نباش، با چند راند بهتر می‌شی!',
};


export function getPerformanceMessage(stats: RoundStats): string {
  return PERFORMANCE_MESSAGES[getPerformanceTier(stats)];
}