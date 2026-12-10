import type { DaySchedule, Slot, SlotStatus, Task } from './types';
import { addDays, toKey } from './time';

// o — світло є, f — немає світла, m — можливі відключення (по одному символу на годину)
const PATTERN = 'oooo' + 'ffff' + 'oooo' + 'mm' + 'ffff' + 'oooo' + 'mm';
const STATUS_BY_CHAR: Record<string, SlotStatus> = { o: 'on', f: 'off', m: 'maybe' };

function slotsFromPattern(pattern: string): Slot[] {
  const slots: Slot[] = [];
  for (let hour = 0; hour < 24; hour += 1) {
    const status = STATUS_BY_CHAR[pattern[hour]];
    const last = slots[slots.length - 1];
    if (last && last.status === status) {
      last.end = (hour + 1) * 60;
    } else {
      slots.push({ start: hour * 60, end: (hour + 1) * 60, status });
    }
  }
  return slots;
}

/** Тимчасовий графік на тиждень. Потім заміни на дані з Mock-API / сервера */
export function getWeekSchedule(weekStart: Date): DaySchedule[] {
  return Array.from({ length: 7 }, (_, i) => {
    const shift = (i * 3) % 24;
    const pattern = PATTERN.slice(shift) + PATTERN.slice(0, shift);
    return { date: addDays(weekStart, i), slots: slotsFromPattern(pattern) };
  });
}

export function createMockTasks(today: Date): Task[] {
  const day0 = toKey(today);
  const day1 = toKey(addDays(today, 1));
  const day2 = toKey(addDays(today, 2));
  return [
    { id: 't1', title: 'Зарядити павербанк', durationMin: 120, need: 'light', done: true, dateKey: day0 },
    { id: 't2', title: 'Випрати речі', durationMin: 60, need: 'light', done: false, dateKey: day0 },
    { id: 't3', title: 'Відправити домашку', durationMin: 20, need: 'internet', done: false, dateKey: day0 },
    { id: 't4', title: 'Прочитати конспект з ООП', durationMin: 40, need: 'any', done: false, dateKey: day0 },
    { id: 't5', title: 'Прогулянка з собакою', durationMin: 30, need: 'any', done: false, dateKey: day0 },
    { id: 't6', title: 'Зарядити ноутбук', durationMin: 90, need: 'light', done: false, dateKey: day1 },
    { id: 't7', title: 'Онлайн-пара', durationMin: 80, need: 'internet', done: false, dateKey: day1 },
    { id: 't8', title: 'Приготувати їжу', durationMin: 60, need: 'light', done: false, dateKey: day2 },
  ];
}
