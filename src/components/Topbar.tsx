import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, IconButton } from '@/components/ui';
import { useSettings } from '@/lib/settings';
import { useNow } from '@/lib/useNow';
import { getPowerState } from '@/lib/power';
import { formatClock, formatDayLabel, formatDuration } from '@/lib/format';

interface TopbarProps {
  title: string;
  actions?: ReactNode;
  /** Поле пошуку. Без onSearch — пошук веде на сторінку справ */
  search?: boolean;
  searchValue?: string;
  onSearch?: (value: string) => void;
}

function BellButton() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const now = useNow(30_000);
  const { settings } = useSettings();
  const { on, outage, lightWindow } = getPowerState(now);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
  );

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const soon = on && outage ? outage.start - now <= 60 * 60_000 : false;

  return (
    <div className="bell" ref={ref}>
      <IconButton
        icon="bell"
        label="Сповіщення"
        badge={soon}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      />
      {open && (
        <div className="bell__popover" role="dialog" aria-label="Сповіщення">
          <p className="t-h2">Сповіщення</p>
          {on && outage && (
            <div className="bell__item">
              <Icon name="zap" size={18} />
              <div>
                <p className="t-body">Вимкнення о {formatClock(outage.start)}</p>
                <p className="t-caption c-secondary">
                  Через {formatDuration((outage.start - now) / 60_000)} · без світла {formatDuration((outage.end - outage.start) / 60_000)}
                </p>
              </div>
            </div>
          )}
          {!on && lightWindow && (
            <div className="bell__item">
              <Icon name="zap" size={18} />
              <div>
                <p className="t-body">Світло повернеться о {formatClock(lightWindow.start)}</p>
                <p className="t-caption c-secondary">Через {formatDuration((lightWindow.start - now) / 60_000)}</p>
              </div>
            </div>
          )}
          {permission === 'default' && settings.notifyOutage && (
            <button
              type="button"
              className="bell__link"
              onClick={async () => setPermission(await Notification.requestPermission())}
            >
              Дозволити системні сповіщення →
            </button>
          )}
          {permission === 'denied' && (
            <p className="t-caption c-muted">Сповіщення заблоковані в налаштуваннях браузера.</p>
          )}
          <Link to="/settings" className="bell__link" onClick={() => setOpen(false)}>
            Налаштувати нагадування →
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ title, actions, search, searchValue, onSearch }: TopbarProps) {
  const { settings } = useSettings();
  const now = useNow(60_000);
  const navigate = useNavigate();
  const [local, setLocal] = useState('');

  const value = onSearch ? (searchValue ?? '') : local;

  return (
    <header className="topbar">
      <div className="topbar__title">
        <p className="topbar__meta t-caption">
          <Icon name="map-pin" size={14} />
          {formatDayLabel(now)} · Черга {settings.queue}
        </p>
        <h1 className="t-display">{title}</h1>
      </div>

      <div className="topbar__actions">
        {search && (
          <form
            className="search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (!onSearch) navigate(`/tasks?q=${encodeURIComponent(local.trim())}`);
            }}
          >
            <Icon name="sparkle" size={16} />
            <label htmlFor="topbar-search" className="sr-only">
              Пошук справ
            </label>
            <input
              id="topbar-search"
              type="search"
              placeholder="Пошук справ…"
              value={value}
              onChange={(e) => (onSearch ? onSearch(e.target.value) : setLocal(e.target.value))}
            />
          </form>
        )}
        <BellButton />
        {actions}
      </div>
    </header>
  );
}
