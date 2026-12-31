import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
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
import { DEFAULT_START_DATE, isValidDateKey } from '../utils/dateUtils';
import { DEFAULT_PROFILE, sanitizeExternalUrl } from '../utils/storage';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from './firebase';

export const DEFAULT_TREE_ID = 'durga-advait';
export const INVITE_DOC_ID = 'partner';

export type CloudRole = 'owner' | 'partner';

const MAX = {
  title: 80,
  names: 80,
  partnerFullName: 100,
  revealEyebrow: 80,
  revealTitle: 80,
  letterGreeting: 120,
  letterBody: 4000,
  letterSignOff: 120,
  songTitle: 120,
  songArtist: 120,
  songUrl: 400,
  displayName: 80,
  invitedEmail: 160,
  memoryTitle: 140,
  memoryNote: 2500,
  authorName: 80,
  senderName: 60,
  sparkleMessage: 240,
  lanternAuthorName: 60,
  lanternWish: 280,
  bucketTitle: 140,
  bucketNote: 180,
} as const;

function cap(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function capNonEmpty(value: string, fallback: string, maxLen: number): string {
  const cleaned = cap(value, maxLen);
  return cleaned.length > 0 ? cleaned : cap(fallback, maxLen);
}

function cleanTheme(theme: unknown): SkyThemeId {
  return theme === 'starlight-gold' || theme === 'aurora-pearl' || theme === 'midnight-rose'
    ? theme
    : DEFAULT_PROFILE.theme;
}

function cleanGlow(glow: unknown): MemoryGlow {
  return glow === 'rose' || glow === 'pearl' || glow === 'lavender' || glow === 'gold'
    ? glow
    : 'gold';
}

function cleanLanternGlow(glow: unknown): LanternGlow {
  return glow === 'rose' || glow === 'pearl' || glow === 'gold' ? glow : 'gold';
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function sanitizeTreeFields(profile: CoupleProfile) {
  const rawUrl = profile.songUrl.trim() ? sanitizeExternalUrl(profile.songUrl) : '';
  const songUrl = rawUrl.length <= MAX.songUrl ? rawUrl : '';
  const partnerBirthday = /^\d{2}-\d{2}$/.test(profile.partnerBirthday)
    ? profile.partnerBirthday
    : DEFAULT_PROFILE.partnerBirthday;
  const firstKissDate = isValidDateKey(profile.firstKissDate)
    ? profile.firstKissDate
    : DEFAULT_PROFILE.firstKissDate;
  const startDate = isValidDateKey(profile.startDate)
    ? profile.startDate
    : DEFAULT_START_DATE;

  return {
    title: capNonEmpty(profile.title, DEFAULT_PROFILE.title, MAX.title),
    names: capNonEmpty(profile.names, DEFAULT_PROFILE.names, MAX.names),
    partnerFullName: capNonEmpty(
      profile.partnerFullName,
      DEFAULT_PROFILE.partnerFullName,
      MAX.partnerFullName
    ),
    partnerBirthday,
    firstKissDate,
    startDate,
    revealEyebrow: cap(profile.revealEyebrow, MAX.revealEyebrow),
    revealTitle: capNonEmpty(profile.revealTitle, DEFAULT_PROFILE.revealTitle, MAX.revealTitle),
    letterGreeting: capNonEmpty(
      profile.letterGreeting,
      DEFAULT_PROFILE.letterGreeting,
      MAX.letterGreeting
    ),
    letterBody: capNonEmpty(profile.letterBody, DEFAULT_PROFILE.letterBody, MAX.letterBody),
    letterSignOff: capNonEmpty(
      profile.letterSignOff,
      DEFAULT_PROFILE.letterSignOff,
      MAX.letterSignOff
    ),
    songTitle: cap(profile.songTitle, MAX.songTitle),
    songArtist: cap(profile.songArtist, MAX.songArtist),
    songUrl,
    theme: cleanTheme(profile.theme),
  };
}

function docToProfile(data: Record<string, unknown>, fallback: CoupleProfile): CoupleProfile {
  return {
    ...fallback,
    title: typeof data.title === 'string' && data.title ? data.title : fallback.title,
    names: typeof data.names === 'string' && data.names ? data.names : fallback.names,
    partnerFullName:
      typeof data.partnerFullName === 'string' && data.partnerFullName
        ? data.partnerFullName
        : fallback.partnerFullName,
    partnerBirthday:
      typeof data.partnerBirthday === 'string' && /^\d{2}-\d{2}$/.test(data.partnerBirthday)
        ? data.partnerBirthday
        : fallback.partnerBirthday,
    firstKissDate:
      typeof data.firstKissDate === 'string' && isValidDateKey(data.firstKissDate)
        ? data.firstKissDate
        : fallback.firstKissDate,
    startDate:
      typeof data.startDate === 'string' && isValidDateKey(data.startDate)
        ? data.startDate
        : fallback.startDate,
    revealEyebrow:
      typeof data.revealEyebrow === 'string' ? data.revealEyebrow : fallback.revealEyebrow,
    revealTitle:
      typeof data.revealTitle === 'string' && data.revealTitle
        ? data.revealTitle
        : fallback.revealTitle,
    letterGreeting:
      typeof data.letterGreeting === 'string' && data.letterGreeting
        ? data.letterGreeting
        : fallback.letterGreeting,
    letterBody:
      typeof data.letterBody === 'string' && data.letterBody
        ? data.letterBody
        : fallback.letterBody,
    letterSignOff:
      typeof data.letterSignOff === 'string' && data.letterSignOff
        ? data.letterSignOff
        : fallback.letterSignOff,
    songTitle: typeof data.songTitle === 'string' ? data.songTitle : '',
    songArtist: typeof data.songArtist === 'string' ? data.songArtist : '',
    songUrl: typeof data.songUrl === 'string' ? sanitizeExternalUrl(data.songUrl) : '',
    theme: cleanTheme(data.theme),
  };
}

function docToMemory(data: Record<string, unknown>): MemoryEntry | null {
  const dayNumber = typeof data.dayNumber === 'number' ? data.dayNumber : Number(data.dayNumber);
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 36500) return null;
  if (typeof data.note !== 'string' || !data.note.trim()) return null;
  return {
    dayNumber,
    dateKey: typeof data.dateKey === 'string' ? data.dateKey : '',
    title: typeof data.title === 'string' ? data.title : '',
    note: data.note,
    glow: cleanGlow(data.glow),
    pinned: Boolean(data.pinned),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutCloud(): Promise<void> {
  await signOut(auth);
}

export async function fetchMemberRole(
  user: User,
  treeId: string = DEFAULT_TREE_ID
): Promise<CloudRole | null> {
  const memberPath = `trees/${treeId}/members/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'trees', treeId, 'members', user.uid));
    if (!snap.exists()) return null;
    const role = snap.data().role;
    return role === 'owner' || role === 'partner' ? role : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, memberPath);
  }
}

export async function fetchOwnerInviteEmail(
  treeId: string = DEFAULT_TREE_ID
): Promise<string | null> {
  const invitePath = `trees/${treeId}/invites/${INVITE_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, 'trees', treeId, 'invites', INVITE_DOC_ID));
    if (!snap.exists()) return null;
    const email = snap.data().invitedEmail;
    return typeof email === 'string' ? email : null;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, invitePath);
  }
}

/**
 * Explicit user action to enable shared cloud sync for the owner.
 * Order matters: creates parent tree doc first so subsequent member/memory rules pass isTreeOwner().
 */
export async function enableOwnerCloudTree(
  user: User,
  profile: CoupleProfile,
  localMemories: Record<number, MemoryEntry>,
  treeId: string = DEFAULT_TREE_ID
): Promise<CloudRole> {
  const treeRef = doc(db, 'trees', treeId);
  const treePath = `trees/${treeId}`;

  let treeAlreadyExists = false;
  try {
    const existingTree = await getDoc(treeRef);
    treeAlreadyExists = existingTree.exists();
  } catch {
    // Non-owner or missing doc returns permission-denied; attempt create below
    treeAlreadyExists = false;
  }

  if (!treeAlreadyExists) {
    try {
      await setDoc(treeRef, {
        ownerId: user.uid,
        ...sanitizeTreeFields(profile),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, treePath);
    }
  }

  const memberRef = doc(db, 'trees', treeId, 'members', user.uid);
  const memberPath = `trees/${treeId}/members/${user.uid}`;
  try {
    const existingMember = await getDoc(memberRef);
    if (!existingMember.exists()) {
      await setDoc(memberRef, {
        uid: user.uid,
        treeId,
        role: 'owner',
        displayName: cap(user.displayName || profile.names.split('&')[1] || 'Owner', MAX.displayName),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memberPath);
  }

  // Seed existing local memories strictly once when the shared memories collection is empty
  const memoriesPath = `trees/${treeId}/memories`;
  try {
    const existingMemories = await getDocs(
      query(collection(db, 'trees', treeId, 'memories'), where('treeId', '==', treeId), limit(5))
    );
    if (existingMemories.empty) {
      const entries = Object.values(localMemories).slice(0, 50);
      if (entries.length > 0) {
        const batch = writeBatch(db);
        const authorName = cap(user.displayName || 'Advait', MAX.authorName);
        for (const entry of entries) {
          if (!Number.isInteger(entry.dayNumber) || entry.dayNumber < 1 || !isValidDateKey(entry.dateKey)) {
            continue;
          }
          const note = cap(entry.note, MAX.memoryNote);
          if (!note) continue;
          const memRef = doc(db, 'trees', treeId, 'memories', `day-${entry.dayNumber}`);
          batch.set(memRef, {
            treeId,
            dayNumber: entry.dayNumber,
            dateKey: entry.dateKey,
            title: cap(entry.title, MAX.memoryTitle),
            note,
            glow: cleanGlow(entry.glow),
            pinned: Boolean(entry.pinned),
            authorUid: user.uid,
            updatedByUid: user.uid,
            authorName,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memoriesPath);
  }

  return 'owner';
}

export async function savePartnerInvite(
  user: User,
  rawEmail: string,
  treeId: string = DEFAULT_TREE_ID
): Promise<string> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || email.length > MAX.invitedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid Google email address.');
  }
  const inviteRef = doc(db, 'trees', treeId, 'invites', INVITE_DOC_ID);
  const invitePath = `trees/${treeId}/invites/${INVITE_DOC_ID}`;
  try {
    const existing = await getDoc(inviteRef);
    if (existing.exists()) {
      await updateDoc(inviteRef, {
        invitedEmail: email,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(inviteRef, {
        treeId,
        invitedEmail: email,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return email;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, invitePath);
  }
}

export async function joinAsInvitedPartner(
  user: User,
  treeId: string = DEFAULT_TREE_ID
): Promise<'joined' | 'not-invited'> {
  const invitePath = `trees/${treeId}/invites/${INVITE_DOC_ID}`;
  let invited = false;
  try {
    const snap = await getDoc(doc(db, 'trees', treeId, 'invites', INVITE_DOC_ID));
    const userEmail = user.email?.trim().toLowerCase() ?? '';
    invited = snap.exists() && snap.data().invitedEmail === userEmail;
  } catch {
    return 'not-invited';
  }

  if (!invited) return 'not-invited';

  const memberRef = doc(db, 'trees', treeId, 'members', user.uid);
  const memberPath = `trees/${treeId}/members/${user.uid}`;
  try {
    await setDoc(memberRef, {
      uid: user.uid,
      treeId,
      role: 'partner',
      displayName: cap(user.displayName || 'Partner', MAX.displayName),
      createdAt: serverTimestamp(),
    });
    return 'joined';
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, memberPath);
  }
}

export function subscribeToTree(
  treeId: string,
  fallback: CoupleProfile,
  onData: (profile: CoupleProfile) => void,
  onError: (message: string) => void
): Unsubscribe {
  const treePath = `trees/${treeId}`;
  return onSnapshot(
    doc(db, 'trees', treeId),
    (snapshot) => {
      if (!snapshot.exists()) return;
      onData(docToProfile(snapshot.data() as Record<string, unknown>, fallback));
    },
    (error) => {
      onError(error.message);
      try {
        handleFirestoreError(error, OperationType.GET, treePath);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export function subscribeToMemories(
  treeId: string,
  onData: (memories: Record<number, MemoryEntry>) => void,
  onError: (message: string) => void
): Unsubscribe {
  const memoriesPath = `trees/${treeId}/memories`;
  const q = query(
    collection(db, 'trees', treeId, 'memories'),
    where('treeId', '==', treeId),
    limit(1000)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const next: Record<number, MemoryEntry> = {};
      snapshot.forEach((d) => {
        const entry = docToMemory(d.data() as Record<string, unknown>);
        if (entry) next[entry.dayNumber] = entry;
      });
      onData(next);
    },
    (error) => {
      onError(error.message);
      try {
        handleFirestoreError(error, OperationType.LIST, memoriesPath);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function saveCloudTreeProfile(
  profile: CoupleProfile,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const treeRef = doc(db, 'trees', treeId);
  const treePath = `trees/${treeId}`;
  try {
    await updateDoc(treeRef, {
      ...sanitizeTreeFields(profile),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, treePath);
  }
}

export async function saveCloudMemory(
  user: User,
  entry: MemoryEntry,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const dayId = `day-${entry.dayNumber}`;
  const memRef = doc(db, 'trees', treeId, 'memories', dayId);
  const memPath = `trees/${treeId}/memories/${dayId}`;
  const note = cap(entry.note, MAX.memoryNote);
  if (!note) throw new Error('Memory note cannot be empty.');
  const authorName = cap(user.displayName || user.email?.split('@')[0] || 'Partner', MAX.authorName);

  try {
    const existing = await getDoc(memRef);
    if (existing.exists()) {
      await updateDoc(memRef, {
        title: cap(entry.title, MAX.memoryTitle),
        note,
        glow: cleanGlow(entry.glow),
        pinned: Boolean(entry.pinned),
        updatedByUid: user.uid,
        authorName,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(memRef, {
        treeId,
        dayNumber: entry.dayNumber,
        dateKey: isValidDateKey(entry.dateKey) ? entry.dateKey : DEFAULT_START_DATE,
        title: cap(entry.title, MAX.memoryTitle),
        note,
        glow: cleanGlow(entry.glow),
        pinned: Boolean(entry.pinned),
        authorUid: user.uid,
        updatedByUid: user.uid,
        authorName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memPath);
  }
}

export async function deleteCloudMemory(
  dayNumber: number,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const dayId = `day-${dayNumber}`;
  const memPath = `trees/${treeId}/memories/${dayId}`;
  try {
    await deleteDoc(doc(db, 'trees', treeId, 'memories', dayId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, memPath);
  }
}

function docToSparkle(id: string, data: Record<string, unknown>): SparkleNote | null {
  if (typeof data.message !== 'string' || !data.message.trim()) return null;
  const senderName =
    typeof data.senderName === 'string' && data.senderName.trim() ? data.senderName.trim() : 'Someone';
  return {
    id,
    senderName,
    message: data.message,
    glow: cleanGlow(data.glow),
    createdAt: toIsoString(data.createdAt),
  };
}

function docToLantern(id: string, data: Record<string, unknown>): WishLantern | null {
  if (typeof data.wish !== 'string' || !data.wish.trim()) return null;
  const authorName =
    typeof data.authorName === 'string' && data.authorName.trim() ? data.authorName.trim() : 'Someone';
  return {
    id,
    authorName,
    wish: data.wish,
    glow: cleanLanternGlow(data.glow),
    createdAt: toIsoString(data.createdAt),
  };
}

export function makeRitualId(prefix: 'sp' | 'ln' | 'bk'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function subscribeToSparkles(
  treeId: string,
  onData: (sparkles: SparkleNote[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = `trees/${treeId}/sparkles`;
  const q = query(
    collection(db, 'trees', treeId, 'sparkles'),
    where('treeId', '==', treeId),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SparkleNote[] = [];
      snapshot.forEach((d) => {
        const entry = docToSparkle(d.id, d.data() as Record<string, unknown>);
        if (entry) items.push(entry);
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      onError(error.message);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function sendCloudSparkle(
  user: User,
  sparkle: SparkleNote,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const id = /^[a-zA-Z0-9_-]{1,128}$/.test(sparkle.id) ? sparkle.id : makeRitualId('sp');
  const sparklePath = `trees/${treeId}/sparkles/${id}`;
  const message = cap(sparkle.message, MAX.sparkleMessage);
  if (!message) throw new Error('Sparkle message cannot be empty.');
  const senderName = capNonEmpty(
    sparkle.senderName,
    user.displayName || user.email?.split('@')[0] || 'Love',
    MAX.senderName
  );
  try {
    await setDoc(doc(db, 'trees', treeId, 'sparkles', id), {
      treeId,
      senderUid: user.uid,
      senderName,
      message,
      glow: cleanGlow(sparkle.glow),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, sparklePath);
  }
}

export async function deleteCloudSparkle(
  sparkleId: string,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const sparklePath = `trees/${treeId}/sparkles/${sparkleId}`;
  try {
    await deleteDoc(doc(db, 'trees', treeId, 'sparkles', sparkleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, sparklePath);
  }
}

export function subscribeToLanterns(
  treeId: string,
  onData: (lanterns: WishLantern[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = `trees/${treeId}/lanterns`;
  const q = query(
    collection(db, 'trees', treeId, 'lanterns'),
    where('treeId', '==', treeId),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: WishLantern[] = [];
      snapshot.forEach((d) => {
        const entry = docToLantern(d.id, d.data() as Record<string, unknown>);
        if (entry) items.push(entry);
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      onError(error.message);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function releaseCloudLantern(
  user: User,
  lantern: WishLantern,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const id = /^[a-zA-Z0-9_-]{1,128}$/.test(lantern.id) ? lantern.id : makeRitualId('ln');
  const lanternPath = `trees/${treeId}/lanterns/${id}`;
  const wish = cap(lantern.wish, MAX.lanternWish);
  if (!wish) throw new Error('Wish cannot be empty.');
  const authorName = capNonEmpty(
    lantern.authorName,
    user.displayName || user.email?.split('@')[0] || 'Love',
    MAX.lanternAuthorName
  );
  try {
    await setDoc(doc(db, 'trees', treeId, 'lanterns', id), {
      treeId,
      authorUid: user.uid,
      authorName,
      wish,
      glow: cleanLanternGlow(lantern.glow),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, lanternPath);
  }
}

export async function deleteCloudLantern(
  lanternId: string,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const lanternPath = `trees/${treeId}/lanterns/${lanternId}`;
  try {
    await deleteDoc(doc(db, 'trees', treeId, 'lanterns', lanternId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, lanternPath);
  }
}

function docToBucketItem(id: string, data: Record<string, unknown>): BucketListItem | null {
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) return null;
  const note = typeof data.note === 'string' && data.note.trim() ? data.note.trim() : undefined;
  const completedAt =
    typeof data.completedAt === 'string' && data.completedAt.trim() ? data.completedAt : undefined;
  return {
    id,
    title,
    note,
    completed: Boolean(data.completed),
    completedAt,
    createdAt: toIsoString(data.createdAt),
  };
}

export function subscribeToBucketList(
  treeId: string,
  onData: (items: BucketListItem[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = `trees/${treeId}/bucket`;
  const q = query(
    collection(db, 'trees', treeId, 'bucket'),
    where('treeId', '==', treeId),
    limit(80)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: BucketListItem[] = [];
      snapshot.forEach((d) => {
        const entry = docToBucketItem(d.id, d.data() as Record<string, unknown>);
        if (entry) items.push(entry);
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      onError(error.message);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function addCloudBucketItem(
  user: User,
  item: BucketListItem,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const id = /^[a-zA-Z0-9_-]{1,128}$/.test(item.id) ? item.id : makeRitualId('bk');
  const path = `trees/${treeId}/bucket/${id}`;
  const title = cap(item.title, MAX.bucketTitle);
  if (!title) throw new Error('Bucket list item cannot be empty.');
  try {
    await setDoc(doc(db, 'trees', treeId, 'bucket', id), {
      treeId,
      title,
      note: cap(item.note ?? '', MAX.bucketNote),
      completed: Boolean(item.completed),
      completedAt: item.completed && item.completedAt ? item.completedAt.slice(0, 40) : '',
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleCloudBucketItem(
  itemId: string,
  completed: boolean,
  completedAt: string,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const path = `trees/${treeId}/bucket/${itemId}`;
  try {
    await updateDoc(doc(db, 'trees', treeId, 'bucket', itemId), {
      completed,
      completedAt: completed ? completedAt.slice(0, 40) : '',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudBucketItem(
  itemId: string,
  treeId: string = DEFAULT_TREE_ID
): Promise<void> {
  const path = `trees/${treeId}/bucket/${itemId}`;
  try {
    await deleteDoc(doc(db, 'trees', treeId, 'bucket', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}


