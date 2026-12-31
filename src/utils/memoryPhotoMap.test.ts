import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getPhotoIdForMilestone,
  getSwipeDirection,
  KEEPSAKE_PHOTO_LIST,
  shouldUseSegmentedProgress,
  wrapSlideIndex,
} from './memoryPhotoMap';

test('keepsake photo list contains 14 distinct curated photos with goofy first', () => {
  const ids = new Set(KEEPSAKE_PHOTO_LIST.map((p) => p.id));
  assert.equal(ids.size, 14);
  assert.equal(KEEPSAKE_PHOTO_LIST[0].id, 'goofy');
  assert.equal(shouldUseSegmentedProgress(KEEPSAKE_PHOTO_LIST.length), false);
  for (const item of KEEPSAKE_PHOTO_LIST) {
    assert.ok(item.caption.trim().length > 0);
    assert.ok(item.alt.trim().length > 0);
  }
});

test('maps special milestones to expected keepsake photos', () => {
  assert.equal(getPhotoIdForMilestone({ id: 'origin', kind: 'origin' }), 'lights');
  assert.equal(getPhotoIdForMilestone({ id: 'first-kiss', kind: 'special' }), 'rain');
  assert.equal(getPhotoIdForMilestone({ id: 'half-year', kind: 'season' }), 'couch');
  assert.equal(getPhotoIdForMilestone({ id: 'eve-2025', kind: 'holiday' }), 'lights');
  assert.equal(getPhotoIdForMilestone({ id: 'val-2025', kind: 'holiday' }), 'brick');
  assert.equal(getPhotoIdForMilestone({ id: 'bday-2026', kind: 'birthday' }), 'playful');
  assert.equal(getPhotoIdForMilestone({ id: 'year-1', kind: 'anniversary' }), 'couch');
  assert.equal(getPhotoIdForMilestone({ id: 'year-2', kind: 'anniversary' }), 'lights');
});

test('returns null for ordinary days and round-day milestones', () => {
  assert.equal(getPhotoIdForMilestone(null), null);
  assert.equal(getPhotoIdForMilestone(undefined), null);
  assert.equal(getPhotoIdForMilestone({ id: 'day-200', kind: 'hundred' }), null);
  assert.equal(getPhotoIdForMilestone({ id: 'ny-2026', kind: 'holiday' }), null);
});

test('wraps slide indices safely in both directions', () => {
  assert.equal(wrapSlideIndex(0, -1, 5), 4);
  assert.equal(wrapSlideIndex(4, 1, 5), 0);
  assert.equal(wrapSlideIndex(2, 1, 5), 3);
  assert.equal(wrapSlideIndex(0, -12, 5), 3);
  assert.equal(wrapSlideIndex(0, 1, 0), 0);
});

test('switches from segmented story bars to continuous progress bar for large albums', () => {
  assert.equal(shouldUseSegmentedProgress(5), true);
  assert.equal(shouldUseSegmentedProgress(12), true);
  assert.equal(shouldUseSegmentedProgress(13), false);
  assert.equal(shouldUseSegmentedProgress(48), false);
});

test('detects horizontal swipes while ignoring vertical scrolling and small taps', () => {
  assert.equal(getSwipeDirection(-64, 10), 'next');
  assert.equal(getSwipeDirection(70, -8), 'prev');
  assert.equal(getSwipeDirection(-20, 4), null);
  assert.equal(getSwipeDirection(-55, 80), null);
});
