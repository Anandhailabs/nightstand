import type { FaceKind } from './settings';

/** Digit typefaces. All are SIL Open Font License, bundled in assets/fonts. */
export type ClockFont = 'shoulders' | 'serif' | 'mono' | 'rounded' | 'orbit';
export type Glow = 0 | 1 | 2;
export type Backdrop = 'black' | 'halo' | 'horizon';
export type ClockSize = 'compact' | 'normal' | 'huge';
/** How a digit changes when the time does. */
export type DigitMotion = 'none' | 'fade' | 'slide' | 'flip' | 'pop';

export interface Look {
  /** The preset this look started from. */
  base: string;
  font: ClockFont;
  clock: string;
  accent: string;
  glow: Glow;
  backdrop: Backdrop;
  size: ClockSize;
  motion: DigitMotion;
}

export interface Preset extends Look {
  name: string;
  about: string;
  face: FaceKind;
}

export const clockFonts: Record<ClockFont, { name: string; family: string; /** Size relative to Big Shoulders. */ scale: number; lineHeight: number }> = {
  shoulders: { name: 'Classic', family: 'BigShouldersDisplay-Light', scale: 1, lineHeight: 0.86 },
  serif: { name: 'Editorial', family: 'DMSerifDisplay-Regular', scale: 0.74, lineHeight: 1.05 },
  mono: { name: 'Terminal', family: 'SpaceMono-Regular', scale: 0.72, lineHeight: 1.1 },
  rounded: { name: 'Soft', family: 'Quicksand-Light', scale: 0.74, lineHeight: 1.1 },
  orbit: { name: 'Future', family: 'Orbitron-Medium', scale: 0.56, lineHeight: 1.1 },
};

export const sizeScale: Record<ClockSize, number> = { compact: 0.78, normal: 1, huge: 1.18 };

export const presets: Preset[] = [
  { base: 'brass', motion: 'fade', name: 'Brass', about: 'Warm cream and brass, the original', face: 'monolith', font: 'shoulders', clock: '#f8e5c7', accent: '#cf9f46', glow: 0, backdrop: 'black', size: 'normal' },
  { base: 'neon', motion: 'pop', name: 'Neon', about: 'Cyan tubes with a magenta spark', face: 'monolith', font: 'orbit', clock: '#7df9ff', accent: '#ff3df2', glow: 2, backdrop: 'halo', size: 'normal' },
  { base: 'sunset', motion: 'slide', name: 'Sunset', about: 'Peach digits over a warm horizon', face: 'monolith', font: 'shoulders', clock: '#ffc09a', accent: '#ff6b5a', glow: 1, backdrop: 'horizon', size: 'huge' },
  { base: 'editorial', motion: 'flip', name: 'Editorial', about: 'A serif clock, like a magazine cover', face: 'monolith', font: 'serif', clock: '#f4efe6', accent: '#e86152', glow: 0, backdrop: 'black', size: 'normal' },
  { base: 'terminal', motion: 'slide', name: 'Terminal', about: 'Green phosphor, monospaced', face: 'stack', font: 'mono', clock: '#4dff9a', accent: '#4dff9a', glow: 1, backdrop: 'black', size: 'normal' },
  { base: 'arctic', motion: 'fade', name: 'Arctic', about: 'Ice blue, soft and rounded', face: 'monolith', font: 'rounded', clock: '#e3f3ff', accent: '#6cc4ff', glow: 1, backdrop: 'halo', size: 'normal' },
  { base: 'forest', motion: 'fade', name: 'Forest', about: 'Sage green on an analog dial', face: 'dial', font: 'rounded', clock: '#d6f0da', accent: '#8ed09c', glow: 0, backdrop: 'horizon', size: 'normal' },
  { base: 'paper', motion: 'flip', name: 'Paper', about: 'Pure white, nothing else', face: 'stack', font: 'shoulders', clock: '#ffffff', accent: '#9f9b94', glow: 0, backdrop: 'black', size: 'huge' },
];

export const defaultLook: Look = lookOf(presets[0]);

export function lookOf(p: Preset): Look {
  const { base, font, clock, accent, glow, backdrop, size, motion } = p;
  return { base, font, clock, accent, glow, backdrop, size, motion };
}

export function presetById(id: string): Preset | undefined {
  return presets.find((p) => p.base === id);
}

/** True when the look has been changed from the preset it started from. */
export function isCustomized(look: Look): boolean {
  const p = presetById(look.base);
  if (!p) return true;
  const a = lookOf(p);
  return (Object.keys(a) as (keyof Look)[]).some((k) => a[k] !== look[k]);
}

/** Swatches offered for the clock and accent colors. */
export const swatches = ['#f8e5c7', '#ffffff', '#ffc09a', '#ff6b5a', '#cf9f46', '#ffd84d', '#4dff9a', '#8ed09c', '#7df9ff', '#6cc4ff', '#b79cff', '#ff3df2'];

/** Hex color with an alpha, for glows and gradients. */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex.slice(0, 7)}${a}`;
}
