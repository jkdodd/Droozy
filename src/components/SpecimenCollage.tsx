import { forwardRef, memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  PaletteSlot,
  SpecimenHabit,
  TextureMode,
  getContrastRatio,
  getGemById,
  getRelativeLuminance,
  hexToRgba,
  mixHex,
} from '../data/gemstones';
import { SpecimenCanvas } from './SpecimenCanvas';
import {
  ChipShapeKey,
  LUCKY_SHAPE_LABELS,
  LUCKY_SHAPE_POOL,
  LuckyShapeKey,
  RoughAssetKey,
  getRoughAssetKeyForSeed,
  getSmoothShapeForSeed,
  preloadLuckyShapes,
  preloadSpecimenAssets,
  renderSpecimenToCanvas,
} from '../utils/specimenRenderer';
import { playCrystalPour, playCrystalTap } from '../utils/crystalSound';

interface CollageSeed {
  id: string;
  x: number;
  y: number;
  /** Bounding square side in % of dish */
  size: number;
  rot: number;
  slotIndex: number;
  well: 'capsule' | 'circle' | 'rounded';
  habitBias?: SpecimenHabit;
  seedSalt: number;
}

// Generous wireframe-proportioned composition (~22 bold museum specimens + 4 small pocket pebbles)
const BASE_SEEDS: CollageSeed[] = [
  // Primary HERO anchors mirroring Frame_2_35418996.jpg's bold scale (rotations tuned for vertical blade photo!)
  { id: 'hero-left', x: 18, y: 50, size: 41, rot: -14, slotIndex: 2, well: 'capsule', habitBias: 'point', seedSalt: 99 },       // point
  { id: 'hero-bot-rod', x: 50, y: 69, size: 33, rot: 78, slotIndex: 5, well: 'capsule', habitBias: 'columnar', seedSalt: 103 }, // horizontal-ish striated blade
  { id: 'hero-right-rod', x: 75, y: 36, size: 30, rot: 14, slotIndex: 5, well: 'capsule', habitBias: 'columnar', seedSalt: 109 }, // vertical-ish striated blade
  { id: 'hero-mid-right', x: 63, y: 46, size: 28, rot: 4, slotIndex: 3, well: 'capsule', habitBias: 'point', seedSalt: 100 },  // point
  { id: 'hero-top-slab', x: 47, y: 29, size: 27, rot: -5, slotIndex: 3, well: 'rounded', habitBias: 'banded', seedSalt: 103 }, // banded
  { id: 'hero-se-nodule', x: 80, y: 66, size: 26, rot: -8, slotIndex: 0, well: 'circle', habitBias: 'nodule', seedSalt: 105 }, // nodule
  { id: 'hero-e-raw', x: 85, y: 47, size: 26, rot: 12, slotIndex: 5, well: 'circle', habitBias: 'raw', seedSalt: 101 },          // raw
  { id: 'hero-bot-r', x: 67, y: 84, size: 25, rot: 32, slotIndex: 4, well: 'capsule', habitBias: 'point', seedSalt: 115 },
  { id: 'hero-bot-l', x: 31, y: 80, size: 24, rot: -16, slotIndex: 2, well: 'circle', habitBias: 'raw', seedSalt: 108 },

  // Secondary generous stones filling all quadrants cleanly to the rim
  { id: 'sec-nw', x: 25, y: 27, size: 21, rot: -26, slotIndex: 1, well: 'circle', habitBias: 'raw', seedSalt: 107 },
  { id: 'sec-nnw', x: 38, y: 15, size: 21, rot: -18, slotIndex: 0, well: 'circle', habitBias: 'faceted', seedSalt: 111 },
  { id: 'sec-n', x: 56, y: 16, size: 22, rot: 10, slotIndex: 4, well: 'circle', habitBias: 'raw', seedSalt: 114 },
  { id: 'sec-ne', x: 70, y: 18, size: 18, rot: 22, slotIndex: 0, well: 'circle', habitBias: 'nodule', seedSalt: 117 },
  { id: 'sec-ssw', x: 49, y: 86, size: 20, rot: -6, slotIndex: 0, well: 'circle', habitBias: 'nodule', seedSalt: 119 },
  { id: 'sec-mid-l', x: 35, y: 44, size: 19, rot: 18, slotIndex: 0, well: 'circle', habitBias: 'faceted', seedSalt: 118 },
  { id: 'sec-mid-c', x: 49, y: 50, size: 20, rot: -16, slotIndex: 1, well: 'capsule', habitBias: 'point', seedSalt: 112 },
  { id: 'sec-mid-lb', x: 38, y: 57, size: 17, rot: 28, slotIndex: 1, well: 'circle', habitBias: 'banded', seedSalt: 116 },
  { id: 'sec-mid-e', x: 75, y: 54, size: 16, rot: -20, slotIndex: 4, well: 'circle', habitBias: 'faceted', seedSalt: 120 },

  // Just 4 natural pebble accents tucked into outer pockets for scale rhythm
  { id: 'acc-1', x: 65, y: 69, size: 13, rot: -12, slotIndex: 0, well: 'circle', habitBias: 'faceted', seedSalt: 123 },
  { id: 'acc-2', x: 34, y: 31, size: 12, rot: 16, slotIndex: 1, well: 'circle', habitBias: 'nodule', seedSalt: 124 },
  { id: 'acc-3', x: 77, y: 21, size: 11, rot: -14, slotIndex: 1, well: 'circle', habitBias: 'faceted', seedSalt: 125 },
  { id: 'acc-4', x: 38, y: 69, size: 11, rot: 24, slotIndex: 2, well: 'circle', habitBias: 'faceted', seedSalt: 126 },
];

interface CollisionDisc {
  ox: number;
  oy: number;
  r: number;
}

interface LuckyPick {
  nodeIndex: number;
  shape: LuckyShapeKey;
}

interface PackedNode extends CollageSeed {
  x: number;
  y: number;
  discs: CollisionDisc[];
  outerR: number;
  resolvedHabit: SpecimenHabit;
  resolvedSlotIndex: number;
  luckyShape?: LuckyShapeKey;
  roughAssetOverride?: RoughAssetKey;
}

function rollLuckyShiny(sessionSalt: number, layoutSeed: number): LuckyPick | null {
  // Deterministic per-shuffle roll: strictly 0 or 1 rare lucky carved stone per cluster (~12% chance)
  const hash = (salt: number) => {
    const n = Math.sin((layoutSeed + 1) * 91.7 + (sessionSalt + salt) * 127.1) * 43758.5453123;
    return n - Math.floor(n);
  };
  if (hash(1) >= 0.12) return null;

  const shape = LUCKY_SHAPE_POOL[Math.floor(hash(2) * LUCKY_SHAPE_POOL.length)];
  // Pick from mid-to-hero slots (indices 3..13) so a pulled lucky shiny feels unmistakable & prized
  const candidateMin = 3;
  const candidateSpan = Math.min(11, Math.max(1, BASE_SEEDS.length - candidateMin));
  const nodeIndex = candidateMin + Math.floor(hash(3) * candidateSpan);
  return { nodeIndex, shape };
}

function rollLimitedClusterIndex(layoutSeed: number, luckyNodeIndex?: number): number | null {
  // Keep the bold multi-point crystal cluster restrained: strictly 0 or 1 per collage (~38% chance),
  // restricted to mid/secondary stones (indices 8..17) so it never dominates hero anchor positions
  const hash = (salt: number) => {
    const n = Math.sin((layoutSeed + 1) * 53.3 + salt * 197.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  if (hash(11) >= 0.38) return null;

  const candidateMin = 8;
  const candidateMax = Math.min(17, BASE_SEEDS.length - 1);
  const span = Math.max(1, candidateMax - candidateMin + 1);
  let pick = candidateMin + Math.floor(hash(12) * span);
  if (pick === luckyNodeIndex) {
    pick = candidateMin + ((pick - candidateMin + 1) % span);
    if (pick === luckyNodeIndex) return null;
  }
  return pick;
}

function rollLimitedGeodeIndices(
  seeds: CollageSeed[],
  layoutSeed: number,
  excluded: Set<number>
): Set<number> {
  // Keep hollow geodes tasteful and crisp: max 2 per collage, strictly on larger stones (base size >= 21)
  const hash = (salt: number) => {
    const n = Math.sin((layoutSeed + 1) * 71.9 + salt * 263.1) * 43758.5453123;
    return n - Math.floor(n);
  };
  const roll = hash(21);
  const targetCount = roll < 0.2 ? 0 : roll < 0.65 ? 1 : 2;
  const result = new Set<number>();
  if (targetCount === 0) return result;

  const candidates: number[] = [];
  for (let i = 0; i < seeds.length; i++) {
    if (seeds[i].size >= 21 && !excluded.has(i)) candidates.push(i);
  }
  for (let k = 0; k < targetCount && candidates.length > 0; k++) {
    const pickPos = Math.floor(hash(22 + k * 7) * candidates.length);
    result.add(candidates[pickPos]);
    candidates.splice(pickPos, 1);
  }
  return result;
}

const OPAQUE_LUSTERS = new Set(['Metallic', 'Submetallic', 'Earthy']);

function rollTranslucentMap(
  nodes: PackedNode[],
  slots: PaletteSlot[],
  layoutSeed: number
): Map<string, number> {
  // Select at most 3 naturally semi-opaque specimens per cluster (0–3, never exceeding 3)
  const hash = (salt: number) => {
    const n = Math.sin((layoutSeed + 1) * 41.7 + salt * 313.3) * 43758.5453123;
    return n - Math.floor(n);
  };
  const roll = hash(31);
  const targetCount = roll < 0.15 ? 1 : roll < 0.6 ? 2 : 3;

  const candidates: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.luckyShape) continue;
    const slot = slots[node.resolvedSlotIndex] ?? slots[0];
    if (!slot) continue;
    const gem = getGemById(slot.gemId);
    const lum = getRelativeLuminance(gem.hex);
    if (!OPAQUE_LUSTERS.has(gem.luster) && lum > 0.12) {
      candidates.push(i);
    }
  }

  const map = new Map<string, number>();
  for (let k = 0; k < targetCount && candidates.length > 0; k++) {
    const pickPos = Math.floor(hash(32 + k * 11) * candidates.length);
    const nodeIdx = candidates[pickPos];
    candidates.splice(pickPos, 1);
    // Subtle semi-opaque translucency (0.78–0.85) — believable mineral clarity without washing out
    const alpha = 0.78 + hash(45 + k * 17) * 0.07;
    map.set(nodes[nodeIdx].id, Number(alpha.toFixed(3)));
  }
  return map;
}

interface PlacedChip {
  id: string;
  x: number;
  y: number;
  size: number;
  r: number;
  rot: number;
  slotIndex: number;
  seed: number;
  chipShape: ChipShapeKey;
}

function resolveTinyChips(
  nodes: PackedNode[],
  slots: PaletteSlot[],
  texture: TextureMode,
  layoutSeed: number
): PlacedChip[] {
  if (slots.length === 0) return [];
  const isRough = texture === 'rough';
  const chipPool: ChipShapeKey[] = isRough ? ['splinter', 'shard'] : ['pebble', 'river'];
  const hash = (salt: number) => {
    const n = Math.sin((layoutSeed + 1) * 67.3 + salt * 419.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  // Strictly 0–7 tiny crystal confetti chips per cluster (4–7 target so gaps feel playfully sprinkled)
  const targetCount = 4 + Math.floor(hash(61) * 4);
  const placed: PlacedChip[] = [];
  const stoneGap = isRough ? 0.5 : 0.75;
  const chipGap = 3.2;

  // Prefer slightly brighter/mid slots for cheerful little confetti flecks, while keeping full palette variety
  const slotCount = slots.length;
  const maxAttempts = 280;
  const goldenAngle = 2.399963229728653;
  const baseAngle = hash(63) * Math.PI * 2;
  const poolOffset = hash(65) > 0.5 ? 1 : 0;

  for (let attempt = 0; attempt < maxAttempts && placed.length < targetCount; attempt++) {
    const size = 4.4 + hash(70 + attempt * 3) * 2.2;
    const r = size * 0.36;
    // Spread candidates across the full circular dish (including airy pockets near the dotted ring)
    const frac = (attempt + 0.5) / maxAttempts;
    const dist = 10 + Math.sqrt(frac) * 34.5;
    const ang = baseAngle + attempt * goldenAngle + (hash(90 + attempt * 5) - 0.5) * 0.38;
    const x = 50 + Math.cos(ang) * dist;
    const y = 50 + Math.sin(ang) * dist;

    // Ensure clean clearance against every main specimen collision disc
    let clear = true;
    for (let i = 0; i < nodes.length && clear; i++) {
      const node = nodes[i];
      const maxReach = node.outerR + r + stoneGap;
      const bdx = x - node.x;
      const bdy = y - node.y;
      if (bdx * bdx + bdy * bdy > maxReach * maxReach) continue;
      for (let d = 0; d < node.discs.length; d++) {
        const disc = node.discs[d];
        const minDist = disc.r + r + stoneGap;
        const dx = x - (node.x + disc.ox);
        const dy = y - (node.y + disc.oy);
        if (dx * dx + dy * dy < minDist * minDist) {
          clear = false;
          break;
        }
      }
    }
    if (!clear) continue;

    // Ensure generous breathing room between chips so confetti stays airy and natural
    for (let c = 0; c < placed.length; c++) {
      const other = placed[c];
      const minDist = other.r + r + chipGap;
      const dx = x - other.x;
      const dy = y - other.y;
      if (dx * dx + dy * dy < minDist * minDist) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;

    const k = placed.length;
    const rot = Math.round(hash(110 + k * 19) * 360);
    const slotIndex = (Math.floor(hash(130 + k * 23) * slotCount) + k) % slotCount;
    const chipShape = chipPool[(k + poolOffset) % chipPool.length];
    placed.push({
      id: `chip-${k}`,
      x,
      y,
      size,
      r,
      rot,
      slotIndex,
      seed: 300 + layoutSeed * 17 + k * 37,
      chipShape,
    });
  }

  return placed;
}

function buildCollisionDiscs(
  size: number,
  rotDeg: number,
  habit: SpecimenHabit,
  texture: TextureMode,
  seed: number,
  luckyShape?: LuckyShapeKey,
  roughAssetOverride?: RoughAssetKey
): { discs: CollisionDisc[]; outerR: number } {
  const rad = (rotDeg * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const s = size * 0.987;

  // Rare carved lucky "shiny" collision proxies matched to each sculpted 3D illustration
  if (luckyShape) {
    if (luckyShape === 'worry') {
      const r = s * 0.245;
      const span = s * 0.14;
      return {
        discs: [
          { ox: -cos * span, oy: -sin * span, r },
          { ox: cos * span, oy: sin * span, r },
        ],
        outerR: span + r,
      };
    }
    if (luckyShape === 'teardrop') {
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * 0.14 * s, oy: -ay * 0.14 * s, r: s * 0.19 },
          { ox: ax * 0.1 * s, oy: ay * 0.1 * s, r: s * 0.25 },
        ],
        outerR: 0.1 * s + s * 0.25,
      };
    }
    if (luckyShape === 'dragon') {
      return {
        discs: [
          { ox: -cos * 0.16 * s, oy: -sin * 0.16 * s, r: s * 0.22 },
          { ox: cos * 0.18 * s, oy: sin * 0.18 * s, r: s * 0.17 },
        ],
        outerR: 0.38 * s,
      };
    }
    if (luckyShape === 'egg') {
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * 0.12 * s, oy: -ay * 0.12 * s, r: s * 0.215 },
          { ox: ax * 0.08 * s, oy: ay * 0.08 * s, r: s * 0.26 },
        ],
        outerR: 0.34 * s,
      };
    }
    if (luckyShape === 'mushroom') {
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * 0.15 * s, oy: -ay * 0.15 * s, r: s * 0.27 },
          { ox: ax * 0.16 * s, oy: ay * 0.16 * s, r: s * 0.16 },
        ],
        outerR: 0.42 * s,
      };
    }
    if (luckyShape === 'moon') {
      return {
        discs: [
          { ox: -cos * 0.14 * s, oy: -sin * 0.14 * s, r: s * 0.22 },
          { ox: cos * 0.04 * s + -sin * 0.22 * s, oy: sin * 0.04 * s + cos * 0.22 * s, r: s * 0.15 },
          { ox: cos * 0.04 * s - -sin * 0.22 * s, oy: sin * 0.04 * s - cos * 0.22 * s, r: s * 0.15 },
        ],
        outerR: 0.36 * s,
      };
    }
    if (luckyShape === 'doubleTerminated') {
      // Diagonal prism tilted bottom-left to top-right in local art space
      const dRad = ((rotDeg - 42) * Math.PI) / 180;
      const dx = Math.cos(dRad);
      const dy = Math.sin(dRad);
      const span = s * 0.24;
      const rEnd = s * 0.14;
      return {
        discs: [
          { ox: -dx * span, oy: -dy * span, r: rEnd },
          { ox: 0, oy: 0, r: s * 0.18 },
          { ox: dx * span, oy: dy * span, r: rEnd },
        ],
        outerR: span + rEnd,
      };
    }
    if (luckyShape === 'birdSkull') {
      // Rounded cranium upper-right, tapered beak lower-left
      const bRad = ((rotDeg + 135) * Math.PI) / 180;
      const bx = Math.cos(bRad);
      const by = Math.sin(bRad);
      return {
        discs: [
          { ox: -bx * 0.12 * s, oy: -by * 0.12 * s, r: s * 0.24 },
          { ox: bx * 0.19 * s, oy: by * 0.19 * s, r: s * 0.145 },
        ],
        outerR: 0.36 * s,
      };
    }
    if (luckyShape === 'sleepingCat') {
      const r = s * 0.27;
      const span = s * 0.11;
      return {
        discs: [
          { ox: -cos * span, oy: -sin * span, r },
          { ox: cos * span, oy: sin * span, r },
        ],
        outerR: span + r,
      };
    }
    if (luckyShape === 'freeform') {
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * 0.13 * s, oy: -ay * 0.13 * s, r: s * 0.21 },
          { ox: ax * 0.1 * s, oy: ay * 0.1 * s, r: s * 0.26 },
        ],
        outerR: 0.36 * s,
      };
    }
    if (luckyShape === 'palmStone') {
      const pRad = ((rotDeg - 48) * Math.PI) / 180;
      const px = Math.cos(pRad);
      const py = Math.sin(pRad);
      const span = s * 0.12;
      const r = s * 0.245;
      return {
        discs: [
          { ox: -px * span, oy: -py * span, r },
          { ox: px * span, oy: py * span, r },
        ],
        outerR: span + r,
      };
    }
    if (luckyShape === 'acorn') {
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * 0.11 * s, oy: -ay * 0.11 * s, r: s * 0.25 },
          { ox: ax * 0.13 * s, oy: ay * 0.13 * s, r: s * 0.215 },
        ],
        outerR: 0.36 * s,
      };
    }
    if (luckyShape === 'leaf') {
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * 0.13 * s, oy: -ay * 0.13 * s, r: s * 0.22 },
          { ox: ax * 0.11 * s, oy: ay * 0.11 * s, r: s * 0.24 },
        ],
        outerR: 0.35 * s,
      };
    }
    const r =
      luckyShape === 'donut'
        ? s * 0.36
        : luckyShape === 'clamShell'
        ? s * 0.35
        : luckyShape === 'flower' || luckyShape === 'hexagram'
        ? s * 0.35
        : luckyShape === 'heart' || luckyShape === 'star'
        ? s * 0.345
        : luckyShape === 'cube'
        ? s * 0.335
        : luckyShape === 'skull'
        ? s * 0.33
        : s * 0.32;
    return { discs: [{ ox: 0, oy: 0, r }], outerR: r };
  }

  // Smooth mode: match collision proxy accurately to each of the 12 hand-drawn tumbled stone silhouettes
  if (texture === 'polished') {
    const shape = getSmoothShapeForSeed(seed);
    if (shape === 'bar') {
      const rMain = s * 0.145;
      const span = s * 0.285;
      return {
        discs: [
          { ox: -cos * span, oy: -sin * span, r: rMain * 0.9 },
          { ox: 0, oy: 0, r: rMain },
          { ox: cos * span, oy: sin * span, r: rMain * 0.9 },
        ],
        outerR: span + rMain * 0.9,
      };
    }
    if (shape === 'lozenge' || shape === 'wedge') {
      const r = shape === 'lozenge' ? s * 0.245 : s * 0.26;
      const span = shape === 'lozenge' ? s * 0.14 : s * 0.11;
      return {
        discs: [
          { ox: -cos * span, oy: -sin * span, r },
          { ox: cos * span, oy: sin * span, r },
        ],
        outerR: span + r,
      };
    }
    if (shape === 'pear' || shape === 'cobble' || shape === 'bean') {
      const r = shape === 'bean' ? s * 0.235 : s * 0.245;
      const span = shape === 'bean' ? s * 0.15 : s * 0.14;
      const ax = -sin;
      const ay = cos;
      return {
        discs: [
          { ox: -ax * span, oy: -ay * span, r },
          { ox: ax * span, oy: ay * span, r },
        ],
        outerR: span + r,
      };
    }
    const r = shape === 'rect' ? s * 0.305 : shape === 'oval' || shape === 'shard' ? s * 0.32 : s * 0.33;
    return { discs: [{ ox: 0, oy: 0, r }], outerR: r };
  }

  // Rough mode: snug silhouette-hugging proxies so angular crystals cluster as lushly as Smooth pebbles
  const assetKey = roughAssetOverride ?? getRoughAssetKeyForSeed(seed);
  if (assetKey === 'barrel') {
    const r = s * 0.25;
    const span = s * 0.13;
    const ax = -sin;
    const ay = cos;
    return {
      discs: [
        { ox: -ax * span, oy: -ay * span, r },
        { ox: ax * span, oy: ay * span, r },
      ],
      outerR: span + r,
    };
  }
  if (assetKey === 'point') {
    const rMain = s * 0.175;
    const span = s * 0.24;
    const ax = -sin;
    const ay = cos;
    return {
      discs: [
        { ox: -ax * span, oy: -ay * span, r: rMain * 0.88 },
        { ox: 0, oy: 0, r: rMain },
        { ox: ax * span, oy: ay * span, r: rMain * 0.88 },
      ],
      outerR: span + rMain * 0.88,
    };
  }

  if (assetKey === 'columnar') {
    const rMain = s * 0.145;
    const span = s * 0.265;
    const ax = -sin;
    const ay = cos;
    return {
      discs: [
        { ox: -ax * span, oy: -ay * span, r: rMain * 0.88 },
        { ox: 0, oy: 0, r: rMain },
        { ox: ax * span, oy: ay * span, r: rMain * 0.88 },
      ],
      outerR: span + rMain * 0.88,
    };
  }

  if (assetKey === 'scepter') {
    const ax = -sin;
    const ay = cos;
    return {
      discs: [
        { ox: -ax * 0.23 * s, oy: -ay * 0.23 * s, r: s * 0.15 },
        { ox: 0, oy: 0, r: s * 0.175 },
        { ox: ax * 0.23 * s, oy: ay * 0.23 * s, r: s * 0.15 },
      ],
      outerR: 0.23 * s + s * 0.15,
    };
  }

  if (assetKey === 'cluster') {
    const rotPt = (lx: number, ly: number, r: number) => ({
      ox: lx * cos - ly * sin,
      oy: lx * sin + ly * cos,
      r,
    });
    return {
      discs: [
        rotPt(-0.17 * s, -0.06 * s, s * 0.18),
        rotPt(0.17 * s, -0.06 * s, s * 0.18),
        rotPt(0, 0.13 * s, s * 0.2),
      ],
      outerR: Math.hypot(0.17 * s, 0.06 * s) + s * 0.18,
    };
  }

  if (assetKey === 'shard') {
    const ang = rad - 0.58;
    const sc = Math.cos(ang);
    const ss = Math.sin(ang);
    const span = s * 0.23;
    const r = s * 0.155;
    return {
      discs: [
        { ox: -sc * span, oy: -ss * span, r: r * 0.86 },
        { ox: 0, oy: 0, r },
        { ox: sc * span, oy: ss * span, r: r * 0.86 },
      ],
      outerR: span + r * 0.86,
    };
  }

  if (assetKey === 'banded' || assetKey === 'tabular' || assetKey === 'raw') {
    const r = assetKey === 'raw' ? s * 0.265 : s * 0.235;
    const span = assetKey === 'banded' ? s * 0.17 : assetKey === 'tabular' ? s * 0.15 : s * 0.09;
    return {
      discs: [
        { ox: -cos * span, oy: -sin * span, r },
        { ox: cos * span, oy: sin * span, r },
      ],
      outerR: span + r,
    };
  }

  const r = assetKey === 'pyramid' ? s * 0.29 : s * 0.31;
  return { discs: [{ ox: 0, oy: 0, r }], outerR: r };
}

// Assigns every specimen to a palette slot using an area-weighted 60 / 30 / 10 distribution:
// 60% Dominant foundation (white + light in light mode; black + dark in dark mode)
// 30% Secondary structural tones (medium + dark + black in light mode; white + light + medium in dark mode)
// 10% Accent focal pop (bright tier)
function assignSlotsBy603010(
  seeds: CollageSeed[],
  slots: PaletteSlot[],
  darkMode: boolean,
  layoutSeed: number
): number[] {
  const count = slots.length;
  if (count === 0) return seeds.map(() => 0);

  const dominant: number[] = [];
  const secondary: number[] = [];
  const accent: number[] = [];

  for (let i = 0; i < count; i++) {
    const tier = slots[i].tier;
    if (tier === 'bright') {
      accent.push(i);
    } else if (
      darkMode
        ? tier === 'black' || tier === 'dark'
        : tier === 'white' || tier === 'light'
    ) {
      dominant.push(i);
    } else {
      secondary.push(i);
    }
  }

  // Graceful fallbacks when user removes tiers down to 3–5 slots
  if (dominant.length === 0) {
    let best = 0;
    let bestLum = getRelativeLuminance(getGemById(slots[0].gemId).hex);
    for (let i = 1; i < count; i++) {
      const lum = getRelativeLuminance(getGemById(slots[i].gemId).hex);
      if (darkMode ? lum < bestLum : lum > bestLum) {
        best = i;
        bestLum = lum;
      }
    }
    dominant.push(best);
    const secPos = secondary.indexOf(best);
    if (secPos >= 0) secondary.splice(secPos, 1);
    const accPos = accent.indexOf(best);
    if (accPos >= 0) accent.splice(accPos, 1);
  }

  // Compute exact per-slot target share summing to 1.0
  const targetShare = new Array<number>(count).fill(0);
  const wDom = dominant.length > 0 ? 0.6 : 0;
  const wSec = secondary.length > 0 ? 0.3 : 0;
  const wAcc = accent.length > 0 ? 0.1 : 0;
  const wSum = wDom + wSec + wAcc || 1;

  for (const i of dominant) targetShare[i] = wDom / wSum / dominant.length;
  for (const i of secondary) targetShare[i] = wSec / wSum / secondary.length;
  for (const i of accent) targetShare[i] = wAcc / wSum / accent.length;

  const areas = seeds.map((s) => s.size * s.size);
  const totalArea = areas.reduce((sum, a) => sum + a, 0) || 1;
  // Hard cap: no single mineral may exceed 25% of total collage area (relaxed only when < 4 slots exist)
  const maxSlotShare = count >= 4 ? 0.25 : 1 / count + 0.03;
  const maxSlotCap = totalArea * maxSlotShare;

  // Cap dominant slots at maxSlotShare so the remaining budget flows naturally into secondary structure
  let cappedTotal = 0;
  for (let i = 0; i < count; i++) {
    if (targetShare[i] > maxSlotShare) targetShare[i] = maxSlotShare;
    cappedTotal += targetShare[i];
  }
  if (cappedTotal < 0.999 && secondary.length > 0) {
    const leftover = 1 - cappedTotal;
    for (const i of secondary) {
      targetShare[i] = Math.min(maxSlotShare, targetShare[i] + leftover / secondary.length);
    }
  }

  const targetArea = targetShare.map((share) => share * totalArea);
  const usedArea = new Array<number>(count).fill(0);
  const usedCount = new Array<number>(count).fill(0);
  const result = new Array<number>(seeds.length).fill(0);

  // Greedy largest-first packing enforces both 60/30/10 cadence AND the strict ≤ 25% per-mineral cap
  const order = seeds.map((_, i) => i).sort((a, b) => areas[b] - areas[a]);

  for (const seedIdx of order) {
    const stoneArea = areas[seedIdx];
    const seed = seeds[seedIdx];
    const anyUnderCap = slots.some((_, sIdx) => usedArea[sIdx] + stoneArea <= maxSlotCap + 0.01);

    let bestSlot = 0;
    let bestScore = -Infinity;

    for (let sIdx = 0; sIdx < count; sIdx++) {
      const wouldExceedCap = usedArea[sIdx] + stoneArea > maxSlotCap + 0.01;
      if (anyUnderCap && wouldExceedCap) continue;

      const deficitBefore = targetArea[sIdx] - usedArea[sIdx];
      const deficitAfter = deficitBefore - stoneArea;
      let score =
        deficitAfter / Math.max(1, targetArea[sIdx]) +
        (deficitBefore / Math.max(1, targetArea[sIdx])) * 0.45;

      if (usedCount[sIdx] === 0 && seeds.length >= count) {
        score += 0.35;
      }

      const pref = (seed.slotIndex + layoutSeed) % count;
      if (sIdx === pref && deficitAfter >= -totalArea * 0.03 && !wouldExceedCap) {
        score += 0.08;
      }

      if (score > bestScore) {
        bestScore = score;
        bestSlot = sIdx;
      }
    }

    result[seedIdx] = bestSlot;
    usedArea[bestSlot] += stoneArea;
    usedCount[bestSlot] += 1;
  }

  return result;
}

// Generous wireframe-scale packing: snug hero clustering, gentle inward gravity, zero overlaps, centered on (50, 50)
function resolveTightNonOverlappingLayout(
  seeds: CollageSeed[],
  slots: PaletteSlot[],
  texture: TextureMode,
  darkMode: boolean,
  layoutSeed: number,
  luckyPick: LuckyPick | null
): PackedNode[] {
  const orbitCx = 50;
  const orbitCy = 50;
  const isRough = texture === 'rough';
  // Slender/angular Rough crystals carry less fill per square than round pebbles — scale gently & cluster snugly
  const sizeScale = isRough ? 1.12 : 1;
  const maxOuterR = isRough ? 48.0 : 47.0;
  const minGap = isRough ? 0.45 : 1.21;
  const rimInset = isRough ? 0.67 : 0.72;

  const assignedSlotIndices = assignSlotsBy603010(seeds, slots, darkMode, layoutSeed);
  const limitedClusterIndex =
    isRough ? rollLimitedClusterIndex(layoutSeed, luckyPick?.nodeIndex) : null;
  const excludedFromGeode = new Set<number>();
  if (luckyPick) excludedFromGeode.add(luckyPick.nodeIndex);
  if (limitedClusterIndex !== null) excludedFromGeode.add(limitedClusterIndex);
  const limitedGeodeIndices = isRough
    ? rollLimitedGeodeIndices(seeds, layoutSeed, excludedFromGeode)
    : new Set<number>();

  const nodes: PackedNode[] = seeds.map((s, i) => {
    const idx = assignedSlotIndices[i] ?? 0;
    const slot = slots[idx] ?? slots[0];
    const gem = getGemById(slot.gemId);
    const rawHabit: SpecimenHabit =
      s.habitBias ??
      (i % 4 === 0
        ? gem.visual.primaryHabit
        : gem.visual.altHabits[i % gem.visual.altHabits.length]);
    const resolvedHabit: SpecimenHabit = rawHabit === 'cluster' ? 'raw' : rawHabit;

    const jHash = Math.sin((s.seedSalt + layoutSeed * 29) * 12.9898) * 43758.5453;
    const f1 = jHash - Math.floor(jHash);
    const f2 = (((jHash * 1.618) % 1) + 1) % 1;
    const dx = layoutSeed === 0 ? 0 : (f1 - 0.5) * 8;
    const dy = layoutSeed === 0 ? 0 : (f2 - 0.5) * 8;
    const rot = s.rot + (layoutSeed === 0 ? 0 : (f1 - 0.5) * 26);

    const luckyShape = luckyPick && luckyPick.nodeIndex === i ? luckyPick.shape : undefined;
    const roughAssetOverride: RoughAssetKey | undefined =
      isRough && !luckyShape
        ? limitedClusterIndex === i
          ? 'cluster'
          : limitedGeodeIndices.has(i)
          ? 'geode'
          : undefined
        : undefined;
    const visualSize = s.size * sizeScale * (luckyShape ? 1.04 : 1);
    const seed = s.seedSalt + layoutSeed * 13 + idx * 29;
    const { discs, outerR } = buildCollisionDiscs(
      visualSize,
      rot,
      resolvedHabit,
      texture,
      seed,
      luckyShape,
      roughAssetOverride
    );
    return {
      ...s,
      size: visualSize,
      x: s.x + dx,
      y: s.y + dy,
      rot,
      resolvedHabit,
      resolvedSlotIndex: idx,
      discs,
      outerR,
      luckyShape,
      roughAssetOverride,
    };
  });

  const recenter = (strength: number) => {
    let mx = 0;
    let my = 0;
    for (const n of nodes) {
      mx += n.x;
      my += n.y;
    }
    mx /= nodes.length;
    my /= nodes.length;
    const sx = (orbitCx - mx) * strength;
    const sy = (orbitCy - my) * strength;
    for (const n of nodes) {
      n.x += sx;
      n.y += sy;
    }
  };

  for (let iter = 0; iter < 200; iter++) {
    const pull = isRough
      ? iter < 125
        ? 0.024
        : iter < 180
        ? 0.011
        : 0.0
      : iter < 110
      ? 0.016
      : iter < 165
      ? 0.007
      : 0.0;
    if (pull > 0) {
      for (const n of nodes) {
        n.x += (orbitCx - n.x) * pull;
        n.y += (orbitCy - n.y) * pull;
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const bdx = b.x - a.x;
        const bdy = b.y - a.y;
        const maxReach = a.outerR + b.outerR + minGap;
        if (bdx * bdx + bdy * bdy > maxReach * maxReach) continue;

        for (let da = 0; da < a.discs.length; da++) {
          const discA = a.discs[da];
          const ax = a.x + discA.ox;
          const ay = a.y + discA.oy;
          for (let db = 0; db < b.discs.length; db++) {
            const discB = b.discs[db];
            const bx = b.x + discB.ox;
            const by = b.y + discB.oy;
            let dx = bx - ax;
            let dy = by - ay;
            let dist = Math.hypot(dx, dy);
            const minDist = discA.r + discB.r + minGap;

            if (dist < minDist) {
              if (dist < 0.001) {
                dx = Math.cos(i * 1.9 + j);
                dy = Math.sin(i * 1.9 + j);
                dist = 1;
              }
              const push = (minDist - dist) * 0.52;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
            }
          }
        }
      }
    }

    recenter(0.32);

    for (const n of nodes) {
      const dx = n.x - orbitCx;
      const dy = n.y - orbitCy;
      const dist = Math.hypot(dx, dy);
      const maxCenterDist = Math.max(0, maxOuterR - n.outerR * rimInset);
      if (dist > maxCenterDist && dist > 0.001) {
        const ratio = maxCenterDist / dist;
        n.x = orbitCx + dx * ratio;
        n.y = orbitCy + dy * ratio;
      }
    }
  }

  for (let pass = 0; pass < 45; pass++) {
    let anyPush = false;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        for (const discA of a.discs) {
          for (const discB of b.discs) {
            const dx = b.x + discB.ox - (a.x + discA.ox);
            const dy = b.y + discB.oy - (a.y + discA.oy);
            const dist = Math.hypot(dx, dy) || 0.001;
            const minDist = discA.r + discB.r + minGap;
            if (dist < minDist) {
              const push = (minDist - dist) * 0.55;
              const nx = dx / dist;
              const ny = dy / dist;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
              anyPush = true;
            }
          }
        }
      }
    }
    if (!anyPush) break;
  }

  recenter(0.9);
  return nodes;
}

export interface CollageExportOptions {
  bgHex: string;
  fgHex: string;
  includeLegend: boolean;
  transparent: boolean;
}

export interface SpecimenCollageHandle {
  renderCollageCanvas: (opts: CollageExportOptions) => Promise<HTMLCanvasElement>;
}

interface SpecimenCollageProps {
  slots: PaletteSlot[];
  texture: TextureMode;
  darkMode: boolean;
  hoveredSlotId: string | null;
  selectedSlotId: string | null;
  layoutSeed: number;
  soundEnabled?: boolean;
  pourNonce?: number;
  onHoverSlot: (slotId: string | null) => void;
  onSelectSlot: (slotId: string) => void;
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(radius * 0.14, -radius * 0.14, radius, 0);
  ctx.quadraticCurveTo(radius * 0.14, radius * 0.14, 0, radius);
  ctx.quadraticCurveTo(-radius * 0.14, radius * 0.14, -radius, 0);
  ctx.quadraticCurveTo(-radius * 0.14, -radius * 0.14, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const SpecimenCollage = memo(
  forwardRef<SpecimenCollageHandle, SpecimenCollageProps>(function SpecimenCollage(
    {
      slots,
      texture,
      darkMode,
      hoveredSlotId,
      selectedSlotId,
      layoutSeed,
      soundEnabled = true,
      pourNonce = 0,
      onHoverSlot,
      onSelectSlot,
    },
    ref
  ) {
  const [sessionLuckySalt] = useState(() => Math.floor(Math.random() * 100000));
  const [hoveredLucky, setHoveredLucky] = useState<LuckyShapeKey | null>(null);
  const lastPourNonceRef = useRef(pourNonce);

  // Preload active finish eagerly; trickle-warm opposite finish and lucky pool during idle time
  useEffect(() => {
    preloadSpecimenAssets(texture);
  }, [texture]);

  // Deterministically peek ahead at upcoming shuffles and warm those exact lucky carvings early
  // so they drop in on the exact same frame as every other stone (zero pop-in delay).
  useEffect(() => {
    const upcoming: LuckyShapeKey[] = [];
    for (let offset = 0; offset <= 25; offset++) {
      const pick = rollLuckyShiny(sessionLuckySalt, layoutSeed + offset);
      if (pick) upcoming.push(pick.shape);
    }
    if (upcoming.length > 0) preloadLuckyShapes(upcoming);
  }, [sessionLuckySalt, layoutSeed]);

  // Roll strictly 0 or 1 rare lucky carved "shiny" stone per load/shuffle (persists across texture/colour edits)
  const luckyPick = useMemo(
    () => rollLuckyShiny(sessionLuckySalt, layoutSeed),
    [sessionLuckySalt, layoutSeed]
  );

  const packedNodes = useMemo(
    () =>
      resolveTightNonOverlappingLayout(
        BASE_SEEDS,
        slots,
        texture,
        darkMode,
        layoutSeed,
        luckyPick
      ),
    [slots, texture, darkMode, layoutSeed, luckyPick]
  );

  const translucentMap = useMemo(
    () => rollTranslucentMap(packedNodes, slots, layoutSeed),
    [packedNodes, slots, layoutSeed]
  );

  const chips = useMemo(
    () => resolveTinyChips(packedNodes, slots, texture, layoutSeed),
    [packedNodes, slots, texture, layoutSeed]
  );

  // Trigger dish-accurate ASMR crystal pour sound when the user shuffles, loads, or resets
  useEffect(() => {
    if (pourNonce === lastPourNonceRef.current) return;
    lastPourNonceRef.current = pourNonce;
    if (!soundEnabled) return;

    const stoneSounds = packedNodes.map((node, index) => ({
      x: node.x,
      size: node.size,
      delayMs: Math.round(50 + (1 - node.y / 100) * 260 + (index % 4) * 24),
    }));
    const chipSounds = chips.map((chip, index) => ({
      x: chip.x,
      size: chip.size,
      delayMs: Math.round(280 + index * 38),
    }));

    const luckyIdx = packedNodes.findIndex((n) => Boolean(n.luckyShape));
    const luckyNode = luckyIdx >= 0 ? packedNodes[luckyIdx] : null;

    playCrystalPour({
      stones: stoneSounds,
      chips: chipSounds,
      texture,
      hasLucky: Boolean(luckyNode),
      luckyX: luckyNode?.x ?? 50,
      luckyDelayMs: luckyNode
        ? Math.round(50 + (1 - luckyNode.y / 100) * 260 + (luckyIdx % 4) * 24)
        : 260,
    });
  }, [pourNonce, soundEnabled, packedNodes, chips, texture]);

  const items = useMemo(() => {
    return packedNodes.map((node) => {
      const idx = node.resolvedSlotIndex;
      const slot = slots[idx] ?? slots[0];
      const gem = getGemById(slot.gemId);

      const habit: SpecimenHabit = node.resolvedHabit;

      const lum = getRelativeLuminance(gem.hex);
      const baseWash =
        lum > 0.85
          ? darkMode
            ? mixHex(gem.hex, '#2A2D34', 0.48)
            : mixHex(gem.hex, '#DAD7CF', 0.38)
          : lum < 0.08
          ? darkMode
            ? mixHex(gem.hex, '#3A3F4A', 0.42)
            : mixHex(gem.hex, '#6B7280', 0.38)
          : gem.hex;

      const hoverWash = hexToRgba(baseWash, darkMode ? 0.2 : 0.18);

      return {
        node,
        slot,
        gem,
        habit,
        hoverWash,
        luckyShape: node.luckyShape,
        semiOpaque: translucentMap.get(node.id),
        seed: node.seedSalt + layoutSeed * 13 + idx * 29,
        renderSize: Math.round(node.size * 8.6),
      };
    });
  }, [packedNodes, slots, darkMode, layoutSeed, translucentMap]);

  useImperativeHandle(
    ref,
    () => ({
      async renderCollageCanvas({ bgHex, fgHex, includeLegend, transparent }) {
        if (includeLegend && 'fonts' in document) {
          try {
            await document.fonts.ready;
          } catch {
            // proceed with fallback system fonts if font readiness fails
          }
        }

        const width = 1600;
        const dishSize = includeLegend ? 1420 : 1500;
        const dishOffsetX = (width - dishSize) * 0.5;
        const dishOffsetY = includeLegend ? 44 : 50;
        const legendRows = slots.length > 6 ? 2 : 1;
        const height = includeLegend ? (legendRows === 2 ? 1890 : 1780) : 1600;

        const out = document.createElement('canvas');
        out.width = width;
        out.height = height;
        const ctx = out.getContext('2d');
        if (!ctx) return out;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Background
        if (!transparent) {
          ctx.fillStyle = bgHex;
          ctx.fillRect(0, 0, width, height);
        }

        // Dotted circular orbit ring echoing the live SVG ring
        const orbitCx = dishOffsetX + dishSize * 0.5;
        const orbitCy = dishOffsetY + dishSize * 0.5;
        const orbitR = dishSize * 0.41;
        const dotCount = 178;
        ctx.save();
        ctx.fillStyle = fgHex;
        ctx.globalAlpha = 0.34;
        const dotRadius = dishSize * 0.00145;
        for (let i = 0; i < dotCount; i++) {
          const ang = (i / dotCount) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(
            orbitCx + Math.cos(ang) * orbitR,
            orbitCy + Math.sin(ang) * orbitR,
            dotRadius,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.restore();

        // Render all specimen prints & chips at crisp high resolution in parallel
        const stonePromises = items.map(async (item) => {
          const drawPx = (item.node.size / 100) * dishSize;
          const canvas = await renderSpecimenToCanvas(
            item.gem,
            texture,
            item.seed,
            Math.max(240, Math.round(drawPx * 1.15)),
            darkMode,
            item.luckyShape,
            item.node.roughAssetOverride
          );
          return { item, canvas, drawPx };
        });

        const chipPromises = chips.map(async (chip) => {
          const slot = slots[chip.slotIndex] ?? slots[0];
          const gem = getGemById(slot.gemId);
          const drawPx = (chip.size / 100) * dishSize;
          const canvas = await renderSpecimenToCanvas(
            gem,
            texture,
            chip.seed,
            Math.max(128, Math.round(drawPx * 1.5)),
            darkMode,
            undefined,
            undefined,
            chip.chipShape
          );
          return { chip, canvas, drawPx };
        });

        const [renderedStones, renderedChips] = await Promise.all([
          Promise.all(stonePromises),
          Promise.all(chipPromises),
        ]);

        const drawStone = ({
          item,
          canvas,
          drawPx,
        }: (typeof renderedStones)[number]) => {
          if (!canvas) return;
          const cx = dishOffsetX + (item.node.x / 100) * dishSize;
          const cy = dishOffsetY + (item.node.y / 100) * dishSize;
          const innerPad = drawPx * 0.02;
          const imgSize = drawPx - innerPad * 2;
          const isSemiOpaque = item.semiOpaque !== undefined;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((item.node.rot * Math.PI) / 180);
          ctx.globalAlpha = item.semiOpaque ?? 1;
          if (isSemiOpaque && !darkMode && !transparent) {
            ctx.globalCompositeOperation = 'multiply';
          }
          ctx.drawImage(canvas, -imgSize * 0.5, -imgSize * 0.5, imgSize, imgSize);

          if (item.luckyShape) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 0.85;
            const bigR = Math.min(26, Math.max(14, imgSize * 0.068));
            const smR = Math.min(18, Math.max(10, imgSize * 0.048));
            drawFourPointSparkle(ctx, imgSize * 0.45, -imgSize * 0.39, bigR, fgHex);
            drawFourPointSparkle(ctx, -imgSize * 0.41, imgSize * 0.36, smR, fgHex);
          }
          ctx.restore();
        };

        // Match live stacking order: regular stones (10) -> chips (12) -> lucky rock (15)
        for (const s of renderedStones) {
          if (!s.item.luckyShape) drawStone(s);
        }
        for (const { chip, canvas, drawPx } of renderedChips) {
          if (!canvas) continue;
          const cx = dishOffsetX + (chip.x / 100) * dishSize;
          const cy = dishOffsetY + (chip.y / 100) * dishSize;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((chip.rot * Math.PI) / 180);
          ctx.drawImage(canvas, -drawPx * 0.5, -drawPx * 0.5, drawPx, drawPx);
          ctx.restore();
        }
        for (const s of renderedStones) {
          if (s.item.luckyShape) drawStone(s);
        }

        // Optional editorial palette legend footer
        if (includeLegend) {
          const padX = 96;
          const dividerY = dishOffsetY + dishSize + 24;
          ctx.save();
          ctx.strokeStyle = fgHex;
          ctx.globalAlpha = 0.16;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(padX, dividerY);
          ctx.lineTo(width - padX, dividerY);
          ctx.stroke();
          ctx.restore();

          // Brand header row
          ctx.save();
          ctx.fillStyle = fgHex;
          ctx.textBaseline = 'alphabetic';
          ctx.font = '700 40px "Amarna", ui-sans-serif, system-ui, sans-serif';
          ctx.fillText('DROOZY', padX, dividerY + 62);

          ctx.globalAlpha = 0.72;
          ctx.font = '400 21px "Atkinson Hyperlegible Next", ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'right';
          const finishLabel = texture === 'polished' ? 'Smooth finish' : 'Rough finish';
          ctx.fillText(
            `${finishLabel} · ${slots.length} ${slots.length === 1 ? 'specimen' : 'specimens'}`,
            width - padX,
            dividerY + 58
          );
          ctx.restore();

          // Swatch grid (1 row for <= 6 gems, 2 balanced rows for 7–9 gems)
          const cols = legendRows === 2 ? Math.ceil(slots.length / 2) : slots.length;
          const availW = width - padX * 2;
          const colW = availW / cols;
          const startY = dividerY + 124;
          const rowStep = 94;

          slots.forEach((slot, i) => {
            const gem = getGemById(slot.gemId);
            const row = Math.floor(i / cols);
            const col = i % cols;
            const x = padX + col * colW;
            const y = startY + row * rowStep;

            // Swatch circle
            const r = 16;
            const cx = x + r;
            const cy = y + 4;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fillStyle = gem.hex;
            ctx.fill();

            const lowContrast = transparent || getContrastRatio(gem.hex, bgHex) < 1.35;
            ctx.strokeStyle = fgHex;
            ctx.globalAlpha = lowContrast ? 0.45 : 0.16;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();

            // Gem name & hex (with light truncation safety)
            const textX = x + r * 2 + 16;
            const maxTextW = Math.max(80, colW - (r * 2 + 34));
            ctx.save();
            ctx.fillStyle = fgHex;
            ctx.textBaseline = 'alphabetic';
            ctx.font = '500 20px "Atkinson Hyperlegible Next", ui-sans-serif, system-ui, sans-serif';
            ctx.fillText(gem.name, textX, y + 2, maxTextW);

            ctx.globalAlpha = 0.72;
            ctx.font = '400 17px "IBM Plex Mono", ui-monospace, monospace';
            ctx.fillText(gem.hex.toUpperCase(), textX, y + 28, maxTextW);
            ctx.restore();
          });
        }

        return out;
      },
    }),
    [items, chips, slots, texture, darkMode]
  );

  const activeSlotId = hoveredSlotId ?? selectedSlotId;
  const activeSlot = activeSlotId ? slots.find((s) => s.slotId === activeSlotId) : null;
  const activeGem = activeSlot ? getGemById(activeSlot.gemId) : null;

  return (
    <div className="relative flex w-full items-center justify-center">
      {/* Main circular specimen dish */}
      <div className="relative aspect-square w-full max-w-[680px] lg:max-w-[720px] xl:max-w-[760px]">
        {/* Fine dotted circular orbit ring echoing the stippled ink aesthetic */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.28"
            strokeLinecap="round"
            strokeDasharray="0.001 1.45"
            className="opacity-35 transition-colors duration-300"
          />
        </svg>

        {/* Guaranteed non-overlapping specimen nodes */}
        {items.map(({ node, slot, gem, habit, hoverWash, luckyShape, semiOpaque, seed, renderSize }, index) => {
          const isHighlighted = activeSlotId === slot.slotId;
          const isDimmed = activeSlotId !== null && !isHighlighted;
          const isSemiOpaque = semiOpaque !== undefined;

          const borderRadius = node.well === 'rounded' ? '28%' : '9999px';
          // Compensate for the button's rotation so every crystal drops straight down in screen space
          const rotRad = (node.rot * Math.PI) / 180;
          const dropDist = 20 + (index % 5) * 3.5;
          const dropX = -Math.sin(rotRad) * dropDist;
          const dropY = -Math.cos(rotRad) * dropDist;
          const dropTilt = ((seed % 7) - 3) * 1.4;
          const dropDelay = Math.round(50 + (1 - node.y / 100) * 260 + (index % 4) * 24);
          const labelName = luckyShape ? `${LUCKY_SHAPE_LABELS[luckyShape]} — ${gem.name}` : gem.name;

          return (
            <button
              key={`${node.id}-${layoutSeed}`}
              type="button"
              onMouseEnter={() => {
                onHoverSlot(slot.slotId);
                if (luckyShape) setHoveredLucky(luckyShape);
              }}
              onMouseLeave={() => {
                onHoverSlot(null);
                if (luckyShape) setHoveredLucky(null);
              }}
              onFocus={() => {
                onHoverSlot(slot.slotId);
                if (luckyShape) setHoveredLucky(luckyShape);
              }}
              onBlur={() => {
                onHoverSlot(null);
                if (luckyShape) setHoveredLucky(null);
              }}
              onClick={() => {
                if (soundEnabled) {
                  playCrystalTap(texture, {
                    x: node.x,
                    isLucky: Boolean(luckyShape),
                  });
                }
                onSelectSlot(slot.slotId);
              }}
              aria-label={`Inspect or replace ${labelName} (${slot.label})`}
              className="group absolute rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                width: `${node.size}%`,
                height: `${node.size}%`,
                zIndex: isHighlighted ? 30 : luckyShape ? 15 : 10,
                transform: `translate(-50%, -50%) rotate(${node.rot}deg) scale(${
                  isHighlighted ? 1.045 : 1
                })`,
                opacity: isDimmed ? 0.34 : isHighlighted ? 1 : semiOpaque ?? 1,
                mixBlendMode:
                  !isHighlighted && isSemiOpaque && !darkMode ? 'multiply' : 'normal',
                transition:
                  'transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Soft tinted well is HIDDEN until hovered / focused / selected */}
              <div
                className="relative flex h-full w-full items-center justify-center p-[2%] transition-[background-color,box-shadow] duration-200"
                style={{
                  borderRadius,
                  backgroundColor: isHighlighted ? hoverWash : 'transparent',
                  boxShadow: isHighlighted
                    ? darkMode
                      ? 'inset 0 0 0 1px rgba(255,255,255,0.18)'
                      : 'inset 0 0 0 1px rgba(0,0,0,0.08)'
                    : 'none',
                }}
              >
                {/* Specimen screenprint artwork with subtle vertical drop settle */}
                <div
                  className="animate-specimen-drop relative z-10 h-full w-full"
                  style={{
                    animationDelay: `${dropDelay}ms`,
                    ['--drop-x' as string]: `${dropX.toFixed(1)}px`,
                    ['--drop-y' as string]: `${dropY.toFixed(1)}px`,
                    ['--drop-tilt' as string]: `${dropTilt.toFixed(1)}deg`,
                  }}
                >
                  <SpecimenCanvas
                    gem={gem}
                    habit={habit}
                    texture={texture}
                    seed={seed}
                    size={renderSize}
                    darkMode={darkMode}
                    luckyShape={luckyShape}
                    roughAssetOverride={node.roughAssetOverride}
                    decorative
                  />

                  {/* Subtle hand-inked sparkle glints identifying a rare lucky carved stone */}
                  {luckyShape && (
                    <>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="animate-lucky-glint pointer-events-none absolute -right-[2%] top-[4%] h-[13%] w-[13%] max-h-4 max-w-4 min-h-2.5 min-w-2.5"
                      >
                        <path
                          d="M12 1.5C12.7 7.8 16.2 11.3 22.5 12C16.2 12.7 12.7 16.2 12 22.5C11.3 16.2 7.8 12.7 1.5 12C7.8 11.3 11.3 7.8 12 1.5Z"
                          fill="currentColor"
                        />
                      </svg>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="animate-lucky-glint pointer-events-none absolute bottom-[8%] left-[2%] h-[9%] w-[9%] max-h-3 max-w-3 min-h-2 min-w-2"
                        style={{ animationDelay: '1.4s' }}
                      >
                        <path
                          d="M12 1.5C12.7 7.8 16.2 11.3 22.5 12C16.2 12.7 12.7 16.2 12 22.5C11.3 16.2 7.8 12.7 1.5 12C7.8 11.3 11.3 7.8 12 1.5Z"
                          fill="currentColor"
                        />
                      </svg>
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {/* Tiny non-overlapping crystal confetti chips tucked into open dish pockets (max 7) */}
        {chips.map((chip, index) => {
          const slot = slots[chip.slotIndex] ?? slots[0];
          if (!slot) return null;
          const gem = getGemById(slot.gemId);
          const isHighlighted = activeSlotId === slot.slotId;
          const isDimmed = activeSlotId !== null && !isHighlighted;
          const rotRad = (chip.rot * Math.PI) / 180;
          const dropDist = 16 + (index % 3) * 4;
          const dropX = -Math.sin(rotRad) * dropDist;
          const dropY = -Math.cos(rotRad) * dropDist;
          const dropTilt = ((chip.seed % 9) - 4) * 3.5;
          const dropDelay = Math.round(280 + index * 38);

          return (
            <button
              key={`${chip.id}-${layoutSeed}-${texture}`}
              type="button"
              onMouseEnter={() => onHoverSlot(slot.slotId)}
              onMouseLeave={() => onHoverSlot(null)}
              onFocus={() => onHoverSlot(slot.slotId)}
              onBlur={() => onHoverSlot(null)}
              onClick={() => {
                if (soundEnabled) {
                  playCrystalTap(texture, { x: chip.x, isChip: true });
                }
                onSelectSlot(slot.slotId);
              }}
              aria-label={`Inspect or replace ${gem.name} crystal chip (${slot.label})`}
              className="group absolute rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={{
                left: `${chip.x}%`,
                top: `${chip.y}%`,
                width: `${chip.size}%`,
                height: `${chip.size}%`,
                zIndex: isHighlighted ? 28 : 12,
                transform: `translate(-50%, -50%) rotate(${chip.rot}deg) scale(${
                  isHighlighted ? 1.18 : 1
                })`,
                opacity: isDimmed ? 0.28 : 1,
                transition:
                  'transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div
                className="animate-specimen-drop relative h-full w-full"
                style={{
                  animationDelay: `${dropDelay}ms`,
                  ['--drop-x' as string]: `${dropX.toFixed(1)}px`,
                  ['--drop-y' as string]: `${dropY.toFixed(1)}px`,
                  ['--drop-tilt' as string]: `${dropTilt.toFixed(1)}deg`,
                }}
              >
                <SpecimenCanvas
                  gem={gem}
                  habit="raw"
                  texture={texture}
                  seed={chip.seed}
                  size={Math.max(48, Math.round(chip.size * 9.5))}
                  darkMode={darkMode}
                  chipShape={chip.chipShape}
                  decorative
                />
              </div>
            </button>
          );
        })}

        {/* Quiet accession caption anchored below orbit when inspecting/hovering */}
        <div
          className={`pointer-events-none absolute -bottom-2 left-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs tracking-wide transition-opacity duration-200 sm:bottom-1 sm:whitespace-nowrap ${
            activeGem ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {activeGem && activeSlot && (
            <>
              <span
                className="theme-border inline-block h-2.5 w-2.5 rounded-full border"
                style={{ backgroundColor: activeGem.hex }}
              />
              {hoveredLucky && (
                <>
                  <span className="font-medium">
                    ✦ {LUCKY_SHAPE_LABELS[hoveredLucky]}
                  </span>
                  <span aria-hidden="true" className="theme-subtle">
                    ·
                  </span>
                </>
              )}
              <span className="font-medium">
                {activeGem.name}
              </span>
              <span aria-hidden="true" className="theme-subtle">
                ·
              </span>
              <span className="theme-muted font-mono tabular-nums">
                {activeGem.hex}
              </span>
              <span aria-hidden="true" className="theme-subtle hidden sm:inline">
                ·
              </span>
              <span className="theme-muted hidden sm:inline">
                {activeGem.luster} · {activeGem.formula}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
  })
);
