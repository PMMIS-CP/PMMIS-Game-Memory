import { useCallback, useState } from 'react';
import type { AppScreen } from '../game/routeTypes';



export type ScreenRouter = {
  
  screen: AppScreen;
  
  navigate: (to: AppScreen) => void;
  
  back: () => void;
};

const INITIAL_SCREEN: AppScreen = 'menu';

export function useScreenRouter(
  initial: AppScreen = INITIAL_SCREEN,
): ScreenRouter {
  const [history, setHistory] = useState<AppScreen[]>(() => [initial]);
  const screen = history[history.length - 1] ?? initial;

  const navigate = useCallback((to: AppScreen) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === to) return prev;
      if (to === 'summary') return [to];
      if (prev[prev.length - 1] === 'summary') return [to];

      return [...prev, to];
    });
  }, []);

  const back = useCallback(() => {
    setHistory((prev) => {
      if (prev.length > 1) return prev.slice(0, -1);
      return [INITIAL_SCREEN];
    });
  }, []);

  return { screen, navigate, back };
}