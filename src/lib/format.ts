/** Форматування часу, тривалостей і дат українською */

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatClock(ms: number): string {
  const d = new Date(ms);
  // 24:00 замість 00:00 наступного дня — як у макеті
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function formatClockEnd(ms: number, dayStart: number): string {
  if (ms - dayStart === 24 * 3_600_000) return '24:00';
  return formatClock(ms);
}

export function formatRange(startMs: number, endMs: number): string {
  const end = formatClock(endMs);
  return `${formatClock(startMs)} – ${end === '00:00' ? '24:00' : end}`;
}

/** 45 → «45 хв», 120 → «2 год», 85 → «1 год 25 хв» */
export function formatDuration(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest} хв`;
  if (rest === 0) return `${h} год`;
  return `${h} год ${rest} хв`;
}

/** Таймер HH:MM:SS */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

/** «Неділя, 29 листопада» */
export function formatDayLabel(ms: number): string {
  const d = new Date(ms);
  const weekday = d.toLocaleDateString('uk-UA', { weekday: 'long' });
  const date = d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${date}`;
}

/** «Пн», «Вт»… */
export function formatWeekdayShort(ms: number): string {
  const s = new Date(ms).toLocaleDateString('uk-UA', { weekday: 'short' });
  return s.charAt(0).toUpperCase() + s.slice(1).replace('.', '');
}

export function greeting(ms: number, name: string): string {
  const h = new Date(ms).getHours();
  const base = h < 5 ? 'Доброї ночі' : h < 12 ? 'Добрий ранок' : h < 18 ? 'Добрий день' : 'Добрий вечір';
  const trimmed = name.trim();
  return trimmed ? `${base}, ${trimmed}` : base;
}

/** Відмінювання: plural(5, ['справа', 'справи', 'справ']) → «справ» */
export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last === 1) return forms[0];
  if (last >= 2 && last <= 4) return forms[1];
  return forms[2];
}

export function formatNumber(n: number): string {
  return n.toLocaleString('uk-UA').replace(/[\u00a0\u202f]/g, ' ');
}
