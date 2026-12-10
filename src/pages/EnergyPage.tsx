// src/pages/EnergyPage.tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { demoSlots } from '@/lib/demoSchedule';
import { useSelectedDay } from '@/lib/useSelectedDay';
import { initialDevices } from '../utils/devices';
import type { CapacityUnit, Device } from '../utils/energyTypes';
import {
  calculateRuntime,
  getCapacityInWh,
  getLoadIndicator,
  getOutageWindowForDay,
} from '../utils/energyCalculation';
import { Powerbank } from '../components/Powerbank';
import { DeviceCard } from '../components/DeviceCard';
import '@/styles/energy.css';

export default function EnergyPage() {
  const [now, setNow] = useState<number>(Date.now);
  const { dayOffset } = useSelectedDay();
  const [capacity, setCapacity] = useState<number>(20000);
  const [unit, setUnit] = useState<CapacityUnit>('mAh');
  const [devices, setDevices] = useState<Device[]>(initialDevices);

  const syncClock = useCallback(() => setNow(Date.now()), []);

  useEffect(() => {
    const interval = window.setInterval(syncClock, 1000);
    const onVisibility = () => {
      if (!document.hidden) syncClock();
    };
    window.addEventListener('focus', syncClock);
    window.addEventListener('pageshow', syncClock);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncClock);
      window.removeEventListener('pageshow', syncClock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [syncClock]);

  const selectedDate = useMemo(() => {
    const d = new Date(now);
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [now, dayOffset]);

  const selectedDaySlots = useMemo(
    () =>
      demoSlots.filter(
        (slot) => new Date(slot.start).toDateString() === selectedDate.toDateString()
      ),
    [selectedDate]
  );

  const handleToggleDevice = (id: number) => {
    setDevices((prev) =>
      prev.map((item) => (item.id === id ? { ...item, active: !item.active } : item))
    );
  };

  const capacityWh = useMemo(() => getCapacityInWh(capacity, unit), [capacity, unit]);

  const totalPower = useMemo(
    () => devices.filter((d) => d.active).reduce((sum, d) => sum + d.power, 0),
    [devices]
  );

  const runtime = useMemo(
    () => calculateRuntime(capacityWh, totalPower),
    [capacityWh, totalPower]
  );

  const loadIndicator = useMemo(() => getLoadIndicator(totalPower), [totalPower]);

  const outage = useMemo(
    () => getOutageWindowForDay(selectedDaySlots, selectedDate.getTime()),
    [selectedDaySlots, selectedDate]
  );

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('uk-UA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(selectedDate),
    [selectedDate]
  );

  return (
    <section className="energy-page">
      <header className="energy-header">
        <div>
          <p className="energy-meta">
            <span className="energy-meta-pin" aria-hidden="true">📍</span>
            <span>{formattedDate}</span>
          </p>
          <h1 className="energy-title">Енергія</h1>
        </div>
      </header>

      <Powerbank
        capacity={capacity}
        onCapacityChange={setCapacity}
        unit={unit}
        onUnitChange={setUnit}
        capacityWh={capacityWh}
        runtime={runtime}
        devices={devices}
        outage={outage}
      />

      <div className="devices-header">
        <h2 className="devices-title">Пристрої</h2>

        <div className="devices-stats">
          <span className={`load-pill ${loadIndicator.level}`}>
            {loadIndicator.label}
          </span>
          <span className="total-power-text">Всього {totalPower} Вт</span>
        </div>
      </div>

      <div className="devices-grid">
        {devices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            capacityWh={capacityWh}
            onToggle={handleToggleDevice}
          />
        ))}
      </div>
    </section>
  );
}