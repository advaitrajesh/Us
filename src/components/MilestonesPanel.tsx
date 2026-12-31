import { useMemo, useState } from 'react';
import { Search, Star, X } from 'lucide-react';
import type { MemoryEntry, MilestoneInfo } from '../types';
import { formatLongDate } from '../utils/dateUtils';
import { KEEPSAKE_PHOTOS } from '../utils/memoryPhotos';
import { MemoriesSlideshow } from './MemoriesSlideshow';

interface MilestonesPanelProps {
  mode: 'milestones' | 'memories';
  milestones: MilestoneInfo[];
  memories: Record<number, MemoryEntry>;
  onSelectDay: (dayNumber: number) => void;
  onHighlightDay: (dayNumber: number | null) => void;
  onClose: () => void;
}

export function MilestonesPanel({
  mode,
  milestones,
  memories,
  onSelectDay,
  onHighlightDay,
  onClose,
}: MilestonesPanelProps) {
  const [query, setQuery] = useState('');
  const [memoriesTab, setMemoriesTab] = useState<'photos' | 'notes'>('photos');
  const noteCount = Object.keys(memories).length;

  const filteredMilestones = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return milestones;
    return milestones.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        formatLongDate(m.dateKey).toLowerCase().includes(q) ||
        String(m.dayNumber).includes(q)
    );
  }, [milestones, query]);

  const savedList = useMemo(() => {
    const list = Object.values(memories).sort((a, b) => a.dayNumber - b.dayNumber);
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.note.toLowerCase().includes(q) ||
        formatLongDate(m.dateKey).toLowerCase().includes(q) ||
        String(m.dayNumber).includes(q)
    );
  }, [memories, query]);

  return (
    <aside
      role="dialog"
      aria-label={mode === 'milestones' ? 'Relationship milestones' : 'Memories'}
      className={`glass-surface animate-slide-up fixed inset-x-3 bottom-3 z-30 flex flex-col overflow-hidden rounded-2xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] pt-5 sm:inset-x-auto sm:left-6 sm:top-[76px] sm:w-[392px] sm:p-6 ${
        mode === 'memories' && memoriesTab === 'photos'
          ? 'max-h-[86dvh] sm:bottom-auto sm:max-h-[calc(100dvh-100px)]'
          : 'max-h-[82dvh] sm:bottom-6 sm:max-h-[calc(100dvh-100px)]'
      }`}
    >
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[32px] font-medium leading-none text-[#fff8ee]">
            {mode === 'milestones' ? 'Milestones' : 'Memories'}
          </h2>
          <p className="mt-1.5 text-[12px] text-[#cbbda9] tabular-nums">
            {mode === 'milestones'
              ? `${milestones.length} glowing moments along our branches`
              : memoriesTab === 'photos'
                ? `${KEEPSAKE_PHOTOS.length} moments · swipe or let them play`
                : `${noteCount} keepsake notes pinned in the canopy`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close list panel"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Minimal segmented switcher inside Memories: Slideshow Photos | Leaf Notes */}
      {mode === 'memories' && (
        <div
          role="tablist"
          aria-label="Memories view"
          className="mt-3.5 grid shrink-0 grid-cols-2 gap-1 rounded-xl border border-[#fff0d4]/12 bg-[#070914]/65 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={memoriesTab === 'photos'}
            onClick={() => setMemoriesTab('photos')}
            className={`rounded-lg py-1.5 text-[12px] font-medium transition-colors tabular-nums ${
              memoriesTab === 'photos'
                ? 'bg-[#f2d091]/18 text-[#ffefd2] shadow-[inset_0_0_0_1px_rgba(242,208,145,0.34)]'
                : 'text-[#c7b9a6] hover:text-[#fff5e4]'
            }`}
          >
            Slideshow · {KEEPSAKE_PHOTOS.length}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={memoriesTab === 'notes'}
            onClick={() => setMemoriesTab('notes')}
            className={`rounded-lg py-1.5 text-[12px] font-medium transition-colors tabular-nums ${
              memoriesTab === 'notes'
                ? 'bg-[#f2d091]/18 text-[#ffefd2] shadow-[inset_0_0_0_1px_rgba(242,208,145,0.34)]'
                : 'text-[#c7b9a6] hover:text-[#fff5e4]'
            }`}
          >
            Notes · {noteCount}
          </button>
        </div>
      )}

      {/* Search box (only for lists: Milestones or Notes) */}
      {(mode === 'milestones' || memoriesTab === 'notes') && (
        <div className="relative mt-4 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#b8aa96]" />
          <label htmlFor="panel-search-input" className="sr-only">
            Search days or notes
          </label>
          <input
            id="panel-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search date, day, or memory..."
            className="w-full rounded-lg border border-[#fff0d4]/14 bg-[#090c19]/80 py-2.5 pl-9 pr-3 text-[13px] text-[#fff8ee] placeholder:text-[#9c8e7c]"
          />
        </div>
      )}

      {mode === 'memories' && memoriesTab === 'photos' ? (
        <div className="starlight-scrollbar mt-3.5 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
          <MemoriesSlideshow photos={KEEPSAKE_PHOTOS} />
        </div>
      ) : (
      <div className="starlight-scrollbar mt-4 min-h-0 flex-1 divide-y divide-[#fff0d4]/10 overflow-y-auto overscroll-contain pr-1">
        {mode === 'milestones' ? (
          filteredMilestones.length > 0 ? (
            filteredMilestones.map((m) => {
              const hasMemory = Boolean(memories[m.dayNumber]);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectDay(m.dayNumber)}
                  onMouseEnter={() => onHighlightDay(m.dayNumber)}
                  onMouseLeave={() => onHighlightDay(null)}
                  className="group block w-full py-3.5 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.02em] text-[#f2d091] tabular-nums">
                    <span>
                      Day {m.dayNumber.toLocaleString()}
                      <span aria-hidden="true"> · </span>
                      {formatLongDate(m.dateKey)}
                    </span>
                    {hasMemory && (
                      <span className="text-[#ffd9df]">Has note</span>
                    )}
                  </div>
                  <p className="font-display mt-0.5 text-[21px] leading-snug text-[#fff8ee] group-hover:text-[#ffeac2]">
                    {m.label}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#c7b9a6]/85">{m.subtitle}</p>
                </button>
              );
            })
          ) : (
            <p className="py-10 text-center text-[13px] text-[#b8aa96]">
              No milestones match “{query}”.
            </p>
          )
        ) : savedList.length > 0 ? (
          savedList.map((m) => (
            <button
              key={m.dayNumber}
              type="button"
              onClick={() => onSelectDay(m.dayNumber)}
              onMouseEnter={() => onHighlightDay(m.dayNumber)}
              onMouseLeave={() => onHighlightDay(null)}
              className="group block w-full py-3.5 text-left transition-colors hover:bg-white/[0.03]"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.02em] text-[#f2d091] tabular-nums">
                <span>
                  Day {m.dayNumber.toLocaleString()}
                  <span aria-hidden="true"> · </span>
                  {formatLongDate(m.dateKey)}
                </span>
                {m.pinned && <Star className="h-3.5 w-3.5 fill-[#f2d091] text-[#f2d091]" />}
              </div>
              <p className="font-display mt-0.5 text-[21px] leading-snug text-[#fff8ee] group-hover:text-[#ffeac2]">
                {m.title || `Day ${m.dayNumber}`}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-[#c7b9a6]/90">
                {m.note}
              </p>
            </button>
          ))
        ) : (
          <p className="py-10 text-center text-[13px] text-[#b8aa96]">
            {query
              ? `No saved memories match “${query}”.`
              : 'Tap any twinkling leaf on the tree to write your first note.'}
          </p>
        )}
      </div>
      )}
    </aside>
  );
}
