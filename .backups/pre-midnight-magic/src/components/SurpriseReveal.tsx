import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { CoupleProfile } from '../types';
import { formatLongDate } from '../utils/dateUtils';
import { getCountdownParts, getNewYearSealTarget } from '../utils/liveSky';

interface SurpriseRevealProps {
  profile: CoupleProfile;
  totalDays: number;
  now: Date;
  midnightSealEnabled: boolean;
  onOpenStart?: () => void;
  onOpen: (celebrate: boolean) => void;
}

interface VelvetStar {
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
}

export function SurpriseReveal({
  profile,
  totalDays,
  now,
  midnightSealEnabled,
  onOpenStart,
  onOpen,
}: SurpriseRevealProps) {
  const [opening, setOpening] = useState(false);
  const target = getNewYearSealTarget(2027);
  const countdown = getCountdownParts(target.getTime(), now.getTime());
  const isSealed = midnightSealEnabled && !countdown.reached;
  const monogram = (profile.partnerFullName.trim()[0] || 'D').toUpperCase();

  // Deterministic quiet starfield exclusively for the opaque sealed velvet sky
  const veilStars = useMemo<VelvetStar[]>(() => {
    const out: VelvetStar[] = [];
    for (let i = 0; i < 42; i += 1) {
      const lx = ((i * 37.9 + 11) % 94) + 3;
      const ty = ((i * 53.3 + 7) % 92) + 4;
      out.push({
        left: `${lx.toFixed(1)}%`,
        top: `${ty.toFixed(1)}%`,
        size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
        delay: `${-((i * 0.43) % 5).toFixed(2)}s`,
        dur: `${(3.2 + (i % 4) * 1.1).toFixed(1)}s`,
      });
    }
    return out;
  }, []);

  const handleOpen = (celebrate: boolean) => {
    if (opening) return;
    // Trigger background audio synchronously inside the click gesture before any timeout
    onOpenStart?.();
    setOpening(true);
    window.setTimeout(() => {
      onOpen(celebrate);
    }, 640);
  };

  const pad = (n: number) => String(n).padStart(2, '0');

  if (isSealed) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Midnight sealed surprise"
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#04050c] px-5 py-8 text-center transition-all duration-700 ease-out ${
          opening ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
        }`}
      >
        {/* 100% opaque velvet midnight backdrop — reveals nothing behind it */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 42%, rgba(44, 24, 52, 0.56) 0%, rgba(16, 13, 30, 0.88) 54%, #04050c 100%)',
          }}
        />

        {/* Delicate private envelope starfield */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {veilStars.map((st, idx) => (
            <span
              key={idx}
              className="css-diamond-star absolute rounded-full bg-[#fff4df]"
              style={{
                left: st.left,
                top: st.top,
                width: `${st.size}px`,
                height: `${st.size}px`,
                ['--twinkle-delay' as string]: st.delay,
                ['--twinkle-duration' as string]: st.dur,
                boxShadow: st.size >= 3 ? '0 0 8px rgba(255, 224, 178, 0.7)' : undefined,
              }}
            />
          ))}
        </div>

        {/* Fine envelope hairline border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-2xl border border-[#f2d091]/12 sm:inset-8 sm:rounded-3xl"
        />

        <div className="relative z-10 flex w-full max-w-[460px] flex-col items-center">
          {/* Stamped Gold Wax Seal Medallion */}
          <div
            aria-hidden="true"
            className="wax-seal-pulse relative mb-7 flex h-24 w-24 items-center justify-center rounded-full sm:h-28 sm:w-28"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #ffe7b3 0%, #d9ab5b 38%, #8f6327 78%, #5b3b14 100%)',
              boxShadow:
                '0 14px 48px -6px rgba(242, 208, 145, 0.45), inset 0 2px 10px rgba(255, 245, 214, 0.55), inset 0 -6px 14px rgba(56, 32, 8, 0.58)',
            }}
          >
            <div className="flex h-[76%] w-[76%] items-center justify-center rounded-full border border-[#5f3d13]/55 shadow-[inset_0_1px_5px_rgba(255,244,210,0.45)]">
              <span className="font-display text-[40px] font-semibold leading-none text-[#2c1905] sm:text-[46px]">
                {monogram}
              </span>
            </div>
          </div>

          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#f2d091]/85 sm:text-[12px]">
            {profile.revealEyebrow}
          </p>

          <h1
            className="font-display mt-3 text-[clamp(2.4rem,9vw,4.15rem)] font-medium leading-[1.03] text-[#fff8ee]"
            style={{
              textShadow: '0 6px 32px rgba(0, 0, 0, 0.72), 0 0 26px rgba(242, 208, 145, 0.2)',
              textWrap: 'balance',
            }}
          >
            Sealed Until Midnight
          </h1>

          <p className="mt-3.5 max-w-[330px] text-[13.5px] leading-relaxed text-[#e6d9c8]/78 sm:max-w-[380px] sm:text-[14.5px]">
            A secret gift is waiting behind the clock. No peeking until 2027 begins.
          </p>

          {/* Velvet countdown */}
          <div
            aria-label="Countdown to midnight January 1, 2027"
            className="mt-7 grid w-full max-w-[340px] grid-cols-4 gap-2 rounded-2xl border border-[#f2d091]/18 bg-[#0e1020]/90 px-4 py-4 tabular-nums sm:max-w-[380px] sm:gap-4 sm:px-6"
            style={{
              boxShadow: '0 22px 54px -20px rgba(0, 0, 0, 0.85)',
            }}
          >
            {[
              { value: pad(countdown.days), label: 'Days' },
              { value: pad(countdown.hours), label: 'Hours' },
              { value: pad(countdown.minutes), label: 'Mins' },
              { value: pad(countdown.seconds), label: 'Secs' },
            ].map((part) => (
              <div key={part.label} className="flex flex-col items-center">
                <span className="font-display text-[30px] font-medium leading-none text-[#fff6e5] sm:text-[40px]">
                  {part.value}
                </span>
                <span className="mt-1.5 text-[10px] tracking-[0.12em] uppercase text-[#cbbda9]/80">
                  {part.label}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-[11.5px] tracking-[0.06em] text-[#cbbda9]/55">
            Unlocks automatically · January 1, 2027 · 12:00 AM
          </p>

          <button
            type="button"
            onClick={() => handleOpen(true)}
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#f2d091]/28 bg-white/[0.03] px-5 py-2 text-[12px] font-medium text-[#ffebc2]/85 transition-colors hover:border-[#f2d091]/55 hover:bg-[#f2d091]/12 hover:text-[#fff6e5]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#f2d091]" />
            <span>Preview Early</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New Year surprise reveal"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center transition-all duration-700 ease-out ${
        opening ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(180deg, rgba(6, 7, 15, 0.92) 0%, rgba(16, 12, 28, 0.68) 28%, rgba(24, 18, 38, 0.62) 52%, rgba(6, 7, 15, 0.96) 80%, rgba(5, 6, 13, 0.99) 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#f2d091]/35 bg-[#f2d091]/10 transition-transform duration-700 ${
          opening ? 'scale-150 opacity-0' : ''
        }`}
        style={{
          boxShadow: '0 0 42px rgba(248, 210, 148, 0.25)',
        }}
      >
        <Sparkles className="h-6 w-6 text-[#ffe7b8]" />
      </div>

      <p className="text-[12px] tracking-[0.14em] text-[#f2d091]/90">
        {profile.revealEyebrow}
      </p>

      <h1
        className="font-display mt-3 max-w-xl text-[clamp(2.6rem,6.5vw,4.8rem)] font-medium leading-[1.04] text-[#fff8ee]"
        style={{
          textShadow: '0 4px 32px rgba(0, 0, 0, 0.6), 0 0 28px rgba(255, 214, 168, 0.25)',
          textWrap: 'balance',
        }}
      >
        {profile.revealTitle}
      </h1>

      <p className="mt-4 max-w-md text-[14px] leading-relaxed text-[#e6d9c8]/85 sm:text-[15px]">
        I grew a little tree for us — {totalDays.toLocaleString()} twinkling leaves, one for every day since{' '}
        {formatLongDate(profile.startDate)}.
      </p>

      <button
        type="button"
        onClick={() => handleOpen(true)}
        className="group mt-9 inline-flex items-center gap-2.5 rounded-full border border-[#f2d091]/55 bg-[#f2d091] px-8 py-3.5 text-[14px] font-medium tracking-[0.02em] text-[#18120c] transition-all duration-200 hover:scale-[1.03] hover:bg-[#f7dc9e]"
        style={{
          boxShadow: '0 10px 40px -8px rgba(242, 208, 145, 0.55)',
        }}
      >
        <span>Tap to Open Your Gift</span>
      </button>

      <p className="mt-6 text-[12px] text-[#cbbda9]/65 tabular-nums">
        Since {formatLongDate(profile.startDate)}
        <span aria-hidden="true"> · </span>
        With love, always
      </p>
    </div>
  );
}
