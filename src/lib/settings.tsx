/* eslint-disable react-refresh/only-export-components -- провайдер і хук контексту в одному файлі */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeName = 'amber' | 'copper' | 'light';

export interface Settings {
  name: string;
  city: string;
  queue: string;
  theme: ThemeName;
  notifyOutage: boolean;
  notifyTasks: boolean;
  onboarded: boolean;
}

export const QUEUES = ['1.1', '1.2', '2.1', '2.2', '3.1', '3.2', '4.1', '4.2', '5.1', '5.2', '6.1', '6.2'] as const;

export const SETTINGS_STORAGE_KEY = 'svitlo-settings';
/** Ключ, який писав старий онбординг — підхоплюємо для сумісності */
const LEGACY_QUEUE_KEY = 'queue';

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  city: 'Запоріжжя',
  queue: '3.2',
  theme: 'amber',
  notifyOutage: true,
  notifyTasks: true,
  onboarded: false,
};

function isTheme(v: unknown): v is ThemeName {
  return v === 'amber' || v === 'copper' || v === 'light';
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Settings>;
      return {
        name: typeof p.name === 'string' ? p.name : DEFAULT_SETTINGS.name,
        city: typeof p.city === 'string' && p.city.trim() ? p.city : DEFAULT_SETTINGS.city,
        queue: typeof p.queue === 'string' && (QUEUES as readonly string[]).includes(p.queue) ? p.queue : DEFAULT_SETTINGS.queue,
        theme: isTheme(p.theme) ? p.theme : DEFAULT_SETTINGS.theme,
        notifyOutage: typeof p.notifyOutage === 'boolean' ? p.notifyOutage : DEFAULT_SETTINGS.notifyOutage,
        notifyTasks: typeof p.notifyTasks === 'boolean' ? p.notifyTasks : DEFAULT_SETTINGS.notifyTasks,
        onboarded: Boolean(p.onboarded),
      };
    }
    const legacyQueue = localStorage.getItem(LEGACY_QUEUE_KEY);
    if (legacyQueue && (QUEUES as readonly string[]).includes(legacyQueue)) {
      return { ...DEFAULT_SETTINGS, queue: legacyQueue, onboarded: true };
    }
  } catch {
    // пошкоджені дані — беремо значення за замовчуванням
  }
  return { ...DEFAULT_SETTINGS };
}

interface SettingsContextValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      localStorage.setItem(LEGACY_QUEUE_KEY, settings.queue);
    } catch {
      // storage недоступний (приватний режим) — працюємо в пам'яті
    }
  }, [settings]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', settings.theme === 'light' ? '#f7f4ec' : '#0e0c08');
  }, [settings.theme]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setSettings({ ...DEFAULT_SETTINGS }), []);

  const value = useMemo(() => ({ settings, update, reset }), [settings, update, reset]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings має використовуватися всередині SettingsProvider');
  return ctx;
}
