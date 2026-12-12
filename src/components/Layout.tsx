import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-layout">
      <header className="site-header">
        <NavLink className="brand" to="/">
          <span className="brand-icon">ϟ</span>Світлоплан
        </NavLink>

        <nav className="header-nav" aria-label="Основна навігація">
          <NavLink
            to="/timer"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">◉</span>Таймер
          </NavLink>

          <NavLink
            to="/queue"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">▤</span>План справ
          </NavLink>

          <NavLink
            to="/schedule"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">◷</span>Графік
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">☻</span>Мої справи
          </NavLink>
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
