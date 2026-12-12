import { useEffect, useState, type ReactNode } from 'react';
import { SelectedDayContext } from './useSelectedDay';

const DAY_OFFSET_STORAGE_KEY = 'svitlo-day-offset';

function clampDayOffset(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-7, Math.min(7, Math.trunc(value)));
}

function readInitialDayOffset(): number {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('day');
  if (fromQuery !== null) {
    return clampDayOffset(Number(fromQuery));
  }
  try {
    const stored = localStorage.getItem(DAY_OFFSET_STORAGE_KEY);
    if (stored !== null) {
      return clampDayOffset(Number(stored));
    }
  } catch {
    return 0;
  }
  return 0;
}

export function SelectedDayProvider({ children }: { children: ReactNode }) {
  const [dayOffset, setDayOffsetState] = useState<number>(readInitialDayOffset);

  const setDayOffset = (updater: number | ((prev: number) => number)) => {
    setDayOffsetState((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
      return clampDayOffset(nextRaw);
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(DAY_OFFSET_STORAGE_KEY, String(dayOffset));
    } catch {
      // ігноруємо помилки доступу до storage
    }

    const url = new URL(window.location.href);
    if (dayOffset === 0) {
      url.searchParams.delete('day');
    } else {
      url.searchParams.set('day', String(dayOffset));
    }
    window.history.replaceState({}, '', url.toString());
  }, [dayOffset]);

  return (
    <SelectedDayContext.Provider value={{ dayOffset, setDayOffset }}>
      {children}
    </SelectedDayContext.Provider>
  );
}