import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Topbar from '@/components/Topbar';
import { Button, Card, ChoiceTile, FilterChip, Glow, Icon, TaskCard, TextField, Toast, type IconName } from '@/components/ui';
import { useTasks } from '@/context/TasksContext';
import { useNow } from '@/lib/useNow';
import { useTaskPlan, type PlannedTask } from '@/lib/useTaskPlan';
import { getPowerState, startOfDay, suggestSlot } from '@/lib/power';
import { formatDuration, formatRange, plural } from '@/lib/format';
import type { TaskTag } from '@/types/task';
import './TasksPage.css';

type Filter = 'all' | TaskTag | 'done';

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: 'Всі' },
  { value: 'light', label: 'Світло' },
  { value: 'internet', label: 'Інтернет' },
  { value: 'none', label: 'Будь-коли' },
  { value: 'done', label: 'Виконані' },
];

const NEEDS: Array<{ value: TaskTag; label: string; icon: IconName }> = [
  { value: 'light', label: 'Світло', icon: 'zap' },
  { value: 'internet', label: 'Інтернет', icon: 'wifi' },
  { value: 'none', label: 'Будь-коли', icon: 'moon' },
];

const DURATIONS = [15, 30, 45, 60, 90];

interface Group {
  key: string;
  start: number;
  title: string;
  note: string;
  tone: 'on' | 'off' | 'muted';
  items: PlannedTask[];
}

function groupTasks(items: PlannedTask[], now: number): Group[] {
  const today = startOfDay(now);
  const map = new Map<string, Group>();
  for (const item of items) {
    const period = item.placement?.period;
    let group: Group;
    if (period) {
      const key = `p-${period.start}`;
      const tomorrow = startOfDay(period.start) > today;
      group = map.get(key) ?? {
        key,
        start: period.start,
        title: `${tomorrow ? 'Завтра ' : ''}${formatRange(period.start, period.end)}`,
        note: period.light ? 'світло є' : 'відключення',
        tone: period.light ? 'on' : 'off',
        items: [],
      };
    } else if (item.task.completed) {
      group = map.get('done') ?? { key: 'done', start: Infinity, title: 'Виконані', note: 'без часу', tone: 'muted', items: [] };
    } else {
      group = map.get('none') ?? {
        key: 'none',
        start: Infinity - 1,
        title: 'Не вміщується',
        note: 'немає вільного вікна до завтра',
        tone: 'muted',
        items: [],
      };
    }
    group.items.push(item);
    map.set(group.key, group);
  }
  return [...map.values()].sort((a, b) => a.start - b.start);
}

function NewTaskPanel({ now, inputRef }: { now: number; inputRef: React.RefObject<HTMLInputElement | null> }) {
  const { tasks, addTask } = useTasks();
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState<TaskTag>('light');
  const [duration, setDuration] = useState(60);
  const [added, setAdded] = useState<string | null>(null);

  const minute = Math.floor(now / 60_000);
  const suggestion = useMemo(
    () => suggestSlot({ durationMinutes: duration, tag, priority: 'medium' }, tasks, minute * 60_000),
    [duration, tag, tasks, minute],
  );

  useEffect(() => {
    if (!added) return;
    const id = window.setTimeout(() => setAdded(null), 2500);
    return () => window.clearTimeout(id);
  }, [added]);

  let hint = 'Немає вільного вікна до кінця завтрашнього дня';
  if (suggestion?.period) {
    const left = suggestion.period.end - suggestion.end;
    if (!suggestion.period.light) hint = 'Під час відключення — світло для цієї справи не потрібне';
    else if (left > 0) hint = `Світло буде ще ${formatDuration(left / 60_000)} після завершення`;
    else hint = 'Завершиться саме перед вимкненням';
  }
  const tomorrow = suggestion && startOfDay(suggestion.start) > startOfDay(now);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) {
      inputRef.current?.focus();
      return;
    }
    addTask({ title: t, durationMinutes: duration, tag, priority: 'medium', autoSchedule: true });
    setTitle('');
    setAdded(t);
    inputRef.current?.focus();
  };

  return (
    <Card className="new-task">
      <Glow size={220} top={-100} right={-80} />
      <h2 className="t-h2">Нова справа</h2>
      <form className="new-task__form" onSubmit={submit} noValidate>
        <TextField
          id="new-task-title"
          label="Назва справи"
          placeholder="Наприклад, випрати речі"
          value={title}
          onChange={setTitle}
          inputRef={inputRef}
          maxLength={80}
        />

        <fieldset className="new-task__group">
          <legend className="t-caps c-muted">Що потрібно</legend>
          <div className="new-task__tiles">
            {NEEDS.map((n) => (
              <ChoiceTile key={n.value} active={tag === n.value} onClick={() => setTag(n.value)}>
                <Icon name={n.icon} size={24} />
                {n.label}
              </ChoiceTile>
            ))}
          </div>
        </fieldset>

        <fieldset className="new-task__group">
          <legend className="t-caps c-muted">Тривалість</legend>
          <div className="new-task__durations">
            {DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                className={`duration-chip${duration === d ? ' is-active' : ''}`}
                aria-pressed={duration === d}
                onClick={() => setDuration(d)}
              >
                {d}хв
              </button>
            ))}
          </div>
        </fieldset>

        <div className="best-time" aria-live="polite">
          <p className="best-time__label t-caps">
            <Icon name="sparkle" size={16} />
            Найкращий час
          </p>
          <p className="best-time__value">
            {suggestion ? `${tomorrow ? 'Завтра ' : ''}${formatRange(suggestion.start, suggestion.end)}` : '—'}
          </p>
          <p className="t-caption c-secondary">{hint}</p>
        </div>

        <Button type="submit" block>
          Додати справу
        </Button>
      </form>
      {added && <Toast message={`«${added}» додано в план`} />}
    </Card>
  );
}

export default function TasksPage() {
  const now = useNow(30_000);
  const plan = useTaskPlan(now);
  const { toggleTaskStatus, deleteTaskWithUndo, lastDeletedTask, undoDelete } = useTasks();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const inputRef = useRef<HTMLInputElement>(null);
  const { on } = getPowerState(now);

  useEffect(() => {
    if (params.get('new')) {
      inputRef.current?.focus();
      params.delete('new');
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  const q = query.trim().toLowerCase();
  const filtered = plan.filter(({ task }) => {
    if (q && !task.title.toLowerCase().includes(q)) return false;
    if (filter === 'all') return true;
    if (filter === 'done') return task.completed;
    return task.tag === filter;
  });
  const groups = groupTasks(filtered, now);

  return (
    <>
      <Topbar
        title="Справи"
        search
        searchValue={query}
        onSearch={setQuery}
        actions={<Button onClick={() => inputRef.current?.focus()}>+ Нова справа</Button>}
      />

      <div className="tasks-columns">
        <section className="tasks-list" aria-label="Список справ">
          <div className="tasks-filters" role="group" aria-label="Фільтр справ">
            {FILTERS.map((f) => (
              <FilterChip key={f.value} active={filter === f.value} onClick={() => setFilter(f.value)}>
                {f.label}
                {f.value === 'all' && filter === 'all' ? ` · ${plan.length}` : ''}
              </FilterChip>
            ))}
          </div>

          {groups.map((g) => (
            <div key={g.key} className="tasks-group">
              <p className="tasks-group__head">
                <i className={`tasks-group__dot is-${g.tone}`} aria-hidden="true" />
                <span className="t-mono">{g.title}</span>
                <span className="t-caption c-secondary">
                  · {g.note} · {g.items.length} {plural(g.items.length, ['справа', 'справи', 'справ'])}
                </span>
              </p>
              {g.items.map(({ task, meta, warning }) => (
                <TaskCard
                  key={task.id}
                  title={task.title}
                  meta={meta}
                  warning={warning}
                  tag={task.tag}
                  done={task.completed}
                  onToggle={() => toggleTaskStatus(task.id)}
                  onDelete={() => deleteTaskWithUndo(task.id)}
                />
              ))}
            </div>
          ))}

          {!groups.length && (
            <Card className="tasks-empty">
              <p className="t-body">{plan.length ? 'Нічого не знайдено' : 'Список порожній'}</p>
              <p className="t-caption c-secondary">
                {plan.length
                  ? 'Спробуй інший фільтр або запит.'
                  : `Додай першу справу праворуч — ${on ? 'поки світло є, ' : ''}ми підберемо для неї вікно.`}
              </p>
            </Card>
          )}
        </section>

        <NewTaskPanel now={now} inputRef={inputRef} />
      </div>

      {lastDeletedTask && (
        <Toast message={`«${lastDeletedTask.title}» видалено`} action={{ label: 'Повернути', onClick: undoDelete }} />
      )}
    </>
  );
}
