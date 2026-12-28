import { useEffect, useRef, useState } from 'react';
import type {
  BranchPoint,
  LanternGlow,
  LeafNode,
  MemoryEntry,
  MilestoneInfo,
  SkyThemeId,
  SpecialDateEffect,
  TreeGeometry,
  WishLantern,
} from '../types';
import { formatLongDate } from '../utils/dateUtils';
import { createSeededRandom, evalCubicBezier, findClosestLeaf } from '../utils/treeMath';
import type { WeatherCondition } from '../utils/weatherSync';

interface TwinklingTreeCanvasProps {
  geometry: TreeGeometry;
  theme: SkyThemeId;
  visibleDays: number;
  selectedDay: number | null;
  highlightedDay: number | null;
  memories: Record<number, MemoryEntry>;
  milestonesByDay: Map<number, MilestoneInfo>;
  burstTrigger: number;
  lanterns?: WishLantern[];
  lanternLaunchTrigger?: number;
  lanternLaunchGlow?: LanternGlow;
  lanternLaunchId?: string | null;
  selectedLanternId?: string | null;
  sparkleShootTrigger?: number;
  sparkleShootColor?: string;
  specialEffect?: SpecialDateEffect;
  weatherCondition?: WeatherCondition | null;
  celebrationTrigger?: number;
  fireworksEnabled?: boolean;
  onSelectLeaf: (dayNumber: number) => void;
  onSelectLantern?: (lanternId: string) => void;
  onHoverLeafChange?: (leaf: LeafNode | null) => void;
  onSkySparkle?: () => void;
  onEasterEgg?: (kind: 'heart' | 'initial') => void;
  onMoonTap?: () => void;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
  cross: boolean;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  speed: number;
  colorIdx: number;
  life: number;
  maxLife: number;
}

interface FallingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  colorIdx: number;
  alpha: number;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  diamond: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  len: number;
  color?: string;
}

interface FloatingLantern {
  lanternId: string;
  x: number; // normalized [0..1]
  y: number; // normalized [0..1]
  sx: number; // last rendered screen x (for pixel-accurate click/hover hit testing)
  sy: number; // last rendered screen y
  vy: number;
  swayPhase: number;
  swayAmp: number;
  size: number;
  glow: LanternGlow;
  life: number;
  maxLife: number;
  featured: boolean;
}

interface SpecialParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color?: string;
}

interface FireworkRocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  colors: string[];
  scale: number;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkLakeFlash {
  x: number;
  color: string;
  alpha: number;
  width: number;
}

const THEME_CONFIG: Record<
  SkyThemeId,
  {
    branchDark: string;
    branchMid: string;
    branchHighlight: string;
    waterTintTop: string;
    waterTintBottom: string;
    groundGlow: string;
    moonColor: string;
    canopyInner: string;
    canopyOuter: string;
    chapterColors: Record<1 | 2 | 3 | 4, string[]>;
    sparkColors: string[];
    constellationColor: string;
    islandTop: string;
    islandEdge: string;
  }
> = {
  'midnight-rose': {
    branchDark: '#191224',
    branchMid: '#37263f',
    branchHighlight: 'rgba(248, 202, 178, 0.44)',
    waterTintTop: 'rgba(18, 16, 36, 0.56)',
    waterTintBottom: 'rgba(5, 6, 14, 0.90)',
    groundGlow: 'rgba(248, 192, 166, 0.25)',
    moonColor: '#fff5e2',
    canopyInner: 'rgba(255, 210, 170, 0.20)',
    canopyOuter: 'rgba(238, 158, 188, 0.08)',
    chapterColors: {
      1: ['#f5cb82', '#e8af64', '#f7d19c', '#fae3b8'],
      2: ['#f0a7bc', '#e08ba8', '#f5b8ac', '#f8d2c6'],
      3: ['#ffeed0', '#f5d29c', '#e6c2ec', '#f7bccd'],
      4: ['#f7dfad', '#f5b8d0', '#d8d0f7', '#fff2dc'],
    },
    sparkColors: ['#fff4dc', '#ffd18e', '#ffb8cf', '#e8d4ff'],
    constellationColor: 'rgba(255, 232, 212, 0.12)',
    islandTop: '#261d31',
    islandEdge: '#120e1d',
  },
  'starlight-gold': {
    branchDark: '#171219',
    branchMid: '#3d2c22',
    branchHighlight: 'rgba(255, 216, 146, 0.48)',
    waterTintTop: 'rgba(20, 17, 26, 0.56)',
    waterTintBottom: 'rgba(6, 6, 12, 0.90)',
    groundGlow: 'rgba(255, 206, 122, 0.26)',
    moonColor: '#fff8e4',
    canopyInner: 'rgba(255, 214, 138, 0.22)',
    canopyOuter: 'rgba(248, 182, 108, 0.08)',
    chapterColors: {
      1: ['#f7cf78', '#e8ad52', '#f7da9a', '#fbe8bd'],
      2: ['#f5c268', '#e59d54', '#f7d38c', '#fce4b0'],
      3: ['#ffefcb', '#f7d188', '#f0ba73', '#fff6e0'],
      4: ['#f8df96', '#f2bf62', '#fceac2', '#f8dda0'],
    },
    sparkColors: ['#fff8e4', '#ffd884', '#ffc062', '#ffebc2'],
    constellationColor: 'rgba(255, 238, 198, 0.12)',
    islandTop: '#261e1c',
    islandEdge: '#110e12',
  },
  'aurora-pearl': {
    branchDark: '#101727',
    branchMid: '#243a4d',
    branchHighlight: 'rgba(204, 238, 255, 0.46)',
    waterTintTop: 'rgba(10, 22, 36, 0.54)',
    waterTintBottom: 'rgba(5, 9, 18, 0.90)',
    groundGlow: 'rgba(166, 224, 238, 0.22)',
    moonColor: '#f4fbff',
    canopyInner: 'rgba(202, 238, 255, 0.19)',
    canopyOuter: 'rgba(164, 222, 216, 0.07)',
    chapterColors: {
      1: ['#b8e8f8', '#98d8e8', '#f5dec9', '#d2f0fa'],
      2: ['#c2ccfa', '#a8dfd6', '#f5c5d4', '#dce6fa'],
      3: ['#f0f8ff', '#c2e8fa', '#f7d8cc', '#d4cef8'],
      4: ['#d2f0fa', '#bceee2', '#f8dce8', '#e8e4fc'],
    },
    sparkColors: ['#ffffff', '#bceaff', '#c4f0e8', '#ffd8e6'],
    constellationColor: 'rgba(214, 240, 255, 0.12)',
    islandTop: '#162436',
    islandEdge: '#0b1220',
  },
};

const MEMORY_GLOW_COLOR: Record<string, string> = {
  gold: '#f8d278',
  rose: '#f6a8c0',
  pearl: '#fff4e4',
  lavender: '#ccb8f8',
};

const LANTERN_PALETTE: Record<LanternGlow, { body: string; core: string; halo: string }> = {
  gold: { body: '#f7b964', core: '#fff5d4', halo: '#f8ca68' },
  rose: { body: '#f193b2', core: '#fff0f4', halo: '#f6a4c0' },
  pearl: { body: '#f0e8dc', core: '#ffffff', halo: '#ffeede' },
};

function hexToRgbTuple(hex: string): string {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

function createGlowSprite(colorRgb: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const gctx = c.getContext('2d');
  if (gctx) {
    const grad = gctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, `rgba(${colorRgb}, 0.92)`);
    grad.addColorStop(0.22, `rgba(${colorRgb}, 0.45)`);
    grad.addColorStop(0.54, `rgba(${colorRgb}, 0.12)`);
    grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 48, 48);
  }
  return c;
}

/**
 * Delicate photographic starburst — razor-thin concave tapered rays with tiny bright center core.
 */
function drawStarGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  alpha: number,
  color: string,
  rotation = 0
) {
  if (outerR <= 0.8 || alpha <= 0.03) return;
  const inner = Math.max(0.38, outerR * 0.068);
  const mid = Math.max(0.7, outerR * 0.24);
  const cos = rotation === 0 ? 1 : Math.cos(rotation);
  const sin = rotation === 0 ? 0 : Math.sin(rotation);
  const px = (dx: number, dy: number) => x + dx * cos - dy * sin;
  const py = (dx: number, dy: number) => y + dx * sin + dy * cos;

  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(px(0, -outerR), py(0, -outerR));
  ctx.lineTo(px(inner * 0.8, -mid), py(inner * 0.8, -mid));
  ctx.lineTo(px(inner, -inner), py(inner, -inner));
  ctx.lineTo(px(mid, -inner * 0.8), py(mid, -inner * 0.8));
  ctx.lineTo(px(outerR, 0), py(outerR, 0));
  ctx.lineTo(px(mid, inner * 0.8), py(mid, inner * 0.8));
  ctx.lineTo(px(inner, inner), py(inner, inner));
  ctx.lineTo(px(inner * 0.8, mid), py(inner * 0.8, mid));
  ctx.lineTo(px(0, outerR), py(0, outerR));
  ctx.lineTo(px(-inner * 0.8, mid), py(-inner * 0.8, mid));
  ctx.lineTo(px(-inner, inner), py(-inner, inner));
  ctx.lineTo(px(-mid, inner * 0.8), py(-mid, inner * 0.8));
  ctx.lineTo(px(-outerR, 0), py(-outerR, 0));
  ctx.lineTo(px(-mid, -inner * 0.8), py(-mid, -inner * 0.8));
  ctx.lineTo(px(-inner, -inner), py(-inner, -inner));
  ctx.lineTo(px(-inner * 0.8, -mid), py(-inner * 0.8, -mid));
  ctx.closePath();
  ctx.fill();

  if (outerR > 11) {
    const diag = outerR * 0.34;
    const di = inner * 0.65;
    const dcos = rotation === 0 ? 0.7071 : Math.cos(rotation + 0.7854);
    const dsin = rotation === 0 ? 0.7071 : Math.sin(rotation + 0.7854);
    const dxp = (dx: number, dy: number) => x + dx * dcos - dy * dsin;
    const dyp = (dx: number, dy: number) => y + dx * dsin + dy * dcos;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.55));
    ctx.beginPath();
    ctx.moveTo(dxp(0, -diag), dyp(0, -diag));
    ctx.lineTo(dxp(di, -di), dyp(di, -di));
    ctx.lineTo(dxp(diag, 0), dyp(diag, 0));
    ctx.lineTo(dxp(di, di), dyp(di, di));
    ctx.lineTo(dxp(0, diag), dyp(0, diag));
    ctx.lineTo(dxp(-di, di), dyp(-di, di));
    ctx.lineTo(dxp(-diag, 0), dyp(-diag, 0));
    ctx.lineTo(dxp(-di, -di), dyp(-di, -di));
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Draws a single seamless tapered Bezier branch polygon (zero segment seams or stripes!).
 */
function drawTaperedBranch(
  ctx: CanvasRenderingContext2D,
  p0: BranchPoint,
  p1: BranchPoint,
  p2: BranchPoint,
  p3: BranchPoint,
  startW: number,
  endW: number,
  progress: number,
  cfg: (typeof THEME_CONFIG)['midnight-rose'],
  offsetX: number,
  offsetY: number,
  size: number,
  isMirror = false,
  horizonY = 0
) {
  const steps = 20;
  const center: Array<{ x: number; y: number; w: number }> = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * progress;
    const pt = evalCubicBezier(p0, p1, p2, p3, t);
    const py = offsetY + pt.y * size;
    // Slight graceful trunk flare right at base
    const flare = !isMirror && startW > 0.025 && t < 0.22 ? Math.pow(1 - t / 0.22, 2) * startW * 0.42 : 0;
    center.push({
      x: offsetX + pt.x * size,
      y: isMirror ? horizonY + (horizonY - py) * 0.62 : py,
      w: (startW + (endW - startW) * Math.pow(t, 0.85) + flare) * size * 0.5,
    });
  }

  const left: BranchPoint[] = [];
  const right: BranchPoint[] = [];
  for (let i = 0; i < center.length; i += 1) {
    const prev = center[Math.max(0, i - 1)];
    const next = center[Math.min(center.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    left.push({ x: center[i].x + nx * center[i].w, y: center[i].y + ny * center[i].w });
    right.push({ x: center[i].x - nx * center[i].w, y: center[i].y - ny * center[i].w });
  }

  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i += 1) {
    ctx.lineTo(left[i].x, left[i].y);
  }
  for (let i = right.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(right[i].x, right[i].y);
  }
  ctx.closePath();

  if (isMirror) {
    const g = ctx.createLinearGradient(0, horizonY, 0, horizonY + size * 0.16);
    g.addColorStop(0, 'rgba(32, 24, 46, 0.42)');
    g.addColorStop(1, 'rgba(32, 24, 46, 0)');
    ctx.fillStyle = g;
    ctx.fill();
    return;
  }

  const first = center[0];
  const last = center[center.length - 1];
  const grad = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
  grad.addColorStop(0, cfg.branchDark);
  grad.addColorStop(0.55, cfg.branchMid);
  grad.addColorStop(1, cfg.branchDark);
  ctx.fillStyle = grad;
  ctx.fill();

  // Soft moonlight rim stroke along the moon-facing right edge only
  ctx.beginPath();
  ctx.moveTo(right[0].x, right[0].y);
  for (let i = 1; i < right.length; i += 1) {
    ctx.lineTo(right[i].x, right[i].y);
  }
  ctx.strokeStyle = cfg.branchHighlight;
  ctx.lineWidth = Math.max(0.55, Math.min(1.5, startW * size * 0.08));
  ctx.lineCap = 'round';
  ctx.stroke();
}

/**
 * Creates a clean standalone crescent moon canvas so cutting out the shadow never punches a hole in the sky!
 */
function createCrescentMoonCanvas(radius: number, color: string): HTMLCanvasElement {
  const pad = 6;
  const dim = Math.ceil((radius + pad) * 2);
  const c = document.createElement('canvas');
  c.width = dim;
  c.height = dim;
  const mctx = c.getContext('2d');
  if (mctx) {
    const cx = dim / 2;
    const cy = dim / 2;
    mctx.fillStyle = color;
    mctx.beginPath();
    mctx.arc(cx, cy, radius, 0, Math.PI * 2);
    mctx.fill();

    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(cx - radius * 0.36, cy - radius * 0.16, radius * 0.86, 0, Math.PI * 2);
    mctx.fill();
  }
  return c;
}

export function TwinklingTreeCanvas({
  geometry,
  theme,
  visibleDays,
  selectedDay,
  highlightedDay,
  memories,
  milestonesByDay,
  burstTrigger,
  lanterns = [],
  lanternLaunchTrigger = 0,
  lanternLaunchGlow = 'gold',
  lanternLaunchId = null,
  selectedLanternId = null,
  sparkleShootTrigger = 0,
  sparkleShootColor = '#ffd1e0',
  specialEffect = 'none',
  weatherCondition = null,
  celebrationTrigger = 0,
  fireworksEnabled = true,
  onSelectLeaf,
  onSelectLantern,
  onHoverLeafChange,
  onSkySparkle,
  onEasterEgg,
  onMoonTap,
}: TwinklingTreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    leaf: LeafNode;
    screenX: number;
    screenY: number;
  } | null>(null);
  const [hoverLantern, setHoverLantern] = useState<{
    lantern: WishLantern;
    screenX: number;
    screenY: number;
  } | null>(null);

  const stateRef = useRef({
    geometry,
    theme,
    visibleDays,
    selectedDay,
    highlightedDay,
    memories,
    milestonesByDay,
    lanterns,
    selectedLanternId,
    specialEffect,
    weatherCondition,
    fireworksEnabled,
    onSelectLeaf,
    onSelectLantern,
    onHoverLeafChange,
    onSkySparkle,
    onEasterEgg,
    onMoonTap,
  });

  stateRef.current = {
    geometry,
    theme,
    visibleDays,
    selectedDay,
    highlightedDay,
    memories,
    milestonesByDay,
    lanterns,
    selectedLanternId,
    specialEffect,
    weatherCondition,
    fireworksEnabled,
    onSelectLeaf,
    onSelectLantern,
    onHoverLeafChange,
    onSkySparkle,
    onEasterEgg,
    onMoonTap,
  };

  const hoveredLeafRef = useRef<LeafNode | null>(null);
  const hoveredLanternIdRef = useRef<string | null>(null);
  const hoveredEggRef = useRef<'heart' | 'initial' | null>(null);
  const stageRef = useRef({ offsetX: 0, offsetY: 0, size: 760, width: 1440, height: 900, dpr: 1 });
  const trailRef = useRef<TrailSpark[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const rocketsRef = useRef<FireworkRocket[]>([]);
  const lakeFlashesRef = useRef<FireworkLakeFlash[]>([]);
  const floatingLanternsRef = useRef<FloatingLantern[]>([]);
  const forcedShootRef = useRef<ShootingStar | null>(null);
  const lastBurstRef = useRef(burstTrigger);
  const lastLanternLaunchRef = useRef(lanternLaunchTrigger);
  const lastSparkleShootRef = useRef(sparkleShootTrigger);
  const lastCelebrationRef = useRef(celebrationTrigger);

  // Grand multi-wave New Year firework celebration volley (rising rockets + triple finale)
  useEffect(() => {
    if (celebrationTrigger === lastCelebrationRef.current) return;
    lastCelebrationRef.current = celebrationTrigger;
    const timers: number[] = [];
    const palettes = [
      ['#fff6da', '#f8d278', '#ffb86b'],
      ['#ffe6ef', '#f6a8c0', '#ff82ad'],
      ['#ffffff', '#fff0d8', '#ccb8f8'],
      ['#f5e8ff', '#ccb8f8', '#ffcadb'],
      ['#fff8e0', '#ffcf6b', '#ffd9e5'],
      ['#e2f5ff', '#b9e4ff', '#ffe29c'],
    ];
    const wave: Array<{ x: number; y: number; delay: number; scale: number }> = [
      { x: 0.22, y: 0.24, delay: 0, scale: 1.05 },
      { x: 0.78, y: 0.22, delay: 220, scale: 1.1 },
      { x: 0.50, y: 0.16, delay: 480, scale: 1.25 },
      { x: 0.34, y: 0.28, delay: 780, scale: 0.95 },
      { x: 0.66, y: 0.25, delay: 1020, scale: 1.0 },
      { x: 0.16, y: 0.29, delay: 1320, scale: 0.9 },
      { x: 0.84, y: 0.27, delay: 1580, scale: 0.95 },
      { x: 0.44, y: 0.19, delay: 1920, scale: 1.15 },
      { x: 0.58, y: 0.22, delay: 2180, scale: 1.1 },
      // Triple finale!
      { x: 0.26, y: 0.20, delay: 2560, scale: 1.18 },
      { x: 0.74, y: 0.20, delay: 2660, scale: 1.18 },
      { x: 0.50, y: 0.15, delay: 2780, scale: 1.38 },
    ];
    wave.forEach((shot, idx) => {
      const t = window.setTimeout(() => {
        const { width, height } = stageRef.current;
        const horizonY = height * 0.76;
        const startX = (shot.x + (Math.random() - 0.5) * 0.05) * width;
        const targetY = shot.y * height;
        rocketsRef.current.push({
          x: startX,
          y: horizonY - 8,
          targetY,
          vx: (shot.x * width - startX) * 0.85,
          vy: -(390 + Math.random() * 140),
          colors: palettes[idx % palettes.length],
          scale: shot.scale,
          trail: [],
        });
      }, shot.delay);
      timers.push(t);
    });
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [celebrationTrigger]);

  useEffect(() => {
    if (burstTrigger === lastBurstRef.current) return;
    lastBurstRef.current = burstTrigger;
    const { width, height, offsetX, offsetY, size } = stageRef.current;
    const cfg = THEME_CONFIG[stateRef.current.theme];
    const cx = offsetX + size * 0.5;
    const cy = offsetY + size * 0.36;
    for (let i = 0; i < 46; i += 1) {
      const angle = (Math.PI * 2 * i) / 46 + (Math.random() - 0.5) * 0.25;
      const speed = 0.65 + Math.random() * 2.8;
      trailRef.current.push({
        x: cx + (Math.random() - 0.5) * Math.min(width, size) * 0.30,
        y: cy + (Math.random() - 0.5) * Math.min(height, size) * 0.22,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.55,
        size: 3.5 + Math.random() * 8,
        life: 0,
        maxLife: 1.2 + Math.random() * 1.3,
        color: cfg.sparkColors[i % cfg.sparkColors.length],
        diamond: Math.random() > 0.25,
      });
    }
    ripplesRef.current.push({
      x: cx,
      y: cy,
      radius: 16,
      maxRadius: Math.min(size * 0.5, width * 0.45),
      alpha: 0.42,
    });
  }, [burstTrigger]);

  // Launch a prominent glowing paper wish lantern rising gracefully from the shoreline
  useEffect(() => {
    if (lanternLaunchTrigger === lastLanternLaunchRef.current) return;
    lastLanternLaunchRef.current = lanternLaunchTrigger;
    const id = lanternLaunchId || stateRef.current.lanterns[0]?.id || `tmp-${Date.now()}`;
    const existingIdx = floatingLanternsRef.current.findIndex((f) => f.lanternId === id);
    if (existingIdx !== -1) {
      floatingLanternsRef.current.splice(existingIdx, 1);
    }
    const startX = 0.24 + Math.random() * 0.52;
    floatingLanternsRef.current.push({
      lanternId: id,
      x: startX,
      y: 0.72,
      sx: stageRef.current.width * startX,
      sy: stageRef.current.height * 0.72,
      vy: -(0.022 + Math.random() * 0.008),
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.016,
      size: 1.28,
      glow: lanternLaunchGlow,
      life: 0,
      maxLife: 38,
      featured: true,
    });
    const { width, height } = stageRef.current;
    const palette = LANTERN_PALETTE[lanternLaunchGlow];
    for (let i = 0; i < 18; i += 1) {
      trailRef.current.push({
        x: width * startX + (Math.random() - 0.5) * 60,
        y: height * 0.71,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(0.8 + Math.random() * 2.0),
        size: 3 + Math.random() * 6,
        life: 0,
        maxLife: 1.0 + Math.random() * 1.0,
        color: i % 2 === 0 ? palette.core : palette.body,
        diamond: true,
      });
    }
    if (floatingLanternsRef.current.length > 12) {
      floatingLanternsRef.current.splice(0, floatingLanternsRef.current.length - 12);
    }
  }, [lanternLaunchTrigger, lanternLaunchGlow, lanternLaunchId]);

  // Fire a bright incoming shooting star for a live Sparkle whisper
  useEffect(() => {
    if (sparkleShootTrigger === lastSparkleShootRef.current) return;
    lastSparkleShootRef.current = sparkleShootTrigger;
    const { width, height } = stageRef.current;
    const fromLeft = Math.random() > 0.4;
    forcedShootRef.current = {
      x: (fromLeft ? 0.08 : 0.92) * width,
      y: 0.14 * height,
      vx: (fromLeft ? 1 : -1) * Math.max(360, width * 0.44),
      vy: 64,
      life: 0,
      maxLife: 1.45,
      len: 165,
      color: sparkleShootColor,
    };
    const bx = width * 0.5;
    const by = height * 0.22;
    for (let i = 0; i < 24; i += 1) {
      const ang = (Math.PI * 2 * i) / 24;
      const spd = 0.7 + Math.random() * 2.1;
      trailRef.current.push({
        x: bx,
        y: by,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.5 + Math.random() * 6.5,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.8,
        color: i % 2 === 0 ? '#fffaf0' : sparkleShootColor,
        diamond: true,
      });
    }
  }, [sparkleShootTrigger, sparkleShootColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spriteCache = new Map<string, HTMLCanvasElement>();
    const getSprite = (hex: string) => {
      let sp = spriteCache.get(hex);
      if (!sp) {
        sp = createGlowSprite(hexToRgbTuple(hex));
        spriteCache.set(hex, sp);
      }
      return sp;
    };

    const rng = createSeededRandom(6152024);

    // Distant astronomical stars
    const bgStars: BgStar[] = Array.from({ length: 195 }, (_, i) => ({
      x: rng(),
      y: rng() * 0.74,
      r: 0.65 + Math.pow(rng(), 2.3) * 1.85,
      phase: rng() * Math.PI * 2,
      speed: 0.75 + rng() * 2.1,
      color: i % 5 === 0 ? '#ffe8cf' : i % 7 === 0 ? '#d8eaff' : i % 11 === 0 ? '#ffdce8' : '#ffffff',
      cross: rng() > 0.88,
    }));

    // Secret Easter Egg constellations: a glowing Heart (left sky) & stylized "D" for Durga (right sky)
    const heartPts: Array<[number, number]> = [
      [0.145, 0.285],
      [0.105, 0.242],
      [0.095, 0.205],
      [0.118, 0.178],
      [0.145, 0.202],
      [0.172, 0.178],
      [0.195, 0.205],
      [0.185, 0.242],
      [0.145, 0.285],
    ];
    const initialDPts: Array<[number, number]> = [
      [0.822, 0.278],
      [0.822, 0.382],
      [0.854, 0.381],
      [0.878, 0.369],
      [0.892, 0.346],
      [0.892, 0.314],
      [0.878, 0.291],
      [0.854, 0.279],
      [0.822, 0.278],
    ];
    const constellations: Array<{ id: 'heart' | 'initial'; pts: Array<[number, number]> }> = [
      { id: 'heart', pts: heartPts },
      { id: 'initial', pts: initialDPts },
    ];

    const fireflies: Firefly[] = Array.from({ length: 68 }, (_, i) => ({
      x: 0.14 + rng() * 0.72,
      y: 0.14 + rng() * 0.70,
      vx: (rng() - 0.5) * 0.012,
      vy: -(0.008 + rng() * 0.021),
      r: 1.0 + rng() * 2.4,
      phase: rng() * Math.PI * 2,
      speed: 1.4 + rng() * 2.4,
      colorIdx: i % 4,
      life: rng() * 10,
      maxLife: 7 + rng() * 9,
    }));

    const petals: FallingPetal[] = Array.from({ length: 28 }, (_, i) => ({
      x: 0.20 + rng() * 0.60,
      y: 0.16 + rng() * 0.60,
      vx: (rng() - 0.5) * 0.014,
      vy: 0.016 + rng() * 0.022,
      size: 2.2 + rng() * 3.1,
      rot: rng() * Math.PI * 2,
      vRot: (rng() - 0.5) * 2.0,
      swayPhase: rng() * Math.PI * 2,
      colorIdx: i % 4,
      alpha: 0.36 + rng() * 0.42,
    }));

    // Tiny glowing meadow blossom specks anchored beneath the tree roots
    const meadowSpecks = Array.from({ length: 26 }, (_, i) => ({
      dx: (rng() - 0.5) * 0.40,
      dy: -0.004 + rng() * 0.018,
      r: 1.2 + rng() * 1.9,
      colorIdx: i % 4,
    }));

    // Seed ambient special-date particles (snowfall, birthday petals, rose embers, anniversary starlight)
    const specialParticles: SpecialParticle[] = Array.from({ length: 42 }, () => ({
      x: rng(),
      y: rng() * 0.85,
      vx: (rng() - 0.5) * 0.012,
      vy: 0.022 + rng() * 0.026,
      size: 1.6 + rng() * 2.8,
      phase: rng() * Math.PI * 2,
      alpha: 0.38 + rng() * 0.48,
    }));

    // Pre-seed every saved wish lantern (up to 12) spread peacefully across left & right twilight sky
    if (floatingLanternsRef.current.length === 0 && stateRef.current.lanterns.length > 0) {
      const seedCount = Math.min(12, stateRef.current.lanterns.length);
      for (let i = 0; i < seedCount; i += 1) {
        const l = stateRef.current.lanterns[i];
        const normX = i % 2 === 0 ? 0.14 + rng() * 0.21 : 0.65 + rng() * 0.21;
        const normY = 0.20 + rng() * 0.44;
        floatingLanternsRef.current.push({
          lanternId: l.id,
          x: normX,
          y: normY,
          sx: normX * stageRef.current.width,
          sy: normY * stageRef.current.height,
          vy: -(0.0085 + rng() * 0.0065),
          swayPhase: rng() * Math.PI * 2,
          swayAmp: 0.012 + rng() * 0.008,
          size: 0.96 + rng() * 0.22,
          glow: l.glow,
          life: 2 + rng() * 10,
          maxLife: 38 + rng() * 14,
          featured: i === 0,
        });
      }
    }

    const staticCanvas = document.createElement('canvas');
    const staticCtx = staticCanvas.getContext('2d');
    let cacheKey = '';

    const rebuildStaticLayer = (
      geom: TreeGeometry,
      curTheme: SkyThemeId,
      maxLeaves: number,
      curMemories: Record<number, MemoryEntry>,
      memSig: string
    ) => {
      if (!staticCtx) return;
      const { offsetX, offsetY, size, width, height, dpr } = stageRef.current;
      const cfg = THEME_CONFIG[curTheme];
      const horizonY = offsetY + geom.trunkBase.y * size;
      const growthFraction = geom.leaves.length > 0 ? maxLeaves / geom.leaves.length : 1;

      staticCanvas.width = Math.round(width * dpr);
      staticCanvas.height = Math.round(height * dpr);
      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      staticCtx.clearRect(0, 0, width, height);

      // 1. Crescent moon with soft seamless halo (zero cutout artifacts!)
      const moonX = width > 900 ? width * 0.74 : width * 0.80;
      const moonY = width > 900 ? height * 0.19 : height * 0.15;
      const moonR = Math.max(20, Math.min(34, size * 0.036));
      const moonGlow = staticCtx.createRadialGradient(moonX, moonY, moonR * 0.25, moonX, moonY, moonR * 5.2);
      moonGlow.addColorStop(0, 'rgba(255, 246, 226, 0.22)');
      moonGlow.addColorStop(0.32, 'rgba(255, 224, 198, 0.09)');
      moonGlow.addColorStop(1, 'rgba(255, 224, 198, 0)');
      staticCtx.fillStyle = moonGlow;
      staticCtx.beginPath();
      staticCtx.arc(moonX, moonY, moonR * 5.2, 0, Math.PI * 2);
      staticCtx.fill();

      const moonStamp = createCrescentMoonCanvas(moonR, cfg.moonColor);
      staticCtx.drawImage(moonStamp, moonX - moonStamp.width / 2, moonY - moonStamp.height / 2);

      // 2. Subtle base constellation stars (interactive glowing lines drawn live below!)
      for (const cst of constellations) {
        staticCtx.strokeStyle = cfg.constellationColor;
        staticCtx.lineWidth = 0.9;
        staticCtx.beginPath();
        cst.pts.forEach(([px, py], idx) => {
          if (idx === 0) staticCtx.moveTo(px * width, py * height);
          else staticCtx.lineTo(px * width, py * height);
        });
        staticCtx.stroke();
      }

      // 3. Twilight mirror lake
      const waterGrad = staticCtx.createLinearGradient(0, horizonY - 2, 0, height);
      waterGrad.addColorStop(0, cfg.waterTintTop);
      waterGrad.addColorStop(0.35, cfg.waterTintBottom);
      waterGrad.addColorStop(1, 'rgba(4, 5, 11, 0.94)');
      staticCtx.fillStyle = waterGrad;
      staticCtx.fillRect(0, horizonY - 1, width, height - horizonY + 2);

      const poolGlow = staticCtx.createRadialGradient(
        offsetX + size * 0.5,
        horizonY + (height - horizonY) * 0.28,
        size * 0.02,
        offsetX + size * 0.5,
        horizonY + (height - horizonY) * 0.42,
        size * 0.44
      );
      poolGlow.addColorStop(0, cfg.groundGlow);
      poolGlow.addColorStop(0.55, 'rgba(255, 206, 180, 0.06)');
      poolGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      staticCtx.fillStyle = poolGlow;
      staticCtx.fillRect(0, horizonY, width, height - horizonY);

      // Soft reflected canopy lights mirrored on the lake surface
      staticCtx.save();
      staticCtx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < maxLeaves; i += 3) {
        const leaf = geom.leaves[i];
        const py = offsetY + leaf.y * size;
        const mirrorY = horizonY + (horizonY - py) * 0.36;
        if (mirrorY > height || mirrorY < horizonY + 2) continue;
        const mx = offsetX + leaf.x * size;
        const palette = cfg.chapterColors[leaf.chapter];
        const distFade = Math.max(0.05, 1 - (mirrorY - horizonY) / Math.max(80, height - horizonY));
        staticCtx.globalAlpha = 0.075 * distFade;
        staticCtx.fillStyle = palette[i % palette.length];
        staticCtx.fillRect(mx - 10, mirrorY, 20, 1.4);
      }
      staticCtx.restore();

      // 4. Organic softly curved enchanted meadow ridge grounding the roots
      const cx = offsetX + size * 0.5;
      const hillW = size * 0.29;
      const hillGrad = staticCtx.createLinearGradient(cx, horizonY - size * 0.024, cx, horizonY + 18);
      hillGrad.addColorStop(0, cfg.islandTop);
      hillGrad.addColorStop(0.75, cfg.islandEdge);
      hillGrad.addColorStop(1, 'rgba(8, 8, 16, 0)');
      staticCtx.fillStyle = hillGrad;
      staticCtx.beginPath();
      staticCtx.moveTo(cx - hillW, horizonY + 6);
      staticCtx.bezierCurveTo(
        cx - hillW * 0.58,
        horizonY - size * 0.018,
        cx - hillW * 0.18,
        horizonY - size * 0.022,
        cx,
        horizonY - size * 0.016
      );
      staticCtx.bezierCurveTo(
        cx + hillW * 0.22,
        horizonY - size * 0.024,
        cx + hillW * 0.62,
        horizonY - size * 0.015,
        cx + hillW,
        horizonY + 6
      );
      staticCtx.lineTo(cx + hillW, horizonY + 16);
      staticCtx.lineTo(cx - hillW, horizonY + 16);
      staticCtx.closePath();
      staticCtx.fill();

      // Delicate glowing shore waterline sheen
      const bankRim = staticCtx.createLinearGradient(cx - hillW * 1.1, horizonY, cx + hillW * 1.1, horizonY);
      bankRim.addColorStop(0, 'rgba(255, 224, 186, 0)');
      bankRim.addColorStop(0.5, 'rgba(255, 228, 194, 0.28)');
      bankRim.addColorStop(1, 'rgba(255, 224, 186, 0)');
      staticCtx.fillStyle = bankRim;
      staticCtx.fillRect(cx - hillW * 1.1, horizonY + 1, hillW * 2.2, 1.4);

      // Tiny fallen-starlight flowers resting on the mossy shore
      for (let i = 0; i < meadowSpecks.length; i += 1) {
        const ms = meadowSpecks[i];
        const fx = cx + ms.dx * size;
        const fy = horizonY + ms.dy * size;
        const color = cfg.sparkColors[ms.colorIdx];
        const sp = getSprite(color);
        const hr = ms.r * 5;
        staticCtx.globalAlpha = 0.28;
        staticCtx.drawImage(sp, fx - hr, fy - hr, hr * 2, hr * 2);
        staticCtx.globalAlpha = 0.72;
        staticCtx.fillStyle = color;
        staticCtx.beginPath();
        staticCtx.arc(fx, fy, ms.r * 0.7, 0, Math.PI * 2);
        staticCtx.fill();
      }
      staticCtx.globalAlpha = 1;

      // 5. Canopy inner volumetric bloom
      if (maxLeaves > 0) {
        const canopyGlowR = size * (0.29 + 0.14 * Math.min(1, growthFraction));
        const cg = staticCtx.createRadialGradient(
          offsetX + geom.canopyCenter.x * size,
          offsetY + geom.canopyCenter.y * size,
          size * 0.02,
          offsetX + geom.canopyCenter.x * size,
          offsetY + geom.canopyCenter.y * size,
          canopyGlowR
        );
        cg.addColorStop(0, cfg.canopyInner);
        cg.addColorStop(0.52, cfg.canopyOuter);
        cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        staticCtx.fillStyle = cg;
        staticCtx.beginPath();
        staticCtx.arc(offsetX + geom.canopyCenter.x * size, offsetY + geom.canopyCenter.y * size, canopyGlowR, 0, Math.PI * 2);
        staticCtx.fill();
      }

      // 6. Mirrored trunk & seamless tapered painted branches!
      const mirrorTrunk = geom.branches[0];
      if (mirrorTrunk) {
        drawTaperedBranch(
          staticCtx,
          mirrorTrunk.p0,
          mirrorTrunk.p1,
          mirrorTrunk.p2,
          mirrorTrunk.p3,
          mirrorTrunk.startWidth,
          mirrorTrunk.endWidth,
          1,
          cfg,
          offsetX,
          offsetY,
          size,
          true,
          horizonY
        );
      }

      for (let i = 0; i < geom.branches.length; i += 1) {
        const br = geom.branches[i];
        const branchProgress = br.depth === 0 ? 1 : Math.min(1, Math.max(0, (maxLeaves - br.unlockDay + 45) / 85));
        if (branchProgress <= 0.02) continue;
        drawTaperedBranch(
          staticCtx,
          br.p0,
          br.p1,
          br.p2,
          br.p3,
          br.startWidth,
          br.endWidth,
          branchProgress,
          cfg,
          offsetX,
          offsetY,
          size
        );
      }

      // 7. Restrained soft additive glow dots behind EVERY daily leaf (keeps gold & rose hue rich!)
      const baseUnit = Math.max(2.5, Math.min(4.8, size * 0.0058));
      staticCtx.save();
      staticCtx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < maxLeaves; i += 1) {
        const leaf = geom.leaves[i];
        const lx = offsetX + leaf.x * size;
        const ly = offsetY + leaf.y * size;
        const mem = curMemories[leaf.dayNumber];
        const isToday = leaf.dayNumber === geom.leaves.length;
        const palette = cfg.chapterColors[leaf.chapter];
        const color = mem ? MEMORY_GLOW_COLOR[mem.glow] || palette[0] : isToday ? '#ffefc2' : palette[i % palette.length];
        const sp = getSprite(color);
        const haloR = baseUnit * 3.1 * leaf.size * (isToday ? 1.9 : mem?.pinned ? 1.45 : 1.0);
        staticCtx.globalAlpha = isToday ? 0.40 : mem?.pinned ? 0.24 : 0.14;
        staticCtx.drawImage(sp, lx - haloR, ly - haloR, haloR * 2, haloR * 2);
      }
      staticCtx.restore();

      // 8. Crisp sculpted teardrop leaves for EVERY single day!
      for (let i = 0; i < maxLeaves; i += 1) {
        const leaf = geom.leaves[i];
        const lx = offsetX + leaf.x * size;
        const ly = offsetY + leaf.y * size;
        const mem = curMemories[leaf.dayNumber];
        const isToday = leaf.dayNumber === geom.leaves.length;
        const palette = cfg.chapterColors[leaf.chapter];
        const color = mem ? MEMORY_GLOW_COLOR[mem.glow] || palette[0] : isToday ? '#fff8e2' : palette[i % palette.length];

        const leafLen = baseUnit * 1.58 * leaf.size * (isToday ? 1.32 : mem?.pinned ? 1.16 : 1);
        const leafWid = leafLen * 0.56;
        const cos = Math.cos(leaf.angle);
        const sin = Math.sin(leaf.angle);

        staticCtx.globalAlpha = isToday ? 0.98 : 0.84;
        staticCtx.fillStyle = color;
        staticCtx.beginPath();
        staticCtx.moveTo(lx + sin * leafLen, ly - cos * leafLen);
        staticCtx.quadraticCurveTo(lx + cos * leafWid, ly + sin * leafWid, lx - sin * leafLen * 0.85, ly + cos * leafLen * 0.85);
        staticCtx.quadraticCurveTo(lx - cos * leafWid, ly - sin * leafWid, lx + sin * leafLen, ly - cos * leafLen);
        staticCtx.closePath();
        staticCtx.fill();

        // Crisp circular dewdrop highlight core
        staticCtx.fillStyle = '#fffdf8';
        staticCtx.globalAlpha = isToday ? 0.95 : 0.62;
        staticCtx.beginPath();
        staticCtx.arc(lx, ly - leafLen * 0.08, Math.max(0.75, leafLen * 0.20), 0, Math.PI * 2);
        staticCtx.fill();
      }

      cacheKey = `${curTheme}|${maxLeaves}|${width}x${height}|${dpr}|${memSig}`;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(320, rect.width);
      const h = Math.max(420, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isNarrow = w < 640;
      const stageSize = isNarrow
        ? Math.min(w * 1.18, h * 0.82)
        : Math.min(w * 0.84, h * 0.99, 910);
      const offsetX = (w - stageSize) / 2;
      const offsetY = isNarrow ? h * 0.11 : (h - stageSize) * 0.48 + 10;

      stageRef.current = { offsetX, offsetY, size: stageSize, width: w, height: h, dpr };
      cacheKey = '';
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const spawnBurstAt = (sx: number, sy: number, count = 24) => {
      const cfg = THEME_CONFIG[stateRef.current.theme];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 0.6 + Math.random() * 2.3;
        trailRef.current.push({
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          size: 3 + Math.random() * 6.5,
          life: 0,
          maxLife: 0.9 + Math.random() * 1.1,
          color: cfg.sparkColors[i % cfg.sparkColors.length],
          diamond: Math.random() > 0.25,
        });
      }
      ripplesRef.current.push({
        x: sx,
        y: sy,
        radius: 6,
        maxRadius: 96,
        alpha: 0.42,
      });
    };

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let shootingStar: ShootingStar | null = null;
    let nextShootTime = 2.8;

    const renderFrame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      if (!prefersReduced) {
        elapsed += dt;
      }

      const {
        geometry: geom,
        theme: curTheme,
        visibleDays: curVisible,
        selectedDay: curSelected,
        highlightedDay: curHighlighted,
        memories: curMemories,
        milestonesByDay: curMilestones,
        lanterns: curLanterns,
        selectedLanternId: curSelectedLanternId,
        specialEffect: curSpecialEffect,
      } = stateRef.current;

      const cfg = THEME_CONFIG[curTheme];
      const { offsetX, offsetY, size, width, height } = stageRef.current;
      const horizonY = offsetY + geom.trunkBase.y * size;
      const maxLeaves = Math.min(geom.leaves.length, Math.max(0, Math.floor(curVisible)));

      const memSig = Object.keys(curMemories)
        .map((k) => `${k}:${curMemories[Number(k)]?.glow}:${curMemories[Number(k)]?.pinned ? 1 : 0}`)
        .join(',');
      const nextKey = `${curTheme}|${maxLeaves}|${width}x${height}|${stageRef.current.dpr}|${memSig}`;
      if (nextKey !== cacheKey) {
        rebuildStaticLayer(geom, curTheme, maxLeaves, curMemories, memSig);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticCanvas, 0, 0, width, height);

      // Round astronomical deep-sky twinkling stars
      for (let i = 0; i < bgStars.length; i += 1) {
        const s = bgStars[i];
        const tw = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase), 1.8);
        const sx = s.x * width;
        const sy = s.y * height;
        ctx.globalAlpha = tw * 0.88;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.cross && tw > 0.74) {
          drawStarGlint(ctx, sx, sy, s.r * 5.2 * tw, tw * 0.85, s.color);
        }
      }

      // Romantic shooting star (ambient or triggered by incoming Sparkle whisper)
      if (!prefersReduced) {
        const activeForced = forcedShootRef.current;
        if (activeForced) {
          activeForced.life += dt;
          activeForced.x += activeForced.vx * dt;
          activeForced.y += activeForced.vy * dt;
          const p = activeForced.life / activeForced.maxLife;
          if (p >= 1) {
            forcedShootRef.current = null;
          } else {
            const alpha = Math.sin(p * Math.PI);
            const norm = Math.hypot(activeForced.vx, activeForced.vy) || 1;
            const tx = activeForced.x - (activeForced.vx / norm) * activeForced.len;
            const ty = activeForced.y - (activeForced.vy / norm) * activeForced.len;
            const grad = ctx.createLinearGradient(activeForced.x, activeForced.y, tx, ty);
            grad.addColorStop(0, '#fffaf0');
            grad.addColorStop(0.35, activeForced.color || '#ffd1e0');
            grad.addColorStop(1, 'rgba(255, 224, 210, 0)');
            ctx.globalAlpha = Math.min(1, alpha * 1.1);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(activeForced.x, activeForced.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
            drawStarGlint(ctx, activeForced.x, activeForced.y, 16, alpha, '#fffdf6');
          }
        } else if (!shootingStar) {
          nextShootTime -= dt;
          if (nextShootTime <= 0) {
            const fromLeft = rng() > 0.45;
            shootingStar = {
              x: (fromLeft ? 0.08 + rng() * 0.30 : 0.58 + rng() * 0.30) * width,
              y: (0.06 + rng() * 0.16) * height,
              vx: (fromLeft ? 1 : -1) * (310 + rng() * 140),
              vy: 82 + rng() * 52,
              life: 0,
              maxLife: 0.9 + rng() * 0.45,
              len: 95 + rng() * 55,
            };
            nextShootTime = 5.0 + rng() * 7.0;
          }
        } else {
          shootingStar.life += dt;
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          const p = shootingStar.life / shootingStar.maxLife;
          if (p >= 1) {
            shootingStar = null;
          } else {
            const alpha = Math.sin(p * Math.PI) * 0.9;
            const norm = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
            const tx = shootingStar.x - (shootingStar.vx / norm) * shootingStar.len;
            const ty = shootingStar.y - (shootingStar.vy / norm) * shootingStar.len;
            const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tx, ty);
            grad.addColorStop(0, `rgba(255, 248, 228, ${alpha})`);
            grad.addColorStop(1, 'rgba(255, 232, 198, 0)');
            ctx.globalAlpha = 1;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(shootingStar.x, shootingStar.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
            drawStarGlint(ctx, shootingStar.x, shootingStar.y, 10, alpha, '#fffaf0');
          }
        }
      }

      // Interactive secret Heart & D constellations — brighten delicately when hovered
      const activeEgg = hoveredEggRef.current;
      for (const cst of constellations) {
        const isHot = activeEgg === cst.id;
        const pulse = isHot ? 0.92 : 0.32 + 0.16 * Math.sin(elapsed * 1.6 + (cst.id === 'heart' ? 0 : 2.1));
        ctx.strokeStyle = isHot ? '#ffe8b8' : cfg.sparkColors[cst.id === 'heart' ? 2 : 0];
        ctx.globalAlpha = isHot ? 0.72 : 0.18 + 0.08 * Math.sin(elapsed * 1.1);
        ctx.lineWidth = isHot ? 1.5 : 0.9;
        ctx.beginPath();
        cst.pts.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px * width, py * height);
          else ctx.lineTo(px * width, py * height);
        });
        ctx.stroke();

        // Draw crisp glowing vertex stars (skip duplicated closing vertex)
        for (let i = 0; i < cst.pts.length - 1; i += 1) {
          const [px, py] = cst.pts[i];
          const sx = px * width;
          const sy = py * height;
          const r = isHot ? 2.6 : 1.7;
          ctx.globalAlpha = pulse;
          ctx.fillStyle = isHot ? '#fffdf5' : cfg.sparkColors[cst.id === 'heart' ? 2 : 0];
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
          if (isHot || i % 2 === 0) {
            drawStarGlint(ctx, sx, sy, isHot ? 9.5 : 4.8, pulse * (isHot ? 0.95 : 0.65), '#fffaf0');
          }
        }
      }

      // Shimmering animated water ripple highlights
      ctx.fillStyle = 'rgba(255, 242, 218, 0.06)';
      for (let wRow = 0; wRow < 12; wRow += 1) {
        const ry = horizonY + 10 + wRow * ((height - horizonY) / 12);
        if (ry > height) break;
        const shift = Math.sin(elapsed * 0.78 + wRow * 1.15) * 24;
        const rw = 64 + ((wRow * 43) % 140);
        const rx = offsetX + size * 0.5 + shift - rw / 2;
        ctx.globalAlpha = 0.45 + 0.55 * Math.sin(elapsed * 1.25 + wRow);
        ctx.fillRect(rx, ry, rw, 1.2);
      }

      // Live delicate twinkling starburst glints across the canopy
      const hovered = hoveredLeafRef.current;
      const baseUnit = Math.max(2.5, Math.min(4.8, size * 0.0058));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < maxLeaves; i += 1) {
        const leaf = geom.leaves[i];
        const mem = curMemories[leaf.dayNumber];
        const ms = curMilestones.get(leaf.dayNumber);
        const isToday = leaf.dayNumber === geom.leaves.length;
        const isSelected = leaf.dayNumber === curSelected || leaf.dayNumber === curHighlighted;
        const isHovered = hovered?.dayNumber === leaf.dayNumber;

        const w1 = 0.5 + 0.5 * Math.sin(elapsed * leaf.twinkleSpeed + leaf.twinklePhase);
        const w2 = 0.5 + 0.5 * Math.sin(elapsed * leaf.twinkleFreq2 + leaf.twinklePhase * 1.7);
        const twinkle = w1 * 0.62 + w2 * 0.38;

        const ageSinceBloom = curVisible - leaf.dayNumber;
        const isFresh = ageSinceBloom >= 0 && ageSinceBloom < 6;

        const shouldSparkle =
          isToday ||
          isSelected ||
          isHovered ||
          isFresh ||
          mem?.pinned ||
          ms ||
          (leaf.sparkleBias > 0.84 && twinkle > 0.85) ||
          twinkle > 0.975;

        if (!shouldSparkle) continue;

        const lx = offsetX + leaf.x * size;
        const ly = offsetY + leaf.y * size;
        const palette = cfg.chapterColors[leaf.chapter];
        const color = mem ? MEMORY_GLOW_COLOR[mem.glow] || palette[0] : isToday ? '#ffefc2' : palette[i % palette.length];

        if (isToday || isSelected || isHovered || mem?.pinned || ms || isFresh) {
          const sp = getSprite(color);
          const boost = isSelected || isHovered ? 1.7 : isToday ? 1.45 : isFresh ? 1.3 : 1.05;
          const haloR = baseUnit * (2.0 + twinkle * 1.1) * leaf.size * boost;
          ctx.globalAlpha = isSelected || isHovered ? 0.36 : isToday ? 0.28 : isFresh ? 0.24 : 0.14;
          ctx.drawImage(sp, lx - haloR, ly - haloR, haloR * 2, haloR * 2);
        }

        const compactScale = width < 640 ? 0.72 : 1;
        const flareSize =
          (isToday
            ? 12 + Math.sin(elapsed * 2.4) * 2
            : isSelected || isHovered
              ? 15 + Math.sin(elapsed * 3.4) * 2
              : isFresh
                ? 7.5 + (1 - ageSinceBloom / 6) * 4.5
                : mem?.pinned || ms
                  ? 6.5 + twinkle * 3.2
                  : 4.2 + (twinkle - 0.82) * 10) * compactScale;

        const flareAlpha =
          isToday || isSelected || isHovered
            ? 0.78
            : isFresh
              ? 0.56
              : mem?.pinned || ms
                ? 0.36 + twinkle * 0.20
                : Math.min(0.52, Math.max(0.18, (twinkle - 0.8) * 1.8));

        drawStarGlint(ctx, lx, ly, flareSize, flareAlpha, '#fffdf6', elapsed * 0.08 + leaf.twinklePhase * 0.08);
      }
      ctx.restore();

      const drawRing = (leaf: LeafNode, color: string, radius: number, lw: number, alpha: number) => {
        const lx = offsetX + leaf.x * size;
        const ly = offsetY + leaf.y * size;
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.stroke();
      };

      if (maxLeaves === geom.leaves.length && geom.leaves.length > 0) {
        drawRing(
          geom.leaves[geom.leaves.length - 1],
          'rgba(255, 240, 200, 0.8)',
          15 + Math.sin(elapsed * 2.5) * 3,
          1.1,
          0.44
        );
      }
      // Subtle glowing lantern halos on Durga's Birthdays and First Kiss
      for (const [dayNum, ms] of curMilestones.entries()) {
        if (dayNum > maxLeaves) continue;
        if (ms.kind === 'special') {
          drawRing(
            geom.leaves[dayNum - 1],
            'rgba(255, 178, 204, 0.88)',
            11 + Math.sin(elapsed * 2.2 + dayNum) * 2,
            1.2,
            0.62
          );
        } else if (ms.kind === 'birthday') {
          drawRing(
            geom.leaves[dayNum - 1],
            'rgba(220, 200, 255, 0.82)',
            10 + Math.sin(elapsed * 2.0 + dayNum) * 1.8,
            1.1,
            0.52
          );
        }
      }
      if (curSelected && curSelected >= 1 && curSelected <= maxLeaves) {
        drawRing(geom.leaves[curSelected - 1], '#ffe8ad', 17 + Math.sin(elapsed * 3.4) * 2.2, 1.4, 0.86);
      } else if (curHighlighted && curHighlighted >= 1 && curHighlighted <= maxLeaves) {
        drawRing(geom.leaves[curHighlighted - 1], '#ffe8ad', 17 + Math.sin(elapsed * 3.4) * 2.2, 1.4, 0.80);
      }
      if (hovered && hovered.dayNumber <= maxLeaves && hovered.dayNumber !== curSelected) {
        drawRing(hovered, '#ffffff', 16, 1.1, 0.82);
      }

      // Rising golden fireflies weaving through the canopy
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < fireflies.length; i += 1) {
        const f = fireflies[i];
        if (!prefersReduced) {
          f.life += dt;
          f.x += (f.vx + Math.sin(elapsed * 1.1 + f.phase) * 0.008) * dt;
          f.y += f.vy * dt;
          if (f.y < 0.06 || f.x < 0.02 || f.x > 0.98 || f.life > f.maxLife) {
            f.x = 0.14 + rng() * 0.72;
            f.y = 0.70 + rng() * 0.16;
            f.life = 0;
            f.maxLife = 7 + rng() * 9;
          }
        }
        const env = Math.sin((f.life / f.maxLife) * Math.PI);
        const flicker = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * f.speed + f.phase));
        const fx = f.x * width;
        const fy = f.y * height;
        const sp = getSprite(cfg.sparkColors[f.colorIdx]);
        const r = f.r * (4.0 + flicker * 2.2);
        ctx.globalAlpha = Math.max(0, env * flicker * 0.68);
        ctx.drawImage(sp, fx - r, fy - r, r * 2, r * 2);
        ctx.globalAlpha = Math.max(0, env * flicker * 0.96);
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.arc(fx, fy, Math.max(0.8, f.r * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Falling shimmering blossom petals
      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        if (!prefersReduced) {
          p.x += (p.vx + Math.sin(elapsed * 1.3 + p.swayPhase) * 0.013) * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          const screenY = p.y * height;
          if (screenY > horizonY + 4 || p.x < -0.05 || p.x > 1.05) {
            if (screenY > horizonY + 4 && rng() > 0.68) {
              ripplesRef.current.push({
                x: p.x * width,
                y: horizonY + 2 + rng() * 14,
                radius: 2,
                maxRadius: 24 + rng() * 16,
                alpha: 0.28,
              });
            }
            p.x = 0.22 + rng() * 0.56;
            p.y = 0.14 + rng() * 0.22;
          }
        }
        const px = p.x * width;
        const py = p.y * height;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = cfg.sparkColors[p.colorIdx];
        ctx.beginPath();
        ctx.ellipse(px, py, p.size * 1.2, p.size * 0.48, p.rot, 0, Math.PI * 2);
        ctx.fill();
      }

      // Special-date ambient particles (New Year snow, Birthday petals, First-Kiss embers, Anniversary starlight)
      if (curSpecialEffect !== 'none') {
        for (let i = 0; i < specialParticles.length; i += 1) {
          const sp = specialParticles[i];
          if (!prefersReduced) {
            if (curSpecialEffect === 'first-kiss' || curSpecialEffect === 'anniversary') {
              sp.y -= sp.vy * 0.65 * dt;
              sp.x += Math.sin(elapsed * 0.9 + sp.phase) * 0.008 * dt;
              if (sp.y < 0.04) {
                sp.y = 0.78 + rng() * 0.14;
                sp.x = rng();
              }
            } else {
              sp.y += sp.vy * (curSpecialEffect === 'new-year' ? 0.9 : 0.7) * dt;
              sp.x += Math.sin(elapsed * 0.8 + sp.phase) * 0.011 * dt;
              if (sp.y > horizonY / Math.max(1, height)) {
                sp.y = -0.02;
                sp.x = rng();
              }
            }
          }
          const px = sp.x * width;
          const py = sp.y * height;
          ctx.globalAlpha = sp.alpha * (0.65 + 0.35 * Math.sin(elapsed * 2.2 + sp.phase));
          if (curSpecialEffect === 'new-year') {
            ctx.fillStyle = '#fff9f0';
            ctx.beginPath();
            ctx.arc(px, py, sp.size * 0.85, 0, Math.PI * 2);
            ctx.fill();
          } else if (curSpecialEffect === 'birthday') {
            ctx.fillStyle = i % 2 === 0 ? '#f8b4ca' : '#ffe2a6';
            ctx.beginPath();
            ctx.ellipse(px, py, sp.size * 1.45, sp.size * 0.65, elapsed * 0.7 + sp.phase, 0, Math.PI * 2);
            ctx.fill();
          } else if (curSpecialEffect === 'first-kiss') {
            ctx.fillStyle = i % 2 === 0 ? '#ff9fb8' : '#ffd29a';
            ctx.beginPath();
            ctx.arc(px, py, sp.size * 0.95, 0, Math.PI * 2);
            ctx.fill();
          } else {
            drawStarGlint(ctx, px, py, sp.size * 2.6, sp.alpha * 0.85, '#ffefc0', sp.phase);
          }
        }
      }

      // Interactive cursor/touch sparkle trail & burst starbursts
      for (let i = trailRef.current.length - 1; i >= 0; i -= 1) {
        const sp = trailRef.current[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          trailRef.current.splice(i, 1);
          continue;
        }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.018;
        sp.vx *= 0.985;
        const lifeNorm = 1 - sp.life / sp.maxLife;
        if (sp.diamond) {
          drawStarGlint(ctx, sp.x, sp.y, sp.size * (0.45 + lifeNorm * 0.95), lifeNorm, sp.color, sp.life * 1.2);
        } else {
          ctx.globalAlpha = lifeNorm;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, Math.max(0.8, sp.size * 0.32 * lifeNorm), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Live local weather atmosphere (rain + lake ripples, snow, mist, storm shimmer)
      const curWeather = stateRef.current.weatherCondition;
      if (curWeather === 'rain' || curWeather === 'storm') {
        const dropCount = curWeather === 'storm' ? 68 : 42;
        ctx.save();
        ctx.strokeStyle = 'rgba(216, 232, 255, 0.32)';
        ctx.lineWidth = curWeather === 'storm' ? 1.1 : 0.85;
        ctx.lineCap = 'round';
        for (let i = 0; i < dropCount; i += 1) {
          const speed = curWeather === 'storm' ? 460 + (i % 7) * 32 : 340 + (i % 6) * 28;
          const xBase = ((i * 197.3) % 1000) / 1000;
          const yOffset = ((i * 73.1) % 1000) / 1000;
          const progress = (elapsed * (speed / Math.max(480, height)) + yOffset) % 1;
          const rx = ((xBase - progress * 0.08 + 1) % 1) * width;
          const ry = progress * (horizonY + 26);
          const len = curWeather === 'storm' ? 22 : 15;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - len * 0.22, ry + len);
          ctx.stroke();
          if (!prefersReduced && ry > horizonY && ry < horizonY + 12 && Math.random() > 0.92) {
            ripplesRef.current.push({
              x: rx,
              y: horizonY + 2 + Math.random() * 14,
              radius: 1.5,
              maxRadius: 16 + Math.random() * 12,
              alpha: 0.22,
            });
          }
        }
        ctx.restore();
      } else if (curWeather === 'snow') {
        ctx.save();
        for (let i = 0; i < 42; i += 1) {
          const xBase = ((i * 151.7) % 1000) / 1000;
          const yOff = ((i * 89.3) % 1000) / 1000;
          const p = (elapsed * (0.045 + (i % 5) * 0.008) + yOff) % 1;
          const sx = ((xBase + Math.sin(elapsed * 0.9 + i) * 0.018 + 1) % 1) * width;
          const sy = p * (horizonY + 10);
          ctx.globalAlpha = 0.28 + (i % 4) * 0.14;
          ctx.fillStyle = '#fff9f2';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.1 + (i % 3) * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (curWeather === 'mist' || curWeather === 'cloudy') {
        ctx.save();
        for (let i = 0; i < 3; i += 1) {
          const mx = ((i * 0.36 + elapsed * (0.008 + i * 0.003)) % 1.3 - 0.15) * width;
          const my = horizonY - 24 + i * 18;
          const mw = width * 0.42;
          const mg = ctx.createRadialGradient(mx, my, 10, mx, my, mw * 0.55);
          mg.addColorStop(0, curWeather === 'mist' ? 'rgba(220, 226, 244, 0.12)' : 'rgba(210, 218, 240, 0.07)');
          mg.addColorStop(1, 'rgba(210, 218, 240, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.ellipse(mx, my, mw * 0.55, 42, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Serene periodic twilight firework rockets & shimmering lake reflections (big volley reserved for Midnight & ★ button)
      if (!prefersReduced && stateRef.current.fireworksEnabled) {
        const isCompactView = width < 640;
        const cadence = isCompactView ? 9.0 : 7.5;
        const rocketSlot = Math.floor(elapsed / cadence);
        const prevSlot = Math.floor((elapsed - dt) / cadence);
        if (rocketSlot > prevSlot && rocketsRef.current.length < (isCompactView ? 2 : 3)) {
          const palettes = [
            ['#fff6da', '#f8d278', '#ffb86b'],
            ['#ffe6ef', '#f6a8c0', '#ff82ad'],
            ['#ffffff', '#fff0d8', '#ccb8f8'],
            ['#f5e8ff', '#ccb8f8', '#ffcadb'],
            ['#e2f5ff', '#b9e4ff', '#ffe29c'],
          ];
          const xChoices = isCompactView
            ? [0.18, 0.32, 0.68, 0.82, 0.50]
            : [0.14, 0.26, 0.38, 0.62, 0.74, 0.86, 0.50];
          const tx = xChoices[Math.floor(Math.random() * xChoices.length)] + (Math.random() - 0.5) * 0.06;
          const sx = Math.max(0.08, Math.min(0.92, tx + (Math.random() - 0.5) * 0.05)) * width;
          const ty = (isCompactView ? 0.14 + Math.random() * 0.18 : 0.12 + Math.random() * 0.20) * height;
          rocketsRef.current.push({
            x: sx,
            y: horizonY - 6,
            targetY: ty,
            vx: (tx * width - sx) * 0.7,
            vy: -(370 + Math.random() * 120),
            colors: palettes[Math.floor(Math.random() * palettes.length)],
            scale: isCompactView ? 0.82 + Math.random() * 0.28 : 0.92 + Math.random() * 0.38,
            trail: [],
          });
        }
      }

      // Render rising firework rockets & trigger multi-layered peony/willow bursts
      for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
        const rk = rocketsRef.current[i];
        rk.trail.push({ x: rk.x, y: rk.y });
        if (rk.trail.length > 12) rk.trail.shift();
        rk.x += rk.vx * dt;
        rk.y += rk.vy * dt;
        rk.vy += 120 * dt;

        // Draw luminous golden comet tail
        for (let tIdx = 0; tIdx < rk.trail.length; tIdx += 1) {
          const pt = rk.trail[tIdx];
          const frac = (tIdx + 1) / rk.trail.length;
          ctx.globalAlpha = frac * 0.62;
          ctx.fillStyle = rk.colors[0];
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.0 + frac * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        drawStarGlint(ctx, rk.x, rk.y, 7, 0.95, '#fffdf5', elapsed * 4);

        if (rk.y <= rk.targetY || rk.vy >= -40) {
          const bx = rk.x;
          const by = rk.y;
          const sc = rk.scale;
          const isCompactView = width < 640;
          const outerCount = Math.round((isCompactView ? 28 : 42) * Math.min(1.25, sc));
          const innerCount = Math.round((isCompactView ? 12 : 18) * Math.min(1.2, sc));
          // Outer blooming starburst ring
          for (let j = 0; j < outerCount; j += 1) {
            const ang = (Math.PI * 2 * j) / outerCount + (Math.random() - 0.5) * 0.14;
            const spd = (1.65 + Math.random() * 2.55) * sc;
            trailRef.current.push({
              x: bx,
              y: by,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 0.25,
              size: (3.2 + Math.random() * 5.8) * Math.min(1.15, sc),
              life: 0,
              maxLife: 1.45 + Math.random() * 1.05,
              color: rk.colors[j % rk.colors.length],
              diamond: Math.random() > 0.32,
            });
          }
          // Bright twinkling core
          for (let j = 0; j < innerCount; j += 1) {
            const ang = (Math.PI * 2 * j) / innerCount + (Math.random() - 0.5) * 0.2;
            const spd = (0.55 + Math.random() * 1.25) * sc;
            trailRef.current.push({
              x: bx,
              y: by,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 0.15,
              size: (3.6 + Math.random() * 4.4) * sc,
              life: 0,
              maxLife: 1.05 + Math.random() * 0.65,
              color: '#fffef6',
              diamond: true,
            });
          }
          ripplesRef.current.push({
            x: bx,
            y: by,
            radius: 10,
            maxRadius: (isCompactView ? 78 : 118) * sc,
            alpha: 0.52,
            color: rk.colors[1],
          });
          lakeFlashesRef.current.push({
            x: bx,
            color: rk.colors[1],
            alpha: 0.26,
            width: (isCompactView ? 54 : 88) * sc,
          });
          rocketsRef.current.splice(i, 1);
        }
      }

      // Soft shimmering firework glow mirrored on the twilight lake surface
      for (let i = lakeFlashesRef.current.length - 1; i >= 0; i -= 1) {
        const lf = lakeFlashesRef.current[i];
        lf.alpha *= 0.962;
        if (lf.alpha < 0.01) {
          lakeFlashesRef.current.splice(i, 1);
          continue;
        }
        const lg = ctx.createRadialGradient(lf.x, horizonY + 14, 4, lf.x, horizonY + 14, lf.width);
        lg.addColorStop(0, lf.color);
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = lf.alpha;
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(lf.x, horizonY + 16, lf.width, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i -= 1) {
        const rp = ripplesRef.current[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.045 + 0.5;
        rp.alpha *= 0.955;
        if (rp.alpha < 0.015 || rp.radius >= rp.maxRadius) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = rp.color || cfg.sparkColors[0];
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        if (rp.y >= horizonY - 4) {
          ctx.ellipse(rp.x, rp.y, rp.radius, rp.radius * 0.28, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const maxSparks = width < 640 ? 440 : 760;
      if (trailRef.current.length > maxSparks) {
        trailRef.current.splice(0, trailRef.current.length - maxSparks);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    (canvas as HTMLCanvasElement & { __spawnBurst?: typeof spawnBurstAt }).__spawnBurst = spawnBurstAt;
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const toStageCoords = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { offsetX, offsetY, size } = stageRef.current;
    return {
      sx,
      sy,
      nx: (sx - offsetX) / size,
      ny: (sy - offsetY) / size,
    };
  };

  const findHoveredEgg = (sx: number, sy: number): 'heart' | 'initial' | null => {
    const { width, height } = stageRef.current;
    // Left heart center ~(0.145, 0.23)
    const dh = Math.hypot((sx - width * 0.145) / width, (sy - height * 0.23) / height);
    if (dh < 0.068) return 'heart';
    // Right D center ~(0.855, 0.33)
    const dd = Math.hypot((sx - width * 0.855) / width, (sy - height * 0.33) / height);
    if (dd < 0.068) return 'initial';
    return null;
  };

  const findHoveredLantern = (sx: number, sy: number): WishLantern | null => {
    let best: WishLantern | null = null;
    let bestDist = 30;
    const list = stateRef.current.lanterns;
    for (let i = floatingLanternsRef.current.length - 1; i >= 0; i -= 1) {
      const fl = floatingLanternsRef.current[i];
      const d = Math.hypot(sx - fl.sx, sy - fl.sy);
      if (d < bestDist) {
        const match = list.find((l) => l.id === fl.lanternId);
        if (match) {
          best = match;
          bestDist = d;
        }
      }
    }
    return best;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = toStageCoords(e.clientX, e.clientY);
    if (!coords) return;

    if (Math.random() > 0.35) {
      const cfg = THEME_CONFIG[theme];
      trailRef.current.push({
        x: coords.sx + (Math.random() - 0.5) * 8,
        y: coords.sy + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.85,
        vy: -0.3 - Math.random() * 0.85,
        size: 3 + Math.random() * 5.8,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.55,
        color: cfg.sparkColors[Math.floor(Math.random() * cfg.sparkColors.length)],
        diamond: Math.random() > 0.35,
      });
    }

    setHoverLantern(null);

    const egg = findHoveredEgg(coords.sx, coords.sy);
    hoveredEggRef.current = egg;

    const hit = egg ? null : findClosestLeaf(geometry.leaves, coords.nx, coords.ny, 0.032, visibleDays);
    hoveredLeafRef.current = hit;
    if (onHoverLeafChange) onHoverLeafChange(hit);
    if (hit) {
      setHoverInfo({ leaf: hit, screenX: coords.sx, screenY: coords.sy });
    } else {
      setHoverInfo(null);
    }
  };

  const handlePointerLeave = () => {
    hoveredLeafRef.current = null;
    hoveredLanternIdRef.current = null;
    hoveredEggRef.current = null;
    setHoverInfo(null);
    setHoverLantern(null);
    if (onHoverLeafChange) onHoverLeafChange(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = toStageCoords(e.clientX, e.clientY);
    if (!coords) return;
    const canvas = canvasRef.current as (HTMLCanvasElement & { __spawnBurst?: (x: number, y: number, c?: number) => void }) | null;

    const { width, height, size } = stageRef.current;
    const moonX = width > 900 ? width * 0.74 : width * 0.80;
    const moonY = width > 900 ? height * 0.19 : height * 0.15;
    const moonHitR = Math.max(36, Math.min(54, size * 0.062));
    if (Math.hypot(coords.sx - moonX, coords.sy - moonY) <= moonHitR) {
      canvas?.__spawnBurst?.(moonX, moonY, 18);
      onMoonTap?.();
      return;
    }

    const egg = findHoveredEgg(coords.sx, coords.sy);
    if (egg) {
      canvas?.__spawnBurst?.(coords.sx, coords.sy, 32);
      onEasterEgg?.(egg);
      return;
    }

    const hit = findClosestLeaf(geometry.leaves, coords.nx, coords.ny, 0.036, visibleDays);

    if (hit) {
      canvas?.__spawnBurst?.(coords.sx, coords.sy, 22);
      onSelectLeaf(hit.dayNumber);
    } else {
      canvas?.__spawnBurst?.(coords.sx, coords.sy, 28);
      onSkySparkle?.();
    }
  };

  const hoveredMemory = hoverInfo ? memories[hoverInfo.leaf.dayNumber] : undefined;
  const hoveredMilestone = hoverInfo ? milestonesByDay.get(hoverInfo.leaf.dayNumber) : undefined;
  const tooltipLeft = hoverInfo ? Math.min(stageRef.current.width - 230, Math.max(16, hoverInfo.screenX + 18)) : 0;
  const tooltipTop = hoverInfo ? Math.max(76, hoverInfo.screenY - 56) : 0;
  const lanternTooltipLeft = hoverLantern
    ? Math.min(stageRef.current.width - 250, Math.max(16, hoverLantern.screenX + 18))
    : 0;
  const lanternTooltipTop = hoverLantern ? Math.max(76, hoverLantern.screenY - 60) : 0;

  return (
    <div
      ref={containerRef}
      data-testid="twinkling-tree-stage"
      data-total-leaves={geometry.leaves.length}
      data-visible-leaves={Math.floor(visibleDays)}
      data-hovered-day={hoverInfo?.leaf.dayNumber ?? ''}
      data-lantern-count={lanterns.length}
      className="absolute inset-0 select-none overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        aria-label={`Interactive twinkling tree showing ${Math.floor(visibleDays)} glowing leaves and ${lanterns.length} floating wish ${lanterns.length === 1 ? 'lantern' : 'lanterns'}`}
        className={`block h-full w-full ${hoverInfo ? 'cursor-pointer' : 'cursor-default'}`}
      />

      {hoverLantern && (
        <div
          className="glass-surface pointer-events-none fixed z-20 w-[232px] rounded-xl px-3.5 py-2.5 transition-opacity duration-150"
          style={{ left: `${lanternTooltipLeft}px`, top: `${lanternTooltipTop}px` }}
        >
          <p className="text-[11px] font-medium tracking-wide text-[#f2d299]">
            Wish by {hoverLantern.lantern.authorName}
          </p>
          <p className="font-display mt-0.5 line-clamp-2 text-[17px] leading-tight text-[#fffaf2]">
            “{hoverLantern.lantern.wish}”
          </p>
          <p className="mt-1 text-[11px] text-[#d6cbbd]/80">Tap lantern to read</p>
        </div>
      )}

      {hoverInfo && !hoverLantern && (
        <div
          className="glass-surface pointer-events-none fixed z-20 w-[214px] rounded-xl px-3.5 py-2.5 transition-opacity duration-150"
          style={{ left: `${tooltipLeft}px`, top: `${tooltipTop}px` }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#f2d299] tabular-nums">
            <span>Day {hoverInfo.leaf.dayNumber.toLocaleString()}</span>
            <span aria-hidden="true">·</span>
            <span>{formatLongDate(hoverInfo.leaf.dateKey)}</span>
          </div>
          {(hoveredMemory?.title || hoveredMilestone?.label) && (
            <p className="font-display mt-0.5 truncate text-[17px] leading-tight text-[#fffaf2]">
              {hoveredMemory?.title || hoveredMilestone?.label}
            </p>
          )}
          <p className="mt-0.5 text-[11px] text-[#d6cbbd]/80">
            {hoveredMemory ? 'Tap to read saved memory' : 'Tap to write a note for this day'}
          </p>
        </div>
      )}
    </div>
  );
}
