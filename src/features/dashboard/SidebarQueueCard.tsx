import { useEffect, useState } from 'react';
import { demoSlots } from '@/lib/demoSchedule';
import { CITY_LABEL, QUEUE_LABEL } from './config';
import { getPowerInfo } from './power';

/** Картка «Ваша черга» внизу бокового меню */
export default function SidebarQueueCard() {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const { on } = getPowerInfo(demoSlots, now);

  return (
    <div className="shell__queue">
      <span className="shell__queue-label">Ваша черга</span>
      <div className="shell__queue-row">
        <strong>{QUEUE_LABEL}</strong>
        <span className={`dash-chip ${on ? 'is-on' : 'is-off'}`}>
          <i />
          {on ? 'Світло є' : 'Світла немає'}
        </span>
      </div>
      <span className="shell__queue-city">{CITY_LABEL}</span>
    </div>
  );
}
