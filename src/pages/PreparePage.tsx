import { useEffect, useRef, useState } from 'react';
import Topbar from '@/components/Topbar';
import { Button, Card, ChecklistItem, Glow, Icon, ProgressBar, Toast } from '@/components/ui';
import { CHECKLIST_TEMPLATES, useChecklist, type ChecklistGroup } from '@/lib/checklist';
import { useNow } from '@/lib/useNow';
import { getPowerState } from '@/lib/power';
import { formatClock, formatDuration } from '@/lib/format';
import './PreparePage.css';

const GROUPS: Array<{ id: ChecklistGroup; title: string }> = [
  { id: 'now', title: 'Зараз, поки є світло' },
  { id: 'during', title: 'На час відключення' },
];

function AddItemForm({ group, onDone }: { group: ChecklistGroup; onDone: () => void }) {
  const { add } = useChecklist();
  const [value, setValue] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => ref.current?.focus(), []);

  return (
    <form
      className="prep-add"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) add(value, group);
        setValue('');
        ref.current?.focus();
      }}
    >
      <label htmlFor={`prep-add-${group}`} className="sr-only">
        Новий пункт
      </label>
      <input
        id={`prep-add-${group}`}
        ref={ref}
        className="field__input"
        placeholder="Новий пункт і Enter"
        value={value}
        maxLength={80}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onDone()}
      />
      <Button type="submit" variant="ghost" disabled={!value.trim()}>
        Додати
      </Button>
    </form>
  );
}

export default function PreparePage() {
  const now = useNow(30_000);
  const { items, toggle, remove, applyTemplate, resetDone } = useChecklist();
  const [addingTo, setAddingTo] = useState<ChecklistGroup | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { on, outage, lightWindow } = getPowerState(now);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const done = items.filter((i) => i.done).length;
  const total = items.length;
  const ratio = total ? done / total : 0;
  const pct = Math.round(ratio * 100);

  let status = 'Додай пункти, щоб підготуватися.';
  if (total && done === total) status = 'Все готово — можна спокійно чекати вимкнення.';
  else if (on && outage) {
    const left = outage.start - now;
    status = `До вимкнення ${formatDuration(left / 60_000)} — ${left > 45 * 60_000 ? 'встигнеш!' : 'поквапся!'}`;
  } else if (!on && lightWindow) status = `Світло повернеться о ${formatClock(lightWindow.start)}`;

  return (
    <>
      <Topbar
        title="Підготуйся до вимкнення"
        actions={<Button onClick={() => setAddingTo(on ? 'now' : 'during')}>+ Додати пункт</Button>}
      />

      <Card className="prep-progress">
        <Glow size={320} top={-140} right={60} />
        <div className="prep-progress__main">
          <p className="prep-progress__title">
            <span className="c-amber-500">{done}</span> з {total} готово
          </p>
          <ProgressBar value={ratio} height={10} label="Прогрес підготовки" />
          <p className="t-body c-amber">{status}</p>
        </div>
        <div className="prep-ring" style={{ '--pct': `${pct}%` } as React.CSSProperties} aria-hidden="true">
          <span>{pct}%</span>
        </div>
      </Card>

      <div className="prep-lists">
        {GROUPS.map((g) => {
          const list = items.filter((i) => i.group === g.id);
          return (
            <Card key={g.id} className="prep-list">
              <div className="prep-list__head">
                <h2 className="t-h2">{g.title}</h2>
                <button
                  type="button"
                  className="prep-list__add"
                  aria-label={`Додати пункт у «${g.title}»`}
                  onClick={() => setAddingTo(addingTo === g.id ? null : g.id)}
                >
                  <Icon name={addingTo === g.id ? 'x' : 'plus'} size={18} />
                </button>
              </div>
              {list.map((i) => (
                <ChecklistItem key={i.id} label={i.title} done={i.done} onToggle={() => toggle(i.id)} onDelete={() => remove(i.id)} />
              ))}
              {!list.length && addingTo !== g.id && <p className="t-caption c-muted prep-list__empty">Поки порожньо</p>}
              {addingTo === g.id && <AddItemForm group={g.id} onDone={() => setAddingTo(null)} />}
            </Card>
          );
        })}
      </div>

      <section className="prep-templates">
        <div className="prep-templates__head">
          <p className="t-caps c-muted">Шаблони</p>
          {done > 0 && (
            <button type="button" className="t-caption c-amber" onClick={resetDone}>
              Скинути відмітки
            </button>
          )}
        </div>
        <div className="prep-templates__list">
          {CHECKLIST_TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              className="template-chip"
              onClick={() => {
                const n = applyTemplate(t);
                setToast(n ? `Додано пунктів: ${n}` : 'Ці пункти вже є у списку');
              }}
            >
              <Icon name={t.icon} size={16} />
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {toast && <Toast message={toast} />}
    </>
  );
}
