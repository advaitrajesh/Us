import { useEffect, useState } from 'react';
import { ExternalLink, Music, Pause, Play, X } from 'lucide-react';
import type { CoupleProfile } from '../types';
import {
  formatLongDate,
  getNextBirthdayCountdown,
  getNextUpcomingMilestones,
} from '../utils/dateUtils';
import { HERO_KEEPSAKE_PHOTO, KEEPSAKE_PHOTOS } from '../utils/memoryPhotos';
import { extractYouTubeVideoId, parseSongEmbed } from '../utils/songEmbed';
import { PhotoLightbox } from './PhotoLightbox';

interface LoveLetterModalProps {
  profile: CoupleProfile;
  totalDays: number;
  isSongPlaying: boolean;
  onToggleSong: () => void;
  onClose: () => void;
  onOpenPersonalize: () => void;
}

export function LoveLetterModal({
  profile,
  totalDays,
  isSongPlaying,
  onToggleSong,
  onClose,
  onOpenPersonalize,
}: LoveLetterModalProps) {
  const ytId = extractYouTubeVideoId(profile.songUrl);
  const parsedSong = parseSongEmbed(profile.songUrl);
  const upcoming = getNextUpcomingMilestones(profile.startDate, totalDays);
  const nextBday = getNextBirthdayCountdown(
    profile.startDate,
    totalDays,
    profile.partnerBirthday
  );

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex === null) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, lightboxIndex]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Love letter keepsake"
        onClick={(e) => e.stopPropagation()}
        className="glass-surface starlight-scrollbar animate-slide-up max-h-[88vh] w-full max-w-[600px] overflow-y-auto rounded-2xl p-7 sm:p-10"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] tracking-[0.04em] text-[#f2d091]">
              {profile.partnerFullName}
              <span aria-hidden="true"> · </span>
              Since {formatLongDate(profile.startDate)}
            </p>
            <h2 className="font-display mt-1 text-[38px] font-medium leading-[1.05] text-[#fff8ee]">
              {profile.names}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close letter"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tucked keepsake hero portrait (never floats over the main tree; full uncropped frame) */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          aria-label={`View photo: ${HERO_KEEPSAKE_PHOTO.caption}`}
          className="group relative mt-6 block aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#f2d091]/20 bg-[#070914] text-left transition-colors hover:border-[#f2d091]/45 focus:outline-none focus:ring-2 focus:ring-[#f2d091]/45"
        >
          <img
            src={HERO_KEEPSAKE_PHOTO.src}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-2xl saturate-125"
          />
          <div className="pointer-events-none absolute inset-0 bg-[#060812]/35" />
          <img
            src={HERO_KEEPSAKE_PHOTO.src}
            alt={HERO_KEEPSAKE_PHOTO.alt}
            className="relative z-[1] h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-[#050711]/82 via-[#050711]/25 to-transparent px-4 pb-2.5 pt-8">
            <p className="font-display text-[17px] italic text-[#ffefd0]/95">
              {HERO_KEEPSAKE_PHOTO.caption}
            </p>
          </div>
        </button>

        <div className="mt-6 space-y-5 border-y border-[#fff0d4]/12 py-7">
          <p className="font-display text-[26px] italic text-[#ffebc2]">
            {profile.letterGreeting}
          </p>
          <div className="space-y-4 font-display text-[20px] leading-[1.55] text-[#f5ede1]/95 sm:text-[21px]">
            {profile.letterBody.split(/\n\s*\n/).map((para, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </div>
          <p className="font-display pt-2 text-[24px] italic text-[#f2d091]">
            {profile.letterSignOff}
          </p>
        </div>

        {/* Quiet tucked mini photo strip inside the letter */}
        <div className="mt-6">
          <p className="mb-2.5 text-[11px] tracking-[0.05em] text-[#c7b9a6]">
            Tucked inside this letter
          </p>
          <div className="starlight-scrollbar flex gap-2.5 overflow-x-auto pb-1">
            {KEEPSAKE_PHOTOS.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open photo: ${photo.caption}`}
                className="group relative aspect-[4/3] w-[92px] shrink-0 overflow-hidden rounded-lg border border-[#fff0d4]/16 bg-[#070914] transition-colors hover:border-[#f2d091]/55 focus:outline-none focus:ring-2 focus:ring-[#f2d091]/45 sm:w-[98px]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  style={{ objectPosition: photo.objectPosition }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Frameless background "Our Song" control bar */}
        {(profile.songTitle.trim() || parsedSong) && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[#fff0d4]/12 bg-white/[0.025] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <Music className="h-4 w-4 shrink-0 text-[#f2d091]" />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#fff8ee]">
                  {profile.songTitle.trim() || 'Our Song'}
                </p>
                {profile.songArtist.trim() && (
                  <p className="truncate text-[12px] text-[#cbbda9]">{profile.songArtist}</p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {ytId && (
                <button
                  type="button"
                  onClick={onToggleSong}
                  className="flex items-center gap-1.5 rounded-full bg-[#f2d091] px-3.5 py-1.5 text-[12px] font-medium text-[#18120c] transition-opacity hover:opacity-92"
                >
                  {isSongPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isSongPlaying ? 'Pause' : 'Play'}</span>
                </button>
              )}
              {parsedSong && (
                <a
                  href={parsedSong.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={parsedSong.label}
                  title={parsedSong.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Upcoming countdowns including Durga's Birthday (Feb 2) */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-[11px] tracking-[0.04em] text-[#c7b9a6]">
              Durga&apos;s Birthday
            </p>
            <p className="font-display mt-0.5 text-[28px] leading-tight text-[#fff8ee] tabular-nums">
              {nextBday.daysRemaining === 0 ? 'Today!' : `${nextBday.daysRemaining} days`}
            </p>
            <p className="text-[12px] text-[#b8aa96]">
              {formatLongDate(nextBday.dateKey)}
            </p>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.04em] text-[#c7b9a6]">
              Day {upcoming.nextRoundDay.dayNumber.toLocaleString()}
            </p>
            <p className="font-display mt-0.5 text-[28px] leading-tight text-[#fff8ee] tabular-nums">
              {upcoming.nextRoundDay.daysRemaining.toLocaleString()} days
            </p>
            <p className="text-[12px] text-[#b8aa96]">
              {formatLongDate(upcoming.nextRoundDay.dateKey)}
            </p>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.04em] text-[#c7b9a6]">
              {upcoming.nextAnniversary.label}
            </p>
            <p className="font-display mt-0.5 text-[28px] leading-tight text-[#fff8ee] tabular-nums">
              {upcoming.nextAnniversary.daysRemaining.toLocaleString()} days
            </p>
            <p className="text-[12px] text-[#b8aa96]">
              {formatLongDate(upcoming.nextAnniversary.dateKey)}
            </p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPersonalize();
            }}
            className="rounded-full border border-[#fff0d4]/20 px-4 py-2 text-[12px] font-medium text-[#e5d9c9] transition-colors hover:border-[#f2d091]/50 hover:text-[#fff8ee]"
          >
            Edit Letter & Song
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#f2d091] px-5 py-2 text-[12px] font-medium text-[#18120c] transition-opacity hover:opacity-92"
          >
            Return to Tree
          </button>
        </div>
      </div>

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={KEEPSAKE_PHOTOS}
          currentIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
