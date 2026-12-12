import type { CSSProperties } from 'react';
import type { DaySchedule, Placement } from './types';
import { HOURS, WEEK_HOUR_PX } from './constants';
import { WEEKDAYS_SHORT, isSameDay, minutesOfDay, pad, toKey } from './time';
import SlotBlock from './SlotBlock';
import TaskBlock from './TaskBlock';
import NowLine from './NowLine';

interface Props {
  week: DaySchedule[];
  placements: Map<string, Placement>;
  now: Date;
  onSelect: (taskId: string) => void;
}

/** Сітка 7 днів. На мобільних гортається по горизонталі */
export default function WeekView({ week, placements, now, onSelect }: Props) {
  const gridStyle = { '--hour': `${WEEK_HOUR_PX}px` } as CSSProperties;
  const colHeight = 24 * WEEK_HOUR_PX;

  return (
    <div className="tlw-scroll">
      <div className="tlw-grid" style={gridStyle}>
        <div className="tlw-corner" />
        {week.map((day, index) => {
          const today = isSameDay(day.date, now);
          return (
            <div key={toKey(day.date)} className={`tlw-head${today ? ' is-today' : ''}`}>
              <span>{WEEKDAYS_SHORT[index]}</span>
              <b>{day.date.getDate()}</b>
            </div>
          );
        })}

        <div className="tlw-hours" style={{ height: colHeight }}>
          {HOURS.map((hour) => (
            <span key={hour} style={{ top: hour * WEEK_HOUR_PX }}>
              {pad(hour)}
            </span>
          ))}
        </div>

        {week.map((day) => {
          const key = toKey(day.date);
          const placement = placements.get(key);
          return (
            <div key={key} className="tlw-col" style={{ height: colHeight }}>
              {day.slots.map((slot) => (
                <SlotBlock key={slot.start} slot={slot} hourPx={WEEK_HOUR_PX} variant="week" />
              ))}
              {placement?.placed.map((placed) => (
                <TaskBlock
                  key={placed.task.id}
                  placed={placed}
                  hourPx={WEEK_HOUR_PX}
                  variant="week"
                  onSelect={onSelect}
                />
              ))}
              {isSameDay(day.date, now) && (
                <NowLine minutes={minutesOfDay(now)} hourPx={WEEK_HOUR_PX} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
