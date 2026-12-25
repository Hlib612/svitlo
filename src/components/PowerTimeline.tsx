import { addDays, getHourStatuses, HOUR, startOfDay } from '@/lib/power';
import { formatDayLabel, formatWeekdayShort } from '@/lib/format';
import './PowerTimeline.css';

const STATUS_LABEL = {
  on: 'світло є',
  off: 'світла немає',
  maybe: 'можливе відключення',
  none: 'немає даних',
} as const;

const LABEL_HOURS = [0, 4, 8, 12, 16, 20, 24];

/** Figma: Timeline — 24 стовпчики Timeline/Hour + лінія «зараз» */
export function DayTimeline({ now, height = 64 }: { now: number; height?: number }) {
  const day = startOfDay(now);
  const statuses = getHourStatuses(day);
  const nowPct = ((now - day) / (24 * HOUR)) * 100;

  return (
    <div className="timeline">
      <div className="timeline__hours" style={{ height }} role="img" aria-label={`Графік світла: ${formatDayLabel(day)}`}>
        {statuses.map((s, h) => (
          <span
            key={h}
            className={`hour hour--${s}`}
            title={`${String(h).padStart(2, '0')}:00 — ${STATUS_LABEL[s]}`}
          />
        ))}
        <span className="timeline__now" style={{ left: `${nowPct}%` }} aria-hidden="true" />
      </div>
      <div className="timeline__labels t-mono c-muted" aria-hidden="true">
        {LABEL_HOURS.map((h) => (
          <span key={h}>{String(h).padStart(2, '0')}:00</span>
        ))}
      </div>
    </div>
  );
}

/** Тиждень: 7 рядків по 24 години, починаючи з понеділка */
export function WeekTimeline({ now }: { now: number }) {
  const today = startOfDay(now);
  const weekday = (new Date(today).getDay() + 6) % 7; // 0 = понеділок
  const monday = addDays(today, -weekday);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  return (
    <div className="week">
      {days.map((day) => {
        const isToday = day === today;
        return (
          <div key={day} className={`week__row${isToday ? ' is-today' : ''}`}>
            <span className="week__day t-caption" title={formatDayLabel(day)}>
              {formatWeekdayShort(day)}
              <span className="c-muted"> {new Date(day).getDate()}</span>
            </span>
            <div className="week__hours" role="img" aria-label={`Графік світла: ${formatDayLabel(day)}`}>
              {getHourStatuses(day).map((s, h) => (
                <span key={h} className={`hour hour--${s}`} title={`${String(h).padStart(2, '0')}:00 — ${STATUS_LABEL[s]}`} />
              ))}
              {isToday && (
                <span className="timeline__now" style={{ left: `${((now - day) / (24 * HOUR)) * 100}%` }} aria-hidden="true" />
              )}
            </div>
          </div>
        );
      })}
      <div className="week__labels t-mono c-muted" aria-hidden="true">
        <span />
        <div>
          {LABEL_HOURS.map((h) => (
            <span key={h}>{String(h).padStart(2, '0')}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TimelineLegend() {
  return (
    <div className="legend t-caption c-secondary">
      <span>
        <i className="hour--on" /> Світло
      </span>
      <span>
        <i className="hour--off" /> Немає
      </span>
      <span>
        <i className="hour--maybe" /> Можливо
      </span>
    </div>
  );
}
