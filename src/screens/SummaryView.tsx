import type { GameMode, RoundStats } from '../game/types';
import RoundSummary from '../components/game/RoundSummary';


export default function SummaryView({
  stats,
  onPlayAgain,
  onOpenSettings,
  onBackToMenu,
  personalBest,
  isNewRecord,
  mode,
}: {
  stats: RoundStats;
  onPlayAgain: () => void;
  onOpenSettings: () => void;
  onBackToMenu: () => void;
  personalBest?: number;
  isNewRecord?: boolean;
  mode?: GameMode;
}) {
  return (
    <RoundSummary
      stats={stats}
      onPlayAgain={onPlayAgain}
      onOpenSettings={onOpenSettings}
      onBackToMenu={onBackToMenu}
      personalBest={personalBest}
      isNewRecord={isNewRecord}
      mode={mode}
    />
  );
}
