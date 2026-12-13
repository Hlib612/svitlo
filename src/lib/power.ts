/**
 * Стан світла та розкладання справ поверх графіка (lib/demoSchedule + lib/scheduler).
 * Чисті функції — без React, щоб їх легко тестувати.
 */
import { demoSlots } from '@/lib/demoSchedule';
import { scheduleTasks, type ScheduleSlot, type ScheduleTask } from '@/lib/scheduler';
import type { Task, TaskPriority } from '@/types/task';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export interface Period {
  start: number;
  end: number;
  light: boolean;
}

export function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function addDays(ms: number, days: number): number {
  const d = new Date(ms);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** Слоти графіка, об'єднані в суцільні періоди «є світло / немає світла» */
export function getPeriods(slots: ScheduleSlot[] = demoSlots): Period[] {
  const sorted = slots
    .map((s) => ({ start: Date.parse(s.start), end: Date.parse(s.end), light: s.light }))
    .filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end) && s.end > s.start)
    .sort((a, b) => a.start - b.start);

  const merged: Period[] = [];
  for (const p of sorted) {
    const last = merged[merged.length - 1];
    if (last && last.light === p.light && p.start <= last.end) last.end = Math.max(last.end, p.end);
    else merged.push({ ...p });
  }
  return merged;
}

const PERIODS = getPeriods();

export interface PowerState {
  on: boolean;
  current?: Period;
  /** Найближче (або поточне) відключення */
  outage?: Period;
  /** Найближчий (або поточний) період зі світлом */
  lightWindow?: Period;
  /** Коли зміниться стан */
  changeAt?: number;
  /** Скільки пройшло від поточного періоду, 0..1 */
  progress: number;
}

export function getPowerState(now: number, periods: Period[] = PERIODS): PowerState {
  const current = periods.find((p) => p.start <= now && p.end > now);
  const on = current?.light ?? true;
  const outage = periods.find((p) => !p.light && p.end > now);
  const lightWindow = periods.find((p) => p.light && p.end > now);
  const progress = current ? (now - current.start) / (current.end - current.start) : 0;
  return { on, current, outage, lightWindow, changeAt: current?.end, progress };
}

/** Періоди однієї доби, обрізані по її межах */
export function getDayPeriods(dayStart: number, periods: Period[] = PERIODS): Period[] {
  const dayEnd = addDays(dayStart, 1);
  return periods
    .filter((p) => p.end > dayStart && p.start < dayEnd)
    .map((p) => ({ start: Math.max(p.start, dayStart), end: Math.min(p.end, dayEnd), light: p.light }));
}

export type HourStatus = 'on' | 'off' | 'maybe' | 'none';

/** 24 години доби: світло / немає / частково / немає даних */
export function getHourStatuses(dayStart: number, periods: Period[] = PERIODS): HourStatus[] {
  return Array.from({ length: 24 }, (_, h) => {
    const from = dayStart + h * HOUR;
    const to = from + HOUR;
    let light = 0;
    let dark = 0;
    for (const p of periods) {
      const overlap = Math.min(p.end, to) - Math.max(p.start, from);
      if (overlap <= 0) continue;
      if (p.light) light += overlap;
      else dark += overlap;
    }
    if (light + dark === 0) return 'none';
    if (light >= HOUR * 0.99) return 'on';
    if (dark >= HOUR * 0.99) return 'off';
    return 'maybe';
  });
}

export function lightMinutes(dayStart: number, periods: Period[] = PERIODS): number {
  return Math.round(
    getDayPeriods(dayStart, periods)
      .filter((p) => p.light)
      .reduce((sum, p) => sum + (p.end - p.start), 0) / 60_000,
  );
}

/* ---------------- Розкладання справ ---------------- */

export interface Placement {
  start: number;
  end: number;
  /** Період графіка, в який потрапила справа */
  period?: Period;
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 3, medium: 2, low: 1 };

function toScheduleTask(task: Pick<Task, 'id' | 'title' | 'durationMinutes' | 'tag' | 'priority'>): ScheduleTask {
  return {
    id: task.id,
    title: task.title,
    durationMinutes: task.durationMinutes,
    priority: PRIORITY_WEIGHT[task.priority] ?? 2,
    tag: task.tag,
  };
}

function periodFor(ms: number, periods: Period[]): Period | undefined {
  return periods.find((p) => p.start <= ms && p.end > ms);
}

function fixedStart(time: string, dayStart: number): number | undefined {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m) return undefined;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return undefined;
  return dayStart + h * HOUR + min * 60_000;
}

/**
 * Розкладає справи: з фіксованим часом — на цей час сьогодні,
 * решту — автоматично у вільні вікна (сьогодні й завтра), починаючи з now.
 * Виконані справи без фіксованого часу не розкладаються.
 */
export function placeTasks(tasks: Task[], now: number, slots: ScheduleSlot[] = demoSlots): Map<string, Placement> {
  const result = new Map<string, Placement>();
  const today = startOfDay(now);
  const horizon = addDays(today, 2);

  for (const t of tasks) {
    if (!t.scheduledTime || t.autoSchedule) continue;
    const start = fixedStart(t.scheduledTime, today);
    if (start === undefined) continue;
    result.set(t.id, { start, end: start + t.durationMinutes * 60_000, period: periodFor(start, PERIODS) });
  }

  const auto = tasks.filter((t) => !t.completed && !result.has(t.id));
  if (!auto.length) return result;

  const windowSlots = slots.filter((s) => Date.parse(s.end) > now && Date.parse(s.start) < horizon);
  // Починаємо з найближчих «круглих» 5 хвилин, щоб не було 11:03
  const from = Math.ceil(now / (5 * 60_000)) * 5 * 60_000;
  const { placements } = scheduleTasks(windowSlots, auto.map(toScheduleTask), from);
  for (const p of placements) {
    if (!p.segments.length) continue;
    const start = Date.parse(p.segments[0].start);
    const end = Date.parse(p.segments[p.segments.length - 1].end);
    result.set(p.taskId, { start, end, period: periodFor(start, PERIODS) });
  }
  return result;
}

/** Найкращий час для нової справи з урахуванням уже запланованих */
export function suggestSlot(
  candidate: Pick<Task, 'durationMinutes' | 'tag' | 'priority'>,
  existing: Task[],
  now: number,
): Placement | undefined {
  const draft: Task = {
    id: '__draft__',
    title: 'draft',
    completed: false,
    createdAt: now,
    ...candidate,
  };
  return placeTasks([...existing.filter((t) => !t.completed), draft], now).get(draft.id);
}

export { DAY, HOUR };
