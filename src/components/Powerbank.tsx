// src/components/Powerbank.tsx
import React from 'react';
import type { CapacityUnit, Device, OutageWindow, RuntimeResult } from '../utils/energyTypes';
import { getOutageSummary } from '../utils/energyCalculation';

interface PowerbankProps {
  capacity: number;
  onCapacityChange: (value: number) => void;
  unit: CapacityUnit;
  onUnitChange: (unit: CapacityUnit) => void;
  capacityWh: number;
  runtime: RuntimeResult;
  devices: Device[];
  outage?: OutageWindow;
}

export const Powerbank: React.FC<PowerbankProps> = ({
  capacity,
  onCapacityChange,
  unit,
  onUnitChange,
  capacityWh,
  runtime,
  devices,
  outage,
}) => {
  const summary = getOutageSummary(devices, runtime, outage);

  const minWh = 18.5;
  const maxWh = 185;
  const rawPercent = ((capacityWh - minWh) / (maxWh - minWh)) * 100;
  const scalePercent = Math.min(Math.max(rawPercent, 0), 100);

  return (
    <div className="energy-hero-grid">
      <div className="powerbank-card">
        <div>
          <div className="powerbank-top">
            <span className="powerbank-label">Павербанк</span>
            <div className="unit-switcher" role="group" aria-label="Одиниці вимірювання">
              <button
                type="button"
                onClick={() => onUnitChange('mAh')}
                className={`unit-btn${unit === 'mAh' ? ' active' : ''}`}
              >
                mAh
              </button>
              <button
                type="button"
                onClick={() => onUnitChange('Wh')}
                className={`unit-btn${unit === 'Wh' ? ' active' : ''}`}
              >
                Wh
              </button>
            </div>
          </div>

          <div className="powerbank-input-row">
            <input
              type="number"
              min={0}
              value={capacity || ''}
              onChange={(e) => onCapacityChange(Number(e.target.value))}
              aria-label="Ємність павербанка"
              className="powerbank-input"
            />
            <span className="powerbank-unit-text">
              {unit === 'mAh' ? 'мА·год' : 'Вт·год'}
            </span>
          </div>

          <p className="powerbank-wh-note">
            ≈ {capacityWh.toFixed(0)} Вт·год корисної енергії
          </p>
        </div>

        <div>
          <div className="capacity-scale-track">
            <div
              className="capacity-scale-fill"
              style={{ width: `${scalePercent}%` }}
            />
            <span
              className="capacity-scale-thumb"
              style={{ left: `${scalePercent}%` }}
            />
          </div>
          <div className="capacity-scale-labels">
            <span>5 000</span>
            <span>20 000</span>
            <span>35 000</span>
            <span>50 000</span>
          </div>
        </div>
      </div>

      <div className="runtime-card">
        <div>
          <span className="runtime-badge" aria-hidden="true">✓</span>
          <span className="runtime-eyebrow">Вистачить на відключення</span>
          <div className="runtime-value">
            {runtime.isValid ? `${runtime.hours} год ${runtime.minutes} хв` : '0 год 0 хв'}
          </div>
        </div>
        <p className="runtime-summary">{summary}</p>
      </div>
    </div>
  );
};