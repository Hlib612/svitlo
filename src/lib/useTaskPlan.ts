import { useMemo } from 'react';
import { useTasks } from '@/context/TasksContext';
import { placeTasks, startOfDay, type Placement } from '@/lib/power';
import { formatClock, formatDuration } from '@/lib/format';
import type { Task } from '@/types/task';

export interface PlannedTask {
  task: Task;
  placement?: Placement;
  /** «14:00 · 60 хв» */
  meta: string;
  /** Попередження для картки (напр. немає вікна) */
  warning?: string;
}

/** Мета-рядок картки справи: час початку та тривалість */
export function taskMeta(task: Task, placement: Placement | undefined, now: number): string {
  const duration = formatDuration(task.durationMinutes);
  if (!placement) return task.completed ? `виконано · ${duration}` : `без часу · ${duration}`;
  const isTomorrow = startOfDay(placement.start) > startOfDay(now);
  return `${isTomorrow ? 'завтра ' : ''}${formatClock(placement.start)} · ${duration}`;
}

/** Справи з розрахованим часом, відсортовані за часом початку */
export function useTaskPlan(now: number): PlannedTask[] {
  const { tasks } = useTasks();
  // Перераховуємо раз на хвилину, а не щосекунди
  const minute = Math.floor(now / 60_000);

  return useMemo(() => {
    const at = minute * 60_000;
    const placements = placeTasks(tasks, at);
    return tasks
      .map((task) => {
        const placement = placements.get(task.id);
        return {
          task,
          placement,
          meta: taskMeta(task, placement, at),
          warning: !task.completed && !placement ? 'немає вільного вікна' : undefined,
        };
      })
      .sort((a, b) => {
        const as = a.placement?.start ?? Number.MAX_SAFE_INTEGER;
        const bs = b.placement?.start ?? Number.MAX_SAFE_INTEGER;
        return as - bs || a.task.createdAt - b.task.createdAt;
      });
  }, [tasks, minute]);
}
