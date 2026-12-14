

export type CancelFn = () => void;

type ScheduledTask = {
  id: number;
  fireAt: number;
  callback: () => void;
};

export class Scheduler {
  private tasks = new Map<number, ScheduledTask>();
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private nextId = 1;
  private paused = false;
  private pauseStartedAt = 0;
  private accumulatedPause = 0;

  schedule(delayMs: number, callback: () => void): CancelFn {
    const safeDelay = Number.isFinite(delayMs) ? Math.max(0, delayMs) : 0;
    const id = this.nextId++;
    this.tasks.set(id, {
      id,
      fireAt: this.now() + safeDelay,
      callback,
    });
    this.arm();
    return () => {
      this.tasks.delete(id);
    };
  }

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.pauseStartedAt = performance.now();
    this.clearTimer();
  }

  resume(): void {
    if (!this.paused) return;
    const realNow = performance.now();
    this.accumulatedPause += realNow - this.pauseStartedAt;
    this.paused = false;
    this.arm();
  }

  cancelAll(): void {
    this.tasks.clear();
    this.clearTimer();
  }

  dispose(): void {
    this.cancelAll();
    this.paused = true;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  private now(): number {
    if (this.paused) {
      return this.pauseStartedAt - this.accumulatedPause;
    }
    return performance.now() - this.accumulatedPause;
  }

  private arm(): void {
    if (this.paused) return;
    if (this.timerId !== null) return;
    if (this.tasks.size === 0) return;

    let nearest = Infinity;
    for (const task of this.tasks.values()) {
      if (task.fireAt < nearest) nearest = task.fireAt;
    }

    const delay = Math.max(0, nearest - this.now());
    this.timerId = setTimeout(() => this.tick(), delay);
  }

  private tick(): void {
    this.timerId = null;
    if (this.paused) return;

    const currentTime = this.now();
    const due: ScheduledTask[] = [];

    for (const task of this.tasks.values()) {
      if (task.fireAt <= currentTime) due.push(task);
    }

    for (const task of due) {
      this.tasks.delete(task.id);
    }

    for (const task of due) {
      try {
        task.callback();
      } catch (err) {
        console.error('[Scheduler] task threw:', err);
      }
    }

    this.arm();
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}