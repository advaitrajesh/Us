import type { MilestoneInfo } from '../types';

export type KeepsakePhotoId =
  | 'lights'
  | 'hug'
  | 'rain'
  | 'couch'
  | 'bw'
  | 'playful'
  | 'beach'
  | 'brick';

export interface KeepsakePhotoMeta {
  id: KeepsakePhotoId;
  caption: string;
  alt: string;
  objectPosition: string;
}

export const KEEPSAKE_PHOTO_LIST: readonly KeepsakePhotoMeta[] = [
  {
    id: 'lights',
    caption: 'Under the warm lights',
    alt: 'Advait and Durga smiling at each other under warm night fairy lights',
    objectPosition: '50% 34%',
  },
  {
    id: 'hug',
    caption: 'Golden hour hugs',
    alt: 'Advait holding Durga close in warm golden sunlight beneath the trees',
    objectPosition: '52% 28%',
  },
  {
    id: 'rain',
    caption: 'After the rain',
    alt: 'Advait and Durga smiling together on a rainy evening',
    objectPosition: '50% 24%',
  },
  {
    id: 'couch',
    caption: 'Quiet laughs together',
    alt: 'Durga laughing while leaning her head toward Advait on the couch',
    objectPosition: '50% 26%',
  },
  {
    id: 'bw',
    caption: 'Right beside you',
    alt: 'Black and white candid moment of Durga smiling down beside Advait',
    objectPosition: '50% 26%',
  },
  {
    id: 'playful',
    caption: 'Never too serious',
    alt: 'Durga laughing while playfully holding Advait’s chin outdoors',
    objectPosition: '50% 24%',
  },
  {
    id: 'beach',
    caption: 'By the waves',
    alt: 'Advait and Durga playfully sparring together on a sunny beach by the sea',
    objectPosition: '50% 42%',
  },
  {
    id: 'brick',
    caption: 'Evening glow',
    alt: 'Advait and Durga smiling close together in front of a warm brick wall',
    objectPosition: '50% 22%',
  },
] as const;

/**
 * Pure deterministic mapping from milestone leaves to tucked keepsake photos.
 * Ordinary days return null so leaf drawers stay calm and uncluttered.
 */
export function getPhotoIdForMilestone(
  milestone?: Pick<MilestoneInfo, 'id' | 'kind'> | null
): KeepsakePhotoId | null {
  if (!milestone) return null;
  if (milestone.id === 'origin' || milestone.kind === 'origin') return 'lights';
  if (milestone.id === 'first-kiss') return 'rain';
  if (milestone.id === 'half-year') return 'couch';
  if (milestone.id.startsWith('eve-')) return 'lights';
  if (milestone.id.startsWith('val-')) return 'brick';
  if (milestone.kind === 'birthday' || milestone.id.startsWith('bday-')) return 'playful';
  if (milestone.kind === 'anniversary' || milestone.id.startsWith('year-')) {
    return milestone.id === 'year-1' ? 'couch' : 'lights';
  }
  if (milestone.kind === 'today' || milestone.id === 'today') return 'lights';
  return null;
}

export function wrapSlideIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}

/**
 * Use segmented story bars for small sets (<= 12 photos).
 * For large albums, switch to one continuous progress bar so phone headers stay clean.
 */
export function shouldUseSegmentedProgress(total: number): boolean {
  return total > 0 && total <= 12;
}

export function getSwipeDirection(
  deltaX: number,
  deltaY: number,
  thresholdPx = 42
): 'next' | 'prev' | null {
  if (Math.abs(deltaX) < thresholdPx) return null;
  if (Math.abs(deltaY) > Math.abs(deltaX) * 0.85) return null;
  return deltaX < 0 ? 'next' : 'prev';
}

