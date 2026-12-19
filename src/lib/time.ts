export interface ClockParts {
  hours: string;
  minutes: string;
  /** "AM"/"PM" in 12 hour mode, otherwise null. */
  period: string | null;
}

/** Splits a time for display. 12 hour mode has no leading zero; 24 hour mode always pads. */
export function clockParts(d: Date, use24h: boolean): ClockParts {
  const h = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  if (use24h) return { hours: String(h).padStart(2, '0'), minutes, period: null };
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { hours: String(h12), minutes, period: h < 12 ? 'AM' : 'PM' };
}

/** "in 7 h 48 min", "in 25 min", "now". */
export function untilLabel(from: Date, to: Date): string {
  const mins = Math.round((to.getTime() - from.getTime()) / 60000);
  if (mins <= 0) return 'now';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `in ${m} min`;
  if (m === 0) return `in ${h} h`;
  return `in ${h} h ${m} min`;
}

/** "Today", "Tomorrow" or a weekday name, relative to `now`. */
export function dayLabel(now: Date, target: Date): string {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const b = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const diff = Math.round((b - a) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return target.toLocaleDateString(undefined, { weekday: 'long' });
}

export function formatTime(d: Date, use24h: boolean): string {
  const p = clockParts(d, use24h);
  return p.period ? `${p.hours}:${p.minutes} ${p.period}` : `${p.hours}:${p.minutes}`;
}
