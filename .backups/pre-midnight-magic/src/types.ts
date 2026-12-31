export type SkyThemeId = 'midnight-rose' | 'starlight-gold' | 'aurora-pearl';

export type LiveSkyPhase = 'dawn' | 'day' | 'dusk' | 'midnight';

export type SpecialDateEffect = 'none' | 'new-year' | 'birthday' | 'first-kiss' | 'anniversary';

export type ViewMode = 'tree' | 'milestones' | 'memories' | 'wishes';

export type MemoryGlow = 'gold' | 'rose' | 'pearl' | 'lavender';

export type LanternGlow = 'gold' | 'rose' | 'pearl';

export interface SparkleNote {
  id: string;
  senderName: string;
  message: string;
  glow: MemoryGlow;
  createdAt: string;
}

export interface WishLantern {
  id: string;
  authorName: string;
  wish: string;
  glow: LanternGlow;
  createdAt: string;
}

export interface BucketListItem {
  id: string;
  title: string;
  note?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface MemoryEntry {
  dayNumber: number; // 1-based inclusive day since startDate
  dateKey: string; // YYYY-MM-DD
  title: string;
  note: string;
  glow: MemoryGlow;
  pinned: boolean;
  updatedAt: string;
}

export interface CoupleProfile {
  title: string;
  names: string;
  partnerFullName: string;
  partnerBirthday: string; // MM-DD e.g. '02-02'
  firstKissDate: string; // YYYY-MM-DD e.g. '2025-03-27'
  subtitle: string;
  startDate: string; // YYYY-MM-DD, defaults to 2024-06-15
  revealEyebrow: string;
  revealTitle: string;
  letterGreeting: string;
  letterBody: string;
  letterSignOff: string;
  songTitle: string;
  songArtist: string;
  songUrl: string;
  theme: SkyThemeId;
}

export interface ElapsedBreakdown {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalElapsedDays: number; // Completed 24h days since start date
  inclusiveDayCount: number; // Number of calendar days including Day 1 and Today
}

export interface MilestoneInfo {
  id: string;
  dayNumber: number;
  dateKey: string;
  label: string;
  subtitle: string;
  kind: 'origin' | 'anniversary' | 'hundred' | 'season' | 'holiday' | 'birthday' | 'special' | 'today';
}

export interface BranchPoint {
  x: number;
  y: number;
}

export interface BranchSegment {
  id: number;
  parentId: number | null;
  depth: number;
  p0: BranchPoint;
  p1: BranchPoint;
  p2: BranchPoint;
  p3: BranchPoint;
  startWidth: number;
  endWidth: number;
  unlockDay: number; // Normalized day index when branch begins growing
  swayFactor: number;
}

export interface LeafNode {
  dayNumber: number; // 1..totalDays
  dateKey: string;
  x: number; // Normalized [0..1] in tree stage space
  y: number; // Normalized [0..1] in tree stage space
  angle: number;
  size: number;
  chapter: 1 | 2 | 3 | 4; // Yearly growth rings / color chapters
  twinklePhase: number;
  twinkleSpeed: number;
  twinkleFreq2: number;
  sparkleBias: number; // Higher means frequent bright cross-flare sparkles
  hueShift: number; // Small variation within chapter palette
  swayGroup: number;
  branchDepth: number;
}

export interface TreeGeometry {
  branches: BranchSegment[];
  leaves: LeafNode[];
  trunkBase: BranchPoint;
  canopyCenter: BranchPoint;
}
