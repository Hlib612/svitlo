import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { demoSlots } from '@/lib/demoSchedule';
import { useSelectedDay } from '@/lib/useSelectedDay';
import {
  createDefaultDevices,
  createDefaultPowerbankConfig,
} from '../utils/devices';
import {
  loadDevices,
  loadPowerbankConfig,
  saveDevices,
  savePowerbankConfig,
} from '../utils/energyStorage';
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

  const initialPowerbank = useMemo(() => loadPowerbankConfig(), []);
  const [capacity, setCapacity] = useState<number>(initialPowerbank.capacity);
  const [unit, setUnit] = useState<CapacityUnit>(initialPowerbank.unit);
  const [devices, setDevices] = useState<Device[]>(() => loadDevices());

  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newPower, setNewPower] = useState<number>(15);
  const [formError, setFormError] = useState<string>('');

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

  useEffect(() => {
    savePowerbankConfig({ capacity, unit });
  }, [capacity, unit]);

  useEffect(() => {
    saveDevices(devices);
  }, [devices]);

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

  const handlePowerChange = (id: number, power: number) => {
    setDevices((prev) =>
      prev.map((item) => (item.id === id ? { ...item, power } : item))
    );
  };

  const handleRemoveDevice = (id: number) => {
    setDevices((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddDevice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setFormError('Введіть назву приладу.');
      return;
    }
    if (!Number.isFinite(newPower) || newPower <= 0) {
      setFormError('Вкажіть потужність більше 0 Вт.');
      return;
    }

    const nextId =
      devices.reduce((maxId, item) => (item.id > maxId ? item.id : maxId), 0) + 1;

    const created: Device = {
      id: nextId,
      name: trimmedName,
      power: newPower,
      active: true,
    };

    setDevices((prev) => [...prev, created]);
    setNewName('');
    setNewPower(15);
    setFormError('');
    setShowAddForm(false);
  };

  const handleResetToDefaults = () => {
    const defaults = createDefaultPowerbankConfig();
    setCapacity(defaults.capacity);
    setUnit(defaults.unit);
    setDevices(createDefaultDevices());
    setNewName('');
    setNewPower(15);
    setFormError('');
    setShowAddForm(false);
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

        <div className="energy-header-actions">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="energy-secondary-btn"
          >
            Скинути до стандартних
          </button>

          <button
            type="button"
            onClick={() => {
              setFormError('');
              setShowAddForm((prev) => !prev);
            }}
            aria-expanded={showAddForm}
            className="energy-primary-btn"
          >
            {showAddForm ? 'Закрити форму' : '+ Додати пристрій'}
          </button>
        </div>
      </header>

      {showAddForm && (
        <form className="add-device-form" onSubmit={handleAddDevice} noValidate>
          <div className="add-device-fields">
            <label className="add-device-field">
              <span>Назва приладу</span>
              <input
                type="text"
                maxLength={50}
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="Наприклад, Монітор або Паяльник"
                className="add-device-input"
              />
            </label>

            <label className="add-device-field add-device-field-power">
              <span>Потужність (Вт)</span>
              <input
                type="number"
                min={1}
                max={10000}
                value={newPower || ''}
                onChange={(e) => {
                  setNewPower(Number(e.target.value));
                  if (formError) setFormError('');
                }}
                className="add-device-input"
              />
            </label>

            <button type="submit" className="energy-primary-btn add-device-submit">
              Зберегти
            </button>
          </div>

          {formError && <p className="add-device-error">{formError}</p>}
        </form>
      )}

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
            onPowerChange={handlePowerChange}
            onRemove={ handleRemoveDevice}
          />
        ))}
      </div>
    </section>
  );
}