import { formatTime } from './time';

interface Props {
  minutes: number;
  hourPx: number;
  showLabel?: boolean;
}

/** Лінія поточного часу */
export default function NowLine({ minutes, hourPx, showLabel = false }: Props) {
  return (
    <div
      className="tl-now"
      style={{ top: (minutes / 60) * hourPx }}
      role="presentation"
      title={`Зараз ${formatTime(minutes)}`}
    >
      {showLabel && <span className="tl-now__time">{formatTime(minutes)}</span>}
    </div>
  );
}
