import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getSwipeDirection, wrapSlideIndex } from '../utils/memoryPhotoMap';
import type { KeepsakePhoto } from '../utils/memoryPhotos';

interface PhotoLightboxProps {
  photos: KeepsakePhoto[];
  currentIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function PhotoLightbox({
  photos,
  currentIndex,
  onChangeIndex,
  onClose,
}: PhotoLightboxProps) {
  const photo = photos[currentIndex];
  const canNavigate = photos.length > 1;
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft' && canNavigate) {
        onChangeIndex(wrapSlideIndex(currentIndex, -1, photos.length));
      } else if (e.key === 'ArrowRight' && canNavigate) {
        onChangeIndex(wrapSlideIndex(currentIndex, 1, photos.length));
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [canNavigate, currentIndex, onChangeIndex, onClose, photos.length]);

  useEffect(() => {
    if (!canNavigate) return;
    for (const delta of [-1, 1]) {
      const idx = wrapSlideIndex(currentIndex, delta, photos.length);
      const img = new Image();
      img.src = photos[idx].src;
    }
  }, [canNavigate, currentIndex, photos]);

  if (!photo) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t || !canNavigate) return;
    const dir = getSwipeDirection(t.clientX - start.x, t.clientY - start.y);
    if (dir === 'next') {
      onChangeIndex(wrapSlideIndex(currentIndex, 1, photos.length));
    } else if (dir === 'prev') {
      onChangeIndex(wrapSlideIndex(currentIndex, -1, photos.length));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="animate-fade-in fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#04050c]/92 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] pt-[max(1rem,env(safe-area-inset-top,0px))] backdrop-blur-md sm:p-8"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close photo view"
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top,0px))] z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#fff0d4]/20 bg-[#0b0e1d]/75 text-[#f2e8da] transition-colors hover:border-[#f2d091]/55 hover:text-[#fff8ee]"
      >
        <X className="h-4 w-4" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex max-h-[86dvh] w-full max-w-[780px] flex-col items-center"
      >
        <div className="relative overflow-hidden rounded-2xl border border-[#f2d091]/25 bg-[#070914] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
          <img
            src={photo.src}
            alt={photo.alt}
            className="block max-h-[74dvh] w-auto max-w-full object-contain select-none"
          />

          {canNavigate && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex(wrapSlideIndex(currentIndex, -1, photos.length))}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#fff0d4]/22 bg-[#070914]/70 text-[#fff8ee] backdrop-blur-sm transition-colors hover:border-[#f2d091]/60 hover:bg-[#070914]/90"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex(wrapSlideIndex(currentIndex, 1, photos.length))}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#fff0d4]/22 bg-[#070914]/70 text-[#fff8ee] backdrop-blur-sm transition-colors hover:border-[#f2d091]/60 hover:bg-[#070914]/90"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-col items-center text-center">
          <p className="font-display text-[22px] italic text-[#ffebc2]">{photo.caption}</p>
          {canNavigate && (
            <p className="mt-0.5 text-[11px] tracking-[0.06em] text-[#cbbda9]/80 tabular-nums">
              {currentIndex + 1} / {photos.length}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
