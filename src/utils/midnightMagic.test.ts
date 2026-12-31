import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEAL_HOLD_DURATION_MS,
  computeSealHoldProgress,
  createShootingStarArc,
  getNextHapticMilestone,
  sampleShootingStarPoint,
} from './midnightMagic';

test('computeSealHoldProgress clamps cleanly between 0 and 1', () => {
  assert.equal(computeSealHoldProgress(-100), 0);
  assert.equal(computeSealHoldProgress(0), 0);
  assert.equal(computeSealHoldProgress(SEAL_HOLD_DURATION_MS * 0.5), 0.5);
  assert.equal(computeSealHoldProgress(SEAL_HOLD_DURATION_MS * 2), 1);
});

test('getNextHapticMilestone fires gentle ticks at quarters and burst at completion', () => {
  assert.equal(getNextHapticMilestone(0.1, 0.2), null);
  assert.equal(getNextHapticMilestone(0.2, 0.27), 'tick');
  assert.equal(getNextHapticMilestone(0.49, 0.52), 'tick');
  assert.equal(getNextHapticMilestone(0.7, 0.78), 'tick');
  assert.equal(getNextHapticMilestone(0.95, 1.0), 'burst');
  assert.equal(getNextHapticMilestone(1.0, 1.0), null);
});

test('createShootingStarArc produces smooth bounded quadratic curve points', () => {
  const arc = createShootingStarArc(180, 140, 1440, 900, '#ffe8bc', 1);
  const start = sampleShootingStarPoint(arc, 0);
  const mid = sampleShootingStarPoint(arc, 0.5);
  const end = sampleShootingStarPoint(arc, 1);

  assert.ok(Math.abs(start.x - arc.x0) < 0.01);
  assert.ok(Math.abs(start.y - arc.y0) < 0.01);
  assert.ok(Math.abs(end.x - arc.x1) < 0.01);
  assert.ok(Math.abs(end.y - arc.y1) < 0.01);
  assert.ok(mid.x > start.x && mid.x < end.x);
  assert.ok(mid.y >= 12 && mid.y <= 900);
});
