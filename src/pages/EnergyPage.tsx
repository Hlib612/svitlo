import { useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { Button, Card, Glow, Icon, Modal, ProgressBar, TextField, type IconName } from '@/components/ui';
import { useNow } from '@/lib/useNow';
import { getPowerState } from '@/lib/power';
import { formatClock, formatDuration, formatNumber, formatRange, plural } from '@/lib/format';
import { calculateRuntime, getCapacityInWh } from '@/utils/energyCalculation';
import { loadDevices, loadPowerbankConfig, saveDevices, savePowerbankConfig } from '@/utils/energyStorage';
import type { Device } from '@/utils/energyTypes';
import './EnergyPage.css';

const MIN_MAH = 5000;
const MAX_MAH = 50000;
const STEP_MAH = 500;
const EFFICIENCY = 0.85;
/** Середня ємність батареї смартфона, Вт·год */
const PHONE_BATTERY_WH = 15;

function deviceIcon(name: string): IconName {
  const n = name.toLowerCase();
  if (/ноут|laptop|macbook/.test(n)) return 'laptop';
  if (/роут|router|onu|модем|wi-?fi/.test(n)) return 'router';
  if (/ламп|світиль|ліхтар/.test(n)) return 'sparkle';
  return 'zap';
}

const isPhone = (name: string) => /телеф|смартф|phone/i.test(name);

function toMah(capacity: number, unit: 'mAh' | 'Wh'): number {
  const mah = unit === 'Wh' ? (capacity * 1000) / 3.7 : capacity;
  return Math.min(MAX_MAH, Math.max(MIN_MAH, Math.round(mah / STEP_MAH) * STEP_MAH));
}

/** «Смартфон» → «смартфон», але «Wi-Fi роутер» лишаємо як є */
const lower = (name: string) => (/^[А-ЯІЇЄҐ][а-яіїєґ’']/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name);

function nameList(devices: Device[], capitalize = true): string {
  const names = devices.map((d, i) => (i === 0 && capitalize ? d.name : lower(d.name)));
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} і ${names[names.length - 1]}`;
}

export default function EnergyPage() {
  const now = useNow(60_000);
  const [mah, setMah] = useState(() => {
    const cfg = loadPowerbankConfig();
    return toMah(cfg.capacity, cfg.unit);
  });
  const [devices, setDevices] = useState<Device[]>(loadDevices);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPower, setNewPower] = useState('');

  useEffect(() => savePowerbankConfig({ capacity: mah, unit: 'mAh' }), [mah]);
  useEffect(() => saveDevices(devices), [devices]);

  const capacityWh = getCapacityInWh(mah, 'mAh');
  const usableWh = capacityWh * EFFICIENCY;
  const active = devices.filter((d) => d.active);
  const totalPower = active.reduce((s, d) => s + d.power, 0);
  const runtime = calculateRuntime(capacityWh, totalPower, EFFICIENCY);

  const { on, outage, lightWindow } = getPowerState(now);
  const outageMinutes = outage ? (outage.end - Math.max(outage.start, now)) / 60_000 : 0;
  const enough = runtime.isValid && runtime.totalMinutes >= outageMinutes;
  const range = outage ? formatRange(outage.start, outage.end) : '';

  let resultText = 'Увімкни пристрої нижче, щоб порахувати, на скільки вистачить заряду.';
  if (runtime.isValid && outage) {
    resultText = enough
      ? `${nameList(active)} протримаються все відключення ${range}.`
      : `Заряду вистачить приблизно до ${formatClock(Math.max(outage.start, now) + runtime.totalMinutes * 60_000)} — вимкни частину пристроїв.`;
  } else if (runtime.isValid) {
    resultText = `${nameList(active)} працюватимуть від павербанка.`;
  }

  const heavy = [...active].sort((a, b) => b.power - a.power)[0];
  const tip = (() => {
    if (heavy && heavy.power >= 20 && on && outage) {
      const rest = active.filter((d) => d.id !== heavy.id);
      return `${heavy.name} краще заряджати до ${formatClock(outage.start)} — у вікні зі світлом.${
        rest.length ? ` Тоді павербанк піде лише на ${nameList(rest, false)}.` : ''
      }`;
    }
    if (!on && lightWindow) {
      return `Світло повернеться о ${formatClock(lightWindow.start)}. Одразу постав павербанк на зарядку — до наступного вимкнення встигне.`;
    }
    return 'Тримай павербанк зарядженим на 80–100% і не залишай його на морозі — ємність падає.';
  })();

  const addDevice = (e: React.FormEvent) => {
    e.preventDefault();
    const power = Number(newPower.replace(',', '.'));
    const name = newName.trim();
    if (!name || !Number.isFinite(power) || power <= 0) return;
    setDevices((prev) => [...prev, { id: Date.now(), name, power: Math.round(power * 10) / 10, active: true }]);
    setNewName('');
    setNewPower('');
    setAdding(false);
  };

  const pct = (mah - MIN_MAH) / (MAX_MAH - MIN_MAH);

  return (
    <>
      <Topbar title="Енергія" actions={<Button onClick={() => setAdding(true)}>+ Додати пристрій</Button>} />

      <div className="energy-row">
        <Card className="powerbank">
          <Glow size={300} top={-140} left={-80} />
          <label htmlFor="powerbank-capacity" className="t-caps c-muted">
            Павербанк
          </label>
          <p className="powerbank__value">
            <strong>{formatNumber(mah)}</strong>
            <span>мА·год</span>
          </p>
          <p className="t-body c-amber">≈ {Math.round(capacityWh)} Вт·год корисної енергії</p>
          <input
            id="powerbank-capacity"
            className="slider"
            type="range"
            min={MIN_MAH}
            max={MAX_MAH}
            step={STEP_MAH}
            value={mah}
            onChange={(e) => setMah(Number(e.target.value))}
            style={{ '--pct': `${pct * 100}%` } as React.CSSProperties}
            aria-valuetext={`${formatNumber(mah)} міліампер-годин`}
          />
          <div className="powerbank__scale t-mono c-muted" aria-hidden="true">
            <span>5 000</span>
            <span>20 000</span>
            <span>35 000</span>
            <span>50 000</span>
          </div>
        </Card>

        <div className={`energy-result${enough || !outage ? '' : ' is-short'}`} aria-live="polite">
          <span className="energy-result__icon">
            <Icon name={enough || !outage ? 'check' : 'zap'} size={24} strokeWidth={2.5} />
          </span>
          <p className="t-caps">
            {!outage ? 'Час роботи' : enough ? 'Вистачить на відключення' : 'Не вистачить на все відключення'}
          </p>
          <p className="energy-result__value">{runtime.isValid ? formatDuration(runtime.totalMinutes) : '—'}</p>
          <p className="t-body">{resultText}</p>
        </div>
      </div>

      <div className="energy-head">
        <h2 className="t-h2">Пристрої</h2>
        <span className="t-mono c-secondary">Всього {formatNumber(totalPower)} Вт</span>
      </div>

      <div className="devices">
        {devices.map((d) => {
          const solo = calculateRuntime(capacityWh, d.power, EFFICIENCY);
          const phone = isPhone(d.name);
          const charges = Math.floor(usableWh / PHONE_BATTERY_WH);
          const share = outageMinutes > 0 ? solo.totalMinutes / outageMinutes : 1;
          return (
            <div key={d.id} className={`device${d.active ? '' : ' is-off'}`}>
              <button
                type="button"
                className="device__main"
                aria-pressed={d.active}
                title={d.active ? 'Вимкнути з розрахунку' : 'Увімкнути в розрахунок'}
                onClick={() => setDevices((prev) => prev.map((x) => (x.id === d.id ? { ...x, active: !x.active } : x)))}
              >
                <span className="device__top">
                  <span className="device__icon">
                    <Icon name={deviceIcon(d.name)} size={24} />
                  </span>
                  <span className="t-mono device__power">{formatNumber(d.power)} Вт</span>
                </span>
                <span className="t-h2">{d.name}</span>
                <span className="device__runtime">
                  {phone ? `≈ ${charges} ${plural(charges, ['заряд', 'заряди', 'зарядів'])}` : formatDuration(solo.totalMinutes)}
                </span>
                <ProgressBar value={phone ? Math.min(1, charges / 6) : share} height={6} />
                <span className="t-caption c-muted device__state">{d.active ? 'у розрахунку' : 'не враховано'}</span>
              </button>
              <button
                type="button"
                className="device__delete"
                aria-label={`Видалити ${d.name}`}
                onClick={() => setDevices((prev) => prev.filter((x) => x.id !== d.id))}
              >
                <Icon name="trash" size={16} />
              </button>
            </div>
          );
        })}
        <button type="button" className="device device--add" onClick={() => setAdding(true)}>
          <Icon name="plus" size={24} />
          <span className="t-body">Додати пристрій</span>
        </button>
      </div>

      <div className="energy-tip">
        <Icon name="sparkle" size={22} />
        <div>
          <p className="t-caps c-amber">Порада</p>
          <p className="t-body">{tip}</p>
        </div>
      </div>

      <Modal open={adding} title="Новий пристрій" onClose={() => setAdding(false)}>
        <form className="device-form" onSubmit={addDevice}>
          <TextField id="device-name" label="Назва" placeholder="Наприклад, монітор" value={newName} onChange={setNewName} autoFocus maxLength={40} />
          <TextField id="device-power" label="Споживання, Вт" placeholder="25" value={newPower} onChange={setNewPower} type="number" />
          <Button type="submit" block disabled={!newName.trim() || !(Number(newPower) > 0)}>
            Додати
          </Button>
        </form>
      </Modal>
    </>
  );
}
