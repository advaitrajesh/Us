import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import type { LanternGlow, WishLantern } from '../types';
import { formatRitualTimestamp } from '../utils/liveSky';
import { SkyLanternGraphic } from './SkyLanternGraphic';

interface LanternDetailCardProps {
  lantern: WishLantern;
  now: Date;
  onClose: () => void;
  onOpenAllWishes: () => void;
  onDelete: (id: string) => void;
}

const GLOW_META: Record<LanternGlow, { color: string; label: string; halo: string }> = {
  gold: {
    color: '#f8d278',
    label: 'Gold Lantern',
    halo: 'rgba(248, 210, 120, 0.24)',
  },
  rose: {
    color: '#f6a8c0',
    label: 'Rose Lantern',
    halo: 'rgba(246, 168, 192, 0.24)',
  },
  pearl: {
    color: '#fff4e4',
    label: 'Pearl Lantern',
    halo: 'rgba(255, 244, 228, 0.22)',
  },
};

export function LanternDetailCard({
  lantern,
  now,
  onClose,
  onOpenAllWishes,
  onDelete,
}: LanternDetailCardProps) {
  const meta = GLOW_META[lantern.glow] ?? GLOW_META.gold;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-40 flex items-center justify-center bg-[#050712]/58 p-4"
      onClick={onClose}
    >
      <article
        role="dialog"
        aria-label={`Wish lantern by ${lantern.authorName}`}
        onClick={(e) => e.stopPropagation()}
        className="glass-surface starlight-scrollbar animate-slide-up relative max-h-[86dvh] w-full max-w-[430px] overflow-y-auto overscroll-contain rounded-2xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] text-center sm:p-8"
      >
        {/* Soft lantern halo glow inside top of card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-44 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: `radial-gradient(circle, ${meta.halo} 0%, rgba(0,0,0,0) 72%)`,
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close wish lantern"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#fff0d4]/14 text-[#e5d9c9]/80 transition-colors hover:border-[#f2d091]/45 hover:text-[#fff8ee]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative flex flex-col items-center">
          {/* Delicate translucent silk sky lantern */}
          <div className="relative -mt-2 mb-0 flex items-center justify-center">
            <SkyLanternGraphic
              glow={lantern.glow}
              idPrefix={`detail-lantern-${lantern.glow}`}
              className="h-[116px] w-[88px]"
            />
          </div>

          <p className="text-[11px] font-medium tracking-[0.06em] text-[#f2d091] tabular-nums">
            {meta.label}
            <span aria-hidden="true"> · </span>
            {formatRitualTimestamp(lantern.createdAt, now)}
          </p>

          <p className="font-display mt-3 text-[26px] leading-[1.3] text-[#fff9f0] sm:text-[29px]">
            “{lantern.wish}”
          </p>

          <p className="mt-3 text-[13px] text-[#d8cbb9]">— {lantern.authorName}</p>

          <div className="mt-6 flex w-full items-center justify-between gap-3 border-t border-[#fff0d4]/10 pt-4">
            <button
              type="button"
              onClick={() => {
                onDelete(lantern.id);
                onClose();
              }}
              aria-label={`Remove wish by ${lantern.authorName}`}
              className="flex items-center gap-1.5 rounded-full border border-[#fff0d4]/12 px-3.5 py-2 text-[12px] text-[#cbbda9] transition-colors hover:border-[#ffadb8]/45 hover:text-[#ffadb8]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAllWishes();
                }}
                className="rounded-full border border-[#f2d091]/35 px-4 py-2 text-[12px] font-medium text-[#ffebc2] transition-colors hover:bg-[#f2d091]/14"
              >
                All Wishes
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#f2d091] px-4 py-2 text-[12px] font-medium text-[#18120c] transition-opacity hover:opacity-92"
              >
                Keep Floating
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
