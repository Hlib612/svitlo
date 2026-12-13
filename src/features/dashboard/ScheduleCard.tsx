import { useMemo, useState } from 'react';
import { hourCells, startOfDay, type PowerSlot } from './power';
import { ChevronIcon } from './icons';
import DayStrip from './DayStrip';
import WeekGrid, { type WeekDay } from './WeekGrid';

type Mode = 'day' | 'week';
const MAX_OFFSET = 7;

interface Props {
  slots: PowerSlot[];
  now: number;
  dayOffset: number;
  onDayOffsetChange: (offset: number) => void;
}

function titleFor(offset: number, date: Date): string {
  if (offset === 0) return 'Графік на сьогодні';
  if (offset === -1) return 'Графік на вчора';
  if (offset === 1) return 'Графік на завтра';
  return `Графік на ${date.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}`;
}

/** Блок «Графік на сьогодні»: перемикач День / Тиждень */
export default function ScheduleCard({ slots, now, dayOffset, onDayOffsetChange }: Props) {
  const [mode, setMode] = useState<Mode>('day');

  const todayStart = startOfDay(now);
  const selected = new Date(todayStart);
  selected.setDate(selected.getDate() + dayOffset);
  const selectedStart = selected.getTime();

  const dayCells = useMemo(() => hourCells(slots, selectedStart), [slots, selectedStart]);

  const weekDays: WeekDay[] = useMemo(() => {
    const monday = new Date(selectedStart);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const offset = Math.round((date.getTime() - todayStart) / 86_400_000);
      return {
        date,
        cells: hourCells(slots, date.getTime()),
        isToday: offset === 0,
        canOpen: Math.abs(offset) <= MAX_OFFSET,
      };
    });
  }, [slots, selectedStart, todayStart]);

  const nowMinutes = Math.floor((now - todayStart) / 60_000);
  const hasData = dayCells.some((status) => status !== 'none');
  const hasPartial = (mode === 'day' ? dayCells : weekDays.flatMap((d) => d.cells)).includes('maybe');

  const openDay = (date: Date) => {
    onDayOffsetChange(Math.round((date.getTime() - todayStart) / 86_400_000));
    setMode('day');
  };

  return (
    <section className="dash-card" aria-label="Графік відключень">
      <header className="dash-card__head">
        <h2 className="dash-card__title">{mode === 'day' ? titleFor(dayOffset, selected) : 'Графік на тиждень'}</h2>
        <div className="dash-card__controls">
          {mode === 'day' && (
            <div className="dash-daynav" role="group" aria-label="Вибір дня">
              <button
                type="button"
                aria-label="Попередній день"
                disabled={dayOffset <= -MAX_OFFSET}
                onClick={() => onDayOffsetChange(Math.max(-MAX_OFFSET, dayOffset - 1))}
              >
                <ChevronIcon dir="left" />
              </button>
              <button
                type="button"
                aria-label="Наступний день"
                disabled={dayOffset >= MAX_OFFSET}
                onClick={() => onDayOffsetChange(Math.min(MAX_OFFSET, dayOffset + 1))}
              >
                <ChevronIcon dir="right" />
              </button>
            </div>
          )}
          <div className="dash-toggle" role="group" aria-label="Режим перегляду">
            <button
              type="button"
              className={mode === 'day' ? 'is-active' : ''}
              aria-pressed={mode === 'day'}
              onClick={() => setMode('day')}
            >
              День
            </button>
            <button
              type="button"
              className={mode === 'week' ? 'is-active' : ''}
              aria-pressed={mode === 'week'}
              onClick={() => setMode('week')}
            >
              Тиждень
            </button>
          </div>
        </div>
      </header>

      {mode === 'day' ? (
        hasData ? (
          <DayStrip cells={dayCells} nowMinutes={dayOffset === 0 ? nowMinutes : null} />
        ) : (
          <div className="dash-empty" role="status">
            <p className="dash-empty__title">Графіка на цей день немає</p>
            <p className="dash-empty__hint">Обери інший день або спробуй пізніше.</p>
          </div>
        )
      ) : (
        <WeekGrid days={weekDays} nowMinutes={nowMinutes} onOpenDay={openDay} />
      )}

      <ul className="dash-legend">
        <li><span className="dash-legend__dot dash-bar--on" />Світло</li>
        <li><span className="dash-legend__dot dash-bar--off" />Немає</li>
        {hasPartial && <li><span className="dash-legend__dot dash-bar--maybe" />Змінюється</li>}
      </ul>
    </section>
  );
}
