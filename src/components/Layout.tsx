import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import '@/features/dashboard/dashboard.css';
import { BoltIcon, NavIcon, type NavIconName } from '@/features/dashboard/icons';
import SidebarQueueCard from '@/features/dashboard/SidebarQueueCard';

interface NavItem {
  /** Шлях маршруту. null — сторінки ще немає, пункт буде неактивним */
  to: string | null;
  label: string;
  icon: NavIconName;
  /** Показувати в нижній панелі на мобільних (як у макеті) */
  mobile: boolean;
}

// TODO: звір шляхи з src/router/index.tsx. Для пунктів без сторінки лиши to: null
const NAV: NavItem[] = [
  { to: '/homepage', label: 'Головна', icon: 'home', mobile: true },
  { to: '/queue', label: 'Справи', icon: 'list', mobile: true },
  { to: '/energy', label: 'Енергія', icon: 'energy', mobile: true },
  { to: null, label: 'Підготуйся', icon: 'check', mobile: false },
  { to: null, label: 'Налаштування', icon: 'sliders', mobile: true },
];

function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export default function Layout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="shell">
      <aside className="shell__sidebar">
        <NavLink className="shell__brand" to="/">
          <span className="shell__brand-icon">
            <BoltIcon size={18} />
          </span>
          Світлоплан
        </NavLink>

        <nav className="shell__nav" aria-label="Основна навігація">
          {NAV.map((item) =>
            item.to ? (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `shell__link${isActive ? ' is-active' : ''}`}
              >
                <NavIcon name={item.icon} />
                {item.label}
                <i className="shell__link-dot" />
              </NavLink>
            ) : (
              <span key={item.label} className="shell__link is-disabled" aria-disabled="true" title="Скоро">
                <NavIcon name={item.icon} />
                {item.label}
              </span>
            ),
          )}
        </nav>

        <SidebarQueueCard />
      </aside>

      <main className="shell__main">
        {!isOnline && (
          <p className="shell__offline" role="status" aria-live="polite">
            Офлайн · локальний режим
          </p>
        )}
        <Outlet />
      </main>

      <nav className="shell__tabbar" aria-label="Нижня навігація">
        {NAV.filter((item) => item.mobile).map((item) =>
          item.to ? (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `shell__tab${isActive ? ' is-active' : ''}`}
            >
              <NavIcon name={item.icon} size={20} />
              {item.label}
            </NavLink>
          ) : (
            <span key={item.label} className="shell__tab is-disabled" aria-disabled="true">
              <NavIcon name={item.icon} size={20} />
              {item.label}
            </span>
          ),
        )}
      </nav>
    </div>
  );
}
