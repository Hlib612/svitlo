// src/components/DeviceCard.tsx
import React from 'react';
import type { Device } from '../utils/energyTypes';
import { calculateRuntime } from '../utils/energyCalculation';

interface DeviceCardProps {
  device: Device;
  capacityWh: number;
  onToggle: (id: number) => void;
}

const DEVICE_SYMBOLS: Record<number, string> = {
  1: '💻',
  2: '📶',
  3: '🔌',
  4: '💡',
  5: 'ϟ',
};

export const DeviceCard: React.FC<DeviceCardProps> = ({ device, capacityWh, onToggle }) => {
  const single = calculateRuntime(capacityWh, device.power);
  const progress = single.isValid ? Math.min((single.totalMinutes / 480) * 100, 100) : 0;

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

        <span className="device-watts">{device.power} Вт</span>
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