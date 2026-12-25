import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { Icon, StatusChip, type IconName } from '@/components/ui';
import { useSettings } from '@/lib/settings';
import { useNow } from '@/lib/useNow';
import { getPowerState } from '@/lib/power';
import { useOutageReminder } from '@/lib/useOutageReminder';
import './Layout.css';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

const NAV: NavItem[] = [
  { to: '/home', label: 'Головна', icon: 'home' },
  { to: '/tasks', label: 'Справи', icon: 'tasks' },
  { to: '/energy', label: 'Енергія', icon: 'battery' },
  { to: '/prepare', label: 'Підготуйся', icon: 'check' },
  { to: '/settings', label: 'Налаштування', icon: 'settings' },
];

function useOnline(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

function QueueCard() {
  const { settings } = useSettings();
  const now = useNow(30_000);
  const { on } = getPowerState(now);
  return (
    <NavLink to="/settings" className="sidebar__queue" title="Змінити чергу">
      <span className="t-caps c-muted">Ваша черга</span>
      <span className="sidebar__queue-row">
        <strong>{settings.queue}</strong>
        <StatusChip on={on} />
      </span>
      <span className="t-caption c-secondary">{settings.city}</span>
    </NavLink>
  );
}

export default function Layout() {
  const { settings } = useSettings();
  const online = useOnline();
  useOutageReminder();

  if (!settings.onboarded) return <Navigate to="/onboarding" replace />;

  return (
    <div className="shell">
      <aside className="sidebar">
        <NavLink to="/" className="sidebar__logo" aria-label="Світлоплан — на головну сторінку сайту">
          <span className="logo-mark">
            <Icon name="zap" size={22} />
          </span>
          <span className="logo-text">Світлоплан</span>
        </NavLink>

        <nav className="sidebar__nav" aria-label="Основна навігація">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
              <Icon name={item.icon} size={20} />
              <span>{item.label}</span>
              <i className="nav-link__dot" aria-hidden="true" />
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__spacer" />

        {!online && (
          <p className="sidebar__offline" role="status">
            <Icon name="wifi" size={14} /> Офлайн — дані на пристрої
          </p>
        )}

        <QueueCard />
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
