declare module '8bit-sfx' {
  export type PlayOptions = {
    volume?: number;
    rate?: number;
  };

  export class SfxPlayer {
    constructor();
    muted: boolean;
    resume(): void;
    play(name: string, options?: PlayOptions): void;
  }

  export function render(name: string): Float32Array;
  export function renderPcm(name: string): Uint8Array;
  export function renderWav(name: string): Uint8Array;
  export function describe(name: string): string;
  export function duration(name: string): number;
  export function effectNames(): string[];
  export const COUNT: number;
  export const CATEGORIES: readonly string[];
  export function loadManifest(): Promise<unknown>;
}
