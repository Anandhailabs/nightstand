import { clockParts, dayLabel, formatTime, untilLabel } from '../time';
import { driftOffset } from '../drift';

describe('clockParts', () => {
  it('pads in 24 hour mode', () => {
    expect(clockParts(new Date(2026, 0, 1, 6, 5), true)).toEqual({ hours: '06', minutes: '05', period: null });
  });
  it('uses 12 for noon and midnight in 12 hour mode, no leading zero', () => {
    expect(clockParts(new Date(2026, 0, 1, 0, 30), false)).toEqual({ hours: '12', minutes: '30', period: 'AM' });
    expect(clockParts(new Date(2026, 0, 1, 12, 0), false).period).toBe('PM');
    expect(clockParts(new Date(2026, 0, 1, 9, 41), false).hours).toBe('9');
  });
  it('formats a full time', () => {
    expect(formatTime(new Date(2026, 0, 1, 18, 7), false)).toBe('6:07 PM');
  });
});

describe('untilLabel', () => {
  const now = new Date(2026, 0, 1, 22, 42);
  it('reads naturally', () => {
    expect(untilLabel(now, new Date(2026, 0, 2, 6, 30))).toBe('in 7 h 48 min');
    expect(untilLabel(now, new Date(2026, 0, 1, 23, 7))).toBe('in 25 min');
    expect(untilLabel(now, new Date(2026, 0, 2, 0, 42))).toBe('in 2 h');
    expect(untilLabel(now, now)).toBe('now');
  });
});

describe('dayLabel', () => {
  it('says today and tomorrow', () => {
    const now = new Date(2026, 0, 1, 23, 0);
    expect(dayLabel(now, new Date(2026, 0, 1, 23, 30))).toBe('Today');
    expect(dayLabel(now, new Date(2026, 0, 2, 6, 30))).toBe('Tomorrow');
  });
});

describe('driftOffset', () => {
  it('stays within the radius and cycles', () => {
    for (let i = 0; i < 32; i++) {
      const { x, y } = driftOffset(i);
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(8.8);
    }
    expect(driftOffset(0)).toEqual(driftOffset(16));
  });
});
