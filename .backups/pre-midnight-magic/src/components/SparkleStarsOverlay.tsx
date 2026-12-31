import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { MemoryGlow, SparkleNote } from '../types';
import { formatRitualTimestamp } from '../utils/liveSky';

interface SparkleStarsOverlayProps {
  sparkles: SparkleNote[];
  justSentId: string | null;
  panelOpen: boolean;
  now: Date;
}

const STAR_COLORS: Record<MemoryGlow, { core: string; halo: string; dot: string }> = {
  gold: {
    core: '#fff5cf',
    halo: 'rgba(248, 210, 120, 0.56)',
    dot: '#f8d278',
  },
  rose: {
    core: '#ffe0ec',
    halo: 'rgba(246, 168, 192, 0.56)',
    dot: '#f6a8c0',
  },
  pearl: {
    core: '#ffffff',
    halo: 'rgba(255, 246, 232, 0.54)',
    dot: '#fff4e4',
  },
  lavender: {
    core: '#efe6ff',
    halo: 'rgba(204, 184, 248, 0.56)',
    dot: '#ccb8f8',
  },
};

// Open-sky coordinates carefully clear of the top nav, moon, Heart/D constellations, tree, and primary lanterns
const OPEN_STAR_SLOTS: Array<{ left: string; top: string }> = [
  { left: '26%', top: '16%' },
  { left: '67%', top: '21%' },
  { left: '15%', top: '46%' },
  { left: '84%', top: '49%' },
  { left: '31%', top: '44%' },
  { left: '75%', top: '14%' },
  { left: '8%', top: '38%' },
  { left: '92%', top: '36%' },
  { left: '22%', top: '61%' },
  { left: '80%', top: '60%' },
  { left: '35%', top: '12%' },
  { left: '63%', top: '13%' },
];

// When a left-side drawer is open on desktop, keep sparkle stars clearly in the open right sky
const RIGHT_ONLY_STAR_SLOTS: Array<{ left: string; top: string }> = [
  { left: '68%', top: '19%' },
  { left: '84%', top: '20%' },
  { left: '73%', top: '44%' },
  { left: '90%', top: '46%' },
  { left: '62%', top: '31%' },
  { left: '93%', top: '29%' },
  { left: '76%', top: '58%' },
  { left: '86%', top: '57%' },
  { left: '65%', top: '13%' },
  { left: '82%', top: '12%' },
  { left: '60%', top: '52%' },
  { left: '94%', top: '39%' },
];

// Compact phone slots settle peacefully along open sky edges away from top bar, lanterns, and moon
const MOBILE_STAR_SLOTS: Array<{ left: string; top: string }> = [
  { left: '37%', top: '12.5%' },
  { left: '10%', top: '53%' },
  { left: '90%', top: '53%' },
];

export function SparkleStarsOverlay({
  sparkles,
  justSentId,
  panelOpen,
  now,
}: SparkleStarsOverlayProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const handleChange = (event: MediaQueryListEvent) => setIsCompact(event.matches);
    setIsCompact(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!pinnedId) return;
    const onOutside = () => setPinnedId(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPinnedId(null);
    };
    window.addEventListener('pointerdown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [pinnedId]);

  const visible = sparkles.slice(0, isCompact ? 3 : 12);
  if (visible.length === 0) return null;

  const activeSlots = isCompact
    ? MOBILE_STAR_SLOTS
    : panelOpen
      ? RIGHT_ONLY_STAR_SLOTS
      : OPEN_STAR_SLOTS;

  return (
    <div
      aria-label="Sparkle whisper stars"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {visible.map((note, index) => {
        const slot = activeSlots[index % activeSlots.length];
        const palette = STAR_COLORS[note.glow] ?? STAR_COLORS.rose;
        const isActive = hoveredId === note.id || pinnedId === note.id;
        const isJustSent = justSentId === note.id;
        const leftPct = parseFloat(slot.left);
        const alignRight = leftPct > 68;
        const alignLeft = leftPct < 32;

        const style: CSSProperties = {
          left: slot.left,
          top: slot.top,
          ['--sstar-dur' as string]: `${3.8 + (index % 5) * 0.65}s`,
          ['--sstar-delay' as string]: `${-(index * 0.55)}s`,
        };

        return (
          <div
            key={note.id}
            style={style}
            className="pointer-events-auto fixed -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700 ease-out"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className={isJustSent ? 'sparkle-star-settle' : undefined}>
              <button
                type="button"
                data-testid={`sparkle-star-${note.id}`}
                aria-label={`Sparkle from ${note.senderName}: ${note.message}`}
                onClick={() => setPinnedId((cur) => (cur === note.id ? null : note.id))}
                onMouseEnter={() => setHoveredId(note.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === note.id ? null : cur))}
                onFocus={() => setHoveredId(note.id)}
                onBlur={() => setHoveredId((cur) => (cur === note.id ? null : cur))}
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-transform duration-200 ${
                  isActive ? 'scale-125' : 'hover:scale-125'
                }`}
              >
                <span className="sparkle-star-twinkle relative flex items-center justify-center">
                  {/* Whisper-soft radial colored starlight halo */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute h-9 w-9 rounded-full transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                    }`}
                    style={{
                      background: `radial-gradient(circle closest-side, ${palette.halo} 0%, rgba(0,0,0,0) 100%)`,
                    }}
                  />
                  {/* Delicate 4-point twinkling diamond star */}
                  <svg viewBox="0 0 24 24" className="relative h-4 w-4" aria-hidden="true">
                    <path
                      d="M12 1.5 L14.1 9.9 L22.5 12 L14.1 14.1 L12 22.5 L9.9 14.1 L1.5 12 L9.9 9.9 Z"
                      fill={palette.core}
                    />
                  </svg>
                </span>
              </button>

              {isActive && (
                <div
                  role="tooltip"
                  className={`glass-surface animate-fade-in pointer-events-none absolute top-full z-30 mt-1.5 w-[224px] rounded-xl px-3.5 py-2.5 text-center ${
                    panelOpen || alignRight
                      ? 'right-0'
                      : alignLeft
                        ? 'left-0'
                        : 'left-1/2 -translate-x-1/2'
                  }`}
                >
                  <p className="flex items-center justify-center gap-1.5 text-[10px] tabular-nums">
                    <span
                      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: palette.dot }}
                    />
                    <span className="font-medium text-[#fff4de]">{note.senderName}</span>
                    <span aria-hidden="true" className="text-[#cbbda9]">
                      ·
                    </span>
                    <span className="text-[#cbbda9]">
                      {formatRitualTimestamp(note.createdAt, now)}
                    </span>
                  </p>
                  <p className="font-display mt-1 text-[16px] leading-snug text-[#fffaf2]">
                    “{note.message}”
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
