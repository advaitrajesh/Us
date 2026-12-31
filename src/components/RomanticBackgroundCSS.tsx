import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import type { LiveSkyPhase, SkyThemeId } from '../types';
import { createSeededRandom } from '../utils/treeMath';

interface RomanticBackgroundCSSProps {
  theme: SkyThemeId;
  liveSkyPhase?: LiveSkyPhase | null;
}

const LIVE_SKY_OVERRIDES: Partial<
  Record<
    LiveSkyPhase,
    {
      bgGradient: string;
      auraPrimary: string;
      auraSecondary: string;
      bokehColors: string[];
      sparkColor: string;
      sparkGlow: string;
      starColor: string;
    }
  >
> = {
  dawn: {
    bgGradient:
      'radial-gradient(ellipse 96% 68% at 50% 62%, #5e384b 0%, #2c2442 46%, #101326 100%)',
    auraPrimary:
      'radial-gradient(circle, rgba(255, 198, 174, 0.34) 0%, rgba(238, 148, 166, 0.20) 34%, rgba(140, 96, 152, 0.08) 58%, rgba(140, 96, 152, 0) 74%)',
    auraSecondary:
      'radial-gradient(circle, rgba(255, 224, 176, 0.24) 0%, rgba(242, 168, 142, 0.11) 40%, rgba(242, 168, 142, 0) 72%)',
    bokehColors: [
      'rgba(255, 206, 172, 0.34)',
      'rgba(246, 162, 186, 0.28)',
      'rgba(255, 232, 198, 0.28)',
      'rgba(202, 166, 224, 0.22)',
    ],
    sparkColor: '#fff0dc',
    sparkGlow: 'rgba(255, 198, 156, 0.56)',
    starColor: '#fff6eb',
  },
  day: {
    bgGradient:
      'radial-gradient(ellipse 96% 68% at 50% 42%, #294664 0%, #172744 48%, #0a1224 100%)',
    auraPrimary:
      'radial-gradient(circle, rgba(214, 236, 255, 0.30) 0%, rgba(164, 214, 238, 0.17) 36%, rgba(124, 164, 218, 0.07) 60%, rgba(124, 164, 218, 0) 74%)',
    auraSecondary:
      'radial-gradient(circle, rgba(255, 234, 198, 0.22) 0%, rgba(196, 220, 248, 0.10) 40%, rgba(196, 220, 248, 0) 72%)',
    bokehColors: [
      'rgba(222, 242, 255, 0.32)',
      'rgba(186, 224, 248, 0.26)',
      'rgba(255, 236, 204, 0.26)',
      'rgba(194, 206, 252, 0.22)',
    ],
    sparkColor: '#f2f9ff',
    sparkGlow: 'rgba(206, 236, 255, 0.56)',
    starColor: '#ffffff',
  },
  dusk: {
    bgGradient:
      'radial-gradient(ellipse 96% 68% at 50% 56%, #562f42 0%, #271b3b 46%, #0c0d1f 100%)',
    auraPrimary:
      'radial-gradient(circle, rgba(255, 192, 146, 0.34) 0%, rgba(236, 134, 164, 0.18) 36%, rgba(132, 86, 160, 0.08) 58%, rgba(132, 86, 160, 0) 74%)',
    auraSecondary:
      'radial-gradient(circle, rgba(255, 218, 154, 0.26) 0%, rgba(232, 154, 128, 0.10) 40%, rgba(232, 154, 128, 0) 72%)',
    bokehColors: [
      'rgba(255, 204, 148, 0.34)',
      'rgba(244, 152, 174, 0.28)',
      'rgba(255, 228, 186, 0.28)',
      'rgba(206, 158, 218, 0.22)',
    ],
    sparkColor: '#ffebd0',
    sparkGlow: 'rgba(255, 196, 136, 0.58)',
    starColor: '#fff6ea',
  },
};

const THEME_PALETTES: Record<
  SkyThemeId,
  {
    auraPrimary: string;
    auraSecondary: string;
    bokehColors: string[];
    sparkColor: string;
    sparkGlow: string;
    starColor: string;
    bgGradient: string;
  }
> = {
  'midnight-rose': {
    bgGradient:
      'radial-gradient(ellipse 84% 56% at 50% 42%, #20122c 0%, #0b0c1c 44%, #010104 82%, #000000 100%)',
    auraPrimary:
      'radial-gradient(circle, rgba(255, 214, 168, 0.24) 0%, rgba(235, 152, 178, 0.13) 32%, rgba(128, 92, 164, 0.04) 56%, rgba(128, 92, 164, 0) 70%)',
    auraSecondary:
      'radial-gradient(circle, rgba(252, 224, 160, 0.18) 0%, rgba(238, 170, 146, 0.07) 38%, rgba(238, 170, 146, 0) 68%)',
    bokehColors: [
      'rgba(255, 218, 168, 0.18)',
      'rgba(244, 174, 198, 0.15)',
      'rgba(255, 238, 206, 0.16)',
      'rgba(202, 176, 236, 0.12)',
    ],
    sparkColor: '#ffefd6',
    sparkGlow: 'rgba(255, 218, 156, 0.48)',
    starColor: '#fff8ee',
  },
  'starlight-gold': {
    bgGradient:
      'radial-gradient(ellipse 86% 56% at 50% 42%, #241b16 0%, #0d0f1d 44%, #010103 82%, #000000 100%)',
    auraPrimary:
      'radial-gradient(circle, rgba(255, 224, 152, 0.30) 0%, rgba(242, 178, 108, 0.16) 34%, rgba(146, 104, 62, 0.06) 58%, rgba(146, 104, 62, 0) 74%)',
    auraSecondary:
      'radial-gradient(circle, rgba(255, 241, 204, 0.22) 0%, rgba(245, 202, 128, 0.09) 38%, rgba(245, 202, 128, 0) 70%)',
    bokehColors: [
      'rgba(255, 222, 146, 0.34)',
      'rgba(255, 196, 124, 0.26)',
      'rgba(255, 244, 214, 0.28)',
      'rgba(222, 178, 136, 0.22)',
    ],
    sparkColor: '#fff0c4',
    sparkGlow: 'rgba(255, 218, 132, 0.58)',
    starColor: '#fffbf2',
  },
  'aurora-pearl': {
    bgGradient:
      'radial-gradient(ellipse 86% 56% at 50% 42%, #132536 0%, #091220 46%, #010206 82%, #000000 100%)',
    auraPrimary:
      'radial-gradient(circle, rgba(196, 232, 255, 0.26) 0%, rgba(164, 224, 216, 0.14) 34%, rgba(154, 156, 232, 0.06) 58%, rgba(154, 156, 232, 0) 74%)',
    auraSecondary:
      'radial-gradient(circle, rgba(255, 232, 214, 0.20) 0%, rgba(186, 212, 246, 0.09) 38%, rgba(186, 212, 246, 0) 70%)',
    bokehColors: [
      'rgba(216, 242, 255, 0.30)',
      'rgba(182, 232, 226, 0.26)',
      'rgba(255, 228, 222, 0.24)',
      'rgba(202, 196, 248, 0.22)',
    ],
    sparkColor: '#ebf7ff',
    sparkGlow: 'rgba(196, 234, 255, 0.55)',
    starColor: '#ffffff',
  },
};

export function RomanticBackgroundCSS({ theme, liveSkyPhase }: RomanticBackgroundCSSProps) {
  const override = liveSkyPhase ? LIVE_SKY_OVERRIDES[liveSkyPhase] : undefined;
  const palette = override ?? THEME_PALETTES[theme];

  const { bokehOrbs, floatingSparks, diamondStars } = useMemo(() => {
    const rng = createSeededRandom(9152024);

    const orbs = Array.from({ length: 5 }, (_, i) => ({
      id: i,
      left: `${10 + rng() * 80}%`,
      top: `${16 + rng() * 68}%`,
      size: 56 + rng() * 76,
      colorIndex: i % 4,
      duration: 18 + rng() * 14,
      delay: -rng() * 14,
      dx: (rng() - 0.5) * 30,
      dy: -10 - rng() * 20,
      opacity: 0.08 + rng() * 0.08,
    }));

    const sparks = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: `${4 + rng() * 92}%`,
      top: `${22 + rng() * 72}%`,
      size: 1.8 + rng() * 2.8,
      duration: 10 + rng() * 10,
      delay: -rng() * 12,
      driftX: (rng() - 0.5) * 36,
      rise: -65 - rng() * 115,
      opacity: 0.30 + rng() * 0.32,
    }));

    const stars = Array.from({ length: 11 }, (_, i) => ({
      id: i,
      left: `${5 + rng() * 90}%`,
      top: `${4 + rng() * 68}%`,
      size: 7 + rng() * 11,
      duration: 3.4 + rng() * 4.0,
      delay: -rng() * 5,
    }));

    return { bokehOrbs: orbs, floatingSparks: sparks, diamondStars: stars };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden transition-[background] duration-1000"
      style={{ background: palette.bgGradient }}
    >
      {/* Volumetric romantic glow aura behind the tree (pre-feathered radial gradients = silky 60fps!) */}
      <div
        className="romantic-aura absolute left-1/2 top-[39%] h-[680px] w-[860px] rounded-full"
        style={{ background: palette.auraPrimary }}
      />
      <div
        className="romantic-aura absolute left-1/2 top-[35%] h-[440px] w-[560px] rounded-full"
        style={{
          background: palette.auraSecondary,
          animationDelay: '-4.2s',
          animationDuration: '11.5s',
        }}
      />

      {/* Soft drifting CSS bokeh lights using smooth feathered radial gradients (zero costly blur filter passes) */}
      {bokehOrbs.map((orb) => {
        const style: CSSProperties = {
          left: orb.left,
          top: orb.top,
          width: `${orb.size}px`,
          height: `${orb.size}px`,
          background: `radial-gradient(circle, ${palette.bokehColors[orb.colorIndex]} 0%, rgba(0,0,0,0) 68%)`,
          ['--bokeh-duration' as string]: `${orb.duration}s`,
          ['--bokeh-delay' as string]: `${orb.delay}s`,
          ['--bokeh-dx' as string]: `${orb.dx}px`,
          ['--bokeh-dy' as string]: `${orb.dy}px`,
          ['--bokeh-opacity' as string]: `${orb.opacity}`,
        };
        return (
          <div
            key={`bokeh-${orb.id}`}
            className="css-bokeh-orb absolute rounded-full"
            style={style}
          />
        );
      })}

      {/* Floating ambient CSS sparkles drifting upward with soft radial glow */}
      {floatingSparks.map((sp) => {
        const style: CSSProperties = {
          left: sp.left,
          top: sp.top,
          width: `${sp.size * 4.5}px`,
          height: `${sp.size * 4.5}px`,
          background: `radial-gradient(circle, ${palette.sparkColor} 0%, ${palette.sparkGlow} 26%, rgba(0,0,0,0) 70%)`,
          ['--spark-duration' as string]: `${sp.duration}s`,
          ['--spark-delay' as string]: `${sp.delay}s`,
          ['--spark-drift-x' as string]: `${sp.driftX}px`,
          ['--spark-rise' as string]: `${sp.rise}px`,
          ['--spark-opacity' as string]: `${sp.opacity}`,
        };
        return (
          <span
            key={`spark-${sp.id}`}
            className="css-floating-spark absolute rounded-full"
            style={style}
          />
        );
      })}

      {/* Crisp CSS 4-point diamond stars twinkling across the sky (pure transform + opacity) */}
      {diamondStars.map((st) => {
        const style: CSSProperties = {
          left: st.left,
          top: st.top,
          width: `${st.size}px`,
          height: `${st.size}px`,
          color: palette.starColor,
          ['--twinkle-duration' as string]: `${st.duration}s`,
          ['--twinkle-delay' as string]: `${st.delay}s`,
        };
        return (
          <svg
            key={`diamond-${st.id}`}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="css-diamond-star absolute"
            style={style}
          >
            <path d="M12 0L13.9 10.1L24 12L13.9 13.9L12 24L10.1 13.9L0 12L10.1 10.1L12 0Z" />
          </svg>
        );
      })}

      {/* OLED True Night velvety vignette so luminous gold & rose petals lift off the screen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 72% at 50% 42%, rgba(0,0,0,0) 40%, rgba(1, 1, 4, 0.62) 78%, rgba(0, 0, 0, 0.90) 100%)',
        }}
      />
    </div>
  );
}
