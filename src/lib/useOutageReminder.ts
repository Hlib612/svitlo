import { useEffect } from 'react';
import { useSettings } from '@/lib/settings';
import { getPowerState } from '@/lib/power';
import { formatClock } from '@/lib/format';

const LEAD_MS = 30 * 60_000;
const NOTIFIED_KEY = 'svitlo-notified-outage';

/**
 * Поки застосунок відкритий — показує системне сповіщення
 * за 30 хв до найближчого відключення (якщо увімкнено в налаштуваннях і дано дозвіл).
 */
export function useOutageReminder() {
  const { settings } = useSettings();

  useEffect(() => {
    if (!settings.notifyOutage || typeof Notification === 'undefined') return;

    const check = () => {
      if (Notification.permission !== 'granted') return;
      const now = Date.now();
      const { on, outage } = getPowerState(now);
      if (!on || !outage) return;
      const left = outage.start - now;
      if (left <= 0 || left > LEAD_MS) return;
      const key = String(outage.start);
      try {
        if (localStorage.getItem(NOTIFIED_KEY) === key) return;
        localStorage.setItem(NOTIFIED_KEY, key);
      } catch {
        // без storage можемо показати повторно — не критично
      }
      new Notification('Світлоплан: скоро вимкнення', {
        body: `Світло зникне о ${formatClock(outage.start)}. Встигни зарядити пристрої.`,
        icon: '/favicon.svg',
      });
    };

    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, [settings.notifyOutage]);
}
