import type { FaceKind } from './settings';

export const faceInfo: { kind: FaceKind; name: string; about: string; widgets: boolean }[] = [
  { kind: 'monolith', name: 'Monolith', about: 'The time, as large as it gets', widgets: false },
  { kind: 'stack', name: 'Stack', about: 'Hours over minutes, with a widget stack', widgets: false },
  { kind: 'dial', name: 'Dial', about: 'Analog, with the date and a widget stack', widgets: false },
  { kind: 'dual', name: 'Dual', about: 'Two time zones side by side', widgets: false },
  { kind: 'trio', name: 'Trio', about: 'Widgets, the clock, widgets', widgets: true },
  { kind: 'wide', name: 'Wide', about: 'The clock, then two widget stacks', widgets: true },
  { kind: 'mirror', name: 'Mirror', about: 'Two widget stacks, then the clock', widgets: true },
  { kind: 'focus', name: 'Focus', about: 'The clock beside one big widget', widgets: true },
  { kind: 'quad', name: 'Quad', about: 'The clock beside a 2 x 2 grid of widgets', widgets: true },
  { kind: 'banner', name: 'Banner', about: 'A clock strip over three widget stacks', widgets: true },
];

export const faceName = (k: FaceKind) => faceInfo.find((f) => f.kind === k)?.name ?? k;

/** The Layout button on the display cycles through every face in this order. */
export function nextFace(k: FaceKind): FaceKind {
  const i = faceInfo.findIndex((f) => f.kind === k);
  return faceInfo[(i + 1) % faceInfo.length].kind;
}
