import type { PlacedTask } from './types';
import Icon from './Icon';
import { NEED_ICON, NEED_LABEL } from './labels';
import { formatTime } from './time';

interface Props {
  placed: PlacedTask;
  hourPx: number;
  variant: 'day' | 'week';
  onSelect: (taskId: string) => void;
}

/** Клікабельна картка справи на таймлайні */
export default function TaskBlock({ placed, hourPx, variant, onSelect }: Props) {
  const { task, start, end } = placed;
  const top = (start / 60) * hourPx;
  const height = Math.max(((end - start) / 60) * hourPx, variant === 'day' ? 28 : 18);
  const compact = variant === 'week' || height < 48;
  const classes = [
    'tl-task',
    `tl-task--${variant}`,
    compact ? 'is-compact' : '',
    task.done ? 'is-done' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      style={{ top, height }}
      onClick={() => onSelect(task.id)}
      aria-label={`${task.title}, ${formatTime(start)}–${formatTime(end)}${task.done ? ', виконано' : ''}`}
    >
      <span className="tl-task__check" aria-hidden="true">
        {task.done && <Icon name="check" size={11} />}
      </span>
      <span className="tl-task__body">
        <span className="tl-task__title">{task.title}</span>
        {!compact && (
          <span className="tl-task__meta">
            <Icon name="clock" size={11} /> {formatTime(start)} · {task.durationMin} хв
          </span>
        )}
      </span>
      {variant === 'day' && (
        <span className="tl-task__need">
          <Icon name={NEED_ICON[task.need]} size={11} />
          <span className="tl-task__need-label">{NEED_LABEL[task.need]}</span>
        </span>
      )}
    </button>
  );
}
