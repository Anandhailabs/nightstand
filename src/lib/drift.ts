/**
 * Burn-in protection: the whole display layer drifts slowly around a small
 * circle, one step per minute, so no pixel shows the same thing all night.
 */
export function driftOffset(minuteIndex: number, radius = 8): { x: number; y: number } {
  const steps = 16;
  const angle = ((minuteIndex % steps) / steps) * Math.PI * 2;
  return { x: Math.round(Math.cos(angle) * radius), y: Math.round(Math.sin(angle) * radius) };
}
