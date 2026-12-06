export const getCapacityInWh = (capacity, unit) => {
  const num = parseFloat(capacity) || 0;
  if (num <= 0) return 0;
  return unit === 'mAh' ? (num * 3.7) / 1000 : num;
};

export const calculateRuntime = (capacityWh, totalPower, efficiency = 0.85) => {
  if (totalPower <= 0 || capacityWh <= 0) {
    return { hours: 0, minutes: 0, isValid: false };
  }

  const totalHours = (capacityWh * efficiency) / totalPower;
  const hours = Math.floor(totalHours);
  const minutes = Math.round((totalHours - hours) * 60);

  return { hours, minutes, isValid: true };
};

export const getLoadLevel = (power) => {
  if (power <= 15) return { label: 'Низьке навантаження', color: 'text-green-400 bg-green-950/50 border-green-800' };
  if (power <= 45) return { label: 'Середнє навантаження', color: 'text-yellow-400 bg-yellow-950/50 border-yellow-800' };
  return { label: 'Високе навантаження', color: 'text-red-400 bg-red-950/50 border-red-800' };
};