import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import './Layout.css';

function useOnlineStatus(onBackOnline?: () => void): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      onBackOnline?.();
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onBackOnline]);

  return isOnline;
}

export default function Layout() {
  const [dismissedOffline, setDismissedOffline] = useState(false);
  const isOnline = useOnlineStatus(() => setDismissedOffline(false));

  const showOfflineBanner = !isOnline && !dismissedOffline;

  return (
    <div className="app-layout">
      <header className="site-header">
        <NavLink className="brand" to="/">
          <span className="brand-icon">
            <Icon name="zap" size={18} />
          </span>
          Світлоплан
        </NavLink>

        <nav className="header-nav" aria-label="Основна навігація">
          <NavLink
            to="/timer"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">◉</span>
            Таймер
          </NavLink>

          <NavLink
            to="/queue"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">▤</span>
            План справ
          </NavLink>

          <NavLink
            to="/schedule"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">◷</span>
            Графік
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">☻</span>
            Мої справи
          </NavLink>
        </nav>

        {!isOnline && (
          <span
            className="offline-indicator"
            role="status"
            aria-live="polite"
            title="Немає з'єднання з інтернетом — дані працюють локально"
          >
            Офлайн · локальний режим
          </span>
        )}
      </header>

      {showOfflineBanner && (
        <div className="offline-banner" role="status" aria-live="polite">
          <span className="offline-banner__text">Немає з'єднання з мережею</span>
          <button
            type="button"
            className="offline-banner__close"
            onClick={() => setDismissedOffline(true)}
            aria-label="Сховати сповіщення про офлайн-режим"
          >
            ✕
          </button>
        </div>
      )}

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
} 