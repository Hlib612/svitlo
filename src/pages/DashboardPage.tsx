import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Topbar from '@/components/Topbar';
import { DayTimeline, WeekTimeline } from '@/components/PowerTimeline';
import { Button, Card, ChecklistItem, Glow, ProgressBar, Segmented, StatusChip, TaskCard } from '@/components/ui';
import { useTasks } from '@/context/TasksContext';
import { useChecklist } from '@/lib/checklist';
import { useSettings } from '@/lib/settings';
import { useNow } from '@/lib/useNow';
import { useTaskPlan } from '@/lib/useTaskPlan';
import { getPowerState, lightMinutes, startOfDay } from '@/lib/power';
import { formatCountdown, formatDuration, formatRange, greeting, plural } from '@/lib/format';
import './DashboardPage.css';

function TimerCard({ now }: { now: number }) {
  const { on, outage, lightWindow, changeAt, progress } = getPowerState(now);
  const label = on ? 'Вимкнення через' : 'Світло буде через';
  const sub = on
    ? outage && `Без світла ${formatRange(outage.start, outage.end)}`
    : lightWindow && `Світло ${formatRange(lightWindow.start, lightWindow.end)}`;

  return (
    <Card strong className="dash-timer">
      <Glow size={380} top={-160} right={-104} />
      <StatusChip on={on} />
      <p className="t-caps c-muted">{label}</p>
      <div className="dash-timer__row">
        <span className="dash-timer__value" role="timer" aria-live="off">
          {changeAt ? formatCountdown(changeAt - now) : '—'}
        </span>
        {sub && <span className="t-body c-secondary">{sub}</span>}
      </div>
      <ProgressBar value={progress} label="Минуло від поточного періоду" />
    </Card>
  );
}

function TodayStats({ now }: { now: number }) {
  const plan = useTaskPlan(now);
  const today = startOfDay(now);
  const todays = plan.filter((p) => !p.placement || startOfDay(p.placement.start) === today);
  const done = todays.filter((p) => p.task.completed).length;

  return (
    <Card className="dash-stats">
      <h2 className="t-h2">Сьогодні</h2>
      <div className="dash-stats__row">
        <span className="c-secondary">зі світлом</span>
        <strong className="c-amber">{formatDuration(lightMinutes(today))}</strong>
      </div>
      <div className="dash-stats__row">
        <span className="c-secondary">у плані</span>
        <strong>
          {todays.length} {plural(todays.length, ['справа', 'справи', 'справ'])}
        </strong>
      </div>
      <div className="dash-stats__row">
        <span className="c-secondary">виконано</span>
        <strong className="c-on">
          {done} / {todays.length}
        </strong>
      </div>
    </Card>
  );
}

function ScheduleCard({ now }: { now: number }) {
  const [view, setView] = useState<'day' | 'week'>('day');
  return (
    <Card className="dash-schedule">
      <div className="dash-schedule__head">
        <h2 className="t-h2">{view === 'day' ? 'Графік на сьогодні' : 'Графік на тиждень'}</h2>
        <Segmented
          label="Період графіка"
          value={view}
          onChange={setView}
          options={[
            { value: 'day', label: 'День' },
            { value: 'week', label: 'Тиждень' },
          ]}
        />
      </div>
      {view === 'day' ? <DayTimeline now={now} /> : <WeekTimeline now={now} />}
    </Card>
  );
}

function UpcomingTasks({ now }: { now: number }) {
  const plan = useTaskPlan(now);
  const { toggleTaskStatus } = useTasks();
  const navigate = useNavigate();
  const { on, outage } = getPowerState(now);
  const today = startOfDay(now);

  const todays = plan.filter((p) => p.placement && startOfDay(p.placement.start) === today);
  const beforeOutage = on && outage ? todays.filter((p) => p.placement!.start < outage.start) : [];
  const list = (beforeOutage.length ? beforeOutage : plan.filter((p) => !p.task.completed)).slice(0, 3);
  const title = beforeOutage.length ? 'Встигни до вимкнення' : 'Найближчі справи';

  return (
    <section className="dash-tasks">
      <div className="dash-section-head">
        <h2 className="t-h2">{title}</h2>
        <Link to="/tasks" className="t-caption c-amber">
          Усі справи →
        </Link>
      </div>
      {list.length ? (
        list.map(({ task, meta, warning }) => (
          <TaskCard
            key={task.id}
            title={task.title}
            meta={meta}
            warning={warning}
            tag={task.tag}
            done={task.completed}
            onToggle={() => toggleTaskStatus(task.id)}
          />
        ))
      ) : (
        <Card className="dash-empty">
          <p className="t-body">Справ поки немає</p>
          <p className="t-caption c-secondary">
            Додай справу — Світлоплан сам поставить її у вікно, коли буде світло чи інтернет.
          </p>
          <Button onClick={() => navigate('/tasks?new=1')}>+ Додати справу</Button>
        </Card>
      )}
    </section>
  );
}

function ChecklistCard() {
  const { items, toggle } = useChecklist();
  const done = items.filter((i) => i.done).length;
  const visible = [...items].sort((a, b) => (a.group === b.group ? 0 : a.group === 'now' ? -1 : 1)).slice(0, 5);

  return (
    <Card className="dash-checklist">
      <div className="dash-section-head">
        <Link to="/prepare" className="t-h2">
          Підготуйся
        </Link>
        <span className="t-mono c-amber">
          {done} / {items.length}
        </span>
      </div>
      {visible.map((i) => (
        <ChecklistItem key={i.id} label={i.title} done={i.done} onToggle={() => toggle(i.id)} />
      ))}
      {items.length > visible.length && (
        <Link to="/prepare" className="t-caption c-amber dash-checklist__more">
          Ще {items.length - visible.length} →
        </Link>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const now = useNow(1000);
  const { settings } = useSettings();
  const navigate = useNavigate();

  return (
    <>
      <Topbar
        title={greeting(now, settings.name)}
        search
        actions={<Button onClick={() => navigate('/tasks?new=1')}>+ Нова справа</Button>}
      />
      <div className="dash-row">
        <TimerCard now={now} />
        <TodayStats now={now} />
      </div>
      <ScheduleCard now={now} />
      <div className="dash-row dash-row--top">
        <UpcomingTasks now={now} />
        <ChecklistCard />
      </div>
    </>
  );
}
