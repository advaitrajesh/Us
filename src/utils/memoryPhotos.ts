import coupleBrickImg from '../assets/photos/couple_brick.jpg';
import coupleCouchImg from '../assets/photos/couple_couch.jpg';
import coupleLightsImg from '../assets/photos/couple_lights.jpg';
import couplePlayfulImg from '../assets/photos/couple_playful.jpg';
import coupleRainImg from '../assets/photos/couple_rain.jpg';
import type { MilestoneInfo } from '../types';
import {
  getPhotoIdForMilestone,
  KEEPSAKE_PHOTO_LIST,
  type KeepsakePhotoId,
  type KeepsakePhotoMeta,
} from './memoryPhotoMap';

export interface KeepsakePhoto extends KeepsakePhotoMeta {
  src: string;
}

const PHOTO_SRC_MAP: Record<KeepsakePhotoId, string> = {
  lights: coupleLightsImg,
  hug: '/assets/aistudio/image_733e1aa7.png',
  rain: coupleRainImg,
  couch: coupleCouchImg,
  bw: '/assets/aistudio/image_6fb5e54c.png',
  playful: couplePlayfulImg,
  beach: '/assets/aistudio/image_006fba46.png',
  brick: coupleBrickImg,
};

export const KEEPSAKE_PHOTOS: KeepsakePhoto[] = KEEPSAKE_PHOTO_LIST.map((meta) => ({
  ...meta,
  src: PHOTO_SRC_MAP[meta.id],
}));

export const HERO_KEEPSAKE_PHOTO: KeepsakePhoto = KEEPSAKE_PHOTOS[0];

export function getPhotoForMilestone(milestone?: MilestoneInfo | null): KeepsakePhoto | null {
  const id = getPhotoIdForMilestone(milestone);
  if (!id) return null;
  return KEEPSAKE_PHOTOS.find((p) => p.id === id) ?? null;
}

export function getPhotoIndexById(id: KeepsakePhotoId): number {
  const idx = KEEPSAKE_PHOTOS.findIndex((p) => p.id === id);
  return idx >= 0 ? idx : 0;
}
