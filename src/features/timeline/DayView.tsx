import { useCallback, useEffect, useRef } from 'react';
import type { DaySchedule, Placement } from './types';
import { DAY_HOUR_PX, HOURS } from './constants';
import { minutesOfDay, pad } from './time';
import SlotBlock from './SlotBlock';
import TaskBlock from './TaskBlock';
import NowLine from './NowLine';
import EmptyState from './EmptyState';

interface Props {
  day: DaySchedule;
  placement: Placement;
  now: Date;
  onSelect: (taskId: string) => void;
}

export default function DayView({ day, placement, now, onSelect }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToNow = useCallback((smooth: boolean) => {
    const el = scrollRef.current;
    if (!el) return;
    const nowTop = (minutesOfDay(new Date()) / 60) * DAY_HOUR_PX;
    el.scrollTo({
      top: Math.max(0, nowTop - el.clientHeight / 3),
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  // Автоскрол до поточного часу при відкритті денного вигляду
  useEffect(() => {
    scrollToNow(false);
  }, [scrollToNow]);

  if (day.slots.length === 0) {
    return (
      <EmptyState
        title="Графіка на сьогодні немає"
        hint="Перевір, чи обрана твоя черга в налаштуваннях, і спробуй оновити пізніше."
      />
    );
  }

  return (
    <div>
      {placement.placed.length === 0 && placement.unplaced.length === 0 && (
        <p className="tl-note">
          На сьогодні справ немає. Додай справу — вона сама стане у вікно зі світлом чи інтернетом.
        </p>
      )}
      {placement.unplaced.length > 0 && (
        <p className="tl-note tl-note--warn">
          Не вмістилось у графік: {placement.unplaced.map((t) => t.title).join(', ')}
        </p>
      )}

      <div className="tl-toolbar">
        <button type="button" className="tl-link-btn" onClick={() => scrollToNow(true)}>
          До поточного часу
        </button>
      </div>

      <div className="tl-scroll" ref={scrollRef}>
        <div className="tl-track" style={{ height: 24 * DAY_HOUR_PX }}>
          {HOURS.map((hour) => (
            <div key={hour} className="tl-hour" style={{ top: hour * DAY_HOUR_PX }}>
              <span>{pad(hour)}:00</span>
            </div>
          ))}

          <div className="tl-lane">
            {day.slots.map((slot) => (
              <SlotBlock key={slot.start} slot={slot} hourPx={DAY_HOUR_PX} variant="day" />
            ))}
            {placement.placed.map((placed) => (
              <TaskBlock
                key={placed.task.id}
                placed={placed}
                hourPx={DAY_HOUR_PX}
                variant="day"
                onSelect={onSelect}
              />
            ))}
          </div>

          <NowLine minutes={minutesOfDay(now)} hourPx={DAY_HOUR_PX} showLabel />
        </div>
      </div>
    </div>
  );
}
