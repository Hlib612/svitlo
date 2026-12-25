import type { CapacityUnit, Device, PowerbankConfig } from './energyTypes';
import { createDefaultDevices, createDefaultPowerbankConfig } from './devices';

const POWERBANK_STORAGE_KEY = 'svitlo-energy-powerbank';
const DEVICES_STORAGE_KEY = 'svitlo-energy-devices';

function isCapacityUnit(value: unknown): value is CapacityUnit {
  return value === 'mAh' || value === 'Wh';
}

export function loadPowerbankConfig(): PowerbankConfig {
  const fallback = createDefaultPowerbankConfig();
  try {
    const raw = localStorage.getItem(POWERBANK_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return fallback;

    const candidate = parsed as { capacity?: unknown; unit?: unknown };
    const capacity =
      typeof candidate.capacity === 'number' &&
      Number.isFinite(candidate.capacity) &&
      candidate.capacity >= 0
        ? candidate.capacity
        : fallback.capacity;

    const unit = isCapacityUnit(candidate.unit) ? candidate.unit : fallback.unit;

    return { capacity, unit };
  } catch {
    return fallback;
  }
}

export function savePowerbankConfig(config: PowerbankConfig): void {
  try {
    localStorage.setItem(POWERBANK_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ігноруємо помилки доступу до localStorage
  }
}

export function loadDevices(): Device[] {
  const fallback = createDefaultDevices();
  try {
    const raw = localStorage.getItem(DEVICES_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;

    const validDevices = parsed.filter(
      (item): item is Device =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Device).id === 'number' &&
        Number.isFinite((item as Device).id) &&
        typeof (item as Device).name === 'string' &&
        (item as Device).name.trim().length > 0 &&
        typeof (item as Device).power === 'number' &&
        Number.isFinite((item as Device).power) &&
        (item as Device).power >= 0 &&
        typeof (item as Device).active === 'boolean'
    );

    return validDevices.map((d) => ({
      ...d,
      name: d.name.trim(),
    }));
  } catch {
    return fallback;
  }
}

export function saveDevices(devices: Device[]): void {
  try {
    localStorage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(devices));
  } catch {
    // ігноруємо помилки доступу до localStorage
  }
}

export function clearEnergyStorage(): void {
  try {
    localStorage.removeItem(POWERBANK_STORAGE_KEY);
    localStorage.removeItem(DEVICES_STORAGE_KEY);
  } catch {
    // ігноруємо помилки доступу до localStorage
  }
}