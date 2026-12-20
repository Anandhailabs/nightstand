import type { FaceKind } from './settings';

/** One column of a layout: the clock, one widget stack, or a 2x2 grid of stacks. */
export type Slot = { kind: 'clock'; flex?: number } | { kind: 'stack'; i: number; flex?: number } | { kind: 'grid'; i: [number, number, number, number]; flex?: number };

export interface LayoutSpec {
  /** Columns left to right. Banner layouts put the clock in a strip on top instead. */
  columns: Slot[];
  banner?: boolean;
}

/** Faces that show widgets on the same screen as the clock, without a second page. */
export const widgetLayouts: Partial<Record<FaceKind, LayoutSpec>> = {
  trio: { columns: [{ kind: 'stack', i: 0 }, { kind: 'clock' }, { kind: 'stack', i: 1 }] },
  wide: { columns: [{ kind: 'clock' }, { kind: 'stack', i: 0 }, { kind: 'stack', i: 1 }] },
  mirror: { columns: [{ kind: 'stack', i: 0 }, { kind: 'stack', i: 1 }, { kind: 'clock' }] },
  focus: { columns: [{ kind: 'clock' }, { kind: 'stack', i: 0, flex: 1.8 }] },
  quad: { columns: [{ kind: 'clock' }, { kind: 'grid', i: [0, 1, 2, 3], flex: 2.2 }] },
  banner: { banner: true, columns: [{ kind: 'stack', i: 0 }, { kind: 'stack', i: 1 }, { kind: 'stack', i: 2 }] },
};

export const isWidgetLayout = (face: FaceKind) => face in widgetLayouts;

/** Which stacks a layout shows, for the Widgets screen. */
export function stacksUsed(face: FaceKind): number[] {
  const spec = widgetLayouts[face];
  if (!spec) return face === 'stack' || face === 'dial' ? [0, 1] : [0, 1];
  const out = new Set<number>();
  for (const s of spec.columns) {
    if (s.kind === 'stack') out.add(s.i);
    if (s.kind === 'grid') s.i.forEach((i) => out.add(i));
  }
  return [...out].sort();
}

export type ClockWidth = 'narrow' | 'medium' | 'wide';
export type Spacing = 'tight' | 'normal' | 'roomy';
export type TileFill = 'filled' | 'outline' | 'clear';
export type Corners = 'square' | 'soft' | 'round';

export interface LayoutPrefs {
  clockWidth: ClockWidth;
  spacing: Spacing;
  tile: TileFill;
  corners: Corners;
  showDate: boolean;
}

export const defaultLayoutPrefs: LayoutPrefs = {
  clockWidth: 'medium',
  spacing: 'normal',
  tile: 'filled',
  corners: 'round',
  showDate: true,
};

export const clockFlex: Record<ClockWidth, number> = { narrow: 0.7, medium: 0.9, wide: 1.25 };
export const gapOf: Record<Spacing, number> = { tight: 12, normal: 24, roomy: 40 };
export const radiusOf: Record<Corners, number> = { square: 8, soft: 18, round: 28 };
