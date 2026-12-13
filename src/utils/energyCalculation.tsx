import type { ScheduleSlot } from '@/lib/scheduler';
import type {
  CapacityUnit,
  Device,
  LoadIndicator,
  OutageWindow,
  RuntimeResult,
} from './energyTypes';

export function getCapacityInWh(capacity: number, unit: CapacityUnit): number {
  if (!Number.isFinite(capacity) || capacity <= 0) return 0;
  return unit === 'mAh' ? (capacity * 3.7) / 1000 : capacity;
}

export function calculateRuntime(
  capacityWh: number,
  totalPower: number,
  efficiency = 0.85,
): RuntimeResult {
  if (
    !Number.isFinite(capacityWh) ||
    !Number.isFinite(totalPower) ||
    totalPower <= 0 ||
    capacityWh <= 0
  ) {
    return { hours: 0, minutes: 0, totalMinutes: 0, isValid: false };
  }

  const totalMinutes = Math.max(0, Math.round(((capacityWh * efficiency) / totalPower) * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return { hours, minutes, totalMinutes, isValid: true };
}

export function getLoadIndicator(totalPower: number): LoadIndicator {
  if (totalPower <= 15) {
    return {
      level: 'low',
      label: 'Низьке споживання',
      badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60',
    };
  }
  if (totalPower <= 50) {
    return {
      level: 'medium',
      label: 'Середнє споживання',
      badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-600/60',
    };
  }
  return {
    level: 'high',
    label: 'Високе споживання',
    badgeClass: 'bg-red-950/70 text-red-300 border-red-700/60',
  };
}

function parseSlotMs(value: string | number): number {
  if (typeof value === 'number') return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

function formatTime(ms: number, fallback: string): string {
  if (!Number.isFinite(ms)) return fallback;
  return new Date(ms).toLocaleTimeString('uk-UA', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getOutageWindowForDay(
  daySlots: ScheduleSlot[],
  referenceMs: number,
): OutageWindow | undefined {
  const outageSlots = daySlots
    .filter((slot) => !slot.light)
    .sort((a, b) => parseSlotMs(a.start) - parseSlotMs(b.start));

  if (outageSlots.length === 0) return undefined;

  const target = outageSlots.find((slot) => parseSlotMs(slot.end) > referenceMs) ?? outageSlots[0];

  const startMs = parseSlotMs(target.start);
  const endMs = parseSlotMs(target.end);
  const rawDiffMinutes =
    Number.isFinite(startMs) && Number.isFinite(endMs)
      ? Math.round((endMs - startMs) / 60_000)
      : 60;
  const durationMinutes = Math.max(1, rawDiffMinutes);

  return {
    startLabel: formatTime(startMs, String(target.start)),
    endLabel: formatTime(endMs, String(target.end)),
    durationMinutes,
  };
}

export function getOutageSummary(
  devices: Device[],
  runtime: RuntimeResult,
  outage?: OutageWindow,
): string {
  const active = devices.filter((d) => d.active);
  if (active.length === 0 || !runtime.isValid) {
    return 'Увімкніть прилади, щоб розрахувати час роботи.';
  }

  const names = active.map((d) => d.name.toLowerCase()).join(', ');
  const label = names.charAt(0).toUpperCase() + names.slice(1);

  if (!outage) {
    return `${label} працюватимуть від павербанка.`;
  }

  const range = `${outage.startLabel} – ${outage.endLabel}`;
  if (runtime.totalMinutes >= outage.durationMinutes) {
    return `${label} протримаються все відключення ${range}.`;
  }

  return `Заряду вистачить на частину відключення ${range}.`;
}
