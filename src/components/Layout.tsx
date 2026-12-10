import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-layout">
      <header className="site-header">
        <a className="brand" href="/#timer"><span className="brand-icon">ϟ</span>Світлоплан</a>
        <nav className="header-nav" aria-label="Основна навігація">
          <a className="header-nav-link active" href="/#timer"><span aria-hidden="true">◉</span>Таймер</a>
          <a className="header-nav-link" href="/#tasks"><span aria-hidden="true">▤</span>План справ</a>
          <a className="header-nav-link" href="/#timer"><span aria-hidden="true">◷</span>Графік</a>
          <a className="header-nav-link" href="/#tasks"><span aria-hidden="true">☻</span>Мої справи</a>
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
