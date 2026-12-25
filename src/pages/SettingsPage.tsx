import { useEffect, useState } from 'react';
import Topbar from '@/components/Topbar';
import { Button, Card, ChoiceTile, Glow, Icon, ListRow, Modal, StatusChip, TextField, Toast } from '@/components/ui';
import { QUEUES, SETTINGS_STORAGE_KEY, useSettings, type Settings, type ThemeName } from '@/lib/settings';
import { CHECKLIST_STORAGE_KEY, useChecklist } from '@/lib/checklist';
import { useTasks } from '@/context/TasksContext';
import { useNow } from '@/lib/useNow';
import { getPowerState } from '@/lib/power';
import { clearEnergyStorage, loadDevices, loadPowerbankConfig } from '@/utils/energyStorage';
import './SettingsPage.css';

const THEMES: Array<{ id: ThemeName; label: string; swatch: string }> = [
  { id: 'amber', label: 'Бурштин', swatch: '#d4a017' },
  { id: 'copper', label: 'Мідь', swatch: '#8a6810' },
  { id: 'light', label: 'Світла', swatch: '#f5efe2' },
];

type Dialog = 'name' | 'city' | 'queue' | 'clear' | null;

export default function SettingsPage() {
  const { settings, update } = useSettings();
  const { tasks } = useTasks();
  const { items } = useChecklist();
  const now = useNow(30_000);
  const { on } = getPowerState(now);

  const [draft, setDraft] = useState<Settings>(settings);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [text, setText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const dirty = (Object.keys(draft) as Array<keyof Settings>).some((k) => draft[k] !== settings[k]);
  const patch = (p: Partial<Settings>) => setDraft((d) => ({ ...d, ...p }));

  // Попередній перегляд теми; якщо не зберегли — повертаємо збережену
  useEffect(() => {
    document.documentElement.dataset.theme = draft.theme;
  }, [draft.theme]);
  useEffect(() => () => void (document.documentElement.dataset.theme = settings.theme), [settings.theme]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const save = () => {
    update(draft);
    setToast('Налаштування збережено');
  };

  const toggleOutage = async () => {
    const next = !draft.notifyOutage;
    patch({ notifyOutage: next });
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const share = async () => {
    const url = new URL('/onboarding', window.location.origin);
    url.searchParams.set('queue', settings.queue);
    url.searchParams.set('city', settings.city);
    const link = url.toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Світлоплан', text: `Мій графік: черга ${settings.queue}, ${settings.city}`, url: link });
        return;
      }
      await navigator.clipboard.writeText(link);
      setToast('Посилання скопійовано');
    } catch {
      setToast(link);
    }
  };

  const exportJson = () => {
    const data = {
      app: 'svitloplan',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      tasks,
      checklist: items,
      energy: { powerbank: loadPowerbankConfig(), devices: loadDevices() },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `svitloplan-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setToast('Файл резервної копії завантажено');
  };

  const clearAll = () => {
    try {
      [SETTINGS_STORAGE_KEY, CHECKLIST_STORAGE_KEY, 'svitloplan_tasks_v1', 'queue', 'svitlo-day-offset', 'svitlo-notified-outage'].forEach((k) =>
        localStorage.removeItem(k),
      );
      clearEnergyStorage();
    } finally {
      window.location.assign('/');
    }
  };

  const openText = (kind: 'name' | 'city') => {
    setText(kind === 'name' ? draft.name : draft.city);
    setDialog(kind);
  };

  return (
    <>
      <Topbar
        title="Налаштування"
        actions={
          <Button onClick={save} disabled={!dirty}>
            {dirty ? 'Зберегти' : 'Збережено'}
          </Button>
        }
      />

      <div className="settings-columns">
        <div className="settings-groups">
          <section className="settings-group">
            <h2 className="t-caps c-muted">Черга й регіон</h2>
            <ListRow icon="map-pin" title="Регіон" subtitle={draft.city} value="Змінити" onClick={() => openText('city')} />
            <ListRow icon="zap" title="Черга" subtitle={`Підчерга ${draft.queue}`} value={draft.queue} onClick={() => setDialog('queue')} />
            <ListRow icon="home" title="Ім’я" subtitle={draft.name || 'Для привітання на головній'} value="Змінити" onClick={() => openText('name')} />
          </section>

          <section className="settings-group">
            <h2 className="t-caps c-muted">Сповіщення</h2>
            <ListRow
              icon="bell"
              title="Нагадування перед вимкненням"
              subtitle="За 30 хв до вимкнення"
              value={<span className={draft.notifyOutage ? '' : 'c-muted'}>{draft.notifyOutage ? 'Увімк.' : 'Вимк.'}</span>}
              onClick={toggleOutage}
            />
            <ListRow
              icon="clock"
              title="Нагадування про справи"
              subtitle="На початку вікна зі світлом"
              value={<span className={draft.notifyTasks ? '' : 'c-muted'}>{draft.notifyTasks ? 'Увімк.' : 'Вимк.'}</span>}
              onClick={() => patch({ notifyTasks: !draft.notifyTasks })}
            />
          </section>

          <section className="settings-group">
            <h2 className="t-caps c-muted">Дані</h2>
            <ListRow icon="share" title="Поділитися графіком" subtitle="Посилання без сервера — дані в URL" onClick={share} />
            <ListRow icon="download" title="Експорт JSON" subtitle="Резервна копія справ і налаштувань" onClick={exportJson} />
            <ListRow icon="trash" title="Очистити дані" subtitle="Видалити все з цього пристрою" onClick={() => setDialog('clear')} danger />
          </section>
        </div>

        <aside className="settings-side">
          <Card className="profile">
            <Glow size={240} top={-140} left={70} />
            <span className="profile__badge">{draft.queue}</span>
            <p className="t-h1">Черга {draft.queue}</p>
            <p className="t-caption c-secondary">{draft.city} · оновлено сьогодні</p>
            <StatusChip on={on} />
          </Card>

          <Card className="appearance">
            <h2 className="t-h2">Вигляд</h2>
            <div className="appearance__themes" role="group" aria-label="Тема оформлення">
              {THEMES.map((t) => (
                <ChoiceTile key={t.id} active={draft.theme === t.id} onClick={() => patch({ theme: t.id })}>
                  <span className="appearance__swatch" style={{ background: t.swatch }} />
                  {t.label}
                </ChoiceTile>
              ))}
            </div>
            <div className="appearance__lang">
              <span>
                <Icon name="globe" size={18} />
                Мова
              </span>
              <span className="c-amber">Українська</span>
            </div>
          </Card>

          <div className="about t-caption">
            <p className="c-secondary">Світлоплан v1.0</p>
            <p className="c-muted">Працює офлайн. Дані зберігаються лише на цьому пристрої.</p>
          </div>
        </aside>
      </div>

      <Modal open={dialog === 'name' || dialog === 'city'} title={dialog === 'name' ? 'Ваше ім’я' : 'Регіон'} onClose={() => setDialog(null)}>
        <form
          className="settings-form"
          onSubmit={(e) => {
            e.preventDefault();
            const v = text.trim();
            if (dialog === 'name') patch({ name: v });
            else if (v) patch({ city: v });
            setDialog(null);
          }}
        >
          <TextField
            id="settings-text"
            label={dialog === 'name' ? 'Ім’я' : 'Місто'}
            value={text}
            onChange={setText}
            autoFocus
            maxLength={40}
          />
          <Button type="submit" block>
            Готово
          </Button>
        </form>
      </Modal>

      <Modal open={dialog === 'queue'} title="Оберіть свою чергу" onClose={() => setDialog(null)}>
        <div className="queue-grid">
          {QUEUES.map((q) => (
            <button
              key={q}
              type="button"
              className={`queue-btn${draft.queue === q ? ' is-active' : ''}`}
              aria-pressed={draft.queue === q}
              onClick={() => {
                patch({ queue: q });
                setDialog(null);
              }}
            >
              {q}
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={dialog === 'clear'} title="Очистити всі дані?" onClose={() => setDialog(null)}>
        <p className="t-body c-secondary">
          Справи, чекліст, пристрої та налаштування буде видалено з цього пристрою назавжди. Зробіть експорт JSON, якщо хочете зберегти копію.
        </p>
        <div className="settings-confirm">
          <Button variant="ghost" onClick={() => setDialog(null)}>
            Скасувати
          </Button>
          <Button className="btn--danger" onClick={clearAll}>
            Видалити все
          </Button>
        </div>
      </Modal>

      {toast && <Toast message={toast} />}
    </>
  );
}
