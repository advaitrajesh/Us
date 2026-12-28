import type { BucketListItem } from '../types';

interface MessageBottleOverlayProps {
  items: BucketListItem[];
  panelOpen: boolean;
  onOpen: () => void;
}

export function MessageBottleOverlay({ items, panelOpen, onOpen }: MessageBottleOverlayProps) {
  const remaining = items.filter((item) => !item.completed).length;

  return (
    <div
      className={`pointer-events-none fixed z-15 hidden transition-all duration-500 sm:block ${
        panelOpen
          ? 'bottom-[212px] right-[6%] sm:bottom-[20%] sm:right-[14%]'
          : 'bottom-[208px] left-[4.5%] sm:bottom-[19%] sm:left-[14%]'
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open message in a bottle bucket list (${remaining} left)`}
        className="group pointer-events-auto relative flex flex-col items-center focus:outline-none"
      >
        {/* Expanding water ripples right around the floating bottle */}
        <span
          aria-hidden="true"
          className="bottle-ripple pointer-events-none absolute bottom-[6px] h-4 w-11 rounded-full border border-[#d6e7ff]/35 sm:bottom-[18px] sm:h-5 sm:w-14"
        />
        <span
          aria-hidden="true"
          className="bottle-ripple pointer-events-none absolute bottom-[6px] h-4 w-11 rounded-full border border-[#f2d091]/28 sm:bottom-[18px] sm:h-5 sm:w-14"
          style={{ animationDelay: '1.9s' }}
        />

        {/* Dainty bobbing corked glass bottle with rolled starlight scroll */}
        <span className="bottle-bob relative flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
          {/* Warm soft water glow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -m-3 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(248, 224, 174, 0.34) 0%, rgba(168, 210, 255, 0.14) 48%, rgba(0, 0, 0, 0) 76%)',
            }}
          />

          <svg
            viewBox="0 0 64 46"
            className="relative h-[30px] w-[42px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.62)] sm:h-[42px] sm:w-[58px]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bottleGlassGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="rgba(235, 248, 255, 0.80)" />
                <stop offset="45%" stopColor="rgba(182, 220, 250, 0.34)" />
                <stop offset="100%" stopColor="rgba(248, 214, 168, 0.42)" />
              </linearGradient>
              <linearGradient id="scrollPaperGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff8e8" />
                <stop offset="100%" stopColor="#f0d39d" />
              </linearGradient>
            </defs>

            {/* Bottle neck tilted gently rightward */}
            <g transform="rotate(-14 32 23)">
              {/* Cork stopper */}
              <rect x="49" y="18.2" width="7" height="9.6" rx="1.6" fill="#c9935d" />
              <rect x="50" y="19.2" width="2" height="7.6" rx="0.8" fill="#e6b681" opacity="0.65" />

              {/* Glass neck lip */}
              <rect
                x="45"
                y="16.8"
                width="5.2"
                height="12.4"
                rx="2"
                fill="url(#bottleGlassGrad)"
                stroke="rgba(255, 248, 232, 0.65)"
                strokeWidth="0.9"
              />

              {/* Glass body */}
              <path
                d="M11 15.5 C11 12.2 14.5 11 20 11 L33 11 C38 11 40.5 15 45.2 17.8 L45.2 28.2 C40.5 31 38 35 33 35 L20 35 C14.5 35 11 33.8 11 30.5 Z"
                fill="url(#bottleGlassGrad)"
                stroke="rgba(255, 248, 232, 0.72)"
                strokeWidth="1.15"
              />

              {/* Rolled glowing bucket-list parchment scroll inside */}
              <rect
                x="16.5"
                y="19.2"
                width="20.5"
                height="8.6"
                rx="2.6"
                fill="url(#scrollPaperGrad)"
                opacity="0.96"
              />
              {/* Rose-gold ribbon tie */}
              <rect x="25.8" y="18.7" width="2.5" height="9.6" rx="0.8" fill="#e392ab" />
              <circle cx="27" cy="23.5" r="1.4" fill="#ffdfea" />

              {/* Curved glass highlight */}
              <path
                d="M16.5 14.2 C22 13.4 30 13.4 34.5 14.2"
                fill="none"
                stroke="rgba(255, 255, 255, 0.72)"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              {/* Subtle submerged waterline tint */}
              <path
                d="M12.5 29 C20 30.8 29 30.6 38 28.8"
                fill="none"
                stroke="rgba(164, 210, 255, 0.42)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </span>

        {/* Delicate unboxed water label (desktop/tablet only so phones stay crisp and overlap-free) */}
        <span className="font-display mt-0.5 hidden whitespace-nowrap text-[12px] italic tracking-[0.04em] text-[#ffefd2]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] transition-colors group-hover:text-white sm:inline">
          Our Bottle{remaining > 0 ? ` · ${remaining}` : ''}
        </span>
      </button>
    </div>
  );
}
