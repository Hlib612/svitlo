import type { Slot } from './types';
import { STATUS_LABEL, STATUS_SHORT } from './labels';
import { formatTime } from './time';

interface Props {
  slot: Slot;
  hourPx: number;
  variant: 'day' | 'week';
}

/** Часовий слот: «є світло» / «немає світла» / «можливі відключення» */
export default function SlotBlock({ slot, hourPx, variant }: Props) {
  const top = (slot.start / 60) * hourPx + 1;
  const height = ((slot.end - slot.start) / 60) * hourPx - 2;
  const range = `${formatTime(slot.start)}–${formatTime(slot.end)}`;
  const showShortLabel = variant === 'week' && slot.end - slot.start >= 120;

  return (
    <div
      className={`tl-slot tl-slot--${slot.status} tl-slot--${variant}`}
      style={{ top, height }}
      role="img"
      aria-label={`${STATUS_LABEL[slot.status]}, ${range}`}
    >
      {variant === 'day' && (
        <>
          <span className="tl-slot__status">{STATUS_LABEL[slot.status]}</span>
          <span className="tl-slot__time">{range}</span>
        </>
      )}
      {showShortLabel && <span className="tl-slot__status">{STATUS_SHORT[slot.status]}</span>}
    </div>
  );
}
