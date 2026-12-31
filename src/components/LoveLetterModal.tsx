import { useEffect, useState } from 'react';
import { ExternalLink, Music, Pause, Play, X } from 'lucide-react';
import type { CoupleProfile } from '../types';
import {
  formatLongDate,
  getNextBirthdayCountdown,
  getNextUpcomingMilestones,
} from '../utils/dateUtils';
import {
  getPhotoIndexById,
  HERO_KEEPSAKE_PHOTO,
  KEEPSAKE_PHOTOS,
} from '../utils/memoryPhotos';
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
  const heroLightboxIndex = getPhotoIndexById(HERO_KEEPSAKE_PHOTO.id);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex === null) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, lightboxIndex]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-[max(0.75rem,env(safe-area-inset-top,0px))] backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Love letter keepsake"
        onClick={(e) => e.stopPropagation()}
        className="glass-surface starlight-scrollbar animate-slide-up flex max-h-[90dvh] w-full max-w-[580px] flex-col overflow-hidden rounded-2xl"
      >
        {/* Pinned clean header so close button is always reachable while scrolling */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#fff0d4]/10 px-5 pb-4 pt-5 sm:px-8 sm:pt-7">
          <div className="min-w-0">
            <p className="truncate text-[12px] tracking-[0.04em] text-[#f2d091]">
              {profile.partnerFullName}
              <span aria-hidden="true"> · </span>
              Since {formatLongDate(profile.startDate)}
            </p>
            <h2 className="font-display mt-1 truncate text-[32px] font-medium leading-[1.06] text-[#fff8ee] sm:text-[38px]">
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

        {/* Smooth scrollable letter body */}
        <div className="starlight-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] pt-5 sm:px-8 sm:pb-8 sm:pt-6">
          {/* Natural-proportion hero portrait — zero sidebars, zero cropping, caption cleanly below */}
          <figure className="mx-auto flex w-full flex-col items-center">
            <button
              type="button"
              onClick={() => setLightboxIndex(heroLightboxIndex)}
              aria-label={`View photo: ${HERO_KEEPSAKE_PHOTO.caption}`}
              className="group block w-fit max-w-full overflow-hidden rounded-2xl border border-[#f2d091]/24 bg-[#070914] shadow-[0_18px_48px_-16px_rgba(0,0,0,0.85)] transition-colors hover:border-[#f2d091]/52 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d091]/55"
            >
              <img
                src={HERO_KEEPSAKE_PHOTO.src}
                alt={HERO_KEEPSAKE_PHOTO.alt}
                className="block max-h-[54dvh] w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015] sm:max-h-[420px]"
              />
            </button>
            <figcaption className="font-display mt-2.5 text-center text-[18px] italic leading-snug text-[#ffefd0]/92">
              {HERO_KEEPSAKE_PHOTO.caption}
            </figcaption>
          </figure>

          <div className="mt-6 space-y-5 border-y border-[#fff0d4]/12 py-6 sm:py-7">
            <p className="font-display text-[25px] italic leading-snug text-[#ffebc2] sm:text-[26px]">
              {profile.letterGreeting}
            </p>
            <div className="font-display space-y-4 text-[19px] leading-[1.58] text-[#f5ede1]/95 sm:text-[21px]">
              {profile.letterBody.split(/\n\s*\n/).map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
            <p className="font-display pt-1 text-[23px] italic text-[#f2d091] sm:text-[24px]">
              {profile.letterSignOff}
            </p>
          </div>

          {/* Quiet tucked mini photo strip inside the letter */}
          <div className="mt-6">
            <p className="mb-2.5 text-[11px] tracking-[0.05em] text-[#c7b9a6]">
              Tucked inside this letter
            </p>
            <div className="starlight-scrollbar flex gap-2.5 overflow-x-auto pb-1.5">
              {KEEPSAKE_PHOTOS.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open photo: ${photo.caption}`}
                  className="group relative aspect-square w-[74px] shrink-0 overflow-hidden rounded-xl border border-[#fff0d4]/16 bg-[#070914] transition-colors hover:border-[#f2d091]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d091]/45 sm:w-[82px]"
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
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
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

          <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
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
