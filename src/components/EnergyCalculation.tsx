export {
  getCapacityInWh,
  calculateRuntime,
  getLoadIndicator,
  getOutageWindowForDay,
  getOutageSummary,
} from '../utils/energyCalculation';

export type {
  CapacityUnit,
  Device,
  LoadIndicator,
  OutageWindow,
  RuntimeResult,
} from '../utils/energyTypes';

// import type { CapacityUnit, Device, LoadLevelInfo, OutageSlot, RuntimeResult } from '../utils/energyTypes';

// export const getCapacityInWh = (capacity: number, unit: CapacityUnit): number => {
//   if (isNaN(capacity) || capacity <= 0) return 0;
//   return unit === 'mAh' ? (capacity * 3.7) / 1000 : capacity;
// };

// export const calculateRuntime = (
//   capacityWh: number,
//   totalPower: number,
//   efficiency: number = 0.85
// ): RuntimeResult => {
//   if (totalPower <= 0 || capacityWh <= 0) {
//     return { hours: 0, minutes: 0, totalMinutes: 0, isValid: false };
//   }

//   const totalHours = (capacityWh * efficiency) / totalPower;
//   const totalMinutes = Math.round(totalHours * 60);
//   const hours = Math.floor(totalMinutes / 60);
//   const minutes = totalMinutes % 60;

//   return { hours, minutes, totalMinutes, isValid: true };
// };

// export const getLoadLevel = (power: number): LoadLevelInfo => {
//   if (power <= 15) {
//     return { label: 'Низьке навантаження', color: 'text-green-400 bg-green-950/50 border-green-800' };
//   }
//   if (power <= 45) {
//     return { label: 'Середнє навантаження', color: 'text-yellow-400 bg-yellow-950/50 border-yellow-800' };
//   }
//   return { label: 'Високе навантаження', color: 'text-red-400 bg-red-950/50 border-red-800' };
// };
// export const getOutageSummaryText = (
//   devices: Device[],
//   runtimeMinutes: number,
//   nextOutage?: OutageSlot
// ): string => {
//   const activeDevices = devices.filter((d) => d.active);
//   if (activeDevices.length === 0) return 'Увімкніть прилади для розрахунку.';

//   const names = activeDevices.map((d) => d.name.toLowerCase()).join(', ');
//   const formattedNames = names.charAt(0).toUpperCase() + names.slice(1);

//   if (!nextOutage) {
//     return `${formattedNames} працюватимуть від павербанка.`;
//   }

//   const timeRange = `${nextOutage.start} – ${nextOutage.end}`;
//   if (runtimeMinutes >= nextOutage.durationMinutes) {
//     return `${formattedNames} протримаються все відключення ${timeRange}.`;
//   }

//   return `Заряду вистачить на частину відключення (${timeRange}).`;
// };
