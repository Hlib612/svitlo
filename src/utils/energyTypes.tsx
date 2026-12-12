export type CapacityUnit = 'mAh' | 'Wh';

export interface Device {
  id: number;
  name: string;
  power: number; 
  active: boolean;
}

export interface PowerbankConfig {
  capacity: number;
  unit: CapacityUnit;
}

export interface OutageWindow {
  startLabel: string;
  endLabel: string;
  durationMinutes: number;
}

export interface RuntimeResult {
  hours: number;
  minutes: number;
  totalMinutes: number;
  isValid: boolean;
}

export type LoadLevel = 'low' | 'medium' | 'high';

export interface LoadIndicator {
  level: LoadLevel;
  label: string;
  badgeClass: string;
}