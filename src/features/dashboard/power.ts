/** Мінімальна форма слота з lib/demoSchedule */
export interface PowerSlot {
  id: string;
  start: string;
  end: string;
  light: boolean;
}

export type CellStatus = 'on' | 'off' | 'maybe' | 'none';

const HOUR_MS = 3_600_000;

export function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function formatClock(ms: number): string {
  return new Date(ms).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
}

export function formatRange(slot: PowerSlot): string {
  return `${formatClock(Date.parse(slot.start))} – ${formatClock(Date.parse(slot.end))}`;
}

/** Стан світла в момент at: поточний слот і наступний слот */
export function getPowerInfo<T extends PowerSlot>(slots: T[], at: number) {
  const current = slots.find((s) => Date.parse(s.start) <= at && Date.parse(s.end) > at);
  const next = slots.find((s) => Date.parse(s.start) > at) ?? slots[0];
  return { on: current?.light ?? true, current, next };
}

/** Перший слот із потрібним станом, що починається після at */
export function slotAfter<T extends PowerSlot>(slots: T[], at: number, light: boolean): T | undefined {
  return slots.find((s) => s.light === light && Date.parse(s.start) >= at);
}

/** Скільки хвилин зі світлом припадає на добу, що починається о dayStart */
export function lightMinutesInDay(slots: PowerSlot[], dayStart: number): number {
  const end = new Date(dayStart);
  end.setDate(end.getDate() + 1);
  let total = 0;
  for (const s of slots) {
    if (!s.light) continue;
    const from = Math.max(Date.parse(s.start), dayStart);
    const to = Math.min(Date.parse(s.end), end.getTime());
    if (to > from) total += (to - from) / 60_000;
  }
  return Math.round(total);
}

/** 24 клітинки по одній на годину: світло / немає / частково / немає даних */
export function hourCells(slots: PowerSlot[], dayStart: number): CellStatus[] {
  const base = new Date(dayStart);
  return Array.from({ length: 24 }, (_, hour) => {
    const from = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour).getTime();
    const to = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour + 1).getTime();
    const span = to - from || HOUR_MS;
    let light = 0;
    let dark = 0;
    for (const s of slots) {
      const overlap = Math.min(Date.parse(s.end), to) - Math.max(Date.parse(s.start), from);
      if (overlap <= 0) continue;
      if (s.light) light += overlap;
      else dark += overlap;
    }
    if (light + dark === 0) return 'none';
    if (light / span >= 0.99) return 'on';
    if (dark / span >= 0.99) return 'off';
    return 'maybe';
  });
}
