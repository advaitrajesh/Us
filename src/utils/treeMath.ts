import type { BranchPoint, BranchSegment, LeafNode, TreeGeometry } from '../types';
import { getChapterForDay, getDateKeyForDayNumber } from './dateUtils';

/**
 * Deterministic Mulberry32 PRNG so every leaf sits in its exact forever home across reloads.
 */
export function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function evalCubicBezier(
  p0: BranchPoint,
  p1: BranchPoint,
  p2: BranchPoint,
  p3: BranchPoint,
  t: number
): BranchPoint {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

export function evalCubicTangent(
  p0: BranchPoint,
  p1: BranchPoint,
  p2: BranchPoint,
  p3: BranchPoint,
  t: number
): number {
  const mt = 1 - t;
  const dx =
    3 * mt * mt * (p1.x - p0.x) +
    6 * mt * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * mt * mt * (p1.y - p0.y) +
    6 * mt * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);
  return Math.atan2(dy, dx);
}

/**
 * Generates a luminous, gracefully arching romantic tree with graceful sweeping roots
 * and EXACTLY `dayCount` uniquely indexed leaves ordered from inner heartwood to the crown tip.
 */
export function generateTreeGeometry(
  dayCount: number,
  startDateKey: string,
  seed = 20240615
): TreeGeometry {
  const totalDays = Math.max(1, Math.floor(dayCount));
  const rng = createSeededRandom(seed);

  const trunkBase: BranchPoint = { x: 0.5, y: 0.765 };
  const canopyCenter: BranchPoint = { x: 0.5, y: 0.37 };
  const branches: BranchSegment[] = [];
  let nextId = 1;

  const pushBranch = (
    parentId: number | null,
    depth: number,
    p0: BranchPoint,
    p1: BranchPoint,
    p2: BranchPoint,
    p3: BranchPoint,
    startWidth: number,
    endWidth: number,
    unlockNorm: number
  ): BranchSegment => {
    const seg: BranchSegment = {
      id: nextId++,
      parentId,
      depth,
      p0,
      p1,
      p2,
      p3,
      startWidth,
      endWidth,
      unlockDay: Math.max(1, Math.round(unlockNorm * totalDays)),
      swayFactor: depth === 0 ? 0.05 : Math.min(1, 0.16 + depth * 0.24),
    };
    branches.push(seg);
    return seg;
  };

  // Sculpted main trunk with gentle romantic S-curve
  const trunkTop: BranchPoint = { x: 0.502, y: 0.525 };
  const trunk = pushBranch(
    null,
    0,
    trunkBase,
    { x: 0.486, y: 0.695 },
    { x: 0.514, y: 0.605 },
    trunkTop,
    0.036,
    0.0155,
    0.0
  );

  // Sweeping roots hugging the moonlit bank (visual grounding)
  const rootSpecs: Array<[BranchPoint, BranchPoint, BranchPoint, number]> = [
    [{ x: 0.452, y: 0.762 }, { x: 0.422, y: 0.778 }, { x: 0.388, y: 0.784 }, 0.015],
    [{ x: 0.472, y: 0.768 }, { x: 0.448, y: 0.786 }, { x: 0.424, y: 0.793 }, 0.012],
    [{ x: 0.546, y: 0.763 }, { x: 0.578, y: 0.779 }, { x: 0.614, y: 0.785 }, 0.015],
    [{ x: 0.526, y: 0.769 }, { x: 0.554, y: 0.786 }, { x: 0.579, y: 0.793 }, 0.012],
  ];
  for (const [r1, r2, r3, rw] of rootSpecs) {
    pushBranch(
      trunk.id,
      0,
      { x: 0.5 + (r1.x - 0.5) * 0.25, y: 0.742 },
      r1,
      r2,
      r3,
      rw,
      0.0022,
      0.0
    );
  }

  // Primary sweeping limbs fanning upward & outward into a wide enchanted canopy
  const grow = (
    parentId: number,
    origin: BranchPoint,
    angle: number,
    length: number,
    width: number,
    depth: number,
    maxDepth: number,
    curveBias: number
  ) => {
    const midAngle = angle + curveBias * (0.45 + rng() * 0.25);
    const endAngle = angle + curveBias * (0.95 + rng() * 0.35);

    const p1: BranchPoint = {
      x: origin.x + Math.cos(angle) * length * 0.36,
      y: origin.y + Math.sin(angle) * length * 0.36,
    };
    const p2: BranchPoint = {
      x: origin.x + Math.cos(midAngle) * length * 0.72,
      y: origin.y + Math.sin(midAngle) * length * 0.72,
    };
    const p3: BranchPoint = {
      x: origin.x + Math.cos(endAngle) * length,
      y: origin.y + Math.sin(endAngle) * length,
    };

    // Keep canopy gracefully framed inside stage bounds
    p3.x = Math.max(0.14, Math.min(0.86, p3.x));
    p3.y = Math.max(0.13, Math.min(0.60, p3.y));

    const endWidth = width * 0.56;
    const unlockNorm = Math.min(0.68, depth * 0.14 + (1 - Math.max(0, (p3.y - 0.13) / 0.48)) * 0.12);
    const seg = pushBranch(parentId, depth, origin, p1, p2, p3, width, endWidth, unlockNorm);

    if (depth >= maxDepth) return;

    const childCount = depth === 1 ? 3 : depth === 2 ? 2 : 2;
    for (let i = 0; i < childCount; i += 1) {
      const spread = childCount === 3 ? (i - 1) * 0.56 : i === 0 ? -0.44 : 0.44;
      const jitter = (rng() - 0.5) * 0.18;
      // Gently curl outer tips upward or softly cascading
      const outwardSign = p3.x >= 0.5 ? 1 : -1;
      const nextAngle = endAngle + spread + jitter - (p3.y > 0.44 ? 0.18 * (rng() * 0.8 + 0.2) : 0);
      const nextLen = length * (0.64 + rng() * 0.12);
      const spawnT = i === 1 && childCount === 3 ? 0.98 : 0.74 + rng() * 0.24;
      const spawnPt = evalCubicBezier(origin, p1, p2, p3, spawnT);
      const nextBias = (spread === 0 ? outwardSign * 0.12 : Math.sign(spread) * 0.16) + (rng() - 0.5) * 0.14;
      grow(seg.id, spawnPt, nextAngle, nextLen, Math.max(0.0022, endWidth * 0.84), depth + 1, maxDepth, nextBias);
    }
  };

  // Sculpted asymmetric romantic canopy limbs (7 lush primary arms)
  const mainArms: Array<{ originT: number; angle: number; length: number; width: number; bias: number; depth: number }> = [
    { originT: 0.76, angle: -2.42, length: 0.195, width: 0.0115, bias: -0.22, depth: 3 },
    { originT: 0.82, angle: -2.06, length: 0.19, width: 0.011, bias: -0.14, depth: 3 },
    { originT: 0.94, angle: -1.78, length: 0.205, width: 0.0108, bias: -0.05, depth: 3 },
    { originT: 1.0, angle: -1.52, length: 0.21, width: 0.0105, bias: 0.04, depth: 3 },
    { originT: 0.92, angle: -1.24, length: 0.195, width: 0.011, bias: 0.12, depth: 3 },
    { originT: 0.82, angle: -0.94, length: 0.19, width: 0.0112, bias: 0.2, depth: 3 },
    { originT: 0.74, angle: -0.68, length: 0.18, width: 0.0105, bias: 0.26, depth: 3 },
  ];

  for (const arm of mainArms) {
    const origin = evalCubicBezier(trunk.p0, trunk.p1, trunk.p2, trunk.p3, arm.originT);
    grow(trunk.id, origin, arm.angle, arm.length, arm.width, 1, arm.depth, arm.bias);
  }

  // Generate candidate luminous blossom/leaf anchors tightly draped along branches & outer canopy silhouette
  const leafBranches = branches.filter((b) => b.depth >= 1);
  interface CandidateAnchor {
    x: number;
    y: number;
    angle: number;
    depth: number;
    radialScore: number; // Lower = inner heartwood (older days), higher = outer crown (newer days)
    swayGroup: number;
    sizeJitter: number;
    twinklePhase: number;
    twinkleSpeed: number;
    twinkleFreq2: number;
    sparkleBias: number;
    hueShift: number;
  }

  const anchors: CandidateAnchor[] = [];
  const targetCandidates = Math.max(totalDays, Math.round(totalDays * 1.08));
  const perBranchBase = Math.max(2, Math.ceil(targetCandidates / Math.max(1, leafBranches.length)));

  for (const br of leafBranches) {
    // Deeper outer twigs carry more sparkling leaves than thick inner limbs
    const weight = br.depth === 1 ? 0.45 : br.depth === 2 ? 0.95 : 1.38;
    const count = Math.max(1, Math.round(perBranchBase * weight));
    for (let i = 0; i < count; i += 1) {
      const t = br.depth === 1 ? 0.45 + rng() * 0.55 : Math.pow(rng(), 0.72);
      const basePt = evalCubicBezier(br.p0, br.p1, br.p2, br.p3, t);
      const tangent = evalCubicTangent(br.p0, br.p1, br.p2, br.p3, t);

      // Gentle airy halo cluster around each twig
      const scatterAngle = rng() * Math.PI * 2;
      const scatterRadius = (br.depth === 3 ? 0.036 : 0.028) * Math.pow(rng(), 0.55);
      // Slight elliptical stretch horizontally so the tree feels lush and broad like a dreamscape canopy
      const x = Math.max(0.11, Math.min(0.89, basePt.x + Math.cos(scatterAngle) * scatterRadius * 1.35));
      const y = Math.max(0.10, Math.min(0.62, basePt.y + Math.sin(scatterAngle) * scatterRadius * 0.88));

      // Compute graceful distance from inner heartwood so the tree visibly blooms outward over time
      const dx = (x - 0.5) / 0.34;
      const dy = (y - 0.45) / 0.30;
      const distFromHeart = Math.sqrt(dx * dx + dy * dy);
      const crownLift = Math.max(0, (0.48 - y) * 0.45);
      const radialScore = distFromHeart * 0.78 + crownLift * 0.35 + br.depth * 0.08 + rng() * 0.14;

      anchors.push({
        x,
        y,
        angle: tangent + (rng() - 0.5) * 1.1,
        depth: br.depth,
        radialScore,
        swayGroup: Math.floor(rng() * 12),
        sizeJitter: 0.76 + rng() * 0.58,
        twinklePhase: rng() * Math.PI * 2,
        twinkleSpeed: 0.9 + rng() * 2.1,
        twinkleFreq2: 1.7 + rng() * 2.8,
        sparkleBias: Math.pow(rng(), 1.85), // ~20% extra sparkly diamond leaves
        hueShift: (rng() - 0.5) * 24,
      });
    }
  }

  // Ensure enough candidates even if dayCount is huge
  while (anchors.length < totalDays) {
    const br = leafBranches[Math.floor(rng() * leafBranches.length)] ?? trunk;
    const t = 0.25 + rng() * 0.75;
    const pt = evalCubicBezier(br.p0, br.p1, br.p2, br.p3, t);
    const r = 0.048 * Math.pow(rng(), 0.5);
    const a = rng() * Math.PI * 2;
    const x = Math.max(0.11, Math.min(0.89, pt.x + Math.cos(a) * r * 1.35));
    const y = Math.max(0.10, Math.min(0.62, pt.y + Math.sin(a) * r * 0.85));
    const dx = (x - 0.5) / 0.34;
    const dy = (y - 0.45) / 0.30;
    anchors.push({
      x,
      y,
      angle: a,
      depth: br.depth,
      radialScore: Math.sqrt(dx * dx + dy * dy) * 0.8 + rng() * 0.2,
      swayGroup: Math.floor(rng() * 12),
      sizeJitter: 0.72 + rng() * 0.54,
      twinklePhase: rng() * Math.PI * 2,
      twinkleSpeed: 0.9 + rng() * 2.1,
      twinkleFreq2: 1.8 + rng() * 2.6,
      sparkleBias: Math.pow(rng(), 1.85),
      hueShift: (rng() - 0.5) * 24,
    });
  }

  // Sort strictly from inner heartwood outward, then trim evenly to EXACTLY `totalDays` leaves
  anchors.sort((a, b) => a.radialScore - b.radialScore);
  const selected: CandidateAnchor[] = [];
  if (anchors.length === totalDays) {
    selected.push(...anchors);
  } else {
    for (let i = 0; i < totalDays; i += 1) {
      const idx = Math.min(anchors.length - 1, Math.floor((i / totalDays) * anchors.length));
      selected.push(anchors[idx]);
    }
  }

  // Place Today's newest leaf majestically near the upper radiant crown so she spots it immediately
  if (selected.length > 0) {
    const last = selected[selected.length - 1];
    last.x = 0.503;
    last.y = 0.145;
    last.sizeJitter = 1.48;
    last.sparkleBias = 1.0;
  }

  const leaves: LeafNode[] = selected.map((a, idx) => {
    const dayNumber = idx + 1;
    const isOrigin = dayNumber === 1;
    const isToday = dayNumber === totalDays;
    return {
      dayNumber,
      dateKey: getDateKeyForDayNumber(startDateKey, dayNumber),
      x: a.x,
      y: a.y,
      angle: a.angle,
      size: isToday ? 1.5 : isOrigin ? 1.38 : a.sizeJitter,
      chapter: getChapterForDay(dayNumber),
      twinklePhase: a.twinklePhase,
      twinkleSpeed: a.twinkleSpeed,
      twinkleFreq2: a.twinkleFreq2,
      sparkleBias: isToday || isOrigin ? 1.0 : a.sparkleBias,
      hueShift: a.hueShift,
      swayGroup: a.swayGroup,
      branchDepth: a.depth,
    };
  });

  return {
    branches,
    leaves,
    trunkBase,
    canopyCenter,
  };
}

/**
 * Finds the closest leaf to a normalized stage coordinate within `maxDist`.
 */
export function findClosestLeaf(
  leaves: LeafNode[],
  nx: number,
  ny: number,
  maxDist = 0.028,
  visibleLimit?: number
): LeafNode | null {
  const limit = visibleLimit === undefined ? leaves.length : Math.min(leaves.length, Math.max(0, Math.floor(visibleLimit)));
  let best: LeafNode | null = null;
  let bestD2 = maxDist * maxDist;

  // Iterate backward so newer crown/milestone leaves win ties visually
  for (let i = limit - 1; i >= 0; i -= 1) {
    const leaf = leaves[i];
    const dx = leaf.x - nx;
    const dy = leaf.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = leaf;
    }
  }
  return best;
}
