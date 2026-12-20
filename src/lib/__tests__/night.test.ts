import { defaultNight, inWindow, isNight } from '../night';

const at = (h: number, m = 0) => new Date(2026, 11, 19, h, m);

describe('inWindow', () => {
  it('handles windows that wrap past midnight', () => {
    expect(inWindow(23 * 60, 22 * 60, 7 * 60)).toBe(true);
    expect(inWindow(3 * 60, 22 * 60, 7 * 60)).toBe(true);
    expect(inWindow(7 * 60, 22 * 60, 7 * 60)).toBe(false);
    expect(inWindow(12 * 60, 22 * 60, 7 * 60)).toBe(false);
  });
  it('handles same-day windows', () => {
    expect(inWindow(14 * 60, 13 * 60, 15 * 60)).toBe(true);
    expect(inWindow(15 * 60, 13 * 60, 15 * 60)).toBe(false);
  });
  it('treats an empty window as never', () => {
    expect(inWindow(0, 60, 60)).toBe(false);
  });
});

describe('isNight', () => {
  it('follows the schedule by default', () => {
    expect(isNight(defaultNight, at(22, 30), null)).toBe(true);
    expect(isNight(defaultNight, at(6, 59), null)).toBe(true);
    expect(isNight(defaultNight, at(7), null)).toBe(false);
  });
  it('respects off and always', () => {
    expect(isNight({ ...defaultNight, mode: 'off' }, at(2), 0)).toBe(false);
    expect(isNight({ ...defaultNight, mode: 'always' }, at(12), 500)).toBe(true);
  });
  it('auto mode needs a dark room in the evening-to-morning range', () => {
    const auto = { ...defaultNight, mode: 'auto' as const };
    expect(isNight(auto, at(21), 2)).toBe(true);
    expect(isNight(auto, at(21), 200)).toBe(false);
    expect(isNight(auto, at(13), 2)).toBe(false);
  });
  it('auto mode falls back to the schedule without a light sensor', () => {
    const auto = { ...defaultNight, mode: 'auto' as const };
    expect(isNight(auto, at(23), null)).toBe(true);
    expect(isNight(auto, at(13), null)).toBe(false);
  });
});
