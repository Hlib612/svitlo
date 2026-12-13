import { useEffect, useRef } from 'react';
import type { CellStatus } from './power';

const AXIS = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'];

export const CELL_LABEL: Record<CellStatus, string> = {
  on: 'Світло є',
  off: 'Світла немає',
  maybe: 'Світло змінюється',
  none: 'Немає даних',
};

const pad = (n: number) => String(n).padStart(2, '0');

interface Props {
  cells: CellStatus[];
  /** Хвилини доби для лінії «зараз», або null, якщо обраний день не сьогодні */
  nowMinutes: number | null;
}

/** 24 стовпчики (крок 1 година) + лінія поточного часу. На мобільних гортається по горизонталі */
export default function DayStrip({ cells, nowMinutes }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // автоскрол до поточного часу
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || nowMinutes === null) return;
    el.scrollTo({ left: Math.max(0, (el.scrollWidth * nowMinutes) / 1440 - el.clientWidth / 2) });
    // лише при відкритті
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dash-strip-scroll" ref={scrollRef}>
      <div className="dash-strip">
        <div className="dash-bars">
          {cells.map((status, hour) => (
            <div key={hour} className="dash-cell">
              <div
                className={`dash-bar dash-bar--${status}`}
                role="img"
                aria-label={`${pad(hour)}:00–${pad(hour + 1)}:00, ${CELL_LABEL[status]}`}
                title={`${pad(hour)}:00–${pad(hour + 1)}:00 · ${CELL_LABEL[status]}`}
              />
            </div>
          ))}
          {nowMinutes !== null && (
            <div className="dash-now" style={{ left: `${(nowMinutes / 1440) * 100}%` }} title="Зараз">
              <span className="dash-now__time">
                {pad(Math.floor(nowMinutes / 60))}:{pad(nowMinutes % 60)}
              </span>
            </div>
          )}
        </div>
        <div className="dash-axis" aria-hidden="true">
          {AXIS.map((label, i) => (
            <span
              key={label}
              className={i === 0 ? 'is-first' : i === AXIS.length - 1 ? 'is-last' : ''}
              style={{ left: `${(i / (AXIS.length - 1)) * 100}%` }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
