

import { APP_VERSION } from '../config/app';

type SentryModule = typeof import('@sentry/react');

let sentry: SentryModule | null = null;
let initialized = false;

export function initTelemetry(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;

  void import('@sentry/react')
    .then((module) => {
      sentry = module;
      module.init({
        dsn,
        environment: import.meta.env.MODE,
        release: `game-memory@${import.meta.env.VITE_APP_VERSION ?? APP_VERSION}`,
        tracesSampleRate: 0.1,
      });
    })
    .catch((error: unknown) => {
      console.warn('[telemetry] Sentry initialize failed:', error);
    });
}

export function reportError(
  error: unknown,
  context?: Record<string, unknown>,
): void {
  console.error('[app] unhandled error:', error, context ?? '');
  if (!sentry) return;
  try {
    sentry.captureException(error, context ? { extra: context } : undefined);
  } catch {
  }
}
