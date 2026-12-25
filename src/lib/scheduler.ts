export type ResourceTag = 'light' | 'internet' | 'none';

export interface ScheduleSlot {
  id: string;
  start: string;
  end: string;
  light: boolean;
  internet: boolean;
}

export interface ScheduleTask {
  id: string;
  title: string;
  durationMinutes: number;
  priority: number;
  tag: ResourceTag;
  dueAt?: string;
  allowSplit?: boolean;
}

export interface TaskPlacement {
  taskId: string;
  segments: Array<{ slotId: string; start: string; end: string; durationMinutes: number }>;
  status: 'scheduled' | 'partially-scheduled' | 'unscheduled';
  reason?: 'expired' | 'no-compatible-window' | 'insufficient-time';
}

export interface SchedulerResult {
  placements: TaskPlacement[];
  conflicts: Array<{ slotIds: string[]; start: string; end: string }>;
}

const minute = 60_000;

export function supportsResource(slot: ScheduleSlot, tag: ResourceTag): boolean {
  if (tag === 'none') return true;
  return tag === 'light' ? slot.light : slot.internet;
}

export function scheduleTasks(slots: ScheduleSlot[], tasks: ScheduleTask[], now = Date.now()): SchedulerResult {
  const sortedSlots = [...slots].map((slot) => ({ ...slot, startMs: Date.parse(slot.start), endMs: Date.parse(slot.end) }))
    .filter((slot) => Number.isFinite(slot.startMs) && Number.isFinite(slot.endMs) && slot.endMs > slot.startMs)
    .sort((a, b) => a.startMs - b.startMs);
  const conflicts: SchedulerResult['conflicts'] = [];
  for (let i = 0; i < sortedSlots.length; i++) {
    const overlaps = sortedSlots.filter((other, j) => j !== i && other.startMs < sortedSlots[i].endMs && other.endMs > sortedSlots[i].startMs);
    if (overlaps.length) conflicts.push({ slotIds: [...new Set([sortedSlots[i].id, ...overlaps.map((slot) => slot.id)])], start: new Date(Math.max(sortedSlots[i].startMs, ...overlaps.map((slot) => slot.startMs))).toISOString(), end: new Date(Math.min(sortedSlots[i].endMs, ...overlaps.map((slot) => slot.endMs))).toISOString() });
  }
  const occupied: Array<{ start: number; end: number }> = [];
  const placements: TaskPlacement[] = [];
  const orderedTasks = [...tasks].sort((a, b) => b.priority - a.priority || (a.dueAt ? Date.parse(a.dueAt) : Infinity) - (b.dueAt ? Date.parse(b.dueAt) : Infinity));

  for (const task of orderedTasks) {
    const required = Math.max(0, task.durationMinutes) * minute;
    if (!required || (task.dueAt && Date.parse(task.dueAt) <= now)) {
      placements.push({ taskId: task.id, segments: [], status: 'unscheduled', reason: task.dueAt && Date.parse(task.dueAt) <= now ? 'expired' : 'insufficient-time' });
      continue;
    }
    const candidates = sortedSlots.filter((slot) => supportsResource(slot, task.tag) && (!task.dueAt || slot.startMs < Date.parse(task.dueAt)));
    const segments: TaskPlacement['segments'] = [];
    let remaining = required;
    for (const slot of candidates) {
      let cursor = Math.max(slot.startMs, now);
      const endLimit = task.dueAt ? Math.min(slot.endMs, Date.parse(task.dueAt)) : slot.endMs;
      for (const busy of occupied.filter((range) => range.start < endLimit && range.end > cursor).sort((a, b) => a.start - b.start)) {
        if (busy.start > cursor && (task.allowSplit || !segments.length) && busy.start - cursor >= remaining) {
          const end = cursor + remaining;
          segments.push({ slotId: slot.id, start: new Date(cursor).toISOString(), end: new Date(end).toISOString(), durationMinutes: remaining / minute });
          occupied.push({ start: cursor, end }); remaining = 0; break;
        }
        if (busy.start > cursor && task.allowSplit) {
          const duration = Math.min(remaining, busy.start - cursor);
          if (duration > 0) { const end = cursor + duration; segments.push({ slotId: slot.id, start: new Date(cursor).toISOString(), end: new Date(end).toISOString(), durationMinutes: duration / minute }); occupied.push({ start: cursor, end }); remaining -= duration; }
        }
        cursor = Math.max(cursor, busy.end);
      }
      if (!remaining) break;
      if (cursor < endLimit && (task.allowSplit || !segments.length)) {
        const duration = Math.min(remaining, endLimit - cursor);
        if (duration > 0 && (task.allowSplit || duration >= remaining)) { const end = cursor + duration; segments.push({ slotId: slot.id, start: new Date(cursor).toISOString(), end: new Date(end).toISOString(), durationMinutes: duration / minute }); occupied.push({ start: cursor, end }); remaining -= duration; }
      }
      if (!remaining) break;
    }
    placements.push({ taskId: task.id, segments, status: remaining === 0 ? 'scheduled' : segments.length ? 'partially-scheduled' : 'unscheduled', reason: remaining === 0 ? undefined : candidates.length ? 'insufficient-time' : 'no-compatible-window' });
  }
  return { placements, conflicts };
}
