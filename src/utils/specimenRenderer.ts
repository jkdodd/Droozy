import {
  Gemstone,
  SpecimenHabit,
  TextureMode,
  getRelativeLuminance,
  hexToHsl,
  hexToRgb,
  mixHex,
} from '../data/gemstones';

// 14 hand-drawn fine-nib dip-pen ink Rough mineral artworks (style-matched to user sketchbook reference)
export const SPECIMEN_IMAGE_PATHS = {
  point: '/src/assets/images/ink_point_gem_1797685960784.jpg',
  columnar: '/src/assets/images/ink_blade_gem_1797685960519.jpg',
  raw: '/src/assets/images/ink_chunk_gem_1797685961736.jpg',
  nodule: '/src/assets/images/ink_nodule_gem_1797685962832.jpg',
  banded: '/src/assets/images/ink_slab_gem_1797685963113.jpg',
  faceted: '/src/assets/images/ink_light_gem_1797685963966.jpg',
  cluster: '/src/assets/images/ink_cluster_gem_1797687889832.jpg',
  geode: '/src/assets/images/ink_geode_gem_1797687889571.jpg',
  tabular: '/src/assets/images/ink_tabular_gem_1797687893739.jpg',
  pyramid: '/src/assets/images/ink_pyramid_gem_1797687891543.jpg',
  scepter: '/src/assets/images/ink_spire_gem_1797688216062.jpg',
  shard: '/src/assets/images/ink_shard_gem_1797687893384.jpg',
  barrel: '/src/assets/images/ink_barrel_gem_1797779007597.jpg',
  rhombo: '/src/assets/images/ink_rhombo_gem_1797780235176.jpg',
} as const;

interface SheetSpecimenSource {
  src: string;
  half: 'left' | 'right';
}

// 12 matching hand-drawn fine-nib dip-pen ink Smooth tumbled stone illustrations
// (same artist hand, pen weight, stippling, and curved contour hatching as Rough — zero blurry tiles or flat vector masks!)
export const SMOOTH_IMAGE_SPECS = {
  oval: { src: '/src/assets/images/smooth_sheet_quartz_dalmatian_1797768800483.jpg', half: 'left' },
  rect: { src: '/src/assets/images/smooth_sheet_quartz_dalmatian_1797768800483.jpg', half: 'right' },
  pear: { src: '/src/assets/images/smooth_sheet_obsidian_vein_1797768800818.jpg', half: 'left' },
  tri: { src: '/src/assets/images/smooth_sheet_obsidian_vein_1797768800818.jpg', half: 'right' },
  bar: { src: '/src/assets/images/smooth_sheet_agate_dendrite_1797768801732.jpg', half: 'left' },
  lozenge: { src: '/src/assets/images/smooth_sheet_agate_dendrite_1797768801732.jpg', half: 'right' },
  square: { src: '/src/assets/images/smooth_sheet_granite_seaglass_1797768802693.jpg', half: 'left' },
  shard: { src: '/src/assets/images/smooth_sheet_granite_seaglass_1797768802693.jpg', half: 'right' },
  wedge: { src: '/src/assets/images/smooth_sheet_slate_bean_1797768808201.jpg', half: 'left' },
  bean: { src: '/src/assets/images/smooth_sheet_slate_bean_1797768808201.jpg', half: 'right' },
  cobble: { src: '/src/assets/images/smooth_sheet_cobble_pent_1797768804716.jpg', half: 'left' },
  pent: { src: '/src/assets/images/smooth_sheet_cobble_pent_1797768804716.jpg', half: 'right' },
} as const satisfies Record<string, SheetSpecimenSource>;

// 22 rare lucky-dip carved "shiny" crystal illustrations (cohesive fine-nib dip-pen ink & mineral textures matching the normal stones)
type LuckyAssetSpec =
  | { src: string; mode: 'single'; punchCenterHole?: boolean }
  | { src: string; mode: 'half'; half: 'left' | 'right'; punchCenterHole?: boolean };

export const LUCKY_IMAGE_SPECS = {
  // Stippled matte (4)
  worry: { src: '/src/assets/images/lucky_worry_stone_1797772466737.jpg', mode: 'single' },
  moon: { src: '/src/assets/images/lucky_crescent_moon_1797772466881.jpg', mode: 'single' },
  star: { src: '/src/assets/images/lucky_star_1797772465937.jpg', mode: 'single' },
  pyramid: {
    src: '/src/assets/images/lucky_sheet_teardrop_pyramid_1797772468741.jpg',
    mode: 'half',
    half: 'right',
  },
  // Veined / cracked quartz (4)
  cube: { src: '/src/assets/images/lucky_cube_1797772468767.jpg', mode: 'single' },
  egg: {
    src: '/src/assets/images/lucky_sheet_egg_hexagram_1797778000694.jpg',
    mode: 'half',
    half: 'left',
  },
  hexagram: { src: '/src/assets/images/lucky_hexagram_1797778655081.jpg', mode: 'single' },
  dragon: { src: '/src/assets/images/lucky_dragon_head_1797778000611.jpg', mode: 'single' },
  // Dalmatian spotted (4)
  teardrop: {
    src: '/src/assets/images/lucky_v2_teardrop_dalm_1797865083689.jpg',
    mode: 'single',
  },
  donut: {
    src: '/src/assets/images/lucky_v2_donut_dalm_1797865084208.jpg',
    mode: 'single',
    punchCenterHole: true,
  },
  mushroom: {
    src: '/src/assets/images/lucky_v2_mushroom_dalm_1797865081614.jpg',
    mode: 'single',
  },
  sleepingCat: {
    src: '/src/assets/images/lucky_v2_cat_dalm_1797865082383.jpg',
    mode: 'single',
  },
  // Dendritic moss/fern agate (4)
  heart: {
    src: '/src/assets/images/lucky_v2_heart_dendrite_1797865099460.jpg',
    mode: 'single',
  },
  palmStone: {
    src: '/src/assets/images/lucky_v2_palm_dendrite_1797865098670.jpg',
    mode: 'single',
  },
  leaf: {
    src: '/src/assets/images/lucky_v2_leaf_dendrite_1797865099678.jpg',
    mode: 'single',
  },
  clamShell: {
    src: '/src/assets/images/lucky_v2_shell_dendrite_1797865102280.jpg',
    mode: 'single',
  },
  // Mottled orbicular flower-jasper (3)
  acorn: {
    src: '/src/assets/images/lucky_v2_acorn_mottled_1797865116247.jpg',
    mode: 'single',
  },
  freeform: {
    src: '/src/assets/images/lucky_v2_freeform_mottled_1797865117914.jpg',
    mode: 'single',
  },
  skull: {
    src: '/src/assets/images/lucky_v2_skull_mottled_1797865117058.jpg',
    mode: 'single',
  },
  // Banded agate & speckled granite (3)
  birdSkull: {
    src: '/src/assets/images/lucky_v2_bird_banded_1797865133476.jpg',
    mode: 'single',
  },
  doubleTerminated: {
    src: '/src/assets/images/lucky_v2_dt_banded_1797865133452.jpg',
    mode: 'single',
  },
  flower: {
    src: '/src/assets/images/lucky_v2_flower_speckle_1797865117501.jpg',
    mode: 'single',
  },
} as const satisfies Record<string, LuckyAssetSpec>;

// 4 ultra-clean hand-drawn tiny crystal confetti chip illustrations (2 Smooth, 2 Rough — readable down to ~20px)
type ChipAssetSpec =
  | { src: string; mode: 'single' }
  | { src: string; mode: 'half'; half: 'left' | 'right' };

export const CHIP_IMAGE_SPECS = {
  pebble: {
    src: '/src/assets/images/chip_sheet_pebble_splinter_1797800611400.jpg',
    mode: 'half',
    half: 'left',
  },
  splinter: {
    src: '/src/assets/images/chip_sheet_pebble_splinter_1797800611400.jpg',
    mode: 'half',
    half: 'right',
  },
  river: { src: '/src/assets/images/chip_river_1797802659160.jpg', mode: 'single' },
  shard: {
    src: '/src/assets/images/chip_sheet_bean_shard_1797801185663.jpg',
    mode: 'half',
    half: 'right',
  },
} as const satisfies Record<string, ChipAssetSpec>;

export type RoughAssetKey = keyof typeof SPECIMEN_IMAGE_PATHS;
export type SmoothShapeKey = keyof typeof SMOOTH_IMAGE_SPECS;
export type LuckyShapeKey = keyof typeof LUCKY_IMAGE_SPECS;
export type ChipShapeKey = keyof typeof CHIP_IMAGE_SPECS;
type AssetCacheKey =
  | RoughAssetKey
  | `smooth_${SmoothShapeKey}`
  | `lucky_${LuckyShapeKey}`
  | `chip_${ChipShapeKey}`;

export const LUCKY_SHAPE_POOL: LuckyShapeKey[] = [
  'worry',
  'moon',
  'star',
  'cube',
  'teardrop',
  'pyramid',
  'donut',
  'heart',
  'mushroom',
  'flower',
  'egg',
  'dragon',
  'hexagram',
  'skull',
  'doubleTerminated',
  'birdSkull',
  'sleepingCat',
  'clamShell',
  'freeform',
  'palmStone',
  'acorn',
  'leaf',
];

export const LUCKY_SHAPE_LABELS: Record<LuckyShapeKey, string> = {
  worry: 'Lucky Worry Stone',
  moon: 'Lucky Crescent Moon',
  star: 'Lucky Carved Star',
  cube: 'Lucky Crystal Cube',
  teardrop: 'Lucky Teardrop',
  pyramid: 'Lucky Pyramid',
  donut: 'Lucky Donut Stone',
  heart: 'Lucky Puff Heart',
  mushroom: 'Lucky Mushroom',
  flower: 'Lucky Carved Flower',
  egg: 'Lucky Crystal Egg',
  dragon: 'Lucky Dragon Head',
  hexagram: 'Lucky Hexagram',
  skull: 'Lucky Crystal Skull',
  doubleTerminated: 'Lucky Double-Terminated Point',
  birdSkull: 'Lucky Bird Skull',
  sleepingCat: 'Lucky Sleeping Cat',
  clamShell: 'Lucky Clam Shell',
  freeform: 'Lucky Freeform Stone',
  palmStone: 'Lucky Palm Stone',
  acorn: 'Lucky Acorn',
  leaf: 'Lucky Carved Leaf',
};

// 12 regular hand-drawn Rough mineral silhouettes interleaved for visual variety
// ('cluster' is capped at max 1 on mid/smaller stones; 'geode' is capped at max 2 on size ≥ 21 stones)
const ROUGH_ASSET_POOL: RoughAssetKey[] = [
  'raw',
  'barrel',
  'point',
  'rhombo',
  'columnar',
  'tabular',
  'nodule',
  'pyramid',
  'banded',
  'scepter',
  'faceted',
  'shard',
];

export function getRoughAssetKeyForSeed(seed: number): RoughAssetKey {
  return ROUGH_ASSET_POOL[Math.abs(seed) % ROUGH_ASSET_POOL.length];
}

// 12 distinct hand-drawn Smooth tumbled pebble & sea-glass silhouettes interleaved for rhythm
// (12 distinct shapes + 12 distinct authentic tumbled-stone surface textures)
const SMOOTH_SHAPE_POOL: SmoothShapeKey[] = [
  'oval',
  'rect',
  'bar',
  'pear',
  'tri',
  'lozenge',
  'square',
  'shard',
  'wedge',
  'bean',
  'cobble',
  'pent',
];

export function getSmoothShapeForSeed(seed: number): SmoothShapeKey {
  return SMOOTH_SHAPE_POOL[Math.abs(seed) % SMOOTH_SHAPE_POOL.length];
}

interface KeyedSpecimenAsset {
  key: AssetCacheKey;
  cropLum: Float32Array;
  cropAlpha: Uint8Array;
  cropW: number;
  cropH: number;
}

const rawImagePromises = new Map<string, Promise<HTMLImageElement | null>>();
const centerSplitCache = new WeakMap<HTMLImageElement, number>();
const assetCache = new Map<AssetCacheKey, KeyedSpecimenAsset>();
const assetPromises = new Map<AssetCacheKey, Promise<KeyedSpecimenAsset | null>>();
const printCache = new Map<string, HTMLCanvasElement>();
const MAX_PRINT_CACHE = 260;

// Count how many keyed assets depend on each raw source file so we can drop decoded
// HTMLImageElement bitmaps from memory as soon as all their halves are keyed.
const SOURCE_USE_COUNT = new Map<string, number>();
const registerSourceUse = (src: string) => {
  SOURCE_USE_COUNT.set(src, (SOURCE_USE_COUNT.get(src) ?? 0) + 1);
};
Object.values(SPECIMEN_IMAGE_PATHS).forEach(registerSourceUse);
Object.values(SMOOTH_IMAGE_SPECS).forEach((s) => registerSourceUse(s.src));
Object.values(LUCKY_IMAGE_SPECS).forEach((s) => registerSourceUse(s.src));
Object.values(CHIP_IMAGE_SPECS).forEach((s) => registerSourceUse(s.src));

const extractedKeysBySrc = new Map<string, Set<AssetCacheKey>>();
function releaseRawImageIfDone(src: string, cacheKey: AssetCacheKey): void {
  let set = extractedKeysBySrc.get(src);
  if (!set) {
    set = new Set();
    extractedKeysBySrc.set(src, set);
  }
  set.add(cacheKey);
  if (set.size >= (SOURCE_USE_COUNT.get(src) ?? 1)) {
    rawImagePromises.delete(src);
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 0.0001), 0, 1);
  return t * t * (3 - 2 * t);
}

function hashUnit(seed: number, salt: number): number {
  const n = Math.sin((seed + 1) * 127.1 + salt * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function resolveAssetUrl(src: string): string {
  if (src.startsWith('/')) {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}${src.slice(1)}`;
  }
  return src;
}

function loadRawImage(src: string): Promise<HTMLImageElement | null> {
  const existing = rawImagePromises.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = resolveAssetUrl(src);
  });

  rawImagePromises.set(src, promise);
  return promise;
}

// Finds the cleanest blank vertical gutter near the middle of a dual-specimen sheet
function findCenterSplitX(img: HTMLImageElement): number {
  const cached = centerSplitCache.get(img);
  if (cached !== undefined) return cached;

  const probeW = 320;
  const scale = probeW / Math.max(1, img.naturalWidth);
  const probeH = Math.max(64, Math.round(img.naturalHeight * scale));
  const off = document.createElement('canvas');
  off.width = probeW;
  off.height = probeH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return Math.round(img.naturalWidth * 0.5);

  ctx.drawImage(img, 0, 0, probeW, probeH);
  const { data } = ctx.getImageData(0, 0, probeW, probeH);

  const startX = Math.floor(probeW * 0.42);
  const endX = Math.ceil(probeW * 0.58);
  let bestInk = Infinity;
  const blankCols: number[] = [];

  for (let x = startX; x <= endX; x++) {
    let inkCount = 0;
    for (let y = 0; y < probeH; y++) {
      const idx = (y * probeW + x) * 4;
      const minCh = Math.min(data[idx], data[idx + 1], data[idx + 2]);
      if (minCh < 232) inkCount++;
    }
    if (inkCount < bestInk) {
      bestInk = inkCount;
      blankCols.length = 0;
      blankCols.push(x);
    } else if (inkCount === bestInk) {
      blankCols.push(x);
    }
  }

  const chosen = blankCols.length > 0 ? blankCols[Math.floor(blankCols.length * 0.5)] : probeW * 0.5;
  const result = Math.round((chosen / probeW) * img.naturalWidth);
  centerSplitCache.set(img, result);
  return result;
}

// Shared BFS edge flood-fill background removal + tight bounding-box crop at full native crisp ink resolution
function extractKeyedAssetFromCanvas(key: AssetCacheKey, off: HTMLCanvasElement): KeyedSpecimenAsset {
  const w = off.width;
  const h = off.height;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      key,
      cropLum: new Float32Array(w * h),
      cropAlpha: new Uint8Array(w * h),
      cropW: w,
      cropH: h,
    };
  }

  const { data } = ctx.getImageData(0, 0, w, h);
  const total = w * h;
  const lum = new Float32Array(total);
  const isBg = new Uint8Array(total);
  const visited = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    lum[i] = (0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]) / 255;
  }

  // Closed black dip-pen outer contours let BFS flood-fill strip pure white studio paper cleanly
  const bgThreshold = 240;
  const isWhiteish = (i: number) => {
    const idx = i * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const maxCh = Math.max(r, g, b);
    const minCh = Math.min(r, g, b);
    return minCh >= bgThreshold && maxCh - minCh <= 18;
  };

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    visited[p] = 1;
    if (isWhiteish(p)) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) pushIfBg(x - 1, y);
    if (x < w - 1) pushIfBg(x + 1, y);
    if (y > 0) pushIfBg(x, y - 1);
    if (y < h - 1) pushIfBg(x, y + 1);
  }

  const alpha = new Uint8Array(total);
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (isBg[p]) {
        alpha[p] = 0;
        continue;
      }

      let bgNeighbors = 0;
      if (x > 0 && isBg[p - 1]) bgNeighbors++;
      if (x < w - 1 && isBg[p + 1]) bgNeighbors++;
      if (y > 0 && isBg[p - w]) bgNeighbors++;
      if (y < h - 1 && isBg[p + w]) bgNeighbors++;

      const idx = p * 4;
      const minCh = Math.min(data[idx], data[idx + 1], data[idx + 2]);
      if (bgNeighbors > 0 && minCh > 206) {
        const edgeFade = clamp((240 - minCh) / 34, 0, 1);
        alpha[p] = Math.round(edgeFade * 255);
      } else {
        alpha[p] = 255;
      }

      if (alpha[p] > 90) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return {
      key,
      cropLum: lum,
      cropAlpha: alpha,
      cropW: w,
      cropH: h,
    };
  }

  const pad = 3;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.max(16, Math.min(w - cropX, maxX - minX + pad * 2));
  const cropH = Math.max(16, Math.min(h - cropY, maxY - minY + pad * 2));

  const cropTotal = cropW * cropH;
  const cropLum = new Float32Array(cropTotal);
  const cropAlpha = new Uint8Array(cropTotal);

  for (let cy = 0; cy < cropH; cy++) {
    const sy = cropY + cy;
    for (let cx = 0; cx < cropW; cx++) {
      const sp = sy * w + (cropX + cx);
      const dp = cy * cropW + cx;
      cropLum[dp] = lum[sp];
      cropAlpha[dp] = alpha[sp];
    }
  }

  return {
    key,
    cropLum,
    cropAlpha,
    cropW,
    cropH,
  };
}

// Subtle gated 4-neighbor ink thickening for Rough drawings ONLY so fine dip-pen lines match Smooth nib weight after downsampling
function subtlyThickenRoughInk(
  lum: Float32Array,
  alpha: Uint8Array,
  w: number,
  h: number
): Float32Array {
  const out = new Float32Array(lum);
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const p = row + x;
      if (alpha[p] === 0) continue;
      const cur = lum[p];
      let minN = cur;
      if (alpha[p - 1] > 0 && lum[p - 1] < minN) minN = lum[p - 1];
      if (alpha[p + 1] > 0 && lum[p + 1] < minN) minN = lum[p + 1];
      if (alpha[p - w] > 0 && lum[p - w] < minN) minN = lum[p - w];
      if (alpha[p + w] > 0 && lum[p + w] < minN) minN = lum[p + w];
      if (minN < cur && minN < 0.72) {
        const wgt = 0.26 * (1 - smoothstep(0.32, 0.74, minN));
        out[p] = cur + (minN - cur) * wgt;
      }
    }
  }
  return out;
}

// Subtle perimeter-only chamfer distance field reinforcing JUST the outer contour of Rough crystals
// to match the Smooth pebbles' slightly heavier nib weight — never alters outer shape or inner texture
function strengthenRoughOuterOutline(
  lum: Float32Array,
  alpha: Uint8Array,
  w: number,
  h: number
): Float32Array {
  const maxDim = Math.max(w, h);
  const fullBand = Math.max(2.6, maxDim * 0.0046);
  const fadeBand = Math.max(1.2, maxDim * 0.0018);
  const maxDist = fullBand + fadeBand;
  const total = w * h;
  const dist = new Float32Array(total);
  const INF = maxDist + 10;

  for (let i = 0; i < total; i++) {
    dist[i] = alpha[i] < 128 ? 0 : INF;
  }

  // Also treat image borders as exterior so cropped contact pixels still receive consistent rim weight
  for (let x = 0; x < w; x++) {
    dist[x] = 0;
    dist[(h - 1) * w + x] = 0;
  }
  for (let y = 0; y < h; y++) {
    dist[y * w] = 0;
    dist[y * w + (w - 1)] = 0;
  }

  const DIAG = 1.4142;
  // Two-pass chamfer distance transform (fast O(W*H), smooth circular distance contours)
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const p = row + x;
      let d = dist[p];
      if (d === 0) continue;
      const dTop = dist[p - w] + 1;
      const dLeft = dist[p - 1] + 1;
      const dTL = dist[p - w - 1] + DIAG;
      const dTR = dist[p - w + 1] + DIAG;
      if (dTop < d) d = dTop;
      if (dLeft < d) d = dLeft;
      if (dTL < d) d = dTL;
      if (dTR < d) d = dTR;
      dist[p] = d;
    }
  }
  for (let y = h - 2; y >= 1; y--) {
    const row = y * w;
    for (let x = w - 2; x >= 1; x--) {
      const p = row + x;
      let d = dist[p];
      if (d === 0) continue;
      const dBot = dist[p + w] + 1;
      const dRight = dist[p + 1] + 1;
      const dBR = dist[p + w + 1] + DIAG;
      const dBL = dist[p + w - 1] + DIAG;
      if (dBot < d) d = dBot;
      if (dRight < d) d = dRight;
      if (dBR < d) d = dBR;
      if (dBL < d) d = dBL;
      dist[p] = d;
    }
  }

  const out = new Float32Array(lum);
  for (let i = 0; i < total; i++) {
    if (alpha[i] < 128) continue;
    const d = dist[i];
    if (d >= maxDist) continue;
    const edgeWeight = (1 - smoothstep(fullBand, maxDist, d)) * 0.92;
    const targetInk = 0.03;
    if (out[i] > targetInk) {
      out[i] = out[i] + (targetInk - out[i]) * edgeWeight;
    }
  }
  return out;
}

function extractRoughAsset(key: RoughAssetKey, img: HTMLImageElement): KeyedSpecimenAsset {
  // Display canvases cap at 640px (even on 2x Retina & PNG export); keying at 640px cuts BFS work by 2.5x+
  const maxDim = 640;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(64, Math.round(img.naturalWidth * scale));
  const h = Math.max(64, Math.round(img.naturalHeight * scale));

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
  }
  const asset = extractKeyedAssetFromCanvas(key, off);
  const thickened = subtlyThickenRoughInk(asset.cropLum, asset.cropAlpha, asset.cropW, asset.cropH);
  asset.cropLum = strengthenRoughOuterOutline(thickened, asset.cropAlpha, asset.cropW, asset.cropH);
  return asset;
}

function extractSingleMatchedAsset(cacheKey: AssetCacheKey, img: HTMLImageElement): KeyedSpecimenAsset {
  const maxDim = cacheKey.startsWith('chip_') ? 256 : 640;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(64, Math.round(img.naturalWidth * scale));
  const h = Math.max(64, Math.round(img.naturalHeight * scale));

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
  }
  return extractKeyedAssetFromCanvas(cacheKey, off);
}

function extractSplitHalfAsset(
  cacheKey: AssetCacheKey,
  img: HTMLImageElement,
  half: 'left' | 'right'
): KeyedSpecimenAsset {
  const splitX = findCenterSplitX(img);
  const sx = half === 'left' ? 0 : splitX;
  const sw = Math.max(64, half === 'left' ? splitX : img.naturalWidth - splitX);
  const sh = Math.max(64, img.naturalHeight);
  const maxDim = cacheKey.startsWith('chip_') ? 256 : 640;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const dw = Math.max(64, Math.round(sw * scale));
  const dh = Math.max(64, Math.round(sh * scale));

  const off = document.createElement('canvas');
  off.width = dw;
  off.height = dh;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, 0, sw, sh, 0, 0, dw, dh);
  }
  return extractKeyedAssetFromCanvas(cacheKey, off);
}

function extractSmoothHalfAsset(
  shape: SmoothShapeKey,
  img: HTMLImageElement,
  half: 'left' | 'right'
): KeyedSpecimenAsset {
  return extractSplitHalfAsset(`smooth_${shape}`, img, half);
}

export function loadRoughAsset(key: RoughAssetKey): Promise<KeyedSpecimenAsset | null> {
  const existing = assetCache.get(key);
  if (existing) return Promise.resolve(existing);

  const pending = assetPromises.get(key);
  if (pending) return pending;

  const rawSrc = SPECIMEN_IMAGE_PATHS[key];
  const promise = loadRawImage(rawSrc).then((img) => {
    if (!img) return null;
    try {
      const asset = extractRoughAsset(key, img);
      assetCache.set(key, asset);
      releaseRawImageIfDone(rawSrc, key);
      return asset;
    } catch {
      return null;
    }
  });

  assetPromises.set(key, promise);
  return promise;
}

export function loadSmoothAsset(shape: SmoothShapeKey): Promise<KeyedSpecimenAsset | null> {
  const cacheKey: AssetCacheKey = `smooth_${shape}`;
  const existing = assetCache.get(cacheKey);
  if (existing) return Promise.resolve(existing);

  const pending = assetPromises.get(cacheKey);
  if (pending) return pending;

  const spec = SMOOTH_IMAGE_SPECS[shape];
  const promise = loadRawImage(spec.src).then((img) => {
    if (!img) return null;
    try {
      const asset = extractSmoothHalfAsset(shape, img, spec.half);
      assetCache.set(cacheKey, asset);
      releaseRawImageIfDone(spec.src, cacheKey);
      return asset;
    } catch {
      return null;
    }
  });

  assetPromises.set(cacheKey, promise);
  return promise;
}

// Punches out an enclosed pure-white central hole (used strictly for the carved donut stone)
function punchEnclosedCenterHole(asset: KeyedSpecimenAsset): void {
  const { cropLum: lum, cropAlpha: alpha, cropW: w, cropH: h } = asset;
  const total = w * h;
  const cx0 = Math.floor(w * 0.5);
  const cy0 = Math.floor(h * 0.5);
  let seedIdx = -1;

  // Locate a pure-white starting pixel near the center of the cropped donut
  const probe = Math.max(4, Math.floor(Math.min(w, h) * 0.04));
  outer: for (let dy = -probe; dy <= probe; dy++) {
    const y = cy0 + dy;
    if (y <= 1 || y >= h - 1) continue;
    for (let dx = -probe; dx <= probe; dx++) {
      const x = cx0 + dx;
      if (x <= 1 || x >= w - 1) continue;
      const p = y * w + x;
      if (alpha[p] === 255 && lum[p] >= 0.96) {
        seedIdx = p;
        break outer;
      }
    }
  }
  if (seedIdx < 0) return;

  const inHole = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  inHole[seedIdx] = 1;
  queue[tail++] = seedIdx;

  let leakedToExterior = false;
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x === 0 || x === w - 1 || y === 0 || y === h - 1) {
      leakedToExterior = true;
      break;
    }

    const neighbors = [p - 1, p + 1, p - w, p + w];
    for (let i = 0; i < 4; i++) {
      const np = neighbors[i];
      if (inHole[np]) continue;
      if (alpha[np] === 0) {
        leakedToExterior = true;
        break;
      }
      if (lum[np] >= 0.91) {
        inHole[np] = 1;
        queue[tail++] = np;
      }
    }
    if (leakedToExterior) break;
  }

  // Guard: only cut out a cleanly enclosed inner ring hole of sensible proportion
  if (leakedToExterior || tail < total * 0.01 || tail > total * 0.28) return;

  for (let i = 0; i < tail; i++) {
    alpha[queue[i]] = 0;
  }

  // Crisp 1-pixel alpha feathering around the inner ring edge to match outer contour smoothness
  for (let y = 1; y < h - 1; y++) {
    const row = y * w;
    for (let x = 1; x < w - 1; x++) {
      const p = row + x;
      if (inHole[p] || alpha[p] === 0) continue;
      if (inHole[p - 1] || inHole[p + 1] || inHole[p - w] || inHole[p + w]) {
        if (lum[p] > 0.78) {
          alpha[p] = Math.round(clamp((0.94 - lum[p]) / 0.16, 0, 1) * 255);
        }
      }
    }
  }
}

export function loadLuckyAsset(shape: LuckyShapeKey): Promise<KeyedSpecimenAsset | null> {
  const cacheKey: AssetCacheKey = `lucky_${shape}`;
  const existing = assetCache.get(cacheKey);
  if (existing) return Promise.resolve(existing);

  const pending = assetPromises.get(cacheKey);
  if (pending) return pending;

  const spec: LuckyAssetSpec = LUCKY_IMAGE_SPECS[shape];
  const promise = loadRawImage(spec.src).then((img) => {
    if (!img) return null;
    try {
      const asset =
        spec.mode === 'single'
          ? extractSingleMatchedAsset(cacheKey, img)
          : extractSplitHalfAsset(cacheKey, img, spec.half);
      if (spec.punchCenterHole) {
        punchEnclosedCenterHole(asset);
      }
      assetCache.set(cacheKey, asset);
      releaseRawImageIfDone(spec.src, cacheKey);
      return asset;
    } catch {
      return null;
    }
  });

  assetPromises.set(cacheKey, promise);
  return promise;
}

export function loadChipAsset(shape: ChipShapeKey): Promise<KeyedSpecimenAsset | null> {
  const cacheKey: AssetCacheKey = `chip_${shape}`;
  const existing = assetCache.get(cacheKey);
  if (existing) return Promise.resolve(existing);

  const pending = assetPromises.get(cacheKey);
  if (pending) return pending;

  const spec: ChipAssetSpec = CHIP_IMAGE_SPECS[shape];
  const promise = loadRawImage(spec.src).then((img) => {
    if (!img) return null;
    try {
      const asset =
        spec.mode === 'single'
          ? extractSingleMatchedAsset(cacheKey, img)
          : extractSplitHalfAsset(cacheKey, img, spec.half);
      assetCache.set(cacheKey, asset);
      releaseRawImageIfDone(spec.src, cacheKey);
      return asset;
    } catch {
      return null;
    }
  });

  assetPromises.set(cacheKey, promise);
  return promise;
}

let idlePreloadScheduled = false;
let luckyWarmupStarted = false;

function scheduleIdlePreload(fn: () => void, timeout = 2500): void {
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(fn, { timeout });
  } else {
    window.setTimeout(fn, Math.min(900, timeout));
  }
}

function preloadFinishAssets(finish: TextureMode): Promise<unknown> {
  if (finish === 'rough') {
    return Promise.all([
      ...(Object.keys(SPECIMEN_IMAGE_PATHS) as RoughAssetKey[]).map((k) => loadRoughAsset(k)),
      loadChipAsset('splinter'),
      loadChipAsset('shard'),
    ]);
  }
  return Promise.all([
    ...(Object.keys(SMOOTH_IMAGE_SPECS) as SmoothShapeKey[]).map((s) => loadSmoothAsset(s)),
    loadChipAsset('pebble'),
    loadChipAsset('river'),
  ]);
}

// Immediately preload predicted upcoming lucky rocks so they appear with zero delay on shuffle
export function preloadLuckyShapes(shapes: LuckyShapeKey[]): void {
  const unique = Array.from(new Set(shapes));
  unique.forEach((shape) => {
    if (!assetCache.has(`lucky_${shape}`) && !assetPromises.has(`lucky_${shape}`)) {
      scheduleIdlePreload(() => {
        void loadLuckyAsset(shape);
      }, 600);
    }
  });
}

// Gently warm remaining lucky carvings one at a time during browser idle slices
// so deep shuffle sessions stay instant without ever bursting 14MB on initial load
function startLuckyIdleWarmup(): void {
  if (luckyWarmupStarted) return;
  luckyWarmupStarted = true;
  let idx = 0;

  const step = () => {
    while (idx < LUCKY_SHAPE_POOL.length) {
      const shape = LUCKY_SHAPE_POOL[idx++];
      if (assetCache.has(`lucky_${shape}`) || assetPromises.has(`lucky_${shape}`)) continue;
      void loadLuckyAsset(shape).finally(() => {
        scheduleIdlePreload(step, 3000);
      });
      return;
    }
  };

  scheduleIdlePreload(step, 2000);
}

// Eagerly preload only the active finish's regular specimens + chips;
// once ready, warm the opposite finish and then gently trickle-warm lucky carvings one by one.
export function preloadSpecimenAssets(activeTexture: TextureMode): void {
  const activeReady = preloadFinishAssets(activeTexture);
  if (!idlePreloadScheduled) {
    idlePreloadScheduled = true;
    const other: TextureMode = activeTexture === 'rough' ? 'polished' : 'rough';
    void activeReady.finally(() => {
      scheduleIdlePreload(() => {
        void preloadFinishAssets(other).finally(() => {
          startLuckyIdleWarmup();
        });
      }, 1500);
    });
  }
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) =>
    Math.round(255 * (ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  const toHex = (v: number) => v.toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

// Hue-faithful ink, wash, and highlight paper for blacks and deep-dark stones (lum < 0.08).
// Derives strictly from each stone's own base hue + matrixHex (never neutral blue-grey or contrasting flecks)
// so warm, plum, forest, sapphire, and slate undertones stay legible in both Light and Dark modes.
function resolveDeepInkPalette(
  gem: Gemstone,
  lum: number,
  darkMode: boolean
): { inkHex: string; washHex: string; paperHex: string } {
  const { h, s, l } = hexToHsl(gem.hex);
  const inkHex = mixHex(gem.hex, gem.visual.matrixHex, 0.55);

  if (lum < 0.02) {
    // True blacks: retain velvety charcoal depth while matching each stone's exported undertone
    const washS = Math.min(26, Math.round(s * 1.15 + 4));
    const washL = darkMode
      ? clamp(20 + l * 1.2, 25, 36)
      : clamp(16 + l * 1.15, 21, 32);
    const paperS = Math.min(20, Math.round(s * 0.85 + 3));
    const paperL = darkMode
      ? clamp(73 + l * 0.7, 76, 84)
      : clamp(77 + l * 0.75, 80, 88);
    return {
      inkHex,
      washHex: hslToHex(h, washS, washL),
      paperHex: hslToHex(h, paperS, paperL),
    };
  }

  // Deep dark gems (0.02 <= lum < 0.08): preserve full authentic chroma without greying out
  const washS = Math.min(65, Math.round(s * 0.96));
  const washL = darkMode
    ? clamp(20 + l * 0.7, 30, 42)
    : clamp(16 + l * 0.65, 25, 37);
  const paperS = Math.min(30, Math.round(s * 0.5));
  const paperL = darkMode
    ? clamp(76 + l * 0.25, 78, 85)
    : clamp(82 + l * 0.22, 84, 90);
  return {
    inkHex,
    washHex: hslToHex(h, washS, washL),
    paperHex: hslToHex(h, paperS, paperL),
  };
}

// Hand-drawn dip-pen ink & soft translucent mineral wash palette (shared identically across Rough & Smooth!)
function resolveInkPalette(gem: Gemstone, darkMode: boolean): {
  inkHex: string;
  washHex: string;
  paperHex: string;
} {
  const lum = getRelativeLuminance(gem.hex);

  if (darkMode) {
    if (lum > 0.85) {
      return {
        inkHex: '#252930',
        washHex: mixHex(gem.hex, '#C9CFD7', 0.3),
        paperHex: '#F2F4F7',
      };
    }
    if (lum < 0.08) {
      return resolveDeepInkPalette(gem, lum, true);
    }
    return {
      inkHex: mixHex(gem.hex, '#101317', 0.72),
      washHex: mixHex(gem.hex, '#FFFFFF', lum < 0.22 ? 0.28 : 0.14),
      paperHex: mixHex(gem.hex, '#F1F3F5', 0.56),
    };
  }

  // Light Mode: crisp mineral-tinted dip-pen ink over luminous tinted watercolour-paper facets
  if (lum > 0.85) {
    return {
      inkHex: mixHex(gem.visual.matrixHex, '#2E3239', 0.68),
      washHex: mixHex(gem.hex, '#D8DBD9', 0.35),
      paperHex: mixHex(gem.hex, '#FCFCFA', 0.55),
    };
  }
  if (lum > 0.62) {
    return {
      inkHex: mixHex(gem.hex, '#171E26', 0.74),
      washHex: mixHex(gem.hex, '#DDE3E6', 0.12),
      paperHex: mixHex(gem.hex, '#FAF9F5', 0.52),
    };
  }
  if (lum < 0.08) {
    return resolveDeepInkPalette(gem, lum, false);
  }
  if (lum < 0.24) {
    return {
      inkHex: mixHex(gem.hex, '#0D1014', 0.66),
      washHex: mixHex(gem.hex, '#ECECE7', 0.22),
      paperHex: mixHex(gem.hex, '#F2F1EC', 0.44),
    };
  }

  return {
    inkHex: mixHex(gem.hex, '#12161B', 0.68),
    washHex: gem.hex,
    paperHex: mixHex(gem.hex, '#FAF9F4', 0.54),
  };
}

// Builds & caches a resolution- and flip-independent colourised base canvas per
// (asset, gem, texture, darkMode, washVariant) so resizing, flipping, and PNG export are near-instant.
function getBaseMonotonePrint(
  asset: KeyedSpecimenAsset,
  gem: Gemstone,
  texture: TextureMode,
  darkMode: boolean,
  seed: number
): HTMLCanvasElement {
  const isRough = texture === 'rough';
  const variantBucket = Math.abs(seed) % 16;
  const cachePrefix = isRough ? 'rink9' : 'ink7';
  const cacheKey = `${cachePrefix}|${asset.key}|${gem.id}|${texture}|${darkMode ? 1 : 0}|${variantBucket}`;
  const cached = printCache.get(cacheKey);
  if (cached) {
    // Refresh insertion order so hot specimens behave as true LRU entries
    printCache.delete(cacheKey);
    printCache.set(cacheKey, cached);
    return cached;
  }

  const { inkHex, washHex, paperHex } = resolveInkPalette(gem, darkMode);
  const inkRgb = hexToRgb(inkHex);
  const wshRgb = hexToRgb(washHex);
  const ppRgb = hexToRgb(paperHex);

  const compCanvas = document.createElement('canvas');
  compCanvas.width = asset.cropW;
  compCanvas.height = asset.cropH;
  const compCtx = compCanvas.getContext('2d');

  if (compCtx) {
    const outImg = compCtx.createImageData(asset.cropW, asset.cropH);
    const out = outImg.data;
    const flipY = isRough && hashUnit(seed, 7) > 0.5;
    const midStop = (isRough ? 0.49 : 0.44) + (hashUnit(seed, 13) - 0.5) * 0.08;
    const paperLift = (hashUnit(seed, 17) - 0.5) * 0.1;

    const washAng = isRough
      ? hashUnit(seed, 19) * Math.PI * 2
      : ((-135 + (hashUnit(seed, 19) - 0.5) * 40) * Math.PI) / 180;
    const washDx = Math.cos(washAng);
    const washDy = Math.sin(washAng);

    const lumLo = isRough ? 0.14 : 0.08;
    const lumHi = isRough ? 0.9 : 0.94;
    const invMid = 1 / midStop;
    const invTail = 1 / (1 - midStop);

    for (let cy = 0; cy < asset.cropH; cy++) {
      const ny = cy / asset.cropH - 0.5;
      const dy = flipY ? asset.cropH - 1 - cy : cy;
      const rowSrc = cy * asset.cropW;
      const rowDst = dy * asset.cropW;
      for (let cx = 0; cx < asset.cropW; cx++) {
        const sp = rowSrc + cx;
        const a = asset.cropAlpha[sp];
        if (a === 0) continue;

        const dst = (rowDst + cx) * 4;
        const t = smoothstep(lumLo, lumHi, asset.cropLum[sp]);

        const nx = cx / asset.cropW - 0.5;
        const gradWash = clamp(0.5 + (nx * washDx + ny * washDy) * 0.72 + paperLift, 0, 1);
        const pw = 0.35 + gradWash * 0.65;
        const tintedPaperR = wshRgb.r + (ppRgb.r - wshRgb.r) * pw;
        const tintedPaperG = wshRgb.g + (ppRgb.g - wshRgb.g) * pw;
        const tintedPaperB = wshRgb.b + (ppRgb.b - wshRgb.b) * pw;

        let r: number;
        let g: number;
        let b: number;
        if (t < midStop) {
          const u = t * invMid;
          r = inkRgb.r + (wshRgb.r - inkRgb.r) * u;
          g = inkRgb.g + (wshRgb.g - inkRgb.g) * u;
          b = inkRgb.b + (wshRgb.b - inkRgb.b) * u;
        } else {
          const u = (t - midStop) * invTail;
          r = wshRgb.r + (tintedPaperR - wshRgb.r) * u;
          g = wshRgb.g + (tintedPaperG - wshRgb.g) * u;
          b = wshRgb.b + (tintedPaperB - wshRgb.b) * u;
        }

        out[dst] = (r + 0.5) | 0;
        out[dst + 1] = (g + 0.5) | 0;
        out[dst + 2] = (b + 0.5) | 0;
        out[dst + 3] = a;
      }
    }

    compCtx.putImageData(outImg, 0, 0);
  }

  if (printCache.size >= MAX_PRINT_CACHE) {
    const firstKey = printCache.keys().next().value;
    if (firstKey) printCache.delete(firstKey);
  }
  printCache.set(cacheKey, compCanvas);
  return compCanvas;
}

function drawPrintToCanvas(
  ctx: CanvasRenderingContext2D,
  basePrint: HTMLCanvasElement,
  asset: KeyedSpecimenAsset,
  isRough: boolean,
  flipX: boolean,
  seed: number,
  resolution: number
): void {
  const stretchX = isRough
    ? 0.94 + hashUnit(seed, 23) * 0.12
    : 0.96 + hashUnit(seed, 23) * 0.08;
  const stretchY = isRough
    ? 0.94 + hashUnit(seed, 29) * 0.12
    : 0.96 + hashUnit(seed, 29) * 0.08;
  const effW = asset.cropW * stretchX;
  const effH = asset.cropH * stretchY;
  const pad = Math.round(resolution * 0.025);
  const avail = resolution - pad * 2;
  const fit = Math.min(avail / effW, avail / effH);
  const dw = effW * fit;
  const dh = effH * fit;

  ctx.clearRect(0, 0, resolution, resolution);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(resolution * 0.5, resolution * 0.5);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(basePrint, -dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();
}

function resolveSpecimenTarget(
  texture: TextureMode,
  seed: number,
  luckyShape?: LuckyShapeKey,
  roughAssetOverride?: RoughAssetKey,
  chipShape?: ChipShapeKey
): {
  cacheKey: AssetCacheKey;
  effectiveTexture: TextureMode;
  flipX: boolean;
  load: () => Promise<KeyedSpecimenAsset | null>;
} {
  const flipX = seed % 2 === 1;

  if (chipShape) {
    const chipTexture: TextureMode =
      chipShape === 'pebble' || chipShape === 'river' ? 'polished' : 'rough';
    return {
      cacheKey: `chip_${chipShape}`,
      effectiveTexture: chipTexture,
      flipX,
      load: () => loadChipAsset(chipShape),
    };
  }

  if (luckyShape) {
    return {
      cacheKey: `lucky_${luckyShape}`,
      effectiveTexture: 'polished',
      flipX: false,
      load: () => loadLuckyAsset(luckyShape),
    };
  }

  if (texture === 'polished') {
    const shape = getSmoothShapeForSeed(seed);
    return {
      cacheKey: `smooth_${shape}`,
      effectiveTexture: texture,
      flipX,
      load: () => loadSmoothAsset(shape),
    };
  }

  const key = roughAssetOverride ?? getRoughAssetKeyForSeed(seed);
  return {
    cacheKey: key,
    effectiveTexture: texture,
    flipX,
    load: () => loadRoughAsset(key),
  };
}

function paintAssetToElement(
  canvas: HTMLCanvasElement,
  asset: KeyedSpecimenAsset,
  gem: Gemstone,
  effectiveTexture: TextureMode,
  flipX: boolean,
  seed: number,
  displaySize: number,
  darkMode: boolean,
  chipShape?: ChipShapeKey
): boolean {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const minRes = chipShape ? 96 : 160;
  const rawRes = Math.round(displaySize * dpr);
  const res = Math.max(minRes, Math.min(640, Math.ceil(rawRes / 32) * 32));
  if (canvas.width !== res) canvas.width = res;
  if (canvas.height !== res) canvas.height = res;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const basePrint = getBaseMonotonePrint(asset, gem, effectiveTexture, darkMode, seed);
  drawPrintToCanvas(ctx, basePrint, asset, effectiveTexture === 'rough', flipX, seed, res);
  return true;
}

// Synchronous fast-path: paints on the exact same frame whenever the keyed asset is already cached.
export function renderSpecimenSync(
  canvas: HTMLCanvasElement,
  gem: Gemstone,
  texture: TextureMode,
  seed: number,
  displaySize: number,
  darkMode: boolean,
  luckyShape?: LuckyShapeKey,
  roughAssetOverride?: RoughAssetKey,
  chipShape?: ChipShapeKey
): boolean {
  const target = resolveSpecimenTarget(texture, seed, luckyShape, roughAssetOverride, chipShape);
  const asset = assetCache.get(target.cacheKey);
  if (!asset) return false;
  return paintAssetToElement(
    canvas,
    asset,
    gem,
    target.effectiveTexture,
    target.flipX,
    seed,
    displaySize,
    darkMode,
    chipShape
  );
}

export async function renderSpecimenPhotoToElement(
  canvas: HTMLCanvasElement,
  gem: Gemstone,
  _habit: SpecimenHabit,
  texture: TextureMode,
  seed: number,
  displaySize: number,
  darkMode: boolean,
  isCancelled: () => boolean,
  luckyShape?: LuckyShapeKey,
  roughAssetOverride?: RoughAssetKey,
  chipShape?: ChipShapeKey
): Promise<boolean> {
  const target = resolveSpecimenTarget(texture, seed, luckyShape, roughAssetOverride, chipShape);
  const cached = assetCache.get(target.cacheKey);
  const asset = cached ?? (await target.load());
  if (!asset || isCancelled()) return false;
  return paintAssetToElement(
    canvas,
    asset,
    gem,
    target.effectiveTexture,
    target.flipX,
    seed,
    displaySize,
    darkMode,
    chipShape
  );
}

export async function renderSpecimenToCanvas(
  gem: Gemstone,
  texture: TextureMode,
  seed: number,
  resolution: number,
  darkMode: boolean,
  luckyShape?: LuckyShapeKey,
  roughAssetOverride?: RoughAssetKey,
  chipShape?: ChipShapeKey
): Promise<HTMLCanvasElement | null> {
  const target = resolveSpecimenTarget(texture, seed, luckyShape, roughAssetOverride, chipShape);
  const asset = assetCache.get(target.cacheKey) ?? (await target.load());
  if (!asset) return null;

  const minRes = chipShape ? 96 : 160;
  const res = Math.max(minRes, Math.min(640, Math.ceil(resolution / 32) * 32));
  const out = document.createElement('canvas');
  out.width = res;
  out.height = res;
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  const basePrint = getBaseMonotonePrint(asset, gem, target.effectiveTexture, darkMode, seed);
  drawPrintToCanvas(ctx, basePrint, asset, target.effectiveTexture === 'rough', target.flipX, seed, res);
  return out;
}
