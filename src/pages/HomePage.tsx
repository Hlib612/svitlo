import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Modal, Select, type SelectOption } from '@/components/ui';
import { demoSlots } from '@/lib/demoSchedule';
import type { ResourceTag } from '@/lib/scheduler';
import '@/features/dashboard/dashboard.css';
import ScheduleCard from '@/features/dashboard/ScheduleCard';
import { BellIcon, PinIcon, PlusIcon } from '@/features/dashboard/icons';
import { QUEUE_LABEL } from '@/features/dashboard/config';
import {
  formatClock,
  formatRange,
  getPowerInfo,
  lightMinutesInDay,
  slotAfter,
  startOfDay,
} from '@/features/dashboard/power';

const CHECKLIST_STORAGE_KEY = 'svitlo-prepare-checklist';

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'powerbank', label: 'Зарядити павербанк', done: true },
  { id: 'water', label: 'Набрати воду', done: true },
  { id: 'phone', label: 'Зарядити телефон', done: true },
  { id: 'offline', label: 'Завантажити офлайн', done: false },
  { id: 'flashlight', label: 'Підготувати ліхтарик', done: false },
];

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

function loadChecklist(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_CHECKLIST;
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (item) =>
          typeof item.id === 'string' &&
          typeof item.label === 'string' &&
          typeof item.done === 'boolean',
      )
    ) {
      return parsed;
    }
  } catch {
    return DEFAULT_CHECKLIST;
  }
  return DEFAULT_CHECKLIST;
}

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export default function HomePage() {
  const [now, setNow] = useState(Date.now);
  const [dayOffset, setDayOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>(loadChecklist);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDuration, setTaskDuration] = useState(30);
  const [taskPriority, setTaskPriority] = useState(2);
  const [taskTag, setTaskTag] = useState<ResourceTag>('light');
  const [allowSplit, setAllowSplit] = useState(false);

  const [permission, setPermission] = useState<NotificationPermission>(() =>
    'Notification' in window ? Notification.permission : 'denied',
  );

  const selectedDate = new Date(now);
  selectedDate.setDate(selectedDate.getDate() + dayOffset);
  const selectedTime = selectedDate.getTime();
  const power = getPowerInfo(demoSlots, selectedTime);
  const msToChange = power.next ? Math.max(0, Date.parse(power.next.start) - selectedTime) : 0;

  // Прогрес поточного стану (від початку слота до його зміни)
  const windowStart = power.current ? Date.parse(power.current.start) : selectedTime;
  const windowEnd = power.next ? Date.parse(power.next.start) : windowStart;
  const progress =
    windowEnd > windowStart
      ? Math.min(1, Math.max(0, (selectedTime - windowStart) / (windowEnd - windowStart)))
      : 0;

  const outage = power.on ? slotAfter(demoSlots, selectedTime, false) : power.current;
  const heroNote = power.on
    ? outage
      ? `Без світла ${formatRange(outage)}`
      : 'Відключень не заплановано'
    : power.next
      ? `Світло з’явиться о ${formatClock(Date.parse(power.next.start))}`
      : '';

  const dayLabel =
    dayOffset === 0 ? 'Сьогодні' : dayOffset === -1 ? 'Вчора' : dayOffset === 1 ? 'Завтра' : 'Обраний день';
  const lightHours = Math.round(lightMinutesInDay(demoSlots, startOfDay(selectedTime)) / 60);
  const completedChecklistCount = checklist.filter((item) => item.done).length;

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
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklist));
  }, [checklist]);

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

  function toggleChecklistItem(id: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  }

  function resetForm() {
    setTaskTitle('');
    setTaskDuration(30);
    setTaskPriority(2);
    setTaskTag('light');
    setAllowSplit(false);
  }

  function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetForm();
    setShowCreateModal(false);
  }

  const notifyLabel =
    permission === 'granted'
      ? 'Нагадування увімкнені'
      : permission === 'denied'
        ? 'Сповіщення вимкнені у браузері'
        : 'Нагадати за 30 хв до вимкнення';

  return (
    <div className="dash">
      {/* Верхня шапка */}
      <header className="dash-head">
        <div>
          <p className="dash-head__meta">
            <PinIcon />
            {capitalize(
              new Intl.DateTimeFormat('uk-UA', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              }).format(selectedTime),
            )}{' '}
            · Черга {QUEUE_LABEL}
          </p>
          <h1 className="dash-head__title">Добрий день</h1>
        </div>

        <div className="dash-head__actions">
          <label className="dash-search" aria-label="Пошук справ">
            <span className="dash-search__icon" aria-hidden="true">
              ✦
            </span>
            <input
              type="search"
              placeholder="Пошук справ..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>

          <button
            type="button"
            className={`dash-icon-btn${permission === 'granted' ? ' is-on' : ''}`}
            aria-label={notifyLabel}
            title={notifyLabel}
            disabled={permission === 'denied'}
            onClick={enableNotifications}
          >
            <BellIcon />
            {permission === 'granted' && <i className="dash-icon-btn__dot" />}
          </button>

          <button type="button" className="dash-primary" onClick={() => setShowCreateModal(true)}>
            <PlusIcon size={14} /> Нова справа
          </button>
        </div>
      </header>

      {/* Верхній ряд: Таймер + Сьогодні */}
      <div className="dash-top">
        <section className="dash-hero" id="timer">
          <span className={`dash-chip ${power.on ? 'is-on' : 'is-off'}`}>
            <i />
            {power.on ? 'Світло є' : 'Світла немає'}
          </span>
          <p className="dash-hero__label">{power.on ? 'Вимкнення через' : 'Увімкнення через'}</p>
          <div className="dash-hero__row">
            <div className="dash-timer" aria-label={`${formatTime(msToChange)} до зміни стану`}>
              {formatTime(msToChange)}
            </div>
            {heroNote && <p className="dash-hero__note">{heroNote}</p>}
          </div>
          <div
            className="dash-progress"
            role="progressbar"
            aria-label="Скільки минуло до зміни стану"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <span style={{ width: `${progress * 100}%` }} />
          </div>
        </section>

        <aside className="dash-stats" aria-label={dayLabel}>
          <h2 className="dash-stats__title">{dayLabel}</h2>
          <dl>
            <div>
              <dt>зі світлом</dt>
              <dd className="is-amber">{lightHours} год</dd>
            </div>
            <div>
              <dt>у плані</dt>
              <dd>0 справ</dd>
            </div>
            <div>
              <dt>виконано</dt>
              <dd className="is-green">0 / 0</dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* Середній ряд: Графік */}
      <ScheduleCard
        slots={demoSlots}
        now={now}
        dayOffset={dayOffset}
        onDayOffsetChange={setDayOffset}
      />

      {/* Нижній ряд: Встигни до вимкнення (порожнє місце під таски) + Підготуйся */}
      <div className="dash-bottom">
        <section className="dash-tasks-col" aria-label="Встигни до вимкнення">
          <div className="dash-tasks-col__head">
            <h2 className="dash-tasks-col__title">Встигни до вимкнення</h2>
            <Link to="/queue" className="dash-tasks-col__link">
              Усі справи →
            </Link>
          </div>

          {/* Порожній слот для підключення тасків */}
          <div className="dash-tasks-slot" data-tasks-slot="empty" data-search={searchQuery} />
        </section>

        <aside className="dash-checklist" aria-label="Підготуйся">
          <div className="dash-checklist__head">
            <h2 className="dash-checklist__title">Підготуйся</h2>
            <span className="dash-checklist__count">
              <b>{completedChecklistCount}</b> / {checklist.length}
            </span>
          </div>

          <ul className="dash-checklist__list">
            {checklist.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  className={`dash-check-item${item.done ? ' is-done' : ''}`}
                  onClick={() => toggleChecklistItem(item.id)}
                >
                  <span className="dash-check-item__box" aria-hidden="true">
                    {item.done ? '✓' : ''}
                  </span>
                  <span className="dash-check-item__label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Модальне вікно «Нова справа» */}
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
          onSubmit={handleCreateTask}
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