import React from 'react';
import type { Task } from '../types/task';
import { TAG_META, PRIORITY_LABELS } from '../types/task';
import styles from '../styles/queue.module.scss';

interface TaskCardProps {
  task: Task;
  isEditing?: boolean;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours} год ${mins} хв`;
  if (hours > 0) return `${hours} год`;
  return `${mins} хв`;
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  isEditing = false,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const tagInfo = TAG_META[task.tag];

  return (
    <article
      className={`${styles.card} ${task.completed ? styles.cardCompleted : ''} ${
        isEditing ? styles.cardEditing : ''
      }`}
    >
      <button
        type="button"
        className={`${styles.checkCircle} ${
          task.completed ? styles.checkCircleChecked : ''
        }`}
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed ? 'Позначити як активну' : 'Позначити як виконану'
        }
      >
        {task.completed && <span>✓</span>}
      </button>

      <div className={styles.cardBody} onClick={() => onEdit(task)}>
        <div className={styles.cardTopRow}>
          <h3 className={styles.cardTitle}>{task.title}</h3>
          <span
            className={`${styles.priorityPill} ${styles[`prio_${task.priority}`]}`}
          >
            {PRIORITY_LABELS[task.priority]}
          </span>
        </div>

        <div className={styles.cardSubRow}>
          <span className={styles.durationInfo}>
            ⏱ {formatDuration(task.durationMinutes)}
          </span>
          {task.scheduledTime && (
            <span className={styles.timeInfo}>🕒 {task.scheduledTime}</span>
          )}
        </div>
      </div>

      <div className={styles.cardRight}>
        <span className={`${styles.tagPill} ${styles[`tag_${task.tag}`]}`}>
          <span>{tagInfo.icon}</span>
          <span>{tagInfo.shortLabel}</span>
        </span>

        <div className={styles.cardActions}>
          <button
            type="button"
            className={styles.ghostIconBtn}
            onClick={() => onEdit(task)}
            title="Редагувати"
            aria-label="Редагувати справу"
          >
            ✎
          </button>
          <button
            type="button"
            className={`${styles.ghostIconBtn} ${styles.dangerIconBtn}`}
            onClick={() => onDelete(task.id)}
            title="Видалити"
            aria-label="Видалити справу"
          >
            🗑
          </button>
        </div>
      </div>
    </article>
  );
};