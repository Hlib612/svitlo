import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Icon from '@/components/ui/Icon';

function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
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
  }, []);

  return isOnline;
}

export default function Layout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="app-layout">
      <header className="site-header">
        <a className="brand" href="/#timer">
          <span className="brand-icon">
            <Icon name="zap" size={18} />
          </span>
          Світлоплан
        </a>
        <nav className="header-nav" aria-label="Основна навігація">
          <a className="header-nav-link active" href="/#timer">
            <span aria-hidden="true">◉</span>
            Таймер
          </a>
          <a className="header-nav-link" href="/#tasks">
            <span aria-hidden="true">▤</span>
            План справ
          </a>
          <a className="header-nav-link" href="/#timer">
            <span aria-hidden="true">◷</span>
            Графік
          </a>
          <a className="header-nav-link" href="/#tasks">
            <span aria-hidden="true">☻</span>
            Мої справи
          </a>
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
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
