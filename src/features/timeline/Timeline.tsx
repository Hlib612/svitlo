import { useCallback, useMemo, useState } from 'react';
import type { DaySchedule, Placement, Task } from './types';
import { createMockTasks, getWeekSchedule } from './mockData';
import { distributeTasks } from './scheduler';
import { isSameDay, startOfWeek, toKey } from './time';
import { STATUS_LABEL } from './labels';
import { useNow } from './useNow';
import DayView from './DayView';
import WeekView from './WeekView';
import TaskDetails from './TaskDetails';
import EmptyState from './EmptyState';
import './timeline.css';

type ViewMode = 'day' | 'week';

interface Props {
  /** Графік на 7 днів (з понеділка). Якщо не передати — буде тимчасовий мок */
  schedule?: DaySchedule[];
  initialTasks?: Task[];
}

export default function Timeline({ schedule, initialTasks }: Props) {
  const [mode, setMode] = useState<ViewMode>('day');
  const [tasks, setTasks] = useState<Task[]>(() => initialTasks ?? createMockTasks(new Date()));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const now = useNow();
  const todayKey = toKey(now);

  const week = useMemo(
    () => schedule ?? getWeekSchedule(startOfWeek(new Date())),
    [schedule, todayKey],
  );

  // Автоматичний розподіл справ по вікнах графіка для кожного дня
  const placements = useMemo(() => {
    const map = new Map<string, Placement>();
    for (const day of week) {
      const key = toKey(day.date);
      map.set(
        key,
        distributeTasks(
          tasks.filter((task) => task.dateKey === key),
          day.slots,
        ),
      );
    }
    return map;
  }, [week, tasks]);

  const selected = useMemo(() => {
    if (!selectedId) return null;
    for (const placement of placements.values()) {
      const found = placement.placed.find((p) => p.task.id === selectedId);
      if (found) return found;
    }
    return null;
  }, [placements, selectedId]);

  const toggleDone = useCallback((taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)));
  }, []);
  const closeDetails = useCallback(() => setSelectedId(null), []);

  const noSchedule = week.every((day) => day.slots.length === 0);
  const today = week.find((day) => isSameDay(day.date, now)) ?? week[0];
  const dateLabel = now.toLocaleDateString('uk-UA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <section className="tl" aria-label="Графік відключень">
      <header className="tl__header">
        <div>
          <h1 className="tl__title">Графік</h1>
          <p className="tl__sub">{dateLabel}</p>
        </div>
        <div className="tl-toggle" role="group" aria-label="Режим перегляду">
          <button
            type="button"
            className={`tl-toggle__btn${mode === 'day' ? ' is-active' : ''}`}
            aria-pressed={mode === 'day'}
            onClick={() => setMode('day')}
          >
            День
          </button>
          <button
            type="button"
            className={`tl-toggle__btn${mode === 'week' ? ' is-active' : ''}`}
            aria-pressed={mode === 'week'}
            onClick={() => setMode('week')}
          >
            Тиждень
          </button>
        </div>
      </header>

      <ul className="tl-legend">
        {(['on', 'off', 'maybe'] as const).map((status) => (
          <li key={status} className={`tl-legend__item tl-slot--${status}`}>
            <span className="tl-legend__dot" />
            {STATUS_LABEL[status]}
          </li>
        ))}
      </ul>

      <div className="tl-panel">
        {noSchedule || !today ? (
          <EmptyState
            title="Графік ще не завантажено"
            hint="Обери свою чергу в налаштуваннях, і тут з’явиться розклад світла."
          />
        ) : mode === 'day' ? (
          <DayView
            day={today}
            placement={placements.get(toKey(today.date)) ?? { placed: [], unplaced: [] }}
            now={now}
            onSelect={setSelectedId}
          />
        ) : (
          <WeekView week={week} placements={placements} now={now} onSelect={setSelectedId} />
        )}
      </div>

      {selected && (
        <TaskDetails placed={selected} onToggleDone={toggleDone} onClose={closeDetails} />
      )}
    </section>
  );
}
