import type { RefObject } from 'react';
import type { GameOrbRef } from '../game/effects/types';
import type { RoundStats } from '../game/types';
import GameScreen from '../components/game/GameScreen';


export default function GameView({
  orbRef,
  onRoundComplete,
  onExit,
}: {
  orbRef: RefObject<GameOrbRef | null>;
  onRoundComplete: (stats: RoundStats) => void;
  onExit: () => void;
}) {
  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex-1 overflow-hidden">
        <GameScreen
          orbRef={orbRef}
          onRoundComplete={onRoundComplete}
          onExit={onExit}
        />
      </div>
    </div>
  );
}
