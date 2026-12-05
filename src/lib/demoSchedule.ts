import type { ScheduleSlot, ScheduleTask } from '@/lib/scheduler';
import rollingSchedule from '@/data/rolling-schedule.json';

export const demoTasks: ScheduleTask[] = [
  { id: 'study', title: 'Підготуватися до уроку', durationMinutes: 70, priority: 3, tag: 'light', allowSplit: true },
  { id: 'homework', title: 'Виконати домашнє завдання', durationMinutes: 100, priority: 2, tag: 'internet', allowSplit: true },
  { id: 'read', title: 'Почитати книжку', durationMinutes: 35, priority: 1, tag: 'none' },
];

const startOfDay = new Date();
startOfDay.setHours(0, 0, 0, 0);

type Variant = 'A' | 'B' | 'C' | 'D' | 'E';
type ScheduleDefinition = {
  variants: Record<Variant, Array<{ start: string; end: string; light: boolean }>>;
  weeks: Array<{ dateStart: string; dateEnd: string; variant: string }>;
};

const scheduleDefinition: ScheduleDefinition = rollingSchedule;

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function localSlotTime(date: Date, time: string) {
  const result = new Date(date);
  if (time === '24:00') result.setDate(result.getDate() + 1);
  else {
    const [hours, minutes] = time.split(':').map(Number);
    result.setHours(hours, minutes, 0, 0);
  }
  return result.toISOString();
}

export const demoSlots: ScheduleSlot[] = Array.from({ length: 15 }, (_, index) => {
  const dayOffset = index - 7;
  const day = new Date(startOfDay);
  day.setDate(day.getDate() + dayOffset);
  const dateKey = localDateKey(day);
  const week = scheduleDefinition.weeks.find((item) => dateKey >= item.dateStart && dateKey <= item.dateEnd);
  const periods = week ? scheduleDefinition.variants[week.variant as Variant] : scheduleDefinition.variants.A;
  return periods.map((period, periodIndex) => ({
    id: `${dayOffset}-${periodIndex}`,
    start: localSlotTime(day, period.start),
    end: localSlotTime(day, period.end),
    light: period.light,
    internet: period.light,
  }));
}).flat();
