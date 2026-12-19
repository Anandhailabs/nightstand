import { clockFonts, defaultLook, isCustomized, lookOf, presets, withAlpha } from '../looks';

describe('looks', () => {
  it('has unique preset ids with known fonts', () => {
    const ids = presets.map((p) => p.base);
    expect(new Set(ids).size).toBe(ids.length);
    presets.forEach((p) => expect(clockFonts[p.font]).toBeDefined());
  });

  it('knows when a look is edited', () => {
    expect(isCustomized(defaultLook)).toBe(false);
    expect(isCustomized({ ...lookOf(presets[1]), glow: 0 })).toBe(true);
  });

  it('adds alpha to hex colors', () => {
    expect(withAlpha('#ffffff', 0.5)).toBe('#ffffff80');
    expect(withAlpha('#000000', 2)).toBe('#000000ff');
  });
});
