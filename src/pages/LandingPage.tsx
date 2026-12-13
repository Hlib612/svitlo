import { Link } from 'react-router-dom';
import { Glow, Icon, NeedsBadge, StatusChip, type IconName } from '@/components/ui';
import { useSettings } from '@/lib/settings';
import { useNow } from '@/lib/useNow';
import { getHourStatuses, getPowerState, startOfDay } from '@/lib/power';
import { formatCountdown } from '@/lib/format';
import '@/components/PowerTimeline.css';
import './LandingPage.css';

const FEATURES: Array<{ icon: IconName; title: string; text: string }> = [
  {
    icon: 'sparkle',
    title: 'Авторозклад справ',
    text: 'Позначаєш, чи потрібне світло або інтернет, — застосунок сам ставить справу у вільне вікно.',
  },
  { icon: 'clock', title: 'Таймер і нагадування', text: 'Точний відлік до вимкнення та пуш за 30 хвилин, щоб встигнути все зарядити.' },
  { icon: 'map-pin', title: 'Графік твоєї черги', text: 'Обираєш чергу один раз — бачиш день і тиждень у вигляді зрозумілої шкали.' },
  { icon: 'battery', title: 'Калькулятор енергії', text: 'Скільки протримаються ноутбук, роутер і телефон від твого павербанка.' },
  { icon: 'check', title: 'Чекліст підготовки', text: 'Готові шаблони: вода, ліхтарик, офлайн-матеріали, термос.' },
  { icon: 'wifi', title: 'Працює без інтернету', text: 'PWA з офлайн-режимом. Дані лишаються на пристрої — жодних серверів.' },
];

const STEPS = [
  { n: '01', title: 'Оберіть чергу', text: 'Місто та номер черги — графік підтягнеться автоматично.' },
  { n: '02', title: 'Додайте справи', text: 'Назва, тривалість і що для неї потрібно: світло, інтернет чи нічого.' },
  { n: '03', title: 'Живіть за планом', text: 'Застосунок розкладе справи й нагадає про вимкнення заздалегідь.' },
];

const FAQ = [
  {
    id: 'faq-free',
    q: 'Це справді безкоштовно?',
    a: 'Так. Немає підписок, реклами й реєстрації — застосунок відкривається просто в браузері.',
  },
  {
    id: 'faq-dorms',
    q: 'Підійде для гуртожитку?',
    a: 'Так. Оберіть чергу свого корпусу — і поділіться посиланням із сусідами в налаштуваннях. Кожен веде власні справи на своєму пристрої.',
  },
  {
    id: 'faq-offline',
    q: 'Що буде без інтернету?',
    a: 'Усе працює: графік, таймер, справи й чекліст зберігаються на пристрої. Встановіть Світлоплан на головний екран як застосунок.',
  },
  {
    id: 'faq-data',
    q: 'Де зберігаються мої дані?',
    a: 'Лише у вашому браузері. Резервну копію можна завантажити як JSON у налаштуваннях.',
  },
];

function Logo() {
  return (
    <Link to="/" className="landing-logo" aria-label="Світлоплан">
      <span className="logo-mark">
        <Icon name="zap" size={22} />
      </span>
      <span className="logo-text">Світлоплан</span>
    </Link>
  );
}

function HeroVisual() {
  const now = useNow(1000);
  const { on, changeAt } = getPowerState(now);
  const hours = getHourStatuses(startOfDay(now));

  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="timer-mock">
        <Glow size={300} top={-120} left={300} />
        <StatusChip on={on} />
        <p className="t-caps c-muted">{on ? 'Вимкнення через' : 'Світло буде через'}</p>
        <p className="timer-mock__value">{changeAt ? formatCountdown(changeAt - now) : '02:14:37'}</p>
        <div className="timer-mock__hours">
          {hours.map((s, i) => (
            <span key={i} className={`hour hour--${s}`} />
          ))}
        </div>
      </div>
      <div className="demo-task">
        <span className="demo-task__check is-done">
          <Icon name="check" size={16} strokeWidth={2.5} />
        </span>
        <div>
          <p className="c-muted">Зарядити павербанк</p>
          <p className="t-mono c-secondary">
            <Icon name="clock" size={14} /> 12:00 · 2 год
          </p>
        </div>
        <NeedsBadge tag="light" />
      </div>
      <div className="demo-task">
        <span className="demo-task__check" />
        <div>
          <p>Відправити домашку з ООП</p>
          <p className="t-mono c-secondary">
            <Icon name="clock" size={14} /> 15:10 · 20 хв
          </p>
        </div>
        <NeedsBadge tag="internet" />
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { settings } = useSettings();
  const appLink = settings.onboarded ? '/home' : '/onboarding';

  return (
    <div className="landing">
      <span className="landing__glow landing__glow--top" aria-hidden="true" />
      <span className="landing__glow landing__glow--bottom" aria-hidden="true" />

      <header className="landing-nav">
        <Logo />
        <nav className="landing-nav__links" aria-label="Розділи сторінки">
          <a href="#features">Можливості</a>
          <a href="#how">Як це працює</a>
          <a href="#faq-dorms">Для гуртожитків</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="landing-nav__actions">
          <Link to={appLink} className="btn btn--ghost">
            Увійти
          </Link>
          <Link to={appLink} className="btn btn--primary">
            Відкрити застосунок
          </Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__left">
            <p className="hero__badge">
              <Icon name="sparkle" size={14} />
              Безкоштовно · працює офлайн
            </p>
            <h1 className="hero__title">
              Світло — <span>за графіком.</span> Справи — за планом.
            </h1>
            <p className="hero__lead">
              Плануй день під графік відключень. Світлоплан сам розкладе справи, що потребують світла чи інтернету, у вікна, коли
              вони є — і нагадає зарядити все заздалегідь.
            </p>
            <div className="hero__cta">
              <Link to={appLink} className="btn btn--primary">
                Почати безкоштовно
              </Link>
              <a href="#how" className="btn btn--ghost">
                Як це працює
              </a>
            </div>
            <dl className="hero__stats">
              <div>
                <dt>0 ₴</dt>
                <dd>вартість назавжди</dd>
              </div>
              <div>
                <dt>PWA</dt>
                <dd>працює без мережі</dd>
              </div>
              <div>
                <dt>2 хв</dt>
                <dd>на налаштування</dd>
              </div>
            </dl>
          </div>
          <HeroVisual />
        </section>

        <section id="features" className="features">
          <div className="section-head section-head--center">
            <p className="t-caps c-amber">Можливості</p>
            <h2 className="section-title">Все, що треба на час відключень</h2>
          </div>
          <div className="features__grid">
            {FEATURES.map((f) => (
              <article key={f.title} className="feature">
                <span className="feature__icon">
                  <Icon name={f.icon} size={25} />
                </span>
                <h3>{f.title}</h3>
                <p className="c-secondary">{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="how">
          <div className="section-head">
            <p className="t-caps c-amber">Як це працює</p>
            <h2 className="section-title">Три кроки — і день під контролем</h2>
          </div>
          <ol className="how__steps">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="how__num">{s.n}</span>
                <h3>{s.title}</h3>
                <p className="c-secondary">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="faq">
          <div className="section-head">
            <p className="t-caps c-amber">FAQ</p>
            <h2 className="section-title">Часті питання</h2>
          </div>
          <div className="faq__list">
            {FAQ.map((f) => (
              <details key={f.id} id={f.id} className="faq__item">
                <summary>
                  {f.q}
                  <Icon name="plus" size={20} />
                </summary>
                <p className="c-secondary">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="cta-wrap">
          <div className="cta">
            <div>
              <h2 className="cta__title">Почни планувати вже сьогодні</h2>
              <p>Без реєстрації, без оплати. Просто відкрий у браузері.</p>
            </div>
            <Link to={appLink} className="btn btn--dark">
              Відкрити застосунок
              <Icon name="chevron-right" size={20} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <Logo />
        <p className="t-caption c-muted">Зроблено командою з 7 студентів · React + TypeScript · 2026</p>
        <nav className="landing-footer__links t-caption" aria-label="Посилання">
          <a href="https://github.com/Hlib612/svitlo" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(window.location.origin)}&text=${encodeURIComponent('Світлоплан — планувальник дня під графік відключень')}`}
            target="_blank"
            rel="noreferrer"
          >
            Telegram
          </a>
          <a href="#faq-data">Приватність</a>
        </nav>
      </footer>
    </div>
  );
}
