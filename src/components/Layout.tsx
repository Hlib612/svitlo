import { Link, NavLink, Outlet } from 'react-router-dom';
import { SelectedDayProvider } from '@/lib/selectedDay';

export default function Layout() {
  return (
    <SelectedDayProvider>
      <div className="app-layout">
        <header className="site-header">
          <Link className="brand" to="/#timer">
            <span className="brand-icon">ϟ</span>Світлоплан
          </Link>

          <nav className="header-nav" aria-label="Основна навігація">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `header-nav-link${isActive ? ' active' : ''}`
              }
            >
              <span aria-hidden="true">◉</span>Таймер
            </NavLink>

            <Link className="header-nav-link" to="/#tasks">
              <span aria-hidden="true">▤</span>План справ
            </Link>

            <NavLink
              to="/queue"
              className={({ isActive }) =>
                `header-nav-link${isActive ? ' active' : ''}`
              }
            >
              <span aria-hidden="true">◷</span>Графік
            </NavLink>

            <NavLink
              to="/energy"
              className={({ isActive }) =>
                `header-nav-link${isActive ? ' active' : ''}`
              }
            >
              <span aria-hidden="true">⚡</span>Енергія
            </NavLink>

            <Link className="header-nav-link" to="/#tasks">
              <span aria-hidden="true">☻</span>Мої справи
            </Link>
          </nav>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </SelectedDayProvider>
  );
}