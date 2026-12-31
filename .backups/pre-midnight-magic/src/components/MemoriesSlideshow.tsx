import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play } from 'lucide-react';
import {
  getSwipeDirection,
  shouldUseSegmentedProgress,
  wrapSlideIndex,
} from '../utils/memoryPhotoMap';
import type { KeepsakePhoto } from '../utils/memoryPhotos';
import { PhotoLightbox } from './PhotoLightbox';

interface MemoriesSlideshowProps {
  photos: KeepsakePhoto[];
}

const SLIDE_INTERVAL_MS = 5000;

export function MemoriesSlideshow({ photos }: MemoriesSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  const count = photos.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;
  const activePhoto = photos[safeIndex];
  const segmented = shouldUseSegmentedProgress(count);

  const go = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setIndex((cur) => wrapSlideIndex(cur, delta, count));
      setCycleKey((k) => k + 1);
    },
    [count]
  );

  const jumpTo = useCallback(
    (target: number) => {
      if (count <= 0) return;
      setIndex(Math.max(0, Math.min(count - 1, target)));
      setCycleKey((k) => k + 1);
    },
    [count]
  );

  // Auto-advance softly while playing and fullscreen lightbox is closed
  useEffect(() => {
    if (!isPlaying || lightboxOpen || count <= 1) return;
    const timer = window.setTimeout(() => {
      setIndex((cur) => wrapSlideIndex(cur, 1, count));
      setCycleKey((k) => k + 1);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, lightboxOpen, count, safeIndex, cycleKey]);

  // Gently keep active thumbnail centered in the scrollable filmstrip
  useEffect(() => {
    const thumb = activeThumbRef.current;
    const strip = stripRef.current;
    if (!thumb || !strip) return;
    const targetLeft = thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [safeIndex]);

  // Preload adjacent slides so swipes feel instantaneous even with large albums
  useEffect(() => {
    if (count <= 1) return;
    const nextIdx = wrapSlideIndex(safeIndex, 1, count);
    const prevIdx = wrapSlideIndex(safeIndex, -1, count);
    for (const idx of [nextIdx, prevIdx]) {
      const img = new Image();
      img.src = photos[idx].src;
    }
  }, [safeIndex, count, photos]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dir = getSwipeDirection(t.clientX - start.x, t.clientY - start.y);
    if (dir === 'next') go(1);
    else if (dir === 'prev') go(-1);
  };

  if (!activePhoto) {
    return (
      <p className="py-10 text-center text-[13px] text-[#b8aa96]">
        No photos tucked in yet.
      </p>
    );
  }

  const continuousPct = count > 1 ? ((safeIndex + 1) / count) * 100 : 100;

  const isLandscape = activePhoto.aspectRatio >= 1.05;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Clean story progress bar sitting right above the frame (never covers faces or bright skies) */}
      <div className="flex items-center gap-1 px-0.5">
        {segmented ? (
          photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/18"
            >
              {idx < safeIndex ? (
                <div className="h-full w-full bg-[#f5dba3]" />
              ) : idx === safeIndex ? (
                <div
                  key={`bar-${idx}-${cycleKey}-${isPlaying ? 'play' : 'pause'}`}
                  className={`h-full w-full bg-[#f5dba3] ${
                    isPlaying && !lightboxOpen ? 'slideshow-progress-fill' : 'origin-left scale-x-100 opacity-65'
                  }`}
                />
              ) : null}
            </div>
          ))
        ) : (
          <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-white/18">
            <div
              className="h-full rounded-full bg-[#f5dba3] transition-all duration-500 ease-out"
              style={{ width: `${continuousPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Adaptive swipeable keepsake frame — fits landscape AND portrait photos naturally on every screen */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative mx-auto w-full overflow-hidden rounded-2xl border border-[#f2d091]/24 bg-[#070914] shadow-[0_14px_40px_-14px_rgba(0,0,0,0.8)] select-none transition-[aspect-ratio] duration-300 ${
          isLandscape ? 'aspect-[4/3] max-h-[46dvh]' : 'aspect-[4/5] max-h-[50dvh]'
        }`}
        style={{ touchAction: 'pan-y' }}
      >
        {/* Crossfading photo layers with vibrant color-matched ambient halo behind crisp full photo */}
        <div
          key={`${activePhoto.id}-${cycleKey}`}
          className="animate-fade-in absolute inset-0 flex items-center justify-center"
        >
          <img
            src={activePhoto.src}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-80 blur-2xl saturate-150"
          />
          <div className="pointer-events-none absolute inset-0 bg-[#070914]/22" />
          <img
            src={activePhoto.src}
            alt={activePhoto.alt}
            onClick={() => setLightboxOpen(true)}
            className={`relative z-[1] h-full w-full cursor-pointer object-contain ${
              isPlaying && !lightboxOpen ? 'slideshow-ken-burns' : ''
            }`}
          />
        </div>

        {/* Subtle fullscreen expand button in top-right */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open photo full screen"
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#fff0d4]/25 bg-[#060812]/58 text-[#fff5e4] backdrop-blur-sm transition-colors hover:border-[#f2d091]/55 hover:bg-[#060812]/82"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>

        {/* Bottom warm caption scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 bg-gradient-to-t from-[#050711]/88 via-[#050711]/35 to-transparent px-4 pb-3 pt-10">
          <p className="font-display text-[20px] italic leading-tight text-[#ffefd2] sm:text-[21px]">
            {activePhoto.caption}
          </p>
          <span className="shrink-0 text-[11px] tracking-[0.06em] text-[#e5d9c9]/90 tabular-nums">
            {safeIndex + 1} / {count}
          </span>
        </div>
      </div>

      {/* Thumb-friendly playback & step controls */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={count <= 1}
          aria-label="Previous memory photo"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 bg-white/[0.03] text-[#f2e8da] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          disabled={count <= 1}
          className="flex h-9 items-center gap-1.5 rounded-full border border-[#f2d091]/32 bg-[#f2d091]/12 px-4 text-[12px] font-medium text-[#ffefd2] transition-colors hover:border-[#f2d091]/55 hover:bg-[#f2d091]/20 disabled:opacity-35"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>

        <button
          type="button"
          onClick={() => go(1)}
          disabled={count <= 1}
          aria-label="Next memory photo"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 bg-white/[0.03] text-[#f2e8da] transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee] disabled:opacity-35"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Compact scrollable filmstrip for quick jumping */}
      {count > 1 && (
        <div
          ref={stripRef}
          className="scrollbar-hidden flex gap-2 overflow-x-auto pb-0.5 pt-0.5"
          aria-label="Memory photos strip"
        >
          {photos.map((photo, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={photo.id}
                ref={active ? activeThumbRef : null}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-label={`Show photo ${idx + 1}: ${photo.caption}`}
                aria-current={active ? 'true' : undefined}
                className={`relative aspect-[4/3] w-[62px] shrink-0 overflow-hidden rounded-lg border transition-all duration-200 ${
                  active
                    ? 'scale-[1.03] border-[#f2d091] opacity-100 ring-1 ring-[#f2d091]/40'
                    : 'border-[#fff0d4]/14 opacity-55 hover:opacity-90'
                }`}
              >
                <img
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={{ objectPosition: photo.objectPosition }}
                />
              </button>
            );
          })}
        </div>
      )}

      {lightboxOpen && (
        <PhotoLightbox
          photos={photos}
          currentIndex={safeIndex}
          onChangeIndex={(nextIdx) => {
            setIndex(nextIdx);
            setCycleKey((k) => k + 1);
          }}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
