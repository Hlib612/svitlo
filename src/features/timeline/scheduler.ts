import type { Placement, PlacedTask, Slot, SlotStatus, Task, TaskNeed } from './types';
import { PLAN_FROM } from './constants';

/** У яких слотах можна ставити справу (у порядку пріоритету) */
const ALLOWED: Record<TaskNeed, SlotStatus[]> = {
  light: ['on'],
  internet: ['on', 'maybe'],
  any: ['off', 'maybe', 'on'], // «будь-коли» — спочатку в «непридатні» вікна, щоб не займати світло
};

const NEED_ORDER: Record<TaskNeed, number> = { light: 0, internet: 1, any: 2 };

/** Перший вільний початок у слоті або null, якщо справа не вміщається */
function findInSlot(
  slot: Slot,
  duration: number,
  placed: PlacedTask[],
  notBefore: number,
): number | null {
  const from = Math.max(slot.start, notBefore);
  const busy = placed
    .filter((p) => p.end > from && p.start < slot.end)
    .sort((a, b) => a.start - b.start);

  let cursor = from;
  for (const block of busy) {
    if (block.start - cursor >= duration) return cursor;
    cursor = Math.max(cursor, block.end);
  }
  return slot.end - cursor >= duration ? cursor : null;
}

/** Автоматично розкладає справи одного дня по вікнах графіка */
export function distributeTasks(
  tasks: Task[],
  slots: Slot[],
  notBefore = PLAN_FROM,
): Placement {
  const placed: PlacedTask[] = [];
  const unplaced: Task[] = [];
  const ordered = [...tasks].sort((a, b) => NEED_ORDER[a.need] - NEED_ORDER[b.need]);

  for (const task of ordered) {
    let start: number | null = null;
    for (const status of ALLOWED[task.need]) {
      for (const slot of slots) {
        if (slot.status !== status) continue;
        start = findInSlot(slot, task.durationMin, placed, notBefore);
        if (start !== null) break;
      }
      if (start !== null) break;
    }
    if (start === null) {
      unplaced.push(task);
    } else {
      placed.push({ task, start, end: start + task.durationMin });
    }
  }

  placed.sort((a, b) => a.start - b.start);
  return { placed, unplaced };
}
