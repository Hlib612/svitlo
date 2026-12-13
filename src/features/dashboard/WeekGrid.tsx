import type { CellStatus } from './power';
import { CELL_LABEL } from './DayStrip';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const AXIS = ['00:00', '06:00', '12:00', '18:00', '24:00'];

export interface WeekDay {
  date: Date;
  cells: CellStatus[];
  isToday: boolean;
  /** Чи можна відкрити цей день у денному вигляді */
  canOpen: boolean;
}

interface Props {
  days: WeekDay[];
  nowMinutes: number;
  onOpenDay: (date: Date) => void;
}

/** Сітка 7 днів × 24 години. На мобільних гортається по горизонталі */
export default function WeekGrid({ days, nowMinutes, onOpenDay }: Props) {
  return (
    <div className="dash-strip-scroll">
      <div className="dash-week">
        {days.map((day, index) => (
          <div key={day.date.toDateString()} className={`dash-week__row${day.isToday ? ' is-today' : ''}`}>
            <button
              type="button"
              className="dash-week__label"
              disabled={!day.canOpen}
              onClick={() => onOpenDay(day.date)}
              aria-label={`Відкрити ${WEEKDAYS[index]}, ${day.date.getDate()}`}
            >
              <span>{WEEKDAYS[index]}</span>
              <b>{day.date.getDate()}</b>
            </button>
            <div className="dash-week__bars">
              {day.cells.map((status, hour) => (
                <div key={hour} className="dash-cell">
                  <div
                    className={`dash-bar dash-bar--${status}`}
                    role="img"
                    aria-label={`${WEEKDAYS[index]} ${String(hour).padStart(2, '0')}:00, ${CELL_LABEL[status]}`}
                  />
                </div>
              ))}
              {day.isToday && <div className="dash-now" style={{ left: `${(nowMinutes / 1440) * 100}%` }} />}
            </div>
          </div>
        ))}
        <div className="dash-axis dash-axis--week" aria-hidden="true">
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
