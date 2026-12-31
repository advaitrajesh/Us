import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Trash2, X } from 'lucide-react';
import type { MemoryEntry, MemoryGlow, MilestoneInfo } from '../types';
import {
  formatLongDate,
  formatWeekday,
  getChapterForDay,
  getChapterLabel,
  getDateKeyForDayNumber,
  getRelativeDistanceLabel,
} from '../utils/dateUtils';
import {
  getPhotoForMilestone,
  getPhotoIndexById,
  KEEPSAKE_PHOTOS,
} from '../utils/memoryPhotos';
import { PhotoLightbox } from './PhotoLightbox';

interface LeafMemoryDrawerProps {
  dayNumber: number;
  totalDays: number;
  startDateKey: string;
  memory?: MemoryEntry;
  milestone?: MilestoneInfo;
  onClose: () => void;
  onNavigateDay: (dayNumber: number) => void;
  onSaveMemory: (entry: MemoryEntry) => void;
  onDeleteMemory: (dayNumber: number) => void;
}

const GLOW_OPTIONS: Array<{ id: MemoryGlow; label: string; dot: string }> = [
  { id: 'gold', label: 'Warm Gold', dot: '#ffe08a' },
  { id: 'rose', label: 'Blush Rose', dot: '#ffbdd0' },
  { id: 'pearl', label: 'Starlight Pearl', dot: '#fffaf2' },
  { id: 'lavender', label: 'Soft Lavender', dot: '#d9cbff' },
];

export function LeafMemoryDrawer({
  dayNumber,
  totalDays,
  startDateKey,
  memory,
  milestone,
  onClose,
  onNavigateDay,
  onSaveMemory,
  onDeleteMemory,
}: LeafMemoryDrawerProps) {
  const dateKey = getDateKeyForDayNumber(startDateKey, dayNumber);
  const chapter = getChapterForDay(dayNumber);

  const [title, setTitle] = useState(memory?.title ?? milestone?.label ?? '');
  const [note, setNote] = useState(memory?.note ?? '');
  const [glow, setGlow] = useState<MemoryGlow>(memory?.glow ?? 'gold');
  const [pinned, setPinned] = useState(memory?.pinned ?? Boolean(milestone));
  const [jumpInput, setJumpInput] = useState(String(dayNumber));
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const milestonePhoto = getPhotoForMilestone(milestone);

  useEffect(() => {
    setTitle(memory?.title ?? milestone?.label ?? '');
    setNote(memory?.note ?? '');
    setGlow(memory?.glow ?? 'gold');
    setPinned(memory?.pinned ?? Boolean(milestone));
    setJumpInput(String(dayNumber));
    setErrorMsg('');
    setSavedNotice(false);
    setLightboxIndex(null);
  }, [dayNumber, memory, milestone]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex === null) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, lightboxIndex]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setErrorMsg('Write a little note for this day before saving.');
      return;
    }
    setErrorMsg('');
    onSaveMemory({
      dayNumber,
      dateKey,
      title: title.trim() || milestone?.label || `Day ${dayNumber}`,
      note: note.trim(),
      glow,
      pinned,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(jumpInput);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(1, Math.min(totalDays, Math.round(parsed)));
    onNavigateDay(clamped);
  };

  return (
    <aside
      role="dialog"
      aria-label={`Day ${dayNumber} leaf memory`}
      className="glass-surface starlight-scrollbar animate-slide-up fixed inset-x-3 bottom-3 z-40 max-h-[78vh] overflow-y-auto rounded-2xl p-5 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-[76px] sm:max-h-[calc(100vh-100px)] sm:w-[392px] sm:p-6"
    >
      {/* Header row with day navigation */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] tracking-[0.03em] text-[#f2d091] tabular-nums">
            Day {dayNumber.toLocaleString()} of {totalDays.toLocaleString()}
            <span aria-hidden="true"> · </span>
            {getRelativeDistanceLabel(dayNumber, totalDays)}
          </p>
          <h2 className="font-display mt-1 text-[32px] font-medium leading-[1.08] text-[#fff8ee]">
            {formatLongDate(dateKey)}
          </h2>
          <p className="mt-1 text-[12px] text-[#cbbda9]">
            {formatWeekday(dateKey)}
            <span aria-hidden="true"> · </span>
            {getChapterLabel(chapter)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close memory panel"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Prev / Next / Jump day controls */}
      <div className="mt-4 flex items-center justify-between gap-2 border-y border-[#fff0d4]/10 py-3">
        <button
          type="button"
          disabled={dayNumber <= 1}
          onClick={() => onNavigateDay(Math.max(1, dayNumber - 1))}
          aria-label="Previous day"
          className="flex h-9 items-center gap-1 rounded-lg px-2.5 text-[12px] text-[#e5d9c9] transition-colors hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>

        <form onSubmit={handleJump} className="flex items-center gap-1.5">
          <label htmlFor="jump-day-input" className="sr-only">
            Jump to day number
          </label>
          <span className="text-[12px] text-[#b9ab98]">Day</span>
          <input
            id="jump-day-input"
            type="number"
            min={1}
            max={totalDays}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            className="w-16 rounded-md border border-[#fff0d4]/18 bg-[#0b0e1d]/80 px-2 py-1 text-center text-[12px] text-[#fff8ee] tabular-nums"
          />
          <button
            type="submit"
            className="rounded-md px-2 py-1 text-[12px] text-[#f2d091] transition-colors hover:bg-[#f2d091]/12"
          >
            Go
          </button>
        </form>

        <button
          type="button"
          disabled={dayNumber >= totalDays}
          onClick={() => onNavigateDay(Math.min(totalDays, dayNumber + 1))}
          aria-label="Next day"
          className="flex h-9 items-center gap-1 rounded-lg px-2.5 text-[12px] text-[#e5d9c9] transition-colors hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-35"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Milestone whisper note */}
      {milestone && (
        <div className="mt-4 rounded-xl bg-[#f2d091]/8 px-4 py-3">
          <p className="font-display text-[20px] leading-snug text-[#ffebc2]">
            {milestone.label}
          </p>
          <p className="mt-0.5 text-[12px] text-[#d8cbb9]/85">{milestone.subtitle}</p>
        </div>
      )}

      {/* Tucked milestone photo (only on special leaves; full uncropped frame) */}
      {milestonePhoto && (
        <button
          type="button"
          onClick={() => setLightboxIndex(getPhotoIndexById(milestonePhoto.id))}
          aria-label={`View photo: ${milestonePhoto.caption}`}
          className={`group relative mt-3.5 block w-full overflow-hidden rounded-xl border border-[#f2d091]/20 bg-[#070914] text-left transition-colors hover:border-[#f2d091]/48 focus:outline-none focus:ring-2 focus:ring-[#f2d091]/45 ${
            milestonePhoto.aspectRatio >= 1.05 ? 'aspect-[4/3]' : 'aspect-[4/5] max-h-[320px]'
          }`}
        >
          <img
            src={milestonePhoto.src}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-75 blur-2xl saturate-150"
          />
          <div className="pointer-events-none absolute inset-0 bg-[#070914]/22" />
          <img
            src={milestonePhoto.src}
            alt={milestonePhoto.alt}
            className="relative z-[1] h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-[#050711]/82 via-[#050711]/25 to-transparent px-3.5 pb-2 pt-7">
            <p className="font-display text-[16px] italic text-[#ffefd0]/95">
              {milestonePhoto.caption}
            </p>
          </div>
        </button>
      )}

      {/* Memory editor form */}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="memory-title-input"
            className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]"
          >
            Title
          </label>
          <input
            id="memory-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Late night ice cream walk"
            className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] text-[#fff8ee] placeholder:text-[#9c8e7c]"
          />
        </div>

        <div>
          <label
            htmlFor="memory-note-input"
            className="mb-1.5 block text-[12px] font-medium text-[#d8cbb9]"
          >
            Memory note
          </label>
          <textarea
            id="memory-note-input"
            rows={4}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Capture a tiny moment, a joke, or a wish from this day..."
            className="w-full resize-none rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 px-3.5 py-2.5 text-[14px] leading-relaxed text-[#fff8ee] placeholder:text-[#9c8e7c]"
          />
          {errorMsg && <p className="mt-1.5 text-[12px] text-[#ffadb8]">{errorMsg}</p>}
        </div>

        <div>
          <span className="mb-2 block text-[12px] font-medium text-[#d8cbb9]">
            Leaf glow color
          </span>
          <div className="grid grid-cols-2 gap-2">
            {GLOW_OPTIONS.map((opt) => {
              const active = glow === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGlow(opt.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[12px] transition-colors ${
                    active
                      ? 'border-[#f2d091]/60 bg-[#f2d091]/14 text-[#fff8ee]'
                      : 'border-[#fff0d4]/12 bg-white/[0.02] text-[#cfc2b1] hover:border-[#fff0d4]/28'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: opt.dot, boxShadow: `0 0 8px ${opt.dot}` }}
                  />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#fff0d4]/10 bg-white/[0.02] px-3.5 py-2.5 text-[13px] text-[#e5d9c9]">
          <span className="flex items-center gap-2">
            <Star className={`h-4 w-4 ${pinned ? 'fill-[#f2d091] text-[#f2d091]' : 'text-[#b5a793]'}`} />
            <span>Highlight as bright lantern leaf</span>
          </span>
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="h-4 w-4 accent-[#f2d091]"
          />
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 rounded-full bg-[#f2d091] px-5 py-2.5 text-[13px] font-medium text-[#18120c] transition-opacity hover:opacity-92"
          >
            {savedNotice ? 'Saved to tree' : memory ? 'Update Memory' : 'Save Memory'}
          </button>

          {memory && (
            <button
              type="button"
              onClick={() => onDeleteMemory(dayNumber)}
              aria-label={`Delete memory for day ${dayNumber}`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#ffadb8]/25 text-[#ffadb8]/85 transition-colors hover:border-[#ffadb8]/60 hover:bg-[#ffadb8]/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={KEEPSAKE_PHOTOS}
          currentIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </aside>
  );
}
