import React from 'react';
import type { Device } from '../utils/energyTypes';
import { calculateRuntime } from '../utils/energyCalculation';

interface DeviceCardProps {
  device: Device;
  capacityWh: number;
  onToggle: (id: number) => void;
  onPowerChange: (id: number, power: number) => void;
  onRemove?: (id: number) => void;
}

const DEVICE_SYMBOLS: Record<number, string> = {
  1: '💻',
  2: '📶',
  3: '🔌',
  4: '💡',
  5: 'ϟ',
};

export const DeviceCard: React.FC<DeviceCardProps> = ({
  device,
  capacityWh,
  onToggle,
  onPowerChange,
  onRemove,
}) => {
  const single = calculateRuntime(capacityWh, device.power);
  const progress = single.isValid ? Math.min((single.totalMinutes / 480) * 100, 100) : 0;

  const handlePowerInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = Number(event.target.value);
    const safePower = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    onPowerChange(device.id, safePower);
  };

  return (
    <article className={`device-card ${device.active ? 'is-active' : 'is-inactive'}`}>
      <div className="device-card-top">
        <label className="device-toggle">
          <input
            type="checkbox"
            checked={device.active}
            onChange={() => onToggle(device.id)}
            aria-label={`Активувати ${device.name}`}
            className="device-checkbox"
          />
          <span className="device-icon-box" aria-hidden="true">
            {DEVICE_SYMBOLS[device.id] ?? '⚡'}
          </span>
        </label>

        <div className="device-power-controls">
          <label className="device-power-editor">
            <input
              type="number"
              min={0}
              max={10000}
              value={device.power === 0 ? '' : device.power}
              placeholder="0"
              onChange={handlePowerInput}
              aria-label={`Потужність ${device.name} у ватах`}
              className="device-power-input"
            />
            <span className="device-watts">Вт</span>
          </label>

          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(device.id)}
              aria-label={`Видалити прилад ${device.name}`}
              title="Видалити прилад"
              className="device-remove-btn"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div>
        <h3 className="device-name">{device.name}</h3>
        <div className="device-runtime">
          {single.isValid ? `${single.hours} год ${single.minutes} хв` : '0 год 0 хв'}
        </div>
        <div className="device-progress-track">
          <div
            className="device-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </article>
  );
};