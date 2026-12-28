import { useEffect, useState } from 'react';
import type { LanternGlow } from '../types';
import goldLanternImg from '../assets/images/aesthetic_lantern_gold_clean_1798284511860.jpg';
import roseLanternImg from '../assets/images/aesthetic_lantern_rose_1798284493145.jpg';
import pearlLanternImg from '../assets/images/aesthetic_lantern_pearl_1798284493353.jpg';

export interface LanternPalette {
  src: string;
  alt: string;
  bloomInner: string;
  bloomMid: string;
  mote: string;
  label: string;
}

export const LANTERN_PALETTES: Record<LanternGlow, LanternPalette> = {
  gold: {
    src: goldLanternImg,
    alt: 'Glowing golden translucent sky lantern',
    bloomInner: 'rgba(255, 228, 168, 0.36)',
    bloomMid: 'rgba(248, 184, 102, 0.14)',
    mote: '#ffebb8',
    label: 'rgba(255, 238, 204, 0.88)',
  },
  rose: {
    src: roseLanternImg,
    alt: 'Glowing blush-rose translucent sky lantern',
    bloomInner: 'rgba(255, 210, 224, 0.34)',
    bloomMid: 'rgba(240, 146, 178, 0.14)',
    mote: '#ffe0ea',
    label: 'rgba(255, 226, 236, 0.88)',
  },
  pearl: {
    src: pearlLanternImg,
    alt: 'Glowing moonlit pearl translucent sky lantern',
    bloomInner: 'rgba(255, 250, 240, 0.34)',
    bloomMid: 'rgba(232, 220, 232, 0.12)',
    mote: '#fff8ec',
    label: 'rgba(255, 246, 236, 0.90)',
  },
};

// Cache transparent PNG data URLs per source image so each lantern is converted only once
const transparentCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

function unmultToTransparentPng(src: string): Promise<string> {
  const cached = transparentCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = inflightCache.get(src);
  if (pending) return pending;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      try {
        const targetW = 240;
        const targetH = Math.round((img.naturalHeight / img.naturalWidth) * targetW) || 320;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const imageData = ctx.getImageData(0, 0, targetW, targetH);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;

          // Crush pure black backdrop + faint JPEG compression noise straight to transparent
          if (maxC <= 8) {
            data[i + 3] = 0;
            continue;
          }

          // Smooth unmult alpha: gossamer feathered halo, luminous translucent silk body
          const norm = Math.min(1, (maxC - 8) / 247);
          const a = Math.max(0.01, Math.min(1, Math.pow(norm, 0.78)));

          const unmultScale = 1 / Math.max(0.32, a);
          data[i] = Math.min(255, Math.round(r * unmultScale));
          data[i + 1] = Math.min(255, Math.round(g * unmultScale));
          data[i + 2] = Math.min(255, Math.round(b * unmultScale));
          data[i + 3] = Math.round(a * 255);
        }

        ctx.putImageData(imageData, 0, 0);
        const url = canvas.toDataURL('image/png');
        transparentCache.set(src, url);
        resolve(url);
      } catch {
        resolve(src);
      } finally {
        inflightCache.delete(src);
      }
    };
    img.onerror = () => {
      inflightCache.delete(src);
      resolve(src);
    };
    img.src = src;
  });

  inflightCache.set(src, task);
  return task;
}

interface SkyLanternGraphicProps {
  glow: LanternGlow;
  idPrefix: string;
  className?: string;
}

export function SkyLanternGraphic({ glow, className }: SkyLanternGraphicProps) {
  const p = LANTERN_PALETTES[glow] ?? LANTERN_PALETTES.gold;
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(
    () => transparentCache.get(p.src) ?? null,
  );

  useEffect(() => {
    let active = true;
    const hit = transparentCache.get(p.src);
    if (hit) {
      setResolvedSrc(hit);
      return;
    }
    setResolvedSrc(null);
    void unmultToTransparentPng(p.src).then((url) => {
      if (active) setResolvedSrc(url);
    });
    return () => {
      active = false;
    };
  }, [p.src]);

  return (
    <span
      className={`pointer-events-none relative inline-flex select-none items-center justify-center ${className ?? ''}`}
      aria-hidden="true"
    >
      {resolvedSrc && (
        <img
          src={resolvedSrc}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      )}
      {/* Delicate candlelight breath nested over the tiny inner candle flame */}
      <span
        aria-hidden="true"
        className="sky-lantern-flame pointer-events-none absolute left-1/2 top-[63%] h-[20%] w-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: `radial-gradient(circle, ${p.bloomInner} 0%, ${p.bloomMid} 52%, rgba(0,0,0,0) 78%)`,
        }}
      />
    </span>
  );
}
