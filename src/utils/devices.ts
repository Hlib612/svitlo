import type { Device, PowerbankConfig } from './energyTypes';

export const DEFAULT_POWERBANK_CONFIG: PowerbankConfig = {
  capacity: 20000,
  unit: 'mAh',
};

export const INITIAL_DEVICES: Device[] = [
  { id: 1, name: 'Ноутбук', power: 45, active: true },
  { id: 2, name: 'Wi-Fi роутер', power: 10, active: true },
  { id: 3, name: 'ONU-термінал', power: 6, active: false },
  { id: 4, name: 'Лампа', power: 8, active: false },
  { id: 5, name: 'Смартфон', power: 4, active: true },
];

export function createDefaultPowerbankConfig(): PowerbankConfig {
  return { ...DEFAULT_POWERBANK_CONFIG };
}

export function createDefaultDevices(): Device[] {
  return INITIAL_DEVICES.map((device) => ({ ...device }));
}