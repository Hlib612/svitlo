import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Glow, Icon, TextField } from '@/components/ui';
import { QUEUES, useSettings } from '@/lib/settings';
import './Onboarding.css';

/** Онбординг (Figma: 01 · Онбординг), адаптований під десктоп — картка по центру */
export default function Onboarding() {
  const { settings, update } = useSettings();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // Посилання «Поділитися графіком» передає чергу й місто в URL
  const sharedQueue = params.get('queue');
  const [queue, setQueue] = useState(
    sharedQueue && (QUEUES as readonly string[]).includes(sharedQueue) ? sharedQueue : settings.onboarded ? settings.queue : '',
  );
  const [city, setCity] = useState(params.get('city') ?? settings.city);
  const [name, setName] = useState(settings.name);

  const finish = (e?: React.FormEvent) => {
    e?.preventDefault();
    update({
      queue: queue || settings.queue,
      city: city.trim() || settings.city,
      name: name.trim(),
      onboarded: true,
    });
    navigate('/home');
  };

  return (
    <div className="onb">
      <Glow size={520} top={-260} right={-120} />
      <form className="onb__card" onSubmit={finish}>
        <Link to="/" className="onb__logo" aria-label="На головну сторінку сайту">
          <Icon name="zap" size={34} />
        </Link>

        <div className="onb__hero">
          <h1 className="onb__title">
            Світло <span>під контролем</span>
          </h1>
          <p className="t-body c-secondary">
            Плануй день під графік відключень. Справи, що потребують світла, — автоматично у потрібні вікна.
          </p>
        </div>

        <div className="onb__fields">
          <TextField id="onb-name" label="Як до вас звертатися" placeholder="Ім’я (необов’язково)" value={name} onChange={setName} maxLength={40} />
          <TextField id="onb-city" label="Місто" placeholder="Запоріжжя" value={city} onChange={setCity} maxLength={40} />
        </div>

        <fieldset className="onb__queues">
          <legend className="t-caps c-muted">Оберіть свою чергу</legend>
          <div className="queue-grid">
            {QUEUES.map((q) => (
              <button
                key={q}
                type="button"
                className={`queue-btn${queue === q ? ' is-active' : ''}`}
                aria-pressed={queue === q}
                onClick={() => setQueue(q)}
              >
                {q}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="onb__actions">
          <Button type="submit" block disabled={!queue}>
            Почати
          </Button>
          <button type="button" className="onb__skip t-caption c-secondary" onClick={() => finish()}>
            Пропустити — оберу пізніше
          </button>
        </div>
      </form>
    </div>
  );
}
