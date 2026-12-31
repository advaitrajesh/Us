export const SEAL_HOLD_DURATION_MS = 1100;

export function computeSealHoldProgress(
  elapsedMs: number,
  durationMs: number = SEAL_HOLD_DURATION_MS
): number {
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(1, elapsedMs / durationMs));
}

export function getNextHapticMilestone(
  prevProgress: number,
  nextProgress: number
): 'tick' | 'burst' | null {
  if (nextProgress >= 1 && prevProgress < 1) return 'burst';
  for (const step of [0.25, 0.5, 0.75]) {
    if (prevProgress < step && nextProgress >= step) {
      return 'tick';
    }
  }
  return null;
}

export interface ShootingStarArc {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  durationSec: number;
  color: string;
}

export function createShootingStarArc(
  startX: number,
  startY: number,
  width: number,
  height: number,
  color: string = '#ffe8bc',
  dirSeed: number = 1
): ShootingStarArc {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  // Arc gently across the sky toward the opposite half of the viewport
  const goRight = startX < safeW * 0.5 ? true : dirSeed >= 0 ? false : true;
  const spanX = safeW * (goRight ? 0.36 : -0.36);
  const x0 = Math.max(20, Math.min(safeW - 20, startX));
  const y0 = Math.max(24, Math.min(safeH * 0.55, startY));
  const x1 = Math.max(20, Math.min(safeW - 20, x0 + spanX));
  const y1 = Math.min(safeH * 0.64, y0 + safeH * 0.14);
  const cx = (x0 + x1) * 0.5;
  const cy = Math.max(12, Math.min(y0, y1) - safeH * 0.06);

  return {
    x0,
    y0,
    cx,
    cy,
    x1,
    y1,
    durationSec: 1.05,
    color,
  };
}

export function sampleShootingStarPoint(
  arc: ShootingStarArc,
  progress: number
): { x: number; y: number } {
  const t = Math.max(0, Math.min(1, progress));
  const mt = 1 - t;
  return {
    x: mt * mt * arc.x0 + 2 * mt * t * arc.cx + t * t * arc.x1,
    y: mt * mt * arc.y0 + 2 * mt * t * arc.cy + t * t * arc.y1,
  };
}
