export const MINUTES_IN_DAY = 24 * 60;

export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

export const pad = (n: number): string => String(n).padStart(2, '0');

/** 90 -> «01:30», 1440 -> «24:00» */
export function formatTime(minutes: number): string {
  const m = Math.min(Math.max(Math.round(minutes), 0), MINUTES_IN_DAY);
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function toKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Понеділок тижня, до якого належить дата */
export function startOfWeek(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

export function isSameDay(a: Date, b: Date): boolean {
  return toKey(a) === toKey(b);
}
