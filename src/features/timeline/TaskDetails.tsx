import { useEffect } from 'react';
import type { PlacedTask } from './types';
import Icon from './Icon';
import { NEED_ICON, NEED_LABEL } from './labels';
import { formatTime } from './time';

interface Props {
  placed: PlacedTask;
  onToggleDone: (taskId: string) => void;
  onClose: () => void;
}

/** Деталі справи + позначка виконання */
export default function TaskDetails({ placed, onToggleDone, onClose }: Props) {
  const { task, start, end } = placed;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="tl-modal" onClick={onClose}>
      <div
        className="tl-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tl-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="tl-modal__close" onClick={onClose} aria-label="Закрити">
          <Icon name="close" size={16} />
        </button>
        <h2 id="tl-modal-title" className="tl-modal__title">
          {task.title}
        </h2>
        <ul className="tl-modal__list">
          <li>
            <Icon name="clock" size={14} /> {formatTime(start)}–{formatTime(end)} · {task.durationMin} хв
          </li>
          <li>
            <Icon name={NEED_ICON[task.need]} size={14} /> Потрібно: {NEED_LABEL[task.need]}
          </li>
          <li>
            <Icon name="check" size={14} /> {task.done ? 'Виконано' : 'Ще не виконано'}
          </li>
        </ul>
        <button type="button" className="tl-btn" onClick={() => onToggleDone(task.id)}>
          {task.done ? 'Повернути в план' : 'Позначити виконаним'}
        </button>
      </div>
    </div>
  );
}
