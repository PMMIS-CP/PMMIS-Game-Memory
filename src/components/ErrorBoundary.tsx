import { Component, type ErrorInfo, type ReactNode } from 'react';
import { reportError } from '../lib/telemetry';

type Props = { children: ReactNode };
type State = { error: Error | null };


export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    reportError(error, { componentStack: info.componentStack });
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleRetry = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div
        dir="rtl"
        className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-center text-zinc-100"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/30 bg-red-500/10 text-2xl">
          ⚠️
        </div>
        <div className="space-y-1.5">
          <h1 className="text-lg font-bold">یه چیزی خراب شد، ببخشید!</h1>
          <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
            یه خطای غیرمنتظره پیش اومد و بازی متوقف شد. تنظیمات و تاریخچه‌ات سر جاشونه، نگران نباش. اول «تلاش مجدد» رو بزن؛ اگه درست نشد، صفحه رو دوباره بارگذاری کن.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={this.handleRetry}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          >
            تلاش مجدد
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-zinc-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            بارگذاری مجدد
          </button>
        </div>

        {import.meta.env.DEV ? (
          <pre
            dir="ltr"
            className="mt-2 max-h-48 w-full max-w-lg overflow-auto rounded-lg bg-black/40 p-3 text-left text-[10px] text-red-300"
          >
            {error.stack ?? error.message}
          </pre>
        ) : null}
      </div>
    );
  }
}
