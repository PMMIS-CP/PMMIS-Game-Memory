

export type SfxName =
  | 'correct'
  | 'wrong'
  | 'timeout'
  | 'skip'
  | 'question'
  | 'item'
  | 'start'
  | 'end'
  | 'streak';


export const SFX_TRACKS: Record<SfxName, string> = {
  correct: 'coin_002',
  wrong: 'hit_003',
  timeout: 'alarm_001',
  skip: 'blip_005',
  question: 'blip_002',
  item: 'ui_004',
  start: 'powerup_003',
  end: 'jingle_002',
  streak: 'powerup_010',
};

type PlayerLike = {
  play: (
    name: string,
    options?: { volume?: number; rate?: number },
  ) => unknown;
  resume?: () => unknown;
};

type PlayerFactory = () => Promise<PlayerLike | null>;

let createPlayer: PlayerFactory = async () => {
  if (typeof window === 'undefined') return null;
  const audioSupported =
    'AudioContext' in window ||
    'webkitAudioContext' in (window as unknown as Record<string, unknown>);
  if (!audioSupported) return null;

  const mod = await import('8bit-sfx');
  return new mod.SfxPlayer() as PlayerLike;
};


export function setSfxPlayerFactory(factory: PlayerFactory | null): void {
  createPlayer =
    factory ??
    (async () => {
      if (typeof window === 'undefined') return null;
      return null;
    });
}

const MIN_REPEAT_MS = 55;

class SoundEngine {
  private player: PlayerLike | null = null;
  private playerPromise: Promise<PlayerLike | null> | null = null;
  private enabled = true;
  private volume = 0.55;
  private lastPlayed = new Map<SfxName, number>();
  private unlockListening = false;

  configure(options: { enabled: boolean; volume: number }): void {
    this.enabled = options.enabled;
    this.volume = Math.min(1, Math.max(0, options.volume));
    if (!this.enabled) this.player?.resume?.();
  }

  
  attachUnlockListener(): () => void {
    if (typeof window === 'undefined' || this.unlockListening) return () => {};
    this.unlockListening = true;
    const unlock = () => {
      void this.ensurePlayer().then((player) => player?.resume?.());
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      this.unlockListening = false;
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      this.unlockListening = false;
    };
  }

  async ensurePlayer(): Promise<PlayerLike | null> {
    if (this.player) return this.player;
    if (this.playerPromise) return this.playerPromise;

    this.playerPromise = createPlayer()
      .then((player) => {
        this.player = player;
        return player;
      })
      .catch(() => null)
      .finally(() => {
        this.playerPromise = null;
      });

    return this.playerPromise;
  }

  play(name: SfxName): void {
    if (!this.enabled) return;

    const now = Date.now();
    const last = this.lastPlayed.get(name) ?? 0;
    if (now - last < MIN_REPEAT_MS) return;
    this.lastPlayed.set(name, now);

    void this.ensurePlayer()
      .then((player) => {
        if (!player) return;
        player.resume?.();
        player.play(SFX_TRACKS[name], { volume: this.volume });
      })
      .catch(() => {
      });
  }

  
  __reset(): void {
    this.player = null;
    this.playerPromise = null;
    this.lastPlayed.clear();
    this.enabled = true;
    this.volume = 0.55;
  }
}

export const soundEngine = new SoundEngine();
