import { createContext, useContext } from 'react';

export interface SelectedDayContextValue {
  dayOffset: number;
  setDayOffset: (updater: number | ((prev: number) => number)) => void;
}

export const SelectedDayContext = createContext<SelectedDayContextValue | null>(null);

export function useSelectedDay(): SelectedDayContextValue {
  const ctx = useContext(SelectedDayContext);
  if (!ctx) {
    throw new Error('useSelectedDay має використовуватися всередині SelectedDayProvider');
  }
  return ctx;
}