import { ActionState } from './types';

export const TARA_SPRITE_SHEET_PATH =
  '/assets/aistudio/Gemini_Generated_Image_lhvkrtlhvkrtlhvk_bdb4759b.jpg';

export const TARA_SWORD_SHEET_PATH =
  '/assets/aistudio/Gemini_Generated_Image_95qg6w95qg6w95qg_0ff78a97.jpg';

export const TARA_CRYSTAL_SHEET_PATH =
  '/assets/aistudio/Gemini_Generated_Image_2z4w3j2z4w3j2z4w_6cd41d7f.jpg';

// Exact grid boundaries measured from the 1264x848 run/idle sprite sheet (4 rows x 8 cols = 32 cells)
const ROW_BOUNDS: ReadonlyArray<[number, number]> = [
  [84, 228],
  [245, 402],
  [417, 553],
  [569, 779],
];

const COL_BOUNDS: ReadonlyArray<[number, number]> = [
  [33, 170],
  [183, 321],
  [335, 473],
  [486, 625],
  [638, 776],
  [789, 927],
  [939, 1076],
  [1089, 1228],
];

// Exact grid boundaries measured from the 1334x784 sword combo sprite sheet (4 rows x 8 cols = 32 cells)
const SWORD_ROW_BOUNDS: ReadonlyArray<[number, number]> = [
  [5, 168],
  [184, 362],
  [376, 531],
  [546, 782],
];

const SWORD_COL_BOUNDS: ReadonlyArray<[number, number]> = [
  [1, 158],
  [169, 326],
  [337, 495],
  [506, 664],
  [675, 832],
  [843, 1000],
  [1011, 1167],
  [1178, 1333],
];

// Foot baseline margin from bottom of each row cell in the sword sprite sheet
const SWORD_ROW_FOOT_MARGIN: ReadonlyArray<number> = [15, 15, 9, 22];

// Exact grid boundaries measured from the 1334x784 crystal throw sprite sheet (4 rows x 8 cols = 32 cells)
const CRYSTAL_ROW_BOUNDS: ReadonlyArray<[number, number]> = [
  [5, 165],
  [185, 360],
  [377, 530],
  [548, 781],
];

const CRYSTAL_COL_BOUNDS: ReadonlyArray<[number, number]> = [
  [1, 152],
  [167, 321],
  [337, 491],
  [507, 661],
  [677, 830],
  [845, 998],
  [1013, 1165],
  [1180, 1330],
];

// Foot baseline margin from bottom of each row cell in the crystal sprite sheet
const CRYSTAL_ROW_FOOT_MARGIN: ReadonlyArray<number> = [14, 22, 15, 22];

// Logical world draw sizes (preserved for physics/alignment) + 3x high-detail extracted texture scale
export const FRAME_SIZE = 48;
export const SWORD_FRAME_SIZE = 84;
export const CRYSTAL_VFX_SIZE = 64;
export const SPRITE_TEX_SCALE = 3;
const FRAME_TEX_SIZE = FRAME_SIZE * SPRITE_TEX_SCALE;
const SWORD_TEX_SIZE = SWORD_FRAME_SIZE * SPRITE_TEX_SCALE;
const CRYSTAL_VFX_TEX_SIZE = CRYSTAL_VFX_SIZE * SPRITE_TEX_SCALE;

export const ANIMATION_MAP: Record<ActionState, number[]> = {
  idle: [9, 9, 9, 10],
  walk: [0, 1, 2, 3, 4, 5, 6, 7],
  jump: [18, 19],
  double_jump: [11, 20, 21],
  glide: [21, 26, 22, 30],
  fall: [28, 29],
  crouch: [14],
  crouch_walk: [14, 15],
  dash: [15, 23, 31],
};

// 5 sequential sword attack combinations mapped from the 32-frame sword sprite sheet
export const SWORD_COMBO_SEQUENCES: ReadonlyArray<ReadonlyArray<number>> = [
  // Combo 1: Overhead & Diagonal Crescent Cleave (Row 0)
  [0, 1, 2, 3, 5, 6],
  // Combo 2: Horizontal Wide Cross-Cut (Row 1)
  [8, 10, 11, 12, 13, 14],
  // Combo 3: Piercing Crystal Beam Thrust (Row 2)
  [16, 17, 18, 20, 21, 21, 22],
  // Combo 4: 360° Spinning Twilight Vortex (Row 3)
  [24, 25, 26, 27, 27, 28],
  // Combo 5 (FINAL COMBO): Leap Slam + Amethyst Crystal Eruption (Row 3 + cell 31 pillar)
  [26, 28, 29, 30, 30, 30],
];

export const SWORD_ERUPTION_FRAME = 31;

// 5 sequential crystal-throwing skill variations mapped from the 32-frame crystal sprite sheet
export const CRYSTAL_COMBO_SEQUENCES: ReadonlyArray<ReadonlyArray<number>> = [
  // Skill 1: Quick Piercing Crystal Dart Throw (Row 0)
  [0, 1, 2, 3],
  // Skill 2: Spread 3-Shard Flick & Glowing-Eyes Burst (Row 1 + Row 0)
  [8, 9, 9, 5, 6],
  // Skill 3: Aerial Leap & Arcing Crystal Comets (Row 2 -> Row 0 release)
  [16, 17, 18, 2],
  // Skill 4: Swirling Twilight Crystal Vortex Spin (Row 1 spin -> glowing release)
  [10, 11, 11, 6, 3],
  // Skill 5 (FINAL COMBO): Crystal Crown Overdrive -> 7-Crystal Storm Summon -> Grand Barrage
  [24, 25, 26, 27, 27, 28, 28, 31],
];

const CRYSTAL_VFX_CELLS = [4, 7, 12, 13, 14, 15, 19, 20, 21, 22, 23, 29, 30] as const;

export const ANIMATION_FPS: Record<ActionState, number> = {
  idle: 4,
  walk: 14,
  jump: 9,
  double_jump: 13,
  glide: 9,
  fall: 7,
  crouch: 2,
  crouch_walk: 7,
  dash: 18,
};

export interface ExtractedSprites {
  frames: HTMLCanvasElement[];
  tintedDashFrames: HTMLCanvasElement[];
  whiteFlashFrames: HTMLCanvasElement[];
  swordFrames: HTMLCanvasElement[];
  whiteFlashSwordFrames: HTMLCanvasElement[];
  crystalFrames: HTMLCanvasElement[];
  whiteFlashCrystalFrames: HTMLCanvasElement[];
  crystalVfxFrames: Record<number, HTMLCanvasElement>;
  loadedFromSheet: boolean;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function cleanCellImage(
  sheet: HTMLImageElement,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rimSize: number,
  exactBadgeRect: boolean
): { canvas: HTMLCanvasElement; data: Uint8ClampedArray; cw: number; ch: number } {
  const cw = x1 - x0;
  const ch = y1 - y0;
  const work = makeCanvas(cw, ch);
  const wctx = work.getContext('2d', { willReadFrequently: true })!;
  wctx.drawImage(sheet, x0, y0, cw, ch, 0, 0, cw, ch);

  const img = wctx.getImageData(0, 0, cw, ch);
  const d = img.data;

  // Strict neutral/border predicate: cleans neutral checkerboard and lavender frame edges near cell borders
  const isExteriorBg = (idx: number, px: number, py: number): boolean => {
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const chroma = maxC - minC;
    const lum = (r + g + b) / 3;
    const nearCellEdge = px < 9 || px >= cw - 9 || py < 9 || py >= ch - 9;
    if (nearCellEdge) {
      return lum >= 184 && chroma <= 26;
    }
    return lum >= 193 && chroma <= 18;
  };

  // Step 1: Clear outer cell frame rim
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (x < rimSize || x >= cw - rimSize || y < rimSize || y >= ch - rimSize) {
        d[(y * cw + x) * 4 + 3] = 0;
      }
    }
  }

  // Step 2: Remove bottom-right number badge (including its anti-aliased lavender border)
  if (exactBadgeRect) {
    const bx0 = Math.max(0, cw - 38);
    const by0 = Math.max(0, ch - 30);
    for (let y = by0; y < ch; y++) {
      for (let x = bx0; x < cw; x++) {
        d[(y * cw + x) * 4 + 3] = 0;
      }
    }
  } else {
    const badgeMinX = Math.max(0, cw - 36);
    const badgeMinY = Math.max(0, ch - 28);
    const badgeVisited = new Uint8Array(cw * ch);
    const badgeQueue: number[] = [];
    const seeds = [
      [cw - 6, ch - 6],
      [cw - 12, ch - 8],
      [cw - 8, ch - 12],
      [cw - 16, ch - 10],
    ];
    for (const [sx, sy] of seeds) {
      if (sx >= badgeMinX && sy >= badgeMinY) {
        const p = sy * cw + sx;
        if (!badgeVisited[p]) {
          badgeVisited[p] = 1;
          badgeQueue.push(p);
        }
      }
    }

    let head = 0;
    while (head < badgeQueue.length) {
      const p = badgeQueue[head++];
      const px = p % cw;
      const py = (p - px) / cw;
      const idx = p * 4;
      if (d[idx + 3] === 0) continue;

      if (isExteriorBg(idx, px, py)) continue;

      d[idx + 3] = 0;

      const neighbors = [
        [px - 1, py],
        [px + 1, py],
        [px, py - 1],
        [px, py + 1],
      ];
      for (const [nx, ny] of neighbors) {
        if (nx >= badgeMinX && nx < cw - rimSize && ny >= badgeMinY && ny < ch - rimSize) {
          const np = ny * cw + nx;
          if (!badgeVisited[np]) {
            badgeVisited[np] = 1;
            badgeQueue.push(np);
          }
        }
      }
    }
  }

  // Step 3: Flood-fill exterior checkerboard from all 4 inner borders
  const visited = new Uint8Array(cw * ch);
  const queue: number[] = [];
  const pushEdge = (x: number, y: number) => {
    const p = y * cw + x;
    if (!visited[p]) {
      visited[p] = 1;
      queue.push(p);
    }
  };

  for (let x = rimSize; x < cw - rimSize; x++) {
    pushEdge(x, rimSize);
    pushEdge(x, ch - 1 - rimSize);
  }
  for (let y = rimSize; y < ch - rimSize; y++) {
    pushEdge(rimSize, y);
    pushEdge(cw - 1 - rimSize, y);
  }

  let head = 0;
  while (head < queue.length) {
    const p = queue[head++];
    const px = p % cw;
    const py = (p - px) / cw;
    const idx = p * 4;

    if (d[idx + 3] === 0 || isExteriorBg(idx, px, py)) {
      d[idx + 3] = 0;
      const dirs = [
        [px - 1, py],
        [px + 1, py],
        [px, py - 1],
        [px, py + 1],
      ];
      for (const [nx, ny] of dirs) {
        if (nx >= rimSize && nx < cw - rimSize && ny >= rimSize && ny < ch - rimSize) {
          const np = ny * cw + nx;
          if (!visited[np]) {
            visited[np] = 1;
            queue.push(np);
          }
        }
      }
    }
  }

  // Step 4: Clean neutral/lavender exterior fringe pixels touching >= 2 transparent neighbors
  const alphaCopy = new Uint8ClampedArray(cw * ch);
  for (let i = 0; i < cw * ch; i++) {
    alphaCopy[i] = d[i * 4 + 3];
  }
  for (let y = rimSize + 1; y < ch - rimSize - 1; y++) {
    for (let x = rimSize + 1; x < cw - rimSize - 1; x++) {
      const p = y * cw + x;
      if (alphaCopy[p] === 0) continue;
      let transparentNeighbors = 0;
      if (alphaCopy[p - 1] === 0) transparentNeighbors++;
      if (alphaCopy[p + 1] === 0) transparentNeighbors++;
      if (alphaCopy[p - cw] === 0) transparentNeighbors++;
      if (alphaCopy[p + cw] === 0) transparentNeighbors++;

      if (transparentNeighbors >= 2) {
        const idx = p * 4;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = (r + g + b) / 3;
        if (lum >= 190 && chroma <= 24) {
          d[idx + 3] = 0;
        }
      }
    }
  }

  // Step 5: Remove tiny disconnected border/corner specks left by JPEG frame compression
  if (exactBadgeRect) {
    const compVisited = new Uint8Array(cw * ch);
    for (let y = rimSize; y < ch - rimSize; y++) {
      for (let x = rimSize; x < cw - rimSize; x++) {
        const start = y * cw + x;
        if (compVisited[start] || d[start * 4 + 3] === 0) continue;
        const comp: number[] = [];
        const cq: number[] = [start];
        compVisited[start] = 1;
        let cHead = 0;
        let touchesEdgeBand = false;
        while (cHead < cq.length) {
          const cp = cq[cHead++];
          comp.push(cp);
          const cx = cp % cw;
          const cy = (cp - cx) / cw;
          if (
            cx < 10 ||
            cx >= cw - 10 ||
            cy < 10 ||
            cy >= ch - 10 ||
            (cx >= cw - 44 && cy >= ch - 36)
          ) {
            touchesEdgeBand = true;
          }
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx >= rimSize && nx < cw - rimSize && ny >= rimSize && ny < ch - rimSize) {
                const np = ny * cw + nx;
                if (!compVisited[np] && d[np * 4 + 3] > 0) {
                  compVisited[np] = 1;
                  cq.push(np);
                }
              }
            }
          }
        }
        if (touchesEdgeBand && comp.length <= 24) {
          for (const cp of comp) {
            d[cp * 4 + 3] = 0;
          }
        }
      }
    }
  }

  wctx.putImageData(img, 0, 0);
  return { canvas: work, data: d, cw, ch };
}

function extractCellFrame(
  sheet: HTMLImageElement,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): HTMLCanvasElement {
  const { canvas: work, data: d, cw, ch } = cleanCellImage(sheet, x0, y0, x1, y1, 4, false);

  let minX = cw;
  let maxX = -1;
  let minY = ch;
  let maxY = -1;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (d[(y * cw + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const out = makeCanvas(FRAME_TEX_SIZE, FRAME_TEX_SIZE);
  const octx = out.getContext('2d', { willReadFrequently: true })!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  if (maxX > minX && maxY > minY) {
    const sw = maxX - minX + 1;
    const sh = maxY - minY + 1;
    const targetH = 42 * SPRITE_TEX_SCALE;
    const scale = Math.min(targetH / sh, (44 * SPRITE_TEX_SCALE) / sw);
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const dx = Math.round((FRAME_TEX_SIZE - dw) / 2);
    const dy = FRAME_TEX_SIZE - 2 * SPRITE_TEX_SCALE - dh;
    octx.drawImage(work, minX, minY, sw, sh, dx, dy, dw, dh);

    const outImg = octx.getImageData(0, 0, FRAME_TEX_SIZE, FRAME_TEX_SIZE);
    const od = outImg.data;
    for (let i = 0; i < od.length; i += 4) {
      const a = od[i + 3];
      if (a < 36) od[i + 3] = 0;
      else if (a > 180) od[i + 3] = 255;
    }
    octx.putImageData(outImg, 0, 0);
  }

  return out;
}

/**
 * Extracts a sword-combat frame using a uniform scale (0.34) and consistent row foot baseline
 * inside an 84x84 canvas so Tara's body matches her 48x48 sprites seamlessly with ZERO cropping.
 */
function extractSwordCellFrame(
  sheet: HTMLImageElement,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  footMargin: number
): HTMLCanvasElement {
  const { canvas: work, data: d, cw, ch } = cleanCellImage(sheet, x0, y0, x1, y1, 4, true);

  let minX = cw;
  let maxX = -1;
  let minY = ch;
  let maxY = -1;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (d[(y * cw + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const out = makeCanvas(SWORD_TEX_SIZE, SWORD_TEX_SIZE);
  const octx = out.getContext('2d', { willReadFrequently: true })!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  if (maxX > minX && maxY > minY) {
    const UNIFORM_SCALE = 0.34 * SPRITE_TEX_SCALE;
    const sw = maxX - minX + 1;
    const sh = maxY - minY + 1;
    const dw = Math.max(1, Math.round(sw * UNIFORM_SCALE));
    const dh = Math.max(1, Math.round(sh * UNIFORM_SCALE));

    // Center horizontally relative to cell center inside 252x252 canvas
    const cellCenterX = cw / 2;
    const relLeft = (minX - cellCenterX) * UNIFORM_SCALE;
    const dx = Math.max(0, Math.min(SWORD_TEX_SIZE - dw, Math.round(SWORD_TEX_SIZE / 2 + relLeft)));

    // Anchor vertically relative to row foot baseline
    const footY = ch - footMargin;
    const relBot = (maxY - footY) * UNIFORM_SCALE;
    const targetFootOutY = SWORD_TEX_SIZE - 2 * SPRITE_TEX_SCALE + relBot;
    const dy = Math.max(0, Math.min(SWORD_TEX_SIZE - dh, Math.round(targetFootOutY - dh)));

    octx.drawImage(work, minX, minY, sw, sh, dx, dy, dw, dh);

    const outImg = octx.getImageData(0, 0, SWORD_TEX_SIZE, SWORD_TEX_SIZE);
    const od = outImg.data;
    for (let i = 0; i < od.length; i += 4) {
      const a = od[i + 3];
      if (a < 36) od[i + 3] = 0;
      else if (a > 180) od[i + 3] = 255;
    }
    octx.putImageData(outImg, 0, 0);
  }

  return out;
}

/**
 * Extracts a centered crystal projectile or burst VFX frame into a 64x64 canvas.
 * Preserves luminous purple energy tails while dissolving light lavender checkerboard mist cleanly.
 */
function extractCrystalVfxFrame(
  sheet: HTMLImageElement,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  softMistKey: boolean
): HTMLCanvasElement {
  const { canvas: work, data: d, cw, ch } = cleanCellImage(sheet, x0, y0, x1, y1, 4, true);
  const wctx = work.getContext('2d', { willReadFrequently: true })!;

  if (softMistKey) {
    const mistImg = wctx.getImageData(0, 0, cw, ch);
    const md = mistImg.data;
    for (let i = 0; i < md.length; i += 4) {
      if (md[i + 3] === 0) continue;
      const r = md[i];
      const g = md[i + 1];
      const b = md[i + 2];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      if (lum > 188 && chroma < 48) {
        const mistAlpha = Math.max(0, Math.min(220, Math.round((chroma - 13) * 6.5)));
        md[i + 3] = mistAlpha;
        d[i + 3] = mistAlpha;
      }
    }
    wctx.putImageData(mistImg, 0, 0);
  }

  let minX = cw;
  let maxX = -1;
  let minY = ch;
  let maxY = -1;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (d[(y * cw + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const out = makeCanvas(CRYSTAL_VFX_TEX_SIZE, CRYSTAL_VFX_TEX_SIZE);
  const octx = out.getContext('2d', { willReadFrequently: true })!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  if (maxX > minX && maxY > minY) {
    const sw = maxX - minX + 1;
    const sh = maxY - minY + 1;
    const scale = Math.min(
      0.36 * SPRITE_TEX_SCALE,
      (CRYSTAL_VFX_TEX_SIZE - 6 * SPRITE_TEX_SCALE) / Math.max(sw, sh)
    );
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const dx = Math.round((CRYSTAL_VFX_TEX_SIZE - dw) / 2);
    const dy = Math.round((CRYSTAL_VFX_TEX_SIZE - dh) / 2);
    octx.drawImage(work, minX, minY, sw, sh, dx, dy, dw, dh);

    if (!softMistKey) {
      const outImg = octx.getImageData(0, 0, CRYSTAL_VFX_TEX_SIZE, CRYSTAL_VFX_TEX_SIZE);
      const od = outImg.data;
      for (let i = 0; i < od.length; i += 4) {
        if (od[i + 3] < 36) {
          od[i + 3] = 0;
        } else if (od[i + 3] > 165) {
          od[i + 3] = 255;
        }
      }
      octx.putImageData(outImg, 0, 0);
    }
  }

  return out;
}

function createTintedFrame(frame: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = makeCanvas(frame.width, frame.height);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(frame, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, frame.width, frame.height);
  return c;
}

function createFallbackFrames(): ExtractedSprites {
  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < 32; i++) {
    const c = makeCanvas(FRAME_TEX_SIZE, FRAME_TEX_SIZE);
    const ctx = c.getContext('2d')!;
    ctx.scale(SPRITE_TEX_SCALE, SPRITE_TEX_SCALE);
    ctx.fillStyle = '#2c2142';
    ctx.fillRect(17, 12, 14, 30);
    ctx.fillStyle = '#c8bce8';
    ctx.fillRect(18, 13, 12, 12);
    ctx.fillStyle = '#f5f2ff';
    ctx.fillRect(20, 16, 8, 7);
    ctx.fillStyle = '#2d1c47';
    ctx.fillRect(21, 18, 2, 2);
    ctx.fillRect(26, 18, 2, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(23, 20, 2, 2);
    ctx.fillStyle = '#47366b';
    ctx.fillRect(18, 25, 12, 10);
    ctx.fillStyle = '#33254f';
    const step = i % 2 === 0 ? 1 : -1;
    ctx.fillRect(19 + step, 35, 3, 11);
    ctx.fillRect(25 - step, 35, 3, 11);
    ctx.fillStyle = '#dfd6f7';
    if (i >= 18) {
      ctx.fillRect(10, 20, 9, 8);
      ctx.fillRect(29, 20, 9, 8);
    } else {
      ctx.fillRect(13, 25, 6, 8);
    }
    frames.push(c);
  }
  return {
    frames,
    tintedDashFrames: frames.map((f) => createTintedFrame(f, 'rgba(176, 148, 255, 0.8)')),
    whiteFlashFrames: frames.map((f) => createTintedFrame(f, 'rgba(255, 235, 240, 0.95)')),
    swordFrames: [],
    whiteFlashSwordFrames: [],
    crystalFrames: [],
    whiteFlashCrystalFrames: [],
    crystalVfxFrames: {},
    loadedFromSheet: false,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

export async function loadTaraSprites(): Promise<ExtractedSprites> {
  try {
    const [runImg, swordImg, crystalImg] = await Promise.all([
      loadImage(TARA_SPRITE_SHEET_PATH),
      loadImage(TARA_SWORD_SHEET_PATH).catch(() => null),
      loadImage(TARA_CRYSTAL_SHEET_PATH).catch(() => null),
    ]);

    const frames: HTMLCanvasElement[] = [];
    for (let r = 0; r < ROW_BOUNDS.length; r++) {
      const [y0, y1] = ROW_BOUNDS[r];
      for (let c = 0; c < COL_BOUNDS.length; c++) {
        const [x0, x1] = COL_BOUNDS[c];
        frames.push(extractCellFrame(runImg, x0, y0, x1, y1));
      }
      await yieldToMain();
    }

    const swordFrames: HTMLCanvasElement[] = [];
    if (swordImg) {
      for (let r = 0; r < SWORD_ROW_BOUNDS.length; r++) {
        const [y0, y1] = SWORD_ROW_BOUNDS[r];
        const margin = SWORD_ROW_FOOT_MARGIN[r];
        for (let c = 0; c < SWORD_COL_BOUNDS.length; c++) {
          const [x0, x1] = SWORD_COL_BOUNDS[c];
          swordFrames.push(extractSwordCellFrame(swordImg, x0, y0, x1, y1, margin));
        }
        await yieldToMain();
      }
    }

    const crystalFrames: HTMLCanvasElement[] = [];
    const crystalVfxFrames: Record<number, HTMLCanvasElement> = {};
    if (crystalImg) {
      const vfxSet = new Set<number>(CRYSTAL_VFX_CELLS);
      for (let r = 0; r < CRYSTAL_ROW_BOUNDS.length; r++) {
        const [y0, y1] = CRYSTAL_ROW_BOUNDS[r];
        const margin = CRYSTAL_ROW_FOOT_MARGIN[r];
        for (let c = 0; c < CRYSTAL_COL_BOUNDS.length; c++) {
          const [x0, x1] = CRYSTAL_COL_BOUNDS[c];
          const idx = r * 8 + c;
          crystalFrames.push(extractSwordCellFrame(crystalImg, x0, y0, x1, y1, margin));
          if (vfxSet.has(idx)) {
            crystalVfxFrames[idx] = extractCrystalVfxFrame(
              crystalImg,
              x0,
              y0,
              x1,
              y1,
              idx === 29 || idx === 30
            );
          }
        }
        await yieldToMain();
      }
    }

    const tintedDashFrames = frames.map((f) => createTintedFrame(f, 'rgba(176, 148, 255, 0.8)'));
    const whiteFlashFrames = frames.map((f) => createTintedFrame(f, 'rgba(255, 235, 240, 0.95)'));
    const whiteFlashSwordFrames = swordFrames.map((f) =>
      createTintedFrame(f, 'rgba(255, 235, 240, 0.95)')
    );
    const whiteFlashCrystalFrames = crystalFrames.map((f) =>
      createTintedFrame(f, 'rgba(255, 235, 240, 0.95)')
    );

    return {
      frames,
      tintedDashFrames,
      whiteFlashFrames,
      swordFrames,
      whiteFlashSwordFrames,
      crystalFrames,
      whiteFlashCrystalFrames,
      crystalVfxFrames,
      loadedFromSheet: true,
    };
  } catch {
    return createFallbackFrames();
  }
}

export function getImmediateFallbackSprites(): ExtractedSprites {
  return createFallbackFrames();
}
