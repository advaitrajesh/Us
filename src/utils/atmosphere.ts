import type { SpecialDateEffect } from '../types';

export interface TiltOffset {
  x: number; // normalized [-1..1]
  y: number; // normalized [-1..1]
}

export interface AuroraPalette {
  colors: [string, string, string];
  intensity: number;
}

/**
 * Clamps and normalizes phone gyroscope gamma/beta tilt angles into [-1..1]
 * with a tiny neutral pitch offset (~35° handheld viewing angle).
 */
export function normalizeDeviceTilt(gamma: number | null, beta: number | null): TiltOffset {
  const g = typeof gamma === 'number' && Number.isFinite(gamma) ? gamma : 0;
  const b = typeof beta === 'number' && Number.isFinite(beta) ? beta - 35 : 0;
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  return {
    x: clamp(g / 28),
    y: clamp(b / 28),
  };
}

/**
 * Smooth low-pass interpolation step so gyroscope and pointer parallax feel fluid and calm.
 */
export function lerpTilt(current: TiltOffset, target: TiltOffset, factor: number): TiltOffset {
  const k = Math.max(0, Math.min(1, factor));
  return {
    x: current.x + (target.x - current.x) * k,
    y: current.y + (target.y - current.y) * k,
  };
}

/**
 * Gentle slow breathing "heartbeat" luminance wave [0..1] cycling every ~4.8s.
 * Blends a soft primary inhale with a delicate echo pulse, never harsh or strobe-like.
 */
export function computeHeartbeatGlow(elapsedSeconds: number): number {
  const cycle = ((elapsedSeconds % 4.8) + 4.8) % 4.8 / 4.8;
  const primary = Math.pow(Math.max(0, Math.sin(cycle * Math.PI)), 2.2);
  const echoPhase = Math.max(0, 1 - Math.abs(cycle - 0.34) / 0.14);
  const echo = echoPhase * echoPhase * 0.28;
  return Math.max(0, Math.min(1, primary * 0.78 + echo));
}

/**
 * Returns soft upper-sky aurora / ember silk ribbon colors.
 * Ordinary nights carry a barely-there twilight whisper; special dates bloom vividly.
 */
export function getAuroraPaletteForEffect(effect: SpecialDateEffect): AuroraPalette {
  switch (effect) {
    case 'new-year':
      return {
        colors: ['rgba(255, 218, 146, 0.22)', 'rgba(202, 168, 248, 0.18)', 'rgba(255, 198, 214, 0.14)'],
        intensity: 1.0,
      };
    case 'birthday':
      return {
        colors: ['rgba(255, 178, 206, 0.24)', 'rgba(255, 224, 166, 0.19)', 'rgba(222, 184, 250, 0.15)'],
        intensity: 1.0,
      };
    case 'first-kiss':
      return {
        colors: ['rgba(255, 152, 178, 0.24)', 'rgba(255, 198, 142, 0.20)', 'rgba(232, 144, 184, 0.14)'],
        intensity: 1.0,
      };
    case 'anniversary':
      return {
        colors: ['rgba(255, 228, 168, 0.24)', 'rgba(248, 178, 208, 0.20)', 'rgba(210, 232, 255, 0.16)'],
        intensity: 1.0,
      };
    default:
      return {
        colors: ['rgba(255, 212, 176, 0.065)', 'rgba(228, 166, 206, 0.055)', 'rgba(176, 164, 236, 0.045)'],
        intensity: 0.55,
      };
  }
}
