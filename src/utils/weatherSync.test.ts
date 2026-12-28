import test from 'node:test';
import assert from 'node:assert/strict';
import { describeWeather, mapWmoWeatherCode } from './weatherSync';
import { getCountdownParts } from './liveSky';

test('mapWmoWeatherCode classifies clear, cloudy, mist, rain, snow, and storm codes', () => {
  assert.equal(mapWmoWeatherCode(0), 'clear');
  assert.equal(mapWmoWeatherCode(1), 'clear');
  assert.equal(mapWmoWeatherCode(2), 'cloudy');
  assert.equal(mapWmoWeatherCode(3), 'cloudy');
  assert.equal(mapWmoWeatherCode(45), 'mist');
  assert.equal(mapWmoWeatherCode(51), 'rain');
  assert.equal(mapWmoWeatherCode(63), 'rain');
  assert.equal(mapWmoWeatherCode(80), 'rain');
  assert.equal(mapWmoWeatherCode(73), 'snow');
  assert.equal(mapWmoWeatherCode(95), 'storm');
});

test('describeWeather formats weather labels with optional temperature', () => {
  assert.equal(describeWeather('rain', 18.6), 'Soft rain · 19°C');
  assert.equal(describeWeather('clear', null), 'Clear sky');
  assert.equal(describeWeather('mist', 12), 'Gentle mist · 12°C');
});

test('getCountdownParts breaks down future timestamp and clamps at midnight', () => {
  const target = Date.UTC(2027, 0, 1, 0, 0, 0);
  const before = target - ((5 * 86400 + 3 * 3600 + 14 * 60 + 29) * 1000);
  assert.deepEqual(getCountdownParts(target, before), {
    reached: false,
    days: 5,
    hours: 3,
    minutes: 14,
    seconds: 29,
    totalMs: target - before,
  });
  assert.equal(getCountdownParts(target, target + 5000).reached, true);
  assert.equal(getCountdownParts(target, target + 5000).days, 0);
});
