/** Night mode decides when the display switches to the red-only theme. */

export type NightMode = 'off' | 'scheduled' | 'auto' | 'always';

export interface NightSettings {
  mode: NightMode;
  /** Minutes after midnight. */
  start: number;
  end: number;
  /** Ambient light below this many lux counts as dark (auto mode). */
  luxThreshold: number;
}

export const defaultNight: NightSettings = { mode: 'scheduled', start: 22 * 60, end: 7 * 60, luxThreshold: 8 };

export function minutesOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

/** True when `minute` falls in [start, end), wrapping past midnight. */
export function inWindow(minute: number, start: number, end: number): boolean {
  if (start === end) return false;
  return start < end ? minute >= start && minute < end : minute >= start || minute < end;
}

/**
 * Auto mode uses the light sensor, but only inside the schedule window's wider
 * evening-to-morning range, so a dark room at noon does not turn the clock red.
 */
export function isNight(s: NightSettings, now: Date, lux: number | null): boolean {
  const m = minutesOfDay(now);
  switch (s.mode) {
    case 'off':
      return false;
    case 'always':
      return true;
    case 'scheduled':
      return inWindow(m, s.start, s.end);
    case 'auto':
      if (lux == null) return inWindow(m, s.start, s.end);
      return lux < s.luxThreshold && inWindow(m, 18 * 60, 9 * 60);
  }
}
