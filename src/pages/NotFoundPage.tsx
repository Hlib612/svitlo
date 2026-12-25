import { Link } from 'react-router-dom';
import { Glow, Icon } from '@/components/ui';
import './Onboarding.css';

export default function NotFoundPage() {
  return (
    <div className="onb">
      <Glow size={420} top={-200} right={-80} />
      <div className="onb__card" style={{ alignItems: 'flex-start' }}>
        <span className="onb__logo" aria-hidden="true">
          <Icon name="zap" size={34} />
        </span>
        <h1 className="onb__title">
          404 <span>Тут темно</span>
        </h1>
        <p className="t-body c-secondary">Такої сторінки немає — схоже, її вимкнули за графіком.</p>
        <Link to="/home" className="btn btn--primary">
          На головну
        </Link>
      </div>
    </div>
  );

  
}
