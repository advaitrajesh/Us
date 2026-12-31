import type { MilestoneInfo } from '../types';

export type KeepsakePhotoId =
  | 'lights'
  | 'hug'
  | 'rain'
  | 'couch'
  | 'bw'
  | 'playful'
  | 'beach'
  | 'brick'
  | 'thumbs'
  | 'scrunch'
  | 'goofy'
  | 'cheek'
  | 'tongue'
  | 'pizza';

export interface KeepsakePhotoMeta {
  id: KeepsakePhotoId;
  caption: string;
  alt: string;
  objectPosition: string;
  aspectRatio: number;
}

export const KEEPSAKE_PHOTO_LIST: readonly KeepsakePhotoMeta[] = [
  {
    id: 'goofy',
    caption: 'Always goofing around',
    alt: 'Durga laughing warmly while Advait poses playfully with a finger on his lip',
    objectPosition: '50% 24%',
    aspectRatio: 1.33,
  },
  {
    id: 'lights',
    caption: 'Under the warm lights',
    alt: 'Advait and Durga smiling at each other under warm night fairy lights',
    objectPosition: '50% 34%',
    aspectRatio: 0.84,
  },
  {
    id: 'hug',
    caption: 'Golden hour hugs',
    alt: 'Advait holding Durga close in warm golden sunlight beneath the trees',
    objectPosition: '52% 28%',
    aspectRatio: 0.76,
  },
  {
    id: 'rain',
    caption: 'After the rain',
    alt: 'Advait and Durga smiling together on a rainy evening',
    objectPosition: '50% 24%',
    aspectRatio: 1.31,
  },
  {
    id: 'couch',
    caption: 'Quiet laughs together',
    alt: 'Durga laughing while leaning her head toward Advait on the couch',
    objectPosition: '50% 26%',
    aspectRatio: 1.29,
  },
  {
    id: 'bw',
    caption: 'Right beside you',
    alt: 'Black and white candid moment of Durga smiling down beside Advait',
    objectPosition: '50% 26%',
    aspectRatio: 0.87,
  },
  {
    id: 'playful',
    caption: 'Never too serious',
    alt: 'Durga laughing while playfully holding Advait’s chin outdoors',
    objectPosition: '50% 24%',
    aspectRatio: 1.54,
  },
  {
    id: 'beach',
    caption: 'By the waves',
    alt: 'Advait and Durga playfully sparring together on a sunny beach by the sea',
    objectPosition: '50% 42%',
    aspectRatio: 0.62,
  },
  {
    id: 'brick',
    caption: 'Evening glow',
    alt: 'Advait and Durga smiling close together in front of a warm brick wall',
    objectPosition: '50% 22%',
    aspectRatio: 1.16,
  },
  {
    id: 'scrunch',
    caption: 'That nose scrunch',
    alt: 'Durga scrunching her nose with a big squinty smile right against Advait’s cheek',
    objectPosition: '50% 28%',
    aspectRatio: 0.75,
  },
  {
    id: 'thumbs',
    caption: 'Double thumbs up',
    alt: 'Advait and Durga smiling cheek-to-cheek giving double thumbs up',
    objectPosition: '50% 24%',
    aspectRatio: 0.75,
  },
  {
    id: 'cheek',
    caption: 'Zero serious photos',
    alt: 'Durga giving a cute skeptical frown while Advait puffs his cheek out beside her',
    objectPosition: '50% 22%',
    aspectRatio: 1.33,
  },
  {
    id: 'tongue',
    caption: 'Pure chaos',
    alt: 'Close-up goofy selfie of Durga sticking her tongue out while Advait gives a shocked side-eye',
    objectPosition: '50% 30%',
    aspectRatio: 0.75,
  },
  {
    id: 'pizza',
    caption: 'Pizza date energy',
    alt: 'Durga smiling cozily beside an excited Advait under the Domino’s sign',
    objectPosition: '50% 34%',
    aspectRatio: 1.33,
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

