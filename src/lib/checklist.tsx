/* eslint-disable react-refresh/only-export-components -- провайдер і хук контексту в одному файлі */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { IconName } from '@/components/ui/Icon';

export type ChecklistGroup = 'now' | 'during';

export interface ChecklistItemData {
  id: string;
  title: string;
  group: ChecklistGroup;
  done: boolean;
}

export const CHECKLIST_STORAGE_KEY = 'svitlo-checklist';

const uid = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const item = (title: string, group: ChecklistGroup, done = false): ChecklistItemData => ({
  id: uid(),
  title,
  group,
  done,
});

export const DEFAULT_CHECKLIST: ChecklistItemData[] = [
  item('Зарядити павербанк', 'now'),
  item('Зарядити телефон і навушники', 'now'),
  item('Набрати воду', 'now'),
  item('Завантажити матеріали офлайн', 'now'),
  item('Підготувати ліхтарик', 'during'),
  item('Закип’ятити воду в термос', 'during'),
  item('Перевірити запас свічок', 'during'),
  item('Попередити викладача', 'during'),
];

export interface ChecklistTemplate {
  id: string;
  label: string;
  icon: IconName;
  items: Array<[string, ChecklistGroup]>;
}

export const CHECKLIST_TEMPLATES: ChecklistTemplate[] = [
  {
    id: 'night',
    label: 'Нічне відключення',
    icon: 'moon',
    items: [
      ['Поставити ліхтарик біля ліжка', 'during'],
      ['Зарядити телефон на ніч', 'now'],
      ['Вимкнути чутливу техніку з розеток', 'now'],
    ],
  },
  {
    id: 'water',
    label: 'Без води',
    icon: 'droplet',
    items: [
      ['Набрати 10 л питної води', 'now'],
      ['Наповнити ванну технічною водою', 'now'],
      ['Підготувати вологі серветки', 'during'],
    ],
  },
  {
    id: 'study',
    label: 'Навчання / робота',
    icon: 'laptop',
    items: [
      ['Зарядити ноутбук до 100%', 'now'],
      ['Завантажити лекції та документи офлайн', 'now'],
      ['Увімкнути мобільний інтернет на телефоні', 'during'],
    ],
  },
  {
    id: 'long',
    label: 'Довге відключення 8+ год',
    icon: 'zap',
    items: [
      ['Приготувати їжу заздалегідь', 'now'],
      ['Перевірити газовий балон / пальник', 'now'],
      ['Тримати холодильник зачиненим', 'during'],
      ['Розподілити заряд павербанка', 'during'],
    ],
  },
];

function load(): ChecklistItemData[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_CHECKLIST;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CHECKLIST;
    return parsed.filter(
      (x): x is ChecklistItemData =>
        typeof x === 'object' &&
        x !== null &&
        typeof (x as ChecklistItemData).id === 'string' &&
        typeof (x as ChecklistItemData).title === 'string' &&
        ((x as ChecklistItemData).group === 'now' || (x as ChecklistItemData).group === 'during') &&
        typeof (x as ChecklistItemData).done === 'boolean',
    );
  } catch {
    return DEFAULT_CHECKLIST;
  }
}

interface ChecklistContextValue {
  items: ChecklistItemData[];
  toggle: (id: string) => void;
  add: (title: string, group: ChecklistGroup) => void;
  remove: (id: string) => void;
  applyTemplate: (template: ChecklistTemplate) => number;
  resetDone: () => void;
  replaceAll: (items: ChecklistItemData[]) => void;
}

const ChecklistContext = createContext<ChecklistContextValue | null>(null);

export function ChecklistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ChecklistItemData[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage недоступний
    }
  }, [items]);

  const toggle = useCallback((id: string) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  }, []);

  const add = useCallback((title: string, group: ChecklistGroup) => {
    const t = title.trim();
    if (!t) return;
    setItems((prev) => [...prev, item(t, group)]);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const applyTemplate = useCallback(
    (template: ChecklistTemplate) => {
      const existing = new Set(items.map((x) => x.title.toLowerCase()));
      const fresh = template.items.filter(([title]) => !existing.has(title.toLowerCase()));
      if (fresh.length) setItems((prev) => [...prev, ...fresh.map(([title, group]) => item(title, group))]);
      return fresh.length;
    },
    [items],
  );

  const resetDone = useCallback(() => setItems((prev) => prev.map((x) => ({ ...x, done: false }))), []);
  const replaceAll = useCallback((next: ChecklistItemData[]) => setItems(next), []);

  const value = useMemo(
    () => ({ items, toggle, add, remove, applyTemplate, resetDone, replaceAll }),
    [items, toggle, add, remove, applyTemplate, resetDone, replaceAll],
  );

  return <ChecklistContext.Provider value={value}>{children}</ChecklistContext.Provider>;
}

export function useChecklist(): ChecklistContextValue {
  const ctx = useContext(ChecklistContext);
  if (!ctx) throw new Error('useChecklist має використовуватися всередині ChecklistProvider');
  return ctx;
}
