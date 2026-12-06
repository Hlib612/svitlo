export type CapacityUnit = 'mAh' | 'Wh';

export interface Device {
  id: number;
  name: string;
  power: number; 
  active: boolean;
  icon?: 'laptop' | 'router' | 'phone' | 'other';
}

export interface OutageSlot {
  start: string; 
  end: string;  
  durationMinutes: number; 
}

export interface RuntimeResult {
  hours: number;
  minutes: number;
  totalMinutes: number;
  isValid: boolean;
}

export interface LoadLevelInfo {
  label: string;
  color: string;
}