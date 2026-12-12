import React, { useState, useEffect } from 'react';
import type { Task, TaskTag, TaskPriority, TaskFormInput } from '../types/task';
import { TAG_META, PRIORITY_LABELS } from '../types/task';
import styles from '../styles/queue.module.scss';

interface TaskFormPanelProps {
  editingTask: Task | null;
  onCancelEdit: () => void;
  onSave: (data: TaskFormInput) => void;
}

const PRESET_MINUTES = [15, 30, 45, 60, 90];

export const TaskFormPanel: React.FC<TaskFormPanelProps> = ({
  editingTask,
  onCancelEdit,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [durationValue, setDurationValue] = useState<string>('60');
  const [durationUnit, setDurationUnit] = useState<'minutes' | 'hours'>('minutes');
  const [tag, setTag] = useState<TaskTag>('light');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [scheduledTime, setScheduledTime] = useState('14:00');
  const [autoSchedule, setAutoSchedule] = useState(true);
  const [errors, setErrors] = useState<{ title?: string; duration?: string }>({});

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      if (
        editingTask.durationMinutes % 60 === 0 &&
        editingTask.durationMinutes >= 60
      ) {
        setDurationValue(String(editingTask.durationMinutes / 60));
        setDurationUnit('hours');
      } else {
        setDurationValue(String(editingTask.durationMinutes));
        setDurationUnit('minutes');
      }
      setTag(editingTask.tag);
      setPriority(editingTask.priority);
      setScheduledTime(editingTask.scheduledTime || '');
      setAutoSchedule(Boolean(editingTask.autoSchedule));
    } else {
      setTitle('');
      setDurationValue('60');
      setDurationUnit('minutes');
      setTag('light');
      setPriority('medium');
      setScheduledTime('14:00');
      setAutoSchedule(true);
    }
    setErrors({});
  }, [editingTask]);

  const validate = (): boolean => {
    const nextErrors: { title?: string; duration?: string } = {};

    if (!title.trim()) {
      nextErrors.title = 'Введіть назву справи';
    }

    const num = Number(durationValue);
    if (!durationValue || Number.isNaN(num) || num <= 0) {
      nextErrors.duration = 'Тривалість має бути більшою за 0';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const num = Number(durationValue);
    const durationMinutes =
      durationUnit === 'hours' ? Math.round(num * 60) : Math.round(num);

    onSave({
      title: title.trim(),
      durationMinutes,
      tag,
      priority,
      scheduledTime: scheduledTime.trim() || undefined,
      autoSchedule,
    });

    if (!editingTask) {
      setTitle('');
      setErrors({});
    }
  };

  const currentMinutes =
    durationUnit === 'hours'
      ? Math.round((Number(durationValue) || 0) * 60)
      : Math.round(Number(durationValue) || 0);

  return (
    <div className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <h2>{editingTask ? 'Редагування справи' : 'Нова справа'}</h2>
        {editingTask && (
          <button
            type="button"
            className={styles.cancelEditBtn}
            onClick={onCancelEdit}
          >
            Скасувати
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className={styles.sheetForm} noValidate>
        <div className={styles.group}>
          <label className={styles.upperLabel} htmlFor="desktop-task-title">
            НАЗВА СПРАВИ
          </label>
          <input
            id="desktop-task-title"
            type="text"
            placeholder="Наприклад: Випрати речі"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            className={`${styles.darkInput} ${errors.title ? styles.hasError : ''}`}
          />
          {errors.title && <span className={styles.errMsg}>{errors.title}</span>}
        </div>

        <div className={styles.group}>
          <span className={styles.upperLabel}>ЩО ПОТРІБНО</span>
          <div className={styles.needGrid}>
            {(['light', 'internet', 'none'] as TaskTag[]).map((item) => {
              const active = tag === item;
              return (
                <button
                  key={item}
                  type="button"
                  className={`${styles.needTile} ${
                    active ? styles.needTileActive : ''
                  }`}
                  onClick={() => setTag(item)}
                >
                  <span className={styles.needIcon}>{TAG_META[item].icon}</span>
                  <span>{TAG_META[item].shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.group}>
          <div className={styles.labelRow}>
            <label className={styles.upperLabel} htmlFor="desktop-task-duration">
              ТРИВАЛІСТЬ
            </label>
            <div className={styles.customDurationInline}>
              <input
                id="desktop-task-duration"
                type="number"
                min="1"
                step="any"
                value={durationValue}
                onChange={(e) => {
                  setDurationValue(e.target.value);
                  if (errors.duration) {
                    setErrors((prev) => ({ ...prev, duration: undefined }));
                  }
                }}
                className={`${styles.miniInput} ${
                  errors.duration ? styles.hasError : ''
                }`}
              />
              <select
                value={durationUnit}
                onChange={(e) =>
                  setDurationUnit(e.target.value as 'minutes' | 'hours')
                }
                className={styles.miniSelect}
                aria-label="Одиниці тривалості"
              >
                <option value="minutes">хв</option>
                <option value="hours">год</option>
              </select>
            </div>
          </div>

          <div className={styles.presetRow}>
            {PRESET_MINUTES.map((mins) => {
              const isSelected =
                durationUnit === 'minutes' && Number(durationValue) === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  className={`${styles.presetPill} ${
                    isSelected ? styles.presetPillActive : ''
                  }`}
                  onClick={() => {
                    setDurationUnit('minutes');
                    setDurationValue(String(mins));
                    setErrors((prev) => ({ ...prev, duration: undefined }));
                  }}
                >
                  {mins}хв
                </button>
              );
            })}
          </div>
          {errors.duration && <span className={styles.errMsg}>{errors.duration}</span>}
        </div>

        <div className={styles.group}>
          <span className={styles.upperLabel}>ПРІОРИТЕТ</span>
          <div className={styles.priorityRow}>
            {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`${styles.presetPill} ${
                  priority === p ? styles.presetPillActive : ''
                }`}
                onClick={() => setPriority(p)}
              >
                {PRIORITY_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.autoBox}>
          <div>
            <div className={styles.autoTitle}>Розкласти автоматично</div>
            <div className={styles.autoDesc}>Підберемо вікно, коли є світло</div>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={autoSchedule}
              onChange={(e) => setAutoSchedule(e.target.checked)}
            />
            <span className={styles.slider} />
          </label>
        </div>

        {!autoSchedule ? (
          <div className={styles.group}>
            <label className={styles.upperLabel} htmlFor="desktop-task-time">
              ЗАПЛАНОВАНИЙ ЧАС
            </label>
            <input
              id="desktop-task-time"
              type="text"
              placeholder="Наприклад: 14:00 – 15:00"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className={styles.darkInput}
            />
          </div>
        ) : (
          <div className={styles.bestTimeCard}>
            <div className={styles.bestTimeLabel}>✦ НАЙКРАЩИЙ ЧАС</div>
            <div className={styles.bestTimeValue}>
              {scheduledTime || '12:00 – 13:00'}
            </div>
            <div className={styles.bestTimeSub}>
              Для тривалості{' '}
              {currentMinutes > 0 ? `${currentMinutes} хв` : 'задачі'}
            </div>
          </div>
        )}

        <button type="submit" className={styles.goldSubmitBtn}>
          {editingTask ? 'Зберегти зміни' : 'Додати справу'}
        </button>
      </form>
    </div>
  );
};