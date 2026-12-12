import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button, Input, Modal, Select, type SelectOption } from '@/components/ui';
import { demoSlots, demoTasks } from '@/lib/demoSchedule';
import { scheduleTasks, type ResourceTag, type ScheduleTask } from '@/lib/scheduler';

const TASKS_STORAGE_KEY = 'svitlo-tasks';

const PRIORITY_OPTIONS: SelectOption[] = [
  { value: '3', label: 'Високий' },
  { value: '2', label: 'Середній' },
  { value: '1', label: 'Низький' },
];

const RESOURCE_OPTIONS: SelectOption[] = [
  { value: 'light', label: 'Світло' },
  { value: 'internet', label: 'Інтернет' },
  { value: 'none', label: 'Нічого' },
];

function loadTasks(): ScheduleTask[] {
  try {
    const stored = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!stored) return demoTasks;
    const parsed: unknown = JSON.parse(stored);
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (task) =>
          typeof task.id === 'string' &&
          typeof task.title === 'string' &&
          typeof task.durationMinutes === 'number' &&
          typeof task.priority === 'number' &&
          ['light', 'internet', 'none'].includes(task.tag),
      )
    ) {
      return parsed as ScheduleTask[];
    }
  } catch {
    return demoTasks;
  }
  return demoTasks;
}

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

function getPowerState(now: number) {
  const slot = demoSlots.find(
    (item) => Date.parse(item.start) <= now && Date.parse(item.end) > now,
  );
  const next = demoSlots.find((item) => Date.parse(item.start) > now);
  return { on: slot?.light ?? true, next: next ?? demoSlots[0] };
}

export default function HomePage() {
  const [now, setNow] = useState(Date.now);
  const [dayOffset, setDayOffset] = useState(0);
  const [tasks, setTasks] = useState<ScheduleTask[]>(loadTasks);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDuration, setTaskDuration] = useState(30);
  const [taskPriority, setTaskPriority] = useState(2);
  const [taskTag, setTaskTag] = useState<ResourceTag>('light');
  const [allowSplit, setAllowSplit] = useState(false);

  const [permission, setPermission] = useState<NotificationPermission>(() =>
    'Notification' in window ? Notification.permission : 'denied',
  );

  const schedule = useMemo(() => scheduleTasks(demoSlots, tasks, now), [now, tasks]);
  const selectedDate = new Date(now);
  selectedDate.setDate(selectedDate.getDate() + dayOffset);
  const selectedTime = selectedDate.getTime();
  const power = getPowerState(selectedTime);
  const msToChange = Math.max(0, Date.parse(power.next.start) - selectedTime);
  const dayLabel =
    dayOffset === 0
      ? 'СЬОГОДНІ'
      : dayOffset === -1
        ? 'ВЧОРА'
        : dayOffset === 1
          ? 'ЗАВТРА'
          : 'РОЗКЛАД';

  const selectedDaySlots = demoSlots.filter(
    (slot) => new Date(slot.start).toDateString() === selectedDate.toDateString(),
  );

  const syncClock = useCallback(() => setNow(Date.now()), []);

  useEffect(() => {
    const interval = window.setInterval(syncClock, 1000);
    const onVisibility = () => {
      if (!document.hidden) syncClock();
    };
    window.addEventListener('focus', syncClock);
    window.addEventListener('pageshow', syncClock);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncClock);
      window.removeEventListener('pageshow', syncClock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [syncClock]);

  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const reminder = demoSlots.find((slot) => !slot.light && Date.parse(slot.start) - now > 0);
    if (permission !== 'granted' || !reminder) return;
    const fireAt = Date.parse(reminder.start) - 30 * 60_000;
    if (now >= fireAt && now < Date.parse(reminder.start)) {
      const key = `svitlo-reminder:${reminder.id}`;
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, 'sent');
      new Notification('Скоро вимкнуть світло', {
        body: 'До вимкнення залишилося 30 хвилин. Перевірте заряд пристроїв.',
      });
    }
  }, [now, permission]);

  async function enableNotifications() {
    if (!('Notification' in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    syncClock();
  }

  function resetForm() {
    setTaskTitle('');
    setTaskDuration(30);
    setTaskPriority(2);
    setTaskTag('light');
    setAllowSplit(false);
  }

  function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = taskTitle.trim();
    if (!title) return;

    const newTask: ScheduleTask = {
      id: crypto.randomUUID(),
      title,
      durationMinutes: Math.max(5, Math.round(taskDuration)),
      priority: taskPriority,
      tag: taskTag,
      allowSplit,
    };

    setTasks((current) => [...current, newTask]);
    resetForm();
    setShowCreateModal(false);
  }

  function deleteTask(taskId: string) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  }

  const placementById = new Map(schedule.placements.map((item) => [item.taskId, item]));

  return (
    <div className="home-screen">
      <section className="hero-panel" id="timer">
        <div className="hero-topline">
          <span className="brand-mark">ϟ</span>
          <span className="eyebrow">СВІТЛОПЛАН · {dayLabel}</span>
          <span className="live-dot" aria-label="Розклад оновлюється наживо" />
        </div>

        <div className="hero-greeting-row">
          <p className="hero-greeting">
            {new Intl.DateTimeFormat('uk-UA', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            }).format(selectedTime)}
          </p>
          <div className="day-navigation" aria-label="Вибір дня">
            <button
              aria-label="Попередній день"
              disabled={dayOffset <= -7}
              onClick={() => setDayOffset((value) => Math.max(-7, value - 1))}
              type="button"
            >
              &lt;
            </button>
            <button
              aria-label="Наступний день"
              disabled={dayOffset >= 7}
              onClick={() => setDayOffset((value) => Math.min(7, value + 1))}
              type="button"
            >
              &gt;
            </button>
          </div>
        </div>

        <h1>{power.on ? 'Світло є' : 'Світла немає'}</h1>
        <p className="hero-subtitle">
          {power.on ? 'Встигни зробити важливе' : 'Бережи заряд та відпочинь'}
        </p>

        <div className="countdown-card" aria-live="off">
          <div className="countdown-heading">
            <span className="countdown-icon">{power.on ? '◉' : '☼'}</span>
            <span>{power.on ? 'До вимкнення' : 'До увімкнення'}</span>
            <span className="countdown-pulse" />
          </div>
          <div className="countdown-time" aria-label={`${formatTime(msToChange)} до зміни стану`}>
            {formatTime(msToChange)
              .split(':')
              .map((part, i) => (
                <span className="time-part" key={i}>
                  {part}
                  {i < 2 && <i>:</i>}
                </span>
              ))}
          </div>
          <div className="time-labels">
            <span>год</span>
            <span>хв</span>
            <span>сек</span>
          </div>
          <div className="next-slot">
            <span>{power.on ? 'Вимкнення' : 'Увімкнення'}</span>
            <strong>
              {new Date(power.next.start).toLocaleTimeString('uk-UA', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </strong>
          </div>
        </div>

        <div className="power-track">
          <div className="power-track-title">
            <span>Графік на {dayOffset === 0 ? 'сьогодні' : 'обраний день'}</span>
            <span className="track-legends">
              <span className="track-legend">
                <i /> світло є
              </span>
              <span className="track-legend">
                <i className="no-light-indicator" /> світла немає
              </span>
            </span>
          </div>
          <div className="track-bars" aria-label="Графік наявності світла">
            {selectedDaySlots.map((slot) => {
              const start = Date.parse(slot.start);
              const end = Date.parse(slot.end);
              const hours = (end - start) / 3_600_000;
              const label = `${new Date(start).toLocaleTimeString('uk-UA', {
                hour: '2-digit',
                minute: '2-digit',
              })}–${new Date(end).toLocaleTimeString('uk-UA', {
                hour: '2-digit',
                minute: '2-digit',
              })}`;
              return (
                <span
                  className={`track-segment ${slot.light ? 'is-light' : 'is-dark'}`}
                  key={slot.id}
                  style={{ flex: `${hours} 1 0%` }}
                  title={`${label} · ${slot.light ? 'Світло є' : 'Світла немає'}`}
                />
              );
            })}
          </div>
          <div className="track-hours">
            <span>00</span>
            <span>06</span>
            <span>12</span>
            <span>18</span>
            <span>24</span>
          </div>
        </div>
      </section>

      <section className="tasks-section" id="tasks">
        <div className="section-heading">
          <div>
            <p className="eyebrow">РОЗУМНЕ ПЛАНУВАННЯ</p>
            <h2>Твої справи</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Додати справу"
            onClick={() => setShowCreateModal(true)}
          >
            ＋
          </button>
        </div>

        <div className="task-list">
          {tasks.map((task, index) => {
            const placement = placementById.get(task.id);
            const time = placement?.segments[0]?.start;
            return (
              <article className="task-card" key={task.id}>
                <span className={`task-symbol symbol-${index % 3}`}>
                  {['◷', '⌁', '▤'][index % 3]}
                </span>
                <div className="task-info">
                  <strong>{task.title}</strong>
                  <span>
                    {task.durationMinutes} хв ·{' '}
                    {task.tag === 'light'
                      ? 'Потрібне світло'
                      : task.tag === 'internet'
                        ? 'Потрібен інтернет'
                        : 'Без обмежень'}
                  </span>
                </div>
                {placement?.status === 'unscheduled' ? (
                  <span className="attention-chip">Потрібна увага</span>
                ) : (
                  <span className="task-time">
                    {time
                      ? new Date(time).toLocaleTimeString('uk-UA', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </span>
                )}
                <button
                  aria-label={`Видалити справу: ${task.title}`}
                  className="delete-task-button"
                  onClick={() => deleteTask(task.id)}
                  title="Видалити справу"
                  type="button"
                >
                  ×
                </button>
              </article>
            );
          })}
        </div>

        <div className="schedule-note">
          <span>✦</span>
          <p>
            {schedule.placements.some((item) => item.status !== 'scheduled')
              ? 'Деяким справам не вистачило часу — перевір пріоритети.'
              : 'Справи підібрані під графік світла та інтернету.'}
          </p>
        </div>
      </section>

      <button
        className={`notify-button ${permission === 'granted' ? 'enabled' : ''}`}
        onClick={enableNotifications}
        type="button"
      >
        <span className="bell-icon">♧</span>
        <span>
          {permission === 'granted'
            ? 'Нагадування увімкнені'
            : permission === 'denied'
              ? 'Сповіщення вимкнені у браузері'
              : 'Нагадати за 30 хв до вимкнення'}
        </span>
        <span className="button-arrow">{permission === 'granted' ? '✓' : '→'}</span>
      </button>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Нова справа"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Скасувати
            </Button>
            <button type="submit" form="create-task-modal-form" className="create-task-button">
              Додати справу
            </button>
          </>
        }
      >
        <form
          id="create-task-modal-form"
          onSubmit={createTask}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <Input
            id="task-title"
            label="Назва справи"
            autoFocus
            maxLength={80}
            placeholder="Наприклад, підготувати проєкт"
            required
            value={taskTitle}
            onChange={(event) => setTaskTitle(event.target.value)}
          />

          <Input
            id="task-duration"
            label="Тривалість, хв"
            type="number"
            min={5}
            max={1440}
            required
            value={taskDuration}
            onChange={(event) => setTaskDuration(Number(event.target.value))}
          />

          <Select
            id="task-priority"
            label="Пріоритет"
            options={PRIORITY_OPTIONS}
            value={String(taskPriority)}
            onChange={(event) => setTaskPriority(Number(event.target.value))}
          />

          <Select
            id="task-resource"
            label="Потрібно"
            options={RESOURCE_OPTIONS}
            value={taskTag}
            onChange={(event) => setTaskTag(event.target.value as ResourceTag)}
          />

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={allowSplit}
              onChange={(event) => setAllowSplit(event.target.checked)}
            />
            Дозволити поділ на частини
          </label>
        </form>
      </Modal>
    </div>
  );
}
