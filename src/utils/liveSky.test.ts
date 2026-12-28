import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeLiveSkyState,
  formatRitualTimestamp,
  getLiveSkyPhase,
  getSpecialDateEffect,
} from './liveSky.ts';

test('getLiveSkyPhase maps hours accurately across dawn, day, dusk, and midnight', () => {
  assert.equal(getLiveSkyPhase(6).phase, 'dawn');
  assert.equal(getLiveSkyPhase(12).phase, 'day');
  assert.equal(getLiveSkyPhase(17).phase, 'dusk');
  assert.equal(getLiveSkyPhase(22).phase, 'midnight');
  assert.equal(getLiveSkyPhase(2).phase, 'midnight');
});

test('getSpecialDateEffect detects New Year, Durga birthday, First Kiss, and Anniversary', () => {
  assert.equal(getSpecialDateEffect(new Date(2026, 11, 31, 23, 55)).effect, 'new-year');
  assert.equal(getSpecialDateEffect(new Date(2027, 0, 1, 0, 5)).effect, 'new-year');
  assert.equal(getSpecialDateEffect(new Date(2027, 1, 2, 10, 0), '02-02').effect, 'birthday');
  assert.equal(getSpecialDateEffect(new Date(2027, 2, 27, 19, 0), '02-02', '2025-03-27').effect, 'first-kiss');
  assert.equal(getSpecialDateEffect(new Date(2027, 5, 15, 12, 0), '02-02', '2025-03-27', '2024-06-15').effect, 'anniversary');
  assert.equal(getSpecialDateEffect(new Date(2026, 7, 10, 12, 0)).effect, 'none');
});

test('computeLiveSkyState combines phase and special date effect', () => {
  const state = computeLiveSkyState(new Date(2027, 1, 2, 18, 0), '02-02', '2025-03-27', '2024-06-15');
  assert.equal(state.phase, 'dusk');
  assert.equal(state.specialEffect, 'birthday');
  assert.equal(state.specialLabel, 'Birthday Petals');
});

test('formatRitualTimestamp includes clock time and relative age', () => {
  const now = new Date('2026-12-26T05:30:00.000Z');
  const recent = new Date('2026-12-26T05:29:40.000Z').toISOString();
  const fiveMin = new Date('2026-12-26T05:25:00.000Z').toISOString();
  const older = new Date('2026-12-24T20:15:00.000Z').toISOString();

  assert.match(formatRitualTimestamp(recent, now), /^Just now · /);
  assert.match(formatRitualTimestamp(fiveMin, now), /^5m ago · /);
  assert.match(formatRitualTimestamp(older, now), /Dec 24 · /);
});
