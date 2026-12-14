export type AppScreen = 'menu' | 'settings' | 'game' | 'summary' | 'history';

export type AppRoute = {
  screen: AppScreen;
};

export const DEFAULT_ROUTE: AppRoute = { screen: 'menu' };
