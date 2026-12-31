import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { WishLantern } from '../types';
import { LANTERN_PALETTES, SkyLanternGraphic } from './SkyLanternGraphic';

interface SkyLanternsOverlayProps {
  lanterns: WishLantern[];
  selectedLanternId: string | null;
  justLaunchedId: string | null;
  panelOpen: boolean;
  onSelectLantern: (lanternId: string) => void;
}

// Open-sky slots carefully framing the tree — clear of top nav, moon, and bottom hero caption
const OPEN_SLOTS: Array<{ left: string; top: string }> = [
  { left: '19%', top: '34%' },
  { left: '81%', top: '31%' },
  { left: '11%', top: '50%' },
  { left: '88%', top: '48%' },
  { left: '25%', top: '20%' },
  { left: '72%', top: '18%' },
  { left: '10%', top: '26%' },
  { left: '89%', top: '25%' },
  { left: '27%', top: '52%' },
  { left: '76%', top: '52%' },
];

// Compact phone slots stay cleanly below the top bar and clear of the crescent moon & tree
const MOBILE_SLOTS: Array<{ left: string; top: string }> = [
  { left: '19%', top: '16.5%' },
  { left: '54%', top: '13.5%' },
];

// When a left-side drawer (Wishes/Milestones/Memories) is open on desktop, keep lanterns cleanly in the open right sky
const RIGHT_ONLY_SLOTS: Array<{ left: string; top: string }> = [
  { left: '78%', top: '28%' },
  { left: '88%', top: '41%' },
  { left: '70%', top: '48%' },
  { left: '86%', top: '19%' },
  { left: '65%', top: '26%' },
  { left: '81%', top: '55%' },
  { left: '91%', top: '29%' },
  { left: '62%', top: '40%' },
  { left: '73%', top: '17%' },
  { left: '90%', top: '53%' },
];

export function SkyLanternsOverlay({
  lanterns,
  selectedLanternId,
  justLaunchedId,
  panelOpen,
  onSelectLantern,
}: SkyLanternsOverlayProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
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

  const visible = lanterns.slice(0, isCompact ? 2 : 10);
  if (visible.length === 0) return null;

  const activeSlots = isCompact ? MOBILE_SLOTS : panelOpen ? RIGHT_ONLY_SLOTS : OPEN_SLOTS;

  return (
    <div
      aria-label="Floating wish lanterns"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {visible.map((lantern, index) => {
        const slot = activeSlots[index % activeSlots.length];
        const palette = LANTERN_PALETTES[lantern.glow] ?? LANTERN_PALETTES.gold;
        const isSelected = selectedLanternId === lantern.id;
        const isHovered = hoveredId === lantern.id;
        const isJustLaunched = justLaunchedId === lantern.id;

        const style: CSSProperties = {
          left: slot.left,
          top: slot.top,
          ['--lantern-dur' as string]: `${7.2 + (index % 4) * 1.15}s`,
          ['--lantern-delay' as string]: `${-(index * 1.05)}s`,
        };

        return (
          <div
            key={lantern.id}
            style={style}
            className="pointer-events-auto fixed -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700 ease-out"
          >
            <div className={isJustLaunched ? 'sky-lantern-launch' : undefined}>
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  data-testid={`sky-lantern-${lantern.id}`}
                  aria-label={`Read wish lantern by ${lantern.authorName}: ${lantern.wish}`}
                  onClick={() => onSelectLantern(lantern.id)}
                  onMouseEnter={() => setHoveredId(lantern.id)}
                  onMouseLeave={() => setHoveredId((cur) => (cur === lantern.id ? null : cur))}
                  onFocus={() => setHoveredId(lantern.id)}
                  onBlur={() => setHoveredId((cur) => (cur === lantern.id ? null : cur))}
                  className={`group relative flex h-14 w-12 cursor-pointer items-center justify-center rounded-full transition-transform duration-300 ease-out sm:h-16 sm:w-14 ${
                    isSelected || isHovered ? 'scale-114' : 'hover:scale-110'
                  }`}
                >
                  {/* Animated inner wrapper keeps the outer button hitbox stationary */}
                  <span className="sky-lantern-bob relative flex items-center justify-center">
                    {/* Delicate drifting warmth motes beneath the open candle mouth */}
                    <span
                      aria-hidden="true"
                      className="sky-lantern-mote pointer-events-none absolute left-[44%] top-[73%] h-[1.5px] w-[1.5px] rounded-full"
                      style={{
                        backgroundColor: palette.mote,
                        boxShadow: `0 0 4px 1px ${palette.mote}`,
                        ['--mote-dx' as string]: '-4px',
                        ['--mote-dur' as string]: '4.8s',
                        ['--mote-delay' as string]: `${-(index * 0.7)}s`,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="sky-lantern-mote pointer-events-none absolute left-[56%] top-[72%] h-[1.5px] w-[1.5px] rounded-full"
                      style={{
                        backgroundColor: palette.mote,
                        boxShadow: `0 0 4px 1px ${palette.mote}`,
                        ['--mote-dx' as string]: '5px',
                        ['--mote-dur' as string]: '5.4s',
                        ['--mote-delay' as string]: `${-(index * 0.7 + 2.1)}s`,
                      }}
                    />

                    <SkyLanternGraphic
                      glow={lantern.glow}
                      idPrefix={`sky-lantern-${index}-${lantern.glow}`}
                      className={`h-[52px] w-[40px] shrink-0 transition-transform duration-300 sm:h-[72px] sm:w-[54px] ${
                        isSelected || isHovered ? 'scale-108' : ''
                      }`}
                    />
                  </span>
                </button>

                {/* Poetic dainty italic serif signature whisper underneath the lantern (hidden on compact phones to keep sky uncluttered) */}
                <span
                  style={{ color: palette.label, textShadow: '0 2px 10px rgba(5, 7, 18, 0.92)' }}
                  className="font-display pointer-events-none -mt-1.5 hidden text-[12px] italic tracking-[0.03em] transition-opacity duration-200 sm:inline"
                >
                  {lantern.authorName}
                </span>

                {/* Refined frosted hover preview */}
                {isHovered && (
                  <div
                    role="tooltip"
                    className={`glass-surface pointer-events-none absolute top-full z-30 mt-2 w-[216px] rounded-xl px-4 py-3 text-center ${
                      panelOpen
                        ? 'right-0'
                        : index % 2 === 0
                          ? 'left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0'
                          : 'left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0'
                    }`}
                  >
                    <p className="text-[10px] font-medium tracking-[0.05em] text-[#f2d299]">
                      Wish by {lantern.authorName}
                    </p>
                    <p className="font-display mt-1 line-clamp-2 text-[16px] leading-snug text-[#fffaf2]">
                      “{lantern.wish}”
                    </p>
                    <p className="mt-1.5 text-[10px] text-[#d6cbbd]/80">Click lantern to open</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
