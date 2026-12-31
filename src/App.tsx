import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Music,
  Pause,
  Play,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BackgroundYouTubeAudio, type BackgroundAudioHandle } from './components/BackgroundYouTubeAudio';
import { BucketListModal } from './components/BucketListModal';
import { LanternDetailCard } from './components/LanternDetailCard';
import { LeafMemoryDrawer } from './components/LeafMemoryDrawer';
import { LoveLetterModal } from './components/LoveLetterModal';
import { MessageBottleOverlay } from './components/MessageBottleOverlay';
import { MilestonesPanel } from './components/MilestonesPanel';
import { MoonNoteModal } from './components/MoonNoteModal';
import { PersonalizeModal } from './components/PersonalizeModal';
import { RomanticBackgroundCSS } from './components/RomanticBackgroundCSS';
import { SkyLanternsOverlay } from './components/SkyLanternsOverlay';
import { SparkleStarsOverlay } from './components/SparkleStarsOverlay';
import { SurpriseReveal } from './components/SurpriseReveal';
import { TopBar } from './components/TopBar';
import { TwinklingTreeCanvas } from './components/TwinklingTreeCanvas';
import { WishesDrawer } from './components/WishesDrawer';
import {
  DEFAULT_TREE_ID,
  addCloudBucketItem,
  deleteCloudBucketItem,
  deleteCloudLantern,
  deleteCloudMemory,
  deleteCloudSparkle,
  enableOwnerCloudTree,
  fetchMemberRole,
  fetchOwnerInviteEmail,
  joinAsInvitedPartner,
  makeRitualId,
  releaseCloudLantern,
  saveCloudMemory,
  saveCloudTreeProfile,
  savePartnerInvite,
  sendCloudSparkle,
  signInWithGoogle,
  signOutCloud,
  subscribeToBucketList,
  subscribeToLanterns,
  subscribeToMemories,
  subscribeToSparkles,
  subscribeToTree,
  toggleCloudBucketItem,
  type CloudRole,
} from './lib/cloudSync';
import { auth, testFirestoreConnection } from './lib/firebase';
import type {
  BucketListItem,
  CoupleProfile,
  LanternGlow,
  MemoryEntry,
  MemoryGlow,
  MilestoneInfo,
  SparkleNote,
  ViewMode,
  WishLantern,
} from './types';
import {
  computeElapsedBreakdown,
  formatLongDate,
  generateMilestones,
  getDateKeyForDayNumber,
} from './utils/dateUtils';
import { computeLiveSkyState, formatRitualTimestamp, getNewYearSealTarget } from './utils/liveSky';
import { playChime, playSparkleCascade } from './utils/sound';
import { extractYouTubeVideoId } from './utils/songEmbed';
import {
  loadBucketList,
  loadFireworksEnabled,
  loadLanterns,
  loadLiveSkyEnabled,
  loadMemories,
  loadMidnightSealEnabled,
  loadMoonNote,
  loadProfile,
  loadSparkles,
  loadWeatherSyncEnabled,
  saveBucketList,
  saveFireworksEnabled,
  saveLanterns,
  saveLiveSkyEnabled,
  saveMemories,
  saveMidnightSealEnabled,
  saveMoonNote,
  saveProfile,
  saveSparkles,
  saveWeatherSyncEnabled,
} from './utils/storage';
import { generateTreeGeometry } from './utils/treeMath';
import { fetchLocalWeather, type LiveWeatherState } from './utils/weatherSync';

export default function App() {
  const [profile, setProfile] = useState<CoupleProfile>(() => loadProfile());
  const [memories, setMemories] = useState<Record<number, MemoryEntry>>(() => loadMemories());
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeView, setActiveView] = useState<ViewMode>('tree');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [highlightedDay, setHighlightedDay] = useState<number | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [shouldPlaySong, setShouldPlaySong] = useState(true);
  const [isSongPlaying, setIsSongPlaying] = useState(false);
  const userPausedSongRef = useRef(false);
  const bgAudioRef = useRef<BackgroundAudioHandle | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [revealOpen, setRevealOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !new URLSearchParams(window.location.search).has('autostart');
  });
  const [easterWhisper, setEasterWhisper] = useState<{ title: string; body: string } | null>(null);
  const whisperTimerRef = useRef<number>(0);

  // Wishes, Sparkles & Live Sky Sync state (works immediately via localStorage even signed out!)
  const [sparkles, setSparkles] = useState<SparkleNote[]>(() => loadSparkles());
  const [lanterns, setLanterns] = useState<WishLantern[]>(() => loadLanterns());
  const [bucketItems, setBucketItems] = useState<BucketListItem[]>(() => loadBucketList());
  const [bucketOpen, setBucketOpen] = useState(false);
  const [fireworksEnabled, setFireworksEnabled] = useState<boolean>(() => loadFireworksEnabled());
  const [liveSkyEnabled, setLiveSkyEnabled] = useState<boolean>(() => loadLiveSkyEnabled());
  const [midnightSealEnabled, setMidnightSealEnabled] = useState<boolean>(() => loadMidnightSealEnabled());
  const [weatherSyncEnabled, setWeatherSyncEnabled] = useState<boolean>(() => loadWeatherSyncEnabled());
  const [liveWeather, setLiveWeather] = useState<LiveWeatherState | null>(null);
  const [weatherBusy, setWeatherBusy] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [moonNote, setMoonNote] = useState<string>(() => loadMoonNote());
  const [moonModalOpen, setMoonModalOpen] = useState(false);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const moonTapCountRef = useRef(0);
  const moonTapTimerRef = useRef<number>(0);
  const [sparkleShootTrigger, setSparkleShootTrigger] = useState(0);
  const [sparkleShootColor, setSparkleShootColor] = useState('#ffd1e0');
  const [justSentSparkleId, setJustSentSparkleId] = useState<string | null>(null);
  const [lanternLaunchTrigger, setLanternLaunchTrigger] = useState(0);
  const [lanternLaunchGlow, setLanternLaunchGlow] = useState<LanternGlow>('gold');
  const [lanternLaunchId, setLanternLaunchId] = useState<string | null>(null);
  const [selectedLanternId, setSelectedLanternId] = useState<string | null>(null);
  const sparklesLoadedRef = useRef(false);
  const seenSparkleIdsRef = useRef<Set<string>>(new Set());

  // Bloom time-lapse replay state
  const [isReplaying, setIsReplaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState<1 | 2 | 4>(2);
  const [replayVisibleDays, setReplayVisibleDays] = useState<number | null>(null);
  const replayRafRef = useRef<number>(0);

  // Shared cloud sync state (optional Google Sign-In)
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudRole, setCloudRole] = useState<CloudRole | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [invitedEmail, setInvitedEmail] = useState<string>('');
  const [cloudMessage, setCloudMessage] = useState<string>('');
  const [cloudError, setCloudError] = useState<string>('');
  const profileRef = useRef(profile);
  profileRef.current = profile;

  // Startup connectivity check + auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setCloudUser(user);
      setCloudError('');
      setCloudMessage('');
      if (!user) {
        setCloudRole(null);
        setInvitedEmail('');
        return;
      }
      void (async () => {
        try {
          const role = await fetchMemberRole(user, DEFAULT_TREE_ID);
          setCloudRole(role);
          if (role === 'owner') {
            const existingInvite = await fetchOwnerInviteEmail(DEFAULT_TREE_ID);
            if (existingInvite) setInvitedEmail(existingInvite);
          }
        } catch {
          setCloudRole(null);
        }
      })();
    });
    return () => unsub();
  }, []);

  // Live Firestore subscriptions when signed in as owner or invited partner
  useEffect(() => {
    if (!cloudUser || !cloudRole) return;
    const unsubTree = subscribeToTree(
      DEFAULT_TREE_ID,
      profileRef.current,
      (remoteProfile) => {
        setProfile(remoteProfile);
        saveProfile(remoteProfile);
      },
      (msg) => {
        setCloudError(msg.includes('permission') ? 'Unable to sync tree settings.' : msg);
      }
    );
    const unsubMemories = subscribeToMemories(
      DEFAULT_TREE_ID,
      (remoteMemories) => {
        setMemories(remoteMemories);
        saveMemories(remoteMemories);
      },
      (msg) => {
        setCloudError(msg.includes('permission') ? 'Unable to sync memories.' : msg);
      }
    );
    sparklesLoadedRef.current = false;
    seenSparkleIdsRef.current = new Set();
    const unsubSparkles = subscribeToSparkles(
      DEFAULT_TREE_ID,
      (remoteSparkles) => {
        if (remoteSparkles.length > 0 || sparklesLoadedRef.current) {
          setSparkles(remoteSparkles);
          saveSparkles(remoteSparkles);
        }
        if (sparklesLoadedRef.current && remoteSparkles.length > 0) {
          const newest = remoteSparkles[0];
          if (!seenSparkleIdsRef.current.has(newest.id)) {
            setSparkleShootColor(
              newest.glow === 'gold'
                ? '#f8d278'
                : newest.glow === 'pearl'
                  ? '#fff4e4'
                  : newest.glow === 'lavender'
                    ? '#ccb8f8'
                    : '#f6a8c0'
            );
            setSparkleShootTrigger((n) => n + 1);
            window.clearTimeout(whisperTimerRef.current);
            setEasterWhisper({
              title: `Sparkle from ${newest.senderName} · ${formatRitualTimestamp(newest.createdAt)}`,
              body: newest.message,
            });
            whisperTimerRef.current = window.setTimeout(() => {
              setEasterWhisper(null);
            }, 6000);
          }
        }
        sparklesLoadedRef.current = true;
        seenSparkleIdsRef.current = new Set(remoteSparkles.map((s) => s.id));
      },
      (msg) => {
        setCloudError(msg.includes('permission') ? 'Unable to sync sparkles.' : msg);
      }
    );
    const unsubLanterns = subscribeToLanterns(
      DEFAULT_TREE_ID,
      (remoteLanterns) => {
        if (remoteLanterns.length > 0) {
          setLanterns(remoteLanterns);
          saveLanterns(remoteLanterns);
        }
      },
      (msg) => {
        setCloudError(msg.includes('permission') ? 'Unable to sync wish lanterns.' : msg);
      }
    );
    const unsubBucket = subscribeToBucketList(
      DEFAULT_TREE_ID,
      (remoteBucket) => {
        if (remoteBucket.length > 0) {
          setBucketItems(remoteBucket);
          saveBucketList(remoteBucket);
        }
      },
      (msg) => {
        setCloudError(msg.includes('permission') ? 'Unable to sync bucket list.' : msg);
      }
    );
    return () => {
      unsubTree();
      unsubMemories();
      unsubSparkles();
      unsubLanterns();
      unsubBucket();
    };
  }, [cloudUser, cloudRole]);

  // Keep live clock ticking gently every second for midnight rollover & elapsed seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Optional real local weather sync via Open-Meteo (only runs when user explicitly turns it on)
  useEffect(() => {
    if (!weatherSyncEnabled) {
      setLiveWeather(null);
      setWeatherError('');
      setWeatherBusy(false);
      return;
    }

    let cancelled = false;
    const syncWeather = () => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setWeatherError('Location is not available on this device.');
        setWeatherBusy(false);
        return;
      }
      setWeatherBusy(true);
      setWeatherError('');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void fetchLocalWeather(pos.coords.latitude, pos.coords.longitude)
            .then((result) => {
              if (!cancelled) {
                setLiveWeather(result);
                setWeatherBusy(false);
              }
            })
            .catch(() => {
              if (!cancelled) {
                setWeatherError('Could not load local weather right now.');
                setWeatherBusy(false);
              }
            });
        },
        () => {
          if (!cancelled) {
            setWeatherError('Allow location access to match your real sky weather.');
            setWeatherBusy(false);
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
      );
    };

    syncWeather();
    const interval = window.setInterval(syncWeather, 20 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [weatherSyncEnabled]);

  useEffect(() => {
    return () => {
      window.clearTimeout(moonTapTimerRef.current);
      window.clearTimeout(whisperTimerRef.current);
    };
  }, []);

  const elapsed = useMemo(
    () => computeElapsedBreakdown(profile.startDate, now),
    [profile.startDate, now]
  );

  const totalDays = elapsed.inclusiveDayCount;

  // Deterministic forever-home geometry: EXACTLY 1 leaf for every day together
  const geometry = useMemo(
    () => generateTreeGeometry(totalDays, profile.startDate, 20240615),
    [totalDays, profile.startDate]
  );

  const milestones = useMemo(
    () =>
      generateMilestones(profile.startDate, totalDays, {
        partnerBirthday: profile.partnerBirthday,
        firstKissDate: profile.firstKissDate,
        partnerShortName: profile.partnerFullName.split(' ')[0] || 'Durga',
      }),
    [profile.startDate, profile.partnerBirthday, profile.firstKissDate, profile.partnerFullName, totalDays]
  );

  const milestonesByDay = useMemo(() => {
    const map = new Map<number, MilestoneInfo>();
    for (const m of milestones) {
      map.set(m.dayNumber, m);
    }
    return map;
  }, [milestones]);

  const liveSkyState = useMemo(
    () => computeLiveSkyState(now, profile.partnerBirthday, profile.firstKissDate, profile.startDate),
    [now, profile.partnerBirthday, profile.firstKissDate, profile.startDate]
  );

  const visibleDays = isReplaying && replayVisibleDays !== null ? replayVisibleDays : totalDays;

  // Smooth RAF bloom replay loop
  useEffect(() => {
    if (!isReplaying || isPaused) {
      window.cancelAnimationFrame(replayRafRef.current);
      return;
    }

    let lastTime = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;
      setReplayVisibleDays((prev) => {
        const cur = prev ?? 1;
        const rate = 68 * replaySpeed;
        const next = cur + rate * dt;
        if (next >= totalDays) {
          setIsReplaying(false);
          setIsPaused(false);
          setBurstTrigger((b) => b + 1);
          if (soundEnabled) playSparkleCascade(0.036);
          return totalDays;
        }
        return next;
      });
      replayRafRef.current = window.requestAnimationFrame(tick);
    };

    replayRafRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(replayRafRef.current);
  }, [isReplaying, isPaused, replaySpeed, totalDays, soundEnabled]);

  const handleToggleReplay = useCallback(() => {
    if (isReplaying) {
      setIsReplaying(false);
      setIsPaused(false);
      setReplayVisibleDays(null);
      return;
    }
    setActiveView('tree');
    setSelectedDay(null);
    setReplayVisibleDays(1);
    setIsPaused(false);
    setIsReplaying(true);
    if (soundEnabled) playChime(0, 0.045);
  }, [isReplaying, soundEnabled]);

  const handleSelectLeaf = useCallback(
    (dayNumber: number) => {
      const clamped = Math.max(1, Math.min(totalDays, dayNumber));
      setSelectedDay(clamped);
      if (soundEnabled) playChime(clamped, 0.045);
    },
    [totalDays, soundEnabled]
  );

  const handleSaveMemory = useCallback(
    (entry: MemoryEntry) => {
      setMemories((prev) => {
        const next = { ...prev, [entry.dayNumber]: entry };
        saveMemories(next);
        return next;
      });
      setBurstTrigger((b) => b + 1);
      if (soundEnabled) playSparkleCascade(0.03);
      if (cloudUser && cloudRole) {
        void saveCloudMemory(cloudUser, entry, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Saved on this device, but cloud sync could not complete.');
        });
      }
    },
    [soundEnabled, cloudUser, cloudRole]
  );

  const handleDeleteMemory = useCallback(
    (dayNumber: number) => {
      setMemories((prev) => {
        const next = { ...prev };
        delete next[dayNumber];
        saveMemories(next);
        return next;
      });
      if (cloudUser && cloudRole) {
        void deleteCloudMemory(dayNumber, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Removed locally, but could not remove from cloud.');
        });
      }
    },
    [cloudUser, cloudRole]
  );

  const handleSaveProfile = useCallback(
    (nextProfile: CoupleProfile) => {
      setProfile(nextProfile);
      saveProfile(nextProfile);
      if (cloudUser && cloudRole) {
        void saveCloudTreeProfile(nextProfile, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Saved on this device, but could not sync tree settings.');
        });
      }
    },
    [cloudUser, cloudRole]
  );

  const handleCloudSignIn = useCallback(async () => {
    setCloudBusy(true);
    setCloudError('');
    setCloudMessage('');
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string } | null)?.code;
      if (code === 'auth/popup-blocked') {
        setCloudError('Your browser blocked the Google sign-in popup. Allow popups or open this app in its own browser tab, then tap again.');
      } else if (code === 'auth/popup-closed-by-user') {
        setCloudError('The Google sign-in window was closed before finishing. Tap again to complete sign-in.');
      } else if (code === 'auth/cancelled-popup-request') {
        setCloudError('Sign-in was interrupted by another click. Please tap once and wait for the popup.');
      } else if (code === 'auth/unauthorized-domain') {
        setCloudError(`This link (${window.location.hostname}) is not allowlisted in Firebase Auth yet. Open the main preview/dev link or add this domain in Firebase Console → Authentication → Settings → Authorized domains.`);
      } else if (code === 'auth/operation-not-supported-in-this-environment') {
        setCloudError('This in-app browser cannot open Google Sign-In popups. Open the link directly in Chrome or Safari and try again.');
      } else if (code === 'auth/network-request-failed') {
        setCloudError('Could not reach Google Sign-In. Check your internet connection or ad-blocker and try again.');
      } else {
        setCloudError(
          code
            ? `Google sign-in failed (${code}). Try opening in Chrome or Safari in its own tab.`
            : 'Google sign-in was cancelled or blocked. Try opening in Chrome or Safari in its own tab.'
        );
      }
    } finally {
      setCloudBusy(false);
    }
  }, []);

  const handleCloudSignOut = useCallback(async () => {
    setCloudBusy(true);
    setCloudError('');
    setCloudMessage('');
    try {
      await signOutCloud();
    } finally {
      setCloudBusy(false);
    }
  }, []);

  const handleEnableCloud = useCallback(async () => {
    if (!cloudUser) return;
    setCloudBusy(true);
    setCloudError('');
    setCloudMessage('');
    try {
      const role = await enableOwnerCloudTree(cloudUser, profile, memories, DEFAULT_TREE_ID);
      setCloudRole(role);
      const existingInvite = await fetchOwnerInviteEmail(DEFAULT_TREE_ID);
      if (existingInvite) setInvitedEmail(existingInvite);
      setCloudMessage('Shared cloud sync is active. Enter Durga’s Gmail below to invite her.');
    } catch {
      setCloudError('Could not enable cloud sync yet. Please check your connection and try again.');
    } finally {
      setCloudBusy(false);
    }
  }, [cloudUser, profile, memories]);

  const handleJoinAsPartner = useCallback(async () => {
    if (!cloudUser) return;
    setCloudBusy(true);
    setCloudError('');
    setCloudMessage('');
    try {
      const result = await joinAsInvitedPartner(cloudUser, DEFAULT_TREE_ID);
      if (result === 'joined') {
        setCloudRole('partner');
        setCloudMessage('Connected! You can now read and edit this tree together.');
      } else {
        setCloudError('No invitation matched this Google email yet. Ask Advait to invite it first.');
      }
    } catch {
      setCloudError('Could not join the shared tree right now. Please try again.');
    } finally {
      setCloudBusy(false);
    }
  }, [cloudUser]);

  const handleSaveInvite = useCallback(
    async (rawEmail: string) => {
      if (!cloudUser) return;
      setCloudBusy(true);
      setCloudError('');
      setCloudMessage('');
      try {
        const saved = await savePartnerInvite(cloudUser, rawEmail, DEFAULT_TREE_ID);
        setInvitedEmail(saved);
        setCloudMessage(`Invite saved for ${saved}. When she signs in with that Gmail, she can tap Join.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Please enter a valid Google email address.';
        setCloudError(msg.startsWith('{') ? 'Could not save invite. Please try again.' : msg);
      } finally {
        setCloudBusy(false);
      }
    },
    [cloudUser]
  );

  const handleSprinkleSparkles = useCallback(() => {
    setBurstTrigger((b) => b + 1);
    if (soundEnabled) playSparkleCascade(0.034);
  }, [soundEnabled]);

  const handleToggleLiveSky = useCallback((enabled: boolean) => {
    setLiveSkyEnabled(enabled);
    saveLiveSkyEnabled(enabled);
  }, []);

  const handleToggleMidnightSeal = useCallback((enabled: boolean) => {
    setMidnightSealEnabled(enabled);
    saveMidnightSealEnabled(enabled);
  }, []);

  const handleToggleWeatherSync = useCallback((enabled: boolean) => {
    setWeatherSyncEnabled(enabled);
    saveWeatherSyncEnabled(enabled);
  }, []);

  const handleSaveMoonNote = useCallback((nextNote: string) => {
    const trimmed = nextNote.trim();
    if (!trimmed) return;
    setMoonNote(trimmed);
    saveMoonNote(trimmed);
  }, []);

  const handleAddBucketItem = useCallback(
    (title: string, note: string) => {
      const item: BucketListItem = {
        id: makeRitualId('bk'),
        title,
        note: note || undefined,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setBucketItems((prev) => {
        const next = [item, ...prev].slice(0, 80);
        saveBucketList(next);
        return next;
      });
      if (soundEnabled) playChime(5, 0.036);
      if (cloudUser && cloudRole) {
        void addCloudBucketItem(cloudUser, item, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Saved on this device, but could not sync bucket list item.');
        });
      }
    },
    [soundEnabled, cloudUser, cloudRole]
  );

  const handleToggleBucketItem = useCallback(
    (id: string) => {
      let nextCompleted = false;
      const completedAt = new Date().toISOString();
      setBucketItems((prev) => {
        const next = prev.map((item) => {
          if (item.id !== id) return item;
          nextCompleted = !item.completed;
          return {
            ...item,
            completed: nextCompleted,
            completedAt: nextCompleted ? completedAt : undefined,
          };
        });
        saveBucketList(next);
        return next;
      });
      if (nextCompleted) {
        setBurstTrigger((b) => b + 1);
        if (soundEnabled) playSparkleCascade(0.032);
      }
      if (cloudUser && cloudRole && !id.startsWith('seed-')) {
        void toggleCloudBucketItem(id, nextCompleted, completedAt, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Updated locally, but could not sync bucket list.');
        });
      }
    },
    [soundEnabled, cloudUser, cloudRole]
  );

  const handleDeleteBucketItem = useCallback(
    (id: string) => {
      setBucketItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveBucketList(next);
        return next;
      });
      if (cloudUser && cloudRole && !id.startsWith('seed-')) {
        void deleteCloudBucketItem(id, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Removed locally, but could not remove from cloud.');
        });
      }
    },
    [cloudUser, cloudRole]
  );

  const handleLaunchFireworks = useCallback(() => {
    if (!fireworksEnabled) {
      setFireworksEnabled(true);
      saveFireworksEnabled(true);
    }
    setCelebrationTrigger((n) => n + 1);
    if (soundEnabled) playSparkleCascade(0.038);
  }, [fireworksEnabled, soundEnabled]);

  const handleMoonTap = useCallback(() => {
    window.clearTimeout(moonTapTimerRef.current);
    moonTapCountRef.current += 1;
    if (soundEnabled) playChime(moonTapCountRef.current + 3, 0.032);
    if (moonTapCountRef.current >= 3) {
      moonTapCountRef.current = 0;
      setMoonModalOpen(true);
      if (soundEnabled) playSparkleCascade(0.036);
      return;
    }
    moonTapTimerRef.current = window.setTimeout(() => {
      moonTapCountRef.current = 0;
    }, 2400);
  }, [soundEnabled]);

  const handleSendSparkle = useCallback(
    (senderName: string, message: string, glow: MemoryGlow) => {
      const note: SparkleNote = {
        id: makeRitualId('sp'),
        senderName,
        message,
        glow,
        createdAt: new Date().toISOString(),
      };
      seenSparkleIdsRef.current.add(note.id);
      setSparkles((prev) => {
        const next = [note, ...prev].slice(0, 60);
        saveSparkles(next);
        return next;
      });
      setSparkleShootColor(
        glow === 'gold'
          ? '#f8d278'
          : glow === 'pearl'
            ? '#fff4e4'
            : glow === 'lavender'
              ? '#ccb8f8'
              : '#f6a8c0'
      );
      setJustSentSparkleId(note.id);
      setSparkleShootTrigger((n) => n + 1);
      if (soundEnabled) playSparkleCascade(0.032);
      if (cloudUser && cloudRole) {
        void sendCloudSparkle(cloudUser, note, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Saved locally, but could not send sparkle to cloud.');
        });
      }
    },
    [soundEnabled, cloudUser, cloudRole]
  );

  const handleDeleteSparkle = useCallback(
    (id: string) => {
      setSparkles((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveSparkles(next);
        return next;
      });
      if (cloudUser && cloudRole && !id.startsWith('seed-')) {
        void deleteCloudSparkle(id, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Removed locally, but could not remove from cloud.');
        });
      }
    },
    [cloudUser, cloudRole]
  );

  const handleReleaseLantern = useCallback(
    (authorName: string, wish: string, glow: LanternGlow) => {
      const lantern: WishLantern = {
        id: makeRitualId('ln'),
        authorName,
        wish,
        glow,
        createdAt: new Date().toISOString(),
      };
      setLanterns((prev) => {
        const next = [lantern, ...prev].slice(0, 60);
        saveLanterns(next);
        return next;
      });
      setLanternLaunchGlow(glow);
      setLanternLaunchId(lantern.id);
      setLanternLaunchTrigger((n) => n + 1);
      if (soundEnabled) playChime(7, 0.04);
      if (cloudUser && cloudRole) {
        void releaseCloudLantern(cloudUser, lantern, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Saved locally, but could not sync wish lantern to cloud.');
        });
      }
    },
    [soundEnabled, cloudUser, cloudRole]
  );

  const handleDeleteLantern = useCallback(
    (id: string) => {
      setLanterns((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveLanterns(next);
        return next;
      });
      if (cloudUser && cloudRole && !id.startsWith('seed-')) {
        void deleteCloudLantern(id, DEFAULT_TREE_ID).catch(() => {
          setCloudError('Removed locally, but could not remove from cloud.');
        });
      }
    },
    [cloudUser, cloudRole]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playChime(4, 0.045);
      return next;
    });
  }, []);

  const youtubeSongId = useMemo(
    () => extractYouTubeVideoId(profile.songUrl),
    [profile.songUrl]
  );

  // If browser blocks cold unmuted autoplay, unlock Iris seamlessly on the very first tap/key anywhere
  useEffect(() => {
    if (!youtubeSongId || isSongPlaying || userPausedSongRef.current) return;
    const unlock = () => {
      if (userPausedSongRef.current) return;
      setShouldPlaySong(true);
      bgAudioRef.current?.play();
    };
    window.addEventListener('pointerdown', unlock, { capture: true, once: true });
    window.addEventListener('touchstart', unlock, { capture: true, once: true });
    window.addEventListener('keydown', unlock, { capture: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('touchstart', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
    };
  }, [youtubeSongId, isSongPlaying]);

  const handleToggleSong = useCallback(() => {
    if (!youtubeSongId) return;
    if (isSongPlaying) {
      userPausedSongRef.current = true;
      setShouldPlaySong(false);
      bgAudioRef.current?.pause();
    } else {
      userPausedSongRef.current = false;
      setShouldPlaySong(true);
      bgAudioRef.current?.play();
    }
  }, [youtubeSongId, isSongPlaying]);

  const handleOpenSurpriseStart = useCallback(() => {
    if (youtubeSongId && !userPausedSongRef.current) {
      setShouldPlaySong(true);
      bgAudioRef.current?.play();
    }
  }, [youtubeSongId]);

  const handleOpenSurprise = useCallback(
    (celebrate: boolean) => {
      setRevealOpen(false);
      setBurstTrigger((b) => b + 1);
      if (celebrate) {
        setCelebrationTrigger((n) => n + 1);
        window.clearTimeout(whisperTimerRef.current);
        setEasterWhisper({
          title: 'Midnight Wish Unlocked',
          body: `Happy New Year, ${profile.partnerFullName.split(' ')[0] || 'love'} — lighting up the sky for you.`,
        });
        whisperTimerRef.current = window.setTimeout(() => {
          setEasterWhisper(null);
        }, 5200);
      }
      if (youtubeSongId && !userPausedSongRef.current) {
        setShouldPlaySong(true);
        bgAudioRef.current?.play();
      }
      if (soundEnabled) playSparkleCascade(0.036);
    },
    [youtubeSongId, soundEnabled, profile.partnerFullName]
  );

  const handleEasterEgg = useCallback(
    (kind: 'heart' | 'initial') => {
      window.clearTimeout(whisperTimerRef.current);
      if (kind === 'heart') {
        setEasterWhisper({
          title: 'Secret Constellation Found',
          body: 'A sky full of stars, and somehow you are still my favorite light.',
        });
      } else {
        setEasterWhisper({
          title: `D · For ${profile.partnerFullName}`,
          body: 'Hidden right in the twilight — Happy New Year & early Happy Birthday for February 2.',
        });
      }
      if (soundEnabled) playSparkleCascade(0.028);
      whisperTimerRef.current = window.setTimeout(() => {
        setEasterWhisper(null);
      }, 5200);
    },
    [profile.partnerFullName, soundEnabled]
  );

  const displayDayNumber = Math.max(1, Math.min(totalDays, Math.round(visibleDays)));
  const displayDateKey = getDateKeyForDayNumber(profile.startDate, displayDayNumber);
  const progressPct = totalDays > 1 ? Math.min(100, ((displayDayNumber - 1) / (totalDays - 1)) * 100) : 100;

  return (
    <main
      data-view={activeView}
      data-day-count={totalDays}
      data-replaying={isReplaying ? 'true' : 'false'}
      data-selected-day={selectedDay ?? ''}
      data-theme={profile.theme}
      className="relative h-screen h-[100dvh] w-full overflow-hidden bg-[#070914] text-[#f8f3eb]"
    >
      {/* Layer 1: Custom CSS romantic twilight sky, volumetric aura, floating bokeh & diamond stars */}
      <RomanticBackgroundCSS
        theme={profile.theme}
        liveSkyPhase={liveSkyEnabled ? liveSkyState.phase : null}
      />

      {/* Layer 2: High-DPI JavaScript particle & botanical canvas engine */}
      <TwinklingTreeCanvas
        geometry={geometry}
        theme={profile.theme}
        visibleDays={visibleDays}
        selectedDay={selectedDay}
        highlightedDay={highlightedDay}
        memories={memories}
        milestonesByDay={milestonesByDay}
        burstTrigger={burstTrigger}
        lanterns={lanterns}
        lanternLaunchTrigger={lanternLaunchTrigger}
        lanternLaunchGlow={lanternLaunchGlow}
        lanternLaunchId={lanternLaunchId}
        selectedLanternId={selectedLanternId}
        sparkleShootTrigger={sparkleShootTrigger}
        sparkleShootColor={sparkleShootColor}
        specialEffect={liveSkyEnabled ? liveSkyState.specialEffect : 'none'}
        weatherCondition={weatherSyncEnabled ? (liveWeather?.condition ?? null) : null}
        celebrationTrigger={celebrationTrigger}
        fireworksEnabled={
          fireworksEnabled && !(revealOpen && midnightSealEnabled && now.getTime() < getNewYearSealTarget(2027).getTime())
        }
        onSelectLeaf={handleSelectLeaf}
        onSelectLantern={(id) => {
          setSelectedLanternId(id);
          if (soundEnabled) playChime(6, 0.04);
        }}
        onEasterEgg={handleEasterEgg}
        onMoonTap={handleMoonTap}
        onSkySparkle={() => {
          if (soundEnabled) playChime(Math.floor(Math.random() * 8), 0.025);
        }}
      />

      {/* Layer 2.4: Lasting Sparkle Stars — sent sparkles settle into twinkling readable stars */}
      <SparkleStarsOverlay
        sparkles={sparkles}
        justSentId={justSentSparkleId}
        panelOpen={activeView !== 'tree'}
        now={now}
      />

      {/* Layer 2.5: Delicate translucent floating Wish Lanterns */}
      <SkyLanternsOverlay
        lanterns={lanterns}
        selectedLanternId={selectedLanternId}
        justLaunchedId={lanternLaunchId}
        panelOpen={activeView !== 'tree'}
        onSelectLantern={(id) => {
          setSelectedLanternId(id);
          if (soundEnabled) playChime(6, 0.04);
        }}
      />

      {/* Layer 2.6: Floating Message in a Bottle on the twilight mirror lake (Bucket List) */}
      {!revealOpen && selectedDay === null && (
        <MessageBottleOverlay
          items={bucketItems}
          panelOpen={activeView !== 'tree'}
          onOpen={() => setBucketOpen(true)}
        />
      )}

      {/* Top 3-zone header */}
      <TopBar
        brandTitle="Our Tree"
        activeView={activeView}
        isReplaying={isReplaying}
        onSelectView={(v) => {
          setActiveView((cur) => (cur === v && v !== 'tree' ? 'tree' : v));
        }}
        onOpenLetter={() => setLetterOpen(true)}
        onToggleReplay={handleToggleReplay}
      />

      {/* Subtle hero caption nestled peacefully over the lower twilight reflection */}
      {selectedDay === null && (
        <section
          aria-label="Days together summary"
          className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center px-4 pb-[env(safe-area-inset-bottom,0px)] text-center sm:bottom-6"
        >
          {/* Replay scrubber bar when Watch Us Grow is active */}
          {isReplaying && (
            <div className="glass-surface pointer-events-auto mb-4 flex w-full max-w-[430px] items-center gap-3 rounded-full px-4 py-2.5">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume bloom replay' : 'Pause bloom replay'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2d091]/18 text-[#fff6e5] transition-colors hover:bg-[#f2d091]/32"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>

              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[#f2d091] tabular-nums">
                  <span>Day {displayDayNumber.toLocaleString()}</span>
                  <span className="truncate text-[#e6d9c8]/85">{formatLongDate(displayDateKey)}</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-[#f2d091] transition-all duration-75"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReplaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
                aria-label={`Change replay speed, currently ${replaySpeed}x`}
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium text-[#fff6e5]/90 tabular-nums transition-colors hover:bg-white/10"
              >
                {replaySpeed}x
              </button>
            </div>
          )}

          {/* Primary poetic headline */}
          <h1
            className="font-display text-[clamp(2.05rem,7.8vw,3.9rem)] font-medium leading-[1.02] tracking-[-0.01em] text-[#fff8ef] tabular-nums"
            style={{
              textShadow: '0 4px 28px rgba(0, 0, 0, 0.72), 0 0 24px rgba(255, 218, 168, 0.28)',
              textWrap: 'balance',
            }}
          >
            {displayDayNumber.toLocaleString()} {displayDayNumber === 1 ? 'Leaf' : 'Leaves'} Together
          </h1>

          {/* Unboxed quiet editorial metadata */}
          <p className="mt-1.5 text-[12px] tracking-[0.025em] text-[#ede2d2]/85 tabular-nums sm:text-[13px]">
            <span>
              {elapsed.years} {elapsed.years === 1 ? 'year' : 'years'}, {elapsed.months}{' '}
              {elapsed.months === 1 ? 'month' : 'months'}, {elapsed.days}{' '}
              {elapsed.days === 1 ? 'day' : 'days'}
            </span>
            <span aria-hidden="true"> · </span>
            <span>Since {formatLongDate(profile.startDate)}</span>
            <span className="hidden sm:inline">
              <span aria-hidden="true"> · </span>
              <span>Tap any leaf for its day</span>
            </span>
          </p>

          {/* Compact mobile-friendly interactive actions row */}
          <div className="scrollbar-hidden pointer-events-auto mt-3 flex w-fit max-w-full flex-nowrap items-center justify-start gap-1.5 overflow-x-auto px-1 sm:mt-3.5 sm:flex-wrap sm:justify-center sm:overflow-visible sm:gap-2">
            <button
              type="button"
              onClick={handleSprinkleSparkles}
              className="glass-subtle flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium text-[#fff5e4] transition-colors hover:border-[#f2d091]/45 hover:bg-[#f2d091]/16 sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[12px]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#f2d091]" />
              <span>Sparkles</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView((cur) => (cur === 'wishes' ? 'tree' : 'wishes'))}
              className={`glass-subtle hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] sm:flex ${
                activeView === 'wishes' ? 'border-[#f2d091]/55 text-[#fff4de]' : 'text-[#f2e8da]'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-[#f2d091]" />
              <span>Wishes</span>
            </button>

            <button
              type="button"
              onClick={() => setBucketOpen(true)}
              aria-label="Open bucket list bottle"
              className={`glass-subtle flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[12px] ${
                bucketOpen ? 'border-[#f2d091]/55 text-[#fff4de]' : 'text-[#f2e8da]'
              }`}
            >
              <ScrollText className="h-3.5 w-3.5 text-[#f2d091]" />
              <span>Bottle</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectLeaf(totalDays)}
              className="glass-subtle hidden h-9 items-center rounded-full px-3.5 text-[12px] font-medium text-[#f2e8da] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] sm:flex"
            >
              Today&apos;s Leaf
            </button>

            <button
              type="button"
              onClick={handleLaunchFireworks}
              aria-label="Launch fireworks"
              title="Launch fireworks"
              className="glass-subtle flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#ffdf9f] transition-colors hover:border-[#f2d091]/55 hover:bg-[#f2d091]/16 sm:h-9 sm:w-9"
            >
              <Star className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setPersonalizeOpen(true)}
              aria-label="Personalize tree"
              className="glass-subtle flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 rounded-full text-[12px] font-medium text-[#e6dac9] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] sm:h-9 sm:w-auto sm:px-3.5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Personalize</span>
            </button>

            {youtubeSongId && (
              <button
                type="button"
                onClick={handleToggleSong}
                aria-label={isSongPlaying || shouldPlaySong ? 'Pause background song' : 'Play background song'}
                className={`glass-subtle flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 rounded-full text-[12px] font-medium transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] sm:h-9 sm:w-auto sm:px-3.5 ${
                  isSongPlaying || shouldPlaySong ? 'border-[#f2d091]/55 text-[#fff4de]' : 'text-[#e6dac9]'
                }`}
              >
                <Music className="h-3.5 w-3.5 text-[#f2d091]" />
                <span className="hidden sm:inline">
                  {isSongPlaying || shouldPlaySong ? 'Pause Song' : 'Play Song'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? 'Mute chimes' : 'Enable gentle chimes'}
              className="glass-subtle flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#e6dac9] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] sm:h-9 sm:w-9"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#f2d091]" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Mobile-only navigation quick links */}
          <div className="pointer-events-auto mt-2.5 flex items-center justify-center gap-5 text-[12px] text-[#e5d9c9]/80 md:hidden">
            <button
              type="button"
              onClick={() => setActiveView('milestones')}
              className={`py-1 ${activeView === 'milestones' ? 'text-[#fff8ee] underline underline-offset-4' : ''}`}
            >
              Milestones
            </button>
            <button
              type="button"
              onClick={() => setActiveView('memories')}
              className={`py-1 ${activeView === 'memories' ? 'text-[#fff8ee] underline underline-offset-4' : ''}`}
            >
              Memories
            </button>
            <button
              type="button"
              onClick={() => setActiveView('wishes')}
              className={`py-1 ${activeView === 'wishes' ? 'text-[#fff8ee] underline underline-offset-4' : ''}`}
            >
              Wishes
            </button>
            <button
              type="button"
              onClick={() => setLetterOpen(true)}
              className="py-1"
            >
              Letter
            </button>
          </div>
        </section>
      )}

      {/* Milestones / Saved Memories editorial sidebar */}
      {(activeView === 'milestones' || activeView === 'memories') && (
        <MilestonesPanel
          mode={activeView}
          milestones={milestones}
          memories={memories}
          onSelectDay={(d) => {
            handleSelectLeaf(d);
            setHighlightedDay(d);
          }}
          onHighlightDay={setHighlightedDay}
          onClose={() => {
            setActiveView('tree');
            setHighlightedDay(null);
          }}
        />
      )}

      {/* Wish Lanterns & Live Timestamped Sparkles drawer */}
      {activeView === 'wishes' && (
        <WishesDrawer
          partnerFirstName={profile.partnerFullName.split(' ')[0] || 'Durga'}
          ownerFirstName={profile.names.split('&')[1]?.trim().split(' ')[0] || 'Advait'}
          suggestedSenderName={
            cloudUser?.displayName?.split(' ')[0] ||
            (cloudRole === 'owner'
              ? profile.names.split('&')[1]?.trim().split(' ')[0] || 'Advait'
              : profile.partnerFullName.split(' ')[0] || 'Durga')
          }
          lanterns={lanterns}
          sparkles={sparkles}
          isCloudSynced={Boolean(cloudUser && cloudRole)}
          now={now}
          onReleaseLantern={handleReleaseLantern}
          onSelectLantern={(id) => setSelectedLanternId(id)}
          onDeleteLantern={handleDeleteLantern}
          onSendSparkle={handleSendSparkle}
          onDeleteSparkle={handleDeleteSparkle}
          onClose={() => setActiveView('tree')}
        />
      )}

      {/* Selected floating wish lantern keepsake card */}
      {selectedLanternId && (() => {
        const selectedLantern = lanterns.find((l) => l.id === selectedLanternId);
        if (!selectedLantern) return null;
        return (
          <LanternDetailCard
            lantern={selectedLantern}
            now={now}
            onClose={() => setSelectedLanternId(null)}
            onOpenAllWishes={() => setActiveView('wishes')}
            onDelete={handleDeleteLantern}
          />
        );
      })()}

      {/* Leaf memory editor drawer */}
      {selectedDay !== null && (
        <LeafMemoryDrawer
          dayNumber={selectedDay}
          totalDays={totalDays}
          startDateKey={profile.startDate}
          memory={memories[selectedDay]}
          milestone={milestonesByDay.get(selectedDay)}
          onClose={() => {
            setSelectedDay(null);
            setHighlightedDay(null);
          }}
          onNavigateDay={(d) => handleSelectLeaf(d)}
          onSaveMemory={handleSaveMemory}
          onDeleteMemory={handleDeleteMemory}
        />
      )}

      {/* Invisible background YouTube audio player (no visible frame over the tree) */}
      {youtubeSongId && (
        <BackgroundYouTubeAudio
          ref={bgAudioRef}
          videoId={youtubeSongId}
          shouldPlay={shouldPlaySong}
          onPlaybackChange={setIsSongPlaying}
        />
      )}

      {/* Love Letter modal */}
      {letterOpen && (
        <LoveLetterModal
          profile={profile}
          totalDays={totalDays}
          isSongPlaying={isSongPlaying}
          onToggleSong={handleToggleSong}
          onClose={() => setLetterOpen(false)}
          onOpenPersonalize={() => setPersonalizeOpen(true)}
        />
      )}

      {/* Personalize modal */}
      {personalizeOpen && (
        <PersonalizeModal
          profile={profile}
          memories={memories}
          cloudUserEmail={cloudUser?.email ?? null}
          cloudRole={cloudRole}
          cloudBusy={cloudBusy}
          invitedEmail={invitedEmail}
          cloudMessage={cloudMessage}
          cloudError={cloudError}
          onCloudSignIn={handleCloudSignIn}
          onCloudSignOut={handleCloudSignOut}
          onEnableCloud={handleEnableCloud}
          onJoinAsPartner={handleJoinAsPartner}
          onSaveInvite={handleSaveInvite}
          onSaveProfile={handleSaveProfile}
          liveSkyEnabled={liveSkyEnabled}
          liveSkyLabel={liveSkyState.label}
          specialDateLabel={liveSkyState.specialLabel}
          onToggleLiveSky={handleToggleLiveSky}
          midnightSealEnabled={midnightSealEnabled}
          onToggleMidnightSeal={handleToggleMidnightSeal}
          weatherSyncEnabled={weatherSyncEnabled}
          weatherLabel={liveWeather?.label ?? ''}
          weatherBusy={weatherBusy}
          weatherError={weatherError}
          onToggleWeatherSync={handleToggleWeatherSync}
          moonNote={moonNote}
          onSaveMoonNote={handleSaveMoonNote}
          onTestFireworks={() => {
            setPersonalizeOpen(false);
            setCelebrationTrigger((n) => n + 1);
            if (soundEnabled) playSparkleCascade(0.036);
          }}
          onPreviewReveal={() => setRevealOpen(true)}
          onClose={() => setPersonalizeOpen(false)}
        />
      )}

      {/* Secret moon note unlocked by tapping the crescent moon 3 times */}
      {moonModalOpen && (
        <MoonNoteModal
          note={moonNote}
          partnerFirstName={profile.partnerFullName.split(' ')[0] || 'Durga'}
          onClose={() => setMoonModalOpen(false)}
        />
      )}

      {/* Message in a Bottle Bucket List modal */}
      {bucketOpen && (
        <BucketListModal
          items={bucketItems}
          isCloudSynced={Boolean(cloudUser && cloudRole)}
          onAddItem={handleAddBucketItem}
          onToggleItem={handleToggleBucketItem}
          onDeleteItem={handleDeleteBucketItem}
          onClose={() => setBucketOpen(false)}
        />
      )}

      {/* Secret constellation Easter egg whisper */}
      {easterWhisper && !revealOpen && (
        <div
          role="status"
          aria-live="polite"
          className="glass-surface animate-slide-up fixed left-1/2 top-[76px] z-40 w-[min(92vw,390px)] -translate-x-1/2 rounded-2xl px-5 py-3.5 text-center"
        >
          <p className="text-[11px] tracking-[0.06em] text-[#f2d091]">
            {easterWhisper.title}
          </p>
          <p className="font-display mt-0.5 text-[20px] leading-snug text-[#fff8ee]">
            {easterWhisper.body}
          </p>
        </div>
      )}

      {/* New Year's Surprise Reveal opening screen */}
      {revealOpen && (
        <SurpriseReveal
          profile={profile}
          totalDays={totalDays}
          now={now}
          midnightSealEnabled={midnightSealEnabled}
          onOpenStart={handleOpenSurpriseStart}
          onOpen={handleOpenSurprise}
        />
      )}
    </main>
  );
}
