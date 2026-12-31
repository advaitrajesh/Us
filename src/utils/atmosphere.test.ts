import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeHeartbeatGlow,
  getAuroraPaletteForEffect,
  lerpTilt,
  normalizeDeviceTilt,
} from './atmosphere';

test('normalizeDeviceTilt clamps extreme angles and centers around comfortable handheld tilt', () => {
  assert.deepEqual(normalizeDeviceTilt(0, 35), { x: 0, y: 0 });
  assert.deepEqual(normalizeDeviceTilt(90, 120), { x: 1, y: 1 });
  assert.deepEqual(normalizeDeviceTilt(-90, -50), { x: -1, y: -1 });
  assert.deepEqual(normalizeDeviceTilt(null, null), { x: 0, y: 0 });
});

test('lerpTilt moves smoothly toward target tilt', () => {
  const next = lerpTilt({ x: 0, y: 0 }, { x: 1, y: -1 }, 0.25);
  assert.equal(next.x, 0.25);
  assert.equal(next.y, -0.25);
});

test('computeHeartbeatGlow stays smoothly bounded between 0 and 1', () => {
  for (let t = 0; t <= 12; t += 0.15) {
    const val = computeHeartbeatGlow(t);
    assert.ok(val >= 0 && val <= 1, `Expected [0..1] at t=${t}, got ${val}`);
  }
  assert.ok(computeHeartbeatGlow(2.4) > computeHeartbeatGlow(0.05));
});

test('getAuroraPaletteForEffect boosts intensity on special dates vs quiet nights', () => {
  const quiet = getAuroraPaletteForEffect('none');
  const ny = getAuroraPaletteForEffect('new-year');
  const bday = getAuroraPaletteForEffect('birthday');
  const kiss = getAuroraPaletteForEffect('first-kiss');
  const ann = getAuroraPaletteForEffect('anniversary');

  assert.ok(ny.intensity > quiet.intensity);
  assert.equal(bday.colors.length, 3);
  assert.equal(kiss.colors.length, 3);
  assert.equal(ann.colors.length, 3);
});
