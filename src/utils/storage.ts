import type {
  BucketListItem,
  CoupleProfile,
  LanternGlow,
  MemoryEntry,
  MemoryGlow,
  SkyThemeId,
  SparkleNote,
  WishLantern,
} from '../types';
import { DEFAULT_START_DATE, isValidDateKey } from './dateUtils';

const PROFILE_KEY = 'our_twinkling_tree_profile_v2';
const MEMORIES_KEY = 'our_twinkling_tree_memories_v2';
const SPARKLES_KEY = 'our_twinkling_tree_sparkles_v1';
const LANTERNS_KEY = 'our_twinkling_tree_lanterns_v1';
const BUCKET_KEY = 'our_twinkling_tree_bucket_v1';
const LIVE_SKY_KEY = 'our_twinkling_tree_live_sky_v1';
const MIDNIGHT_SEAL_KEY = 'our_twinkling_tree_midnight_seal_v1';
const WEATHER_SYNC_KEY = 'our_twinkling_tree_weather_sync_v1';
const FIREWORKS_KEY = 'our_twinkling_tree_fireworks_v1';
const MOON_NOTE_KEY = 'our_twinkling_tree_moon_note_v1';

const LEGACY_SEED_BUCKET_IDS = new Set(['seed-bucket-1', 'seed-bucket-2', 'seed-bucket-3']);

const BUCKET_TITLES: readonly string[] = [
  'House on the sea shore',
  'Lantern Festival, Thailand',
  'Stargazing picnic',
  'Roadtrip',
  'Photobooth',
  'Pottery',
  'Skydiving / Bungee jumping',
  'Deep-sea diving',
  'Rollercoaster',
  'Salsa',
  'Onam / Vishu together',
  'Horror movie in theatres',
  'Visit Sinquerim Beach',
  'Watch European football in a stadium',
  'Karaoke night',
  'Train ride together',
  'Outdoor movie night (projector)',
  'Hot air balloon',
  'Bun Parotta and beef',
  'Running a marathon together',
  'Home movie date',
  'Driveway movie',
  'Horse riding',
  'Sitting at Marine Drive',
  'Spain + Italy + Monaco + Paris + Venice',
  'Charter plane and fly beside each other',
  'Make dinner and feed my love',
  'Royal Opera House Ballet',
  'Stargazing',
];

export const DEFAULT_BUCKET_LIST: BucketListItem[] = BUCKET_TITLES.map((title, idx) => ({
  id: `seed-advait-bucket-${idx + 1}`,
  title,
  completed: false,
  // Descending seconds keep Advait's exact written order under newest-first sorting
  createdAt: `2026-12-29T00:00:${String(Math.max(0, 59 - idx)).padStart(2, '0')}.000Z`,
}));

export const DEFAULT_MOON_NOTE =
  "If you're reading this at 2 AM looking up at the moon, know I'm probably looking up at it too — quietly thinking about how lucky I am that you're mine.";

const LEGACY_DEFAULT_LETTER_BODY =
  'Happy New Year, my love. I wanted to give you something that quietly grows with us long after the midnight fireworks fade.\n\nEvery single leaf on this tree is a real day we have shared since June 15, 2024 — our first hundred days, your birthdays, our first kiss on March 27, 2025, and every quiet laugh in between. Look closely at the stars too — I hid a heart and a D in the sky just for you.\n\nWhenever you miss me or want to smile, tap any glowing light. Tomorrow there will be one more.';

export const DEFAULT_PROFILE: CoupleProfile = {
  title: 'Our Twinkling Tree',
  names: 'Durga & Advait',
  partnerFullName: 'Durga Deepak Nair',
  partnerBirthday: '02-02',
  firstKissDate: '2025-03-27',
  subtitle: 'One glowing leaf for every day since June 15, 2024',
  startDate: DEFAULT_START_DATE,
  revealEyebrow: 'For Durga Deepak Nair',
  revealTitle: 'Happy New Year, Durga',
  letterGreeting: 'My dearest Durga,',
  letterBody:
    "Happy New Year, my love.\nI love you a whole lot.\nI am very excited to spend all the upcoming years with you.\nIt is going to be us and our pets with the convertible Porsche and an American Muscle.\n\nWe could then have infinite sleepovers.\nI want to roll over to the side of my bed and see you.\nI can still see in my head how you were asleep on me.\nI can't wait to marry you..the thought of it makes me very very emotional hehe.\nI want to wipe your tears,hold your hand,take care of you,and have the rest of my life with you and ofcourse hold your hair back when you puke and clean up too.\n\nYou, my love, is the greatest thing that has happened to me.\nI miss cuddling with you.\nI miss the whole of you.\nI miss your nose scrunch.\nI miss your goofiness.\nI miss you so much that you would never understand(hehe)\nAYEAYE hehe(so cheesy)\n\nThank you for sticking with me when times got hard.\nI love you more than I could ever express(in words-otherwise yes I do love loud)\nLike I said before, that is the only instance I feel my vocabulary is lacking.\nI have been working on this for like a week. I hope you really like it.",
  letterSignOff: 'Always yours, Advait',
  songTitle: 'Iris (Instrumental)',
  songArtist: 'The Goo Goo Dolls',
  songUrl: 'https://www.youtube.com/watch?v=68GO810RAEk',
  theme: 'midnight-rose',
};

export const DEFAULT_SEED_MEMORIES: MemoryEntry[] = [
  {
    dayNumber: 1,
    dateKey: '2024-06-15',
    title: 'Where Our Tree Took Root',
    note: 'The very first glowing leaf. June 15, 2024 — the day everything quietly became softer, warmer, and brighter.',
    glow: 'gold',
    pinned: true,
    updatedAt: '2024-06-15T20:00:00.000Z',
  },
  {
    dayNumber: 100,
    dateKey: '2024-09-22',
    title: 'Our First Hundred Days',
    note: 'One hundred days of discovering each other’s favorite songs, stories, and laughs.',
    glow: 'rose',
    pinned: true,
    updatedAt: '2024-09-22T20:00:00.000Z',
  },
  {
    dayNumber: 233,
    dateKey: '2025-02-02',
    title: "Durga's Birthday 2025",
    note: 'Celebrating the day Durga Deepak Nair came into this world. So lucky our paths crossed.',
    glow: 'lavender',
    pinned: true,
    updatedAt: '2025-02-02T20:00:00.000Z',
  },
  {
    dayNumber: 286,
    dateKey: '2025-03-27',
    title: 'Our First Kiss',
    note: 'March 27, 2025 — forever one of the brightest rose-gold lanterns in this whole canopy.',
    glow: 'rose',
    pinned: true,
    updatedAt: '2025-03-27T20:00:00.000Z',
  },
  {
    dayNumber: 366,
    dateKey: '2025-06-15',
    title: 'One Full Year Together',
    note: 'Every season came and went, and somehow we only grew closer with every single leaf.',
    glow: 'gold',
    pinned: true,
    updatedAt: '2025-06-15T20:00:00.000Z',
  },
  {
    dayNumber: 598,
    dateKey: '2026-02-02',
    title: "Durga's Birthday 2026",
    note: 'Another year of you shining brighter than every single star on this screen.',
    glow: 'lavender',
    pinned: true,
    updatedAt: '2026-02-02T20:00:00.000Z',
  },
  {
    dayNumber: 731,
    dateKey: '2026-06-15',
    title: 'Two Years Under the Stars',
    note: 'Two golden years, hundreds of memories, and an entire canopy still twinkling ahead of us.',
    glow: 'pearl',
    pinned: true,
    updatedAt: '2026-06-15T20:00:00.000Z',
  },
];

function canUseStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function loadProfile(): CoupleProfile {
  if (!canUseStorage()) return { ...DEFAULT_PROFILE };
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<CoupleProfile>;
    const theme: SkyThemeId =
      parsed.theme === 'starlight-gold' || parsed.theme === 'aurora-pearl' || parsed.theme === 'midnight-rose'
        ? parsed.theme
        : DEFAULT_PROFILE.theme;
    const startDate =
      typeof parsed.startDate === 'string' && isValidDateKey(parsed.startDate)
        ? parsed.startDate
        : DEFAULT_START_DATE;

    return {
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : DEFAULT_PROFILE.title,
      names: typeof parsed.names === 'string' && parsed.names.trim() ? parsed.names : DEFAULT_PROFILE.names,
      partnerFullName:
        typeof parsed.partnerFullName === 'string' && parsed.partnerFullName.trim()
          ? parsed.partnerFullName
          : DEFAULT_PROFILE.partnerFullName,
      partnerBirthday:
        typeof parsed.partnerBirthday === 'string' && /^\d{2}-\d{2}$/.test(parsed.partnerBirthday)
          ? parsed.partnerBirthday
          : DEFAULT_PROFILE.partnerBirthday,
      firstKissDate:
        typeof parsed.firstKissDate === 'string' && isValidDateKey(parsed.firstKissDate)
          ? parsed.firstKissDate
          : DEFAULT_PROFILE.firstKissDate,
      subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : DEFAULT_PROFILE.subtitle,
      startDate,
      revealEyebrow:
        typeof parsed.revealEyebrow === 'string' && parsed.revealEyebrow.trim()
          ? parsed.revealEyebrow
          : DEFAULT_PROFILE.revealEyebrow,
      revealTitle:
        typeof parsed.revealTitle === 'string' && parsed.revealTitle.trim()
          ? parsed.revealTitle
          : DEFAULT_PROFILE.revealTitle,
      letterGreeting:
        typeof parsed.letterGreeting === 'string' && parsed.letterGreeting.trim()
          ? parsed.letterGreeting
          : DEFAULT_PROFILE.letterGreeting,
      letterBody:
        typeof parsed.letterBody === 'string' &&
        parsed.letterBody.trim() &&
        parsed.letterBody.trim() !== LEGACY_DEFAULT_LETTER_BODY
          ? parsed.letterBody
          : DEFAULT_PROFILE.letterBody,
      letterSignOff:
        typeof parsed.letterSignOff === 'string' && parsed.letterSignOff.trim()
          ? parsed.letterSignOff
          : DEFAULT_PROFILE.letterSignOff,
      songTitle:
        typeof parsed.songTitle === 'string' &&
        parsed.songTitle.trim() &&
        !(typeof parsed.songUrl === 'string' && parsed.songUrl.includes('1dGr1c8CrMLDpV6mPbImSI'))
          ? parsed.songTitle
          : DEFAULT_PROFILE.songTitle,
      songArtist:
        typeof parsed.songArtist === 'string' &&
        parsed.songArtist.trim() &&
        !(typeof parsed.songUrl === 'string' && parsed.songUrl.includes('1dGr1c8CrMLDpV6mPbImSI'))
          ? parsed.songArtist
          : DEFAULT_PROFILE.songArtist,
      songUrl:
        typeof parsed.songUrl === 'string' &&
        sanitizeExternalUrl(parsed.songUrl) &&
        !parsed.songUrl.includes('1dGr1c8CrMLDpV6mPbImSI')
          ? sanitizeExternalUrl(parsed.songUrl)
          : DEFAULT_PROFILE.songUrl,
      theme,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveProfile(profile: CoupleProfile): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMemories(): Record<number, MemoryEntry> {
  const initialMap: Record<number, MemoryEntry> = {};
  for (const m of DEFAULT_SEED_MEMORIES) {
    initialMap[m.dayNumber] = m;
  }

  if (!canUseStorage()) return initialMap;
  try {
    const raw = window.localStorage.getItem(MEMORIES_KEY);
    if (!raw) return initialMap;
    const parsed = JSON.parse(raw) as Record<string, MemoryEntry>;
    const cleaned: Record<number, MemoryEntry> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const dayNum = Number(k);
      if (!Number.isFinite(dayNum) || dayNum < 1 || !v || typeof v.note !== 'string') continue;
      cleaned[dayNum] = {
        dayNumber: dayNum,
        dateKey: typeof v.dateKey === 'string' ? v.dateKey : '',
        title: typeof v.title === 'string' ? v.title : '',
        note: v.note,
        glow: v.glow === 'rose' || v.glow === 'pearl' || v.glow === 'lavender' || v.glow === 'gold' ? v.glow : 'gold',
        pinned: Boolean(v.pinned),
        updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : new Date().toISOString(),
      };
    }
    return Object.keys(cleaned).length > 0 ? cleaned : initialMap;
  } catch {
    return initialMap;
  }
}

export function saveMemories(memories: Record<number, MemoryEntry>): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportKeepsakeJson(profile: CoupleProfile, memories: Record<number, MemoryEntry>): string {
  return JSON.stringify(
    {
      version: 2,
      exportedAt: new Date().toISOString(),
      profile,
      memories: Object.values(memories).sort((a, b) => a.dayNumber - b.dayNumber),
    },
    null,
    2
  );
}

const DEFAULT_SEED_SPARKLES: SparkleNote[] = [
  {
    id: 'seed-welcome-sparkle',
    senderName: 'Advait',
    message: 'Thinking of you under the stars tonight, Durga. Send me a sparkle whenever you miss me.',
    glow: 'rose',
    createdAt: '2026-12-26T00:00:00.000Z',
  },
];

const DEFAULT_SEED_LANTERNS: WishLantern[] = [
  {
    id: 'seed-new-year-lantern',
    authorName: 'Advait',
    wish: 'More quiet nights, endless laughter, and every season ahead with you.',
    glow: 'gold',
    createdAt: '2026-12-26T00:00:00.000Z',
  },
];

function cleanMemoryGlow(glow: unknown): MemoryGlow {
  return glow === 'rose' || glow === 'pearl' || glow === 'lavender' || glow === 'gold'
    ? glow
    : 'gold';
}

function cleanLanternGlowLocal(glow: unknown): LanternGlow {
  return glow === 'rose' || glow === 'pearl' || glow === 'gold' ? glow : 'gold';
}

export function loadSparkles(): SparkleNote[] {
  if (!canUseStorage()) return [...DEFAULT_SEED_SPARKLES];
  try {
    const raw = window.localStorage.getItem(SPARKLES_KEY);
    if (!raw) return [...DEFAULT_SEED_SPARKLES];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_SEED_SPARKLES];
    const cleaned: SparkleNote[] = [];
    for (const item of parsed) {
      if (!item || typeof item.id !== 'string' || typeof item.message !== 'string' || !item.message.trim()) {
        continue;
      }
      cleaned.push({
        id: item.id,
        senderName: typeof item.senderName === 'string' && item.senderName.trim() ? item.senderName.trim() : 'Someone',
        message: item.message.trim().slice(0, 240),
        glow: cleanMemoryGlow(item.glow),
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      });
    }
    return cleaned;
  } catch {
    return [...DEFAULT_SEED_SPARKLES];
  }
}

export function saveSparkles(sparkles: SparkleNote[]): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(SPARKLES_KEY, JSON.stringify(sparkles.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLanterns(): WishLantern[] {
  if (!canUseStorage()) return [...DEFAULT_SEED_LANTERNS];
  try {
    const raw = window.localStorage.getItem(LANTERNS_KEY);
    if (!raw) return [...DEFAULT_SEED_LANTERNS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_SEED_LANTERNS];
    const cleaned: WishLantern[] = [];
    for (const item of parsed) {
      if (!item || typeof item.id !== 'string' || typeof item.wish !== 'string' || !item.wish.trim()) {
        continue;
      }
      cleaned.push({
        id: item.id,
        authorName: typeof item.authorName === 'string' && item.authorName.trim() ? item.authorName.trim() : 'Someone',
        wish: item.wish.trim().slice(0, 280),
        glow: cleanLanternGlowLocal(item.glow),
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      });
    }
    return cleaned;
  } catch {
    return [...DEFAULT_SEED_LANTERNS];
  }
}

export function saveLanterns(lanterns: WishLantern[]): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(LANTERNS_KEY, JSON.stringify(lanterns.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLiveSkyEnabled(): boolean {
  if (!canUseStorage()) return true;
  try {
    const raw = window.localStorage.getItem(LIVE_SKY_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveLiveSkyEnabled(enabled: boolean): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(LIVE_SKY_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMidnightSealEnabled(): boolean {
  if (!canUseStorage()) return true;
  try {
    const raw = window.localStorage.getItem(MIDNIGHT_SEAL_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveMidnightSealEnabled(enabled: boolean): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(MIDNIGHT_SEAL_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

export function loadWeatherSyncEnabled(): boolean {
  if (!canUseStorage()) return false;
  try {
    return window.localStorage.getItem(WEATHER_SYNC_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveWeatherSyncEnabled(enabled: boolean): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(WEATHER_SYNC_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMoonNote(): string {
  if (!canUseStorage()) return DEFAULT_MOON_NOTE;
  try {
    const raw = window.localStorage.getItem(MOON_NOTE_KEY);
    return raw && raw.trim() ? raw : DEFAULT_MOON_NOTE;
  } catch {
    return DEFAULT_MOON_NOTE;
  }
}

export function saveMoonNote(note: string): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(MOON_NOTE_KEY, note.trim() || DEFAULT_MOON_NOTE);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadBucketList(): BucketListItem[] {
  if (!canUseStorage()) return [...DEFAULT_BUCKET_LIST];
  try {
    const raw = window.localStorage.getItem(BUCKET_KEY);
    if (!raw) return [...DEFAULT_BUCKET_LIST];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_BUCKET_LIST];
    const valid: BucketListItem[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        item.title.trim()
      ) {
        valid.push({
          id: item.id,
          title: item.title.trim().slice(0, 140),
          note: typeof item.note === 'string' && item.note.trim() ? item.note.trim().slice(0, 180) : undefined,
          completed: Boolean(item.completed),
          completedAt: typeof item.completedAt === 'string' ? item.completedAt : undefined,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        });
      }
    }
    if (
      valid.length > 0 &&
      valid.every((item) => LEGACY_SEED_BUCKET_IDS.has(item.id) && !item.completed)
    ) {
      return [...DEFAULT_BUCKET_LIST];
    }
    return valid;
  } catch {
    return [...DEFAULT_BUCKET_LIST];
  }
}

export function saveBucketList(items: BucketListItem[]): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(BUCKET_KEY, JSON.stringify(items.slice(0, 80)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFireworksEnabled(): boolean {
  if (!canUseStorage()) return true;
  try {
    const raw = window.localStorage.getItem(FIREWORKS_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveFireworksEnabled(enabled: boolean): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(FIREWORKS_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}


