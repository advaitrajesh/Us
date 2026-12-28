import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToKey,
  computeElapsedBreakdown,
  diffCalendarDays,
  generateMilestones,
  getNextBirthdayCountdown,
  getNextUpcomingMilestones,
  isValidDateKey,
} from './dateUtils';
import { findClosestLeaf, generateTreeGeometry } from './treeMath';

test('diffCalendarDays computes exact span from June 15, 2024 to Dec 24, 2026', () => {
  assert.equal(diffCalendarDays('2024-06-15', '2024-06-15'), 0);
  assert.equal(diffCalendarDays('2024-06-15', '2024-06-16'), 1);
  assert.equal(diffCalendarDays('2024-06-15', '2025-06-15'), 365);
  assert.equal(diffCalendarDays('2024-06-15', '2026-06-15'), 730);
  assert.equal(diffCalendarDays('2024-06-15', '2026-12-24'), 922);
});

test('addDaysToKey handles leap years accurately', () => {
  assert.equal(addDaysToKey('2024-02-28', 1), '2024-02-29');
  assert.equal(addDaysToKey('2024-02-28', 2), '2024-03-01');
  assert.equal(addDaysToKey('2024-06-15', 99), '2024-09-22');
});

test('computeElapsedBreakdown produces exact years, months, days, and inclusive leaves', () => {
  const now = new Date(2026, 11, 24, 17, 19, 30); // Dec 24, 2026
  const res = computeElapsedBreakdown('2024-06-15', now);
  assert.equal(res.years, 2);
  assert.equal(res.months, 6);
  assert.equal(res.days, 9);
  assert.equal(res.totalElapsedDays, 922);
  assert.equal(res.inclusiveDayCount, 923);
  assert.equal(res.hours, 17);
  assert.equal(res.minutes, 19);
  assert.equal(res.seconds, 30);
});

test('isValidDateKey rejects invalid dates', () => {
  assert.equal(isValidDateKey('2024-06-15'), true);
  assert.equal(isValidDateKey('2024-02-30'), false);
  assert.equal(isValidDateKey('not-a-date'), false);
});

test('generateMilestones includes origin, First Kiss (Mar 27 2025), Birthdays (Feb 2), anniversaries, and Today', () => {
  const milestones = generateMilestones('2024-06-15', 923, {
    partnerBirthday: '02-02',
    firstKissDate: '2025-03-27',
    partnerShortName: 'Durga',
  });
  const labels = milestones.map((m) => m.label);
  assert.ok(labels.includes('The Day It All Began'));
  assert.ok(labels.includes('Our First Kiss'));
  assert.ok(labels.includes("Durga's Birthday (2025)"));
  assert.ok(labels.includes("Durga's Birthday (2026)"));
  assert.ok(labels.includes('Day 100'));
  assert.ok(labels.includes('One Year Anniversary'));
  assert.ok(labels.includes('Day 500'));
  assert.ok(labels.includes('Two Year Anniversary'));
  assert.ok(milestones.some((m) => m.dayNumber === 923 && m.kind === 'today'));
  assert.equal(milestones.find((m) => m.id === 'first-kiss')?.dayNumber, 286);
  assert.equal(milestones.find((m) => m.id === 'bday-2025')?.dayNumber, 233);
  assert.equal(milestones.find((m) => m.id === 'bday-2026')?.dayNumber, 598);
  // Strictly ascending by dayNumber
  for (let i = 1; i < milestones.length; i += 1) {
    assert.ok(milestones[i].dayNumber > milestones[i - 1].dayNumber);
  }
});

test('getNextUpcomingMilestones reports June 15, 2027, Day 1000, and Feb 2 2027 birthday', () => {
  const upcoming = getNextUpcomingMilestones('2024-06-15', 923);
  assert.equal(upcoming.nextAnniversary.label, '3rd Anniversary');
  assert.equal(upcoming.nextAnniversary.dateKey, '2027-06-15');
  assert.equal(upcoming.nextRoundDay.dayNumber, 1000);
  assert.equal(upcoming.nextRoundDay.daysRemaining, 77);
  const bday = getNextBirthdayCountdown('2024-06-15', 923, '02-02');
  assert.equal(bday.dateKey, '2027-02-02');
  assert.equal(bday.daysRemaining, 40);
});

test('generateTreeGeometry creates EXACTLY one unique, bounded, deterministic leaf per day', () => {
  const g1 = generateTreeGeometry(923, '2024-06-15', 20240615);
  const g2 = generateTreeGeometry(923, '2024-06-15', 20240615);

  assert.equal(g1.leaves.length, 923);
  assert.equal(g1.leaves[0].dayNumber, 1);
  assert.equal(g1.leaves[0].dateKey, '2024-06-15');
  assert.equal(g1.leaves[922].dayNumber, 923);
  assert.equal(g1.leaves[922].dateKey, '2026-12-24');

  // Every leaf coordinate is deterministic and bounded inside the canopy stage
  const uniqueDays = new Set<number>();
  for (let i = 0; i < g1.leaves.length; i += 1) {
    const a = g1.leaves[i];
    const b = g2.leaves[i];
    uniqueDays.add(a.dayNumber);
    assert.equal(a.x, b.x);
    assert.equal(a.y, b.y);
    assert.ok(a.x >= 0.05 && a.x <= 0.95);
    assert.ok(a.y >= 0.05 && a.y <= 0.70);
  }
  assert.equal(uniqueDays.size, 923);
});

test('findClosestLeaf hits the newest crown leaf when hovering near the top', () => {
  const geom = generateTreeGeometry(923, '2024-06-15');
  const today = geom.leaves[922];
  const hit = findClosestLeaf(geom.leaves, today.x + 0.002, today.y - 0.002, 0.03);
  assert.ok(hit);
  assert.equal(hit.dayNumber, 923);
  assert.equal(findClosestLeaf(geom.leaves, 0.02, 0.95, 0.03), null);
});
