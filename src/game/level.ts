import {
  BiomeId,
  CheckpointLantern,
  Enemy,
  EnemyKind,
  FeatherPickup,
  HeartPickup,
  MoonlightCrystal,
  Platform,
  PlatformKind,
  SpikedBramble,
  StoneTablet,
  SwingingLantern,
  UpdraftZone,
} from './types';

export const WORLD_HEIGHT = 420;
export const VIEW_WIDTH = 480;
export const VIEW_HEIGHT = 270;

export const START_SPAWN_X = 76;
export const START_SPAWN_Y = 304;

export const BIOME_LABELS: Record<BiomeId, string> = {
  courtyard: 'Aula Cahaya',
  spire: 'Menara Penjaga',
  horizon: 'Cakrawala Retak',
  unity: 'Aula Persatuan',
  assembly: 'Majelis Senyap',
  archive: 'Arsip Cahaya',
};

const BIOME_CYCLE: BiomeId[] = ['courtyard', 'spire', 'horizon', 'unity', 'assembly', 'archive'];

const BIOME_SUBZONES: Record<BiomeId, string[]> = {
  courtyard: ['Taman Cahaya Bulan', 'Padang Duri', 'Teras Lentera'],
  spire: ['Menara Penjaga', 'Benteng Lensa', 'Balai Bintang'],
  horizon: ['Cakrawala Retak', 'Ngarai Angin', 'Jembatan Pecah'],
  unity: ['Aula Persatuan', 'Pilar Kembar', 'Jalur Gema'],
  assembly: ['Majelis Senyap', 'Panggung Sunyi', 'Ruang Paduan'],
  archive: ['Arsip Cahaya', 'Rak Kristal', 'Pusat Cahaya'],
};

export interface SanctuaryLevel {
  platforms: Platform[];
  updrafts: UpdraftZone[];
  brambles: SpikedBramble[];
  swingingLanterns: SwingingLantern[];
  enemies: Enemy[];
  feathers: FeatherPickup[];
  crystals: MoonlightCrystal[];
  heartPickups: HeartPickup[];
  lanterns: CheckpointLantern[];
  tablets: StoneTablet[];
  frontierX: number;
  lastExitY: number;
  nextEntityId: number;
  chunkIndex: number;
  lastChunkType: number;
}

function clampY(y: number): number {
  return Math.max(176, Math.min(314, Math.round(y)));
}

export function getBiomeForChunk(chunkIndex: number): BiomeId {
  if (chunkIndex <= 4) return 'courtyard';
  return BIOME_CYCLE[Math.floor(chunkIndex / 5) % BIOME_CYCLE.length];
}

function getGroundKindForBiome(biome: BiomeId): PlatformKind {
  switch (biome) {
    case 'spire':
      return 'spire';
    case 'horizon':
      return 'stone';
    case 'unity':
      return 'shrine';
    case 'assembly':
      return 'pillar';
    case 'archive':
      return 'archive';
    default:
      return 'moss';
  }
}

export function createSanctuaryLevel(): SanctuaryLevel {
  const level: SanctuaryLevel = {
    platforms: [
      { x: -32, y: 0, w: 32, h: 420, kind: 'stone', biome: 'courtyard' },
      { x: 0, y: 304, w: 480, h: 116, kind: 'moss', biome: 'courtyard' },
      { x: 184, y: 210, w: 90, h: 72, kind: 'stone', biome: 'courtyard' },
      { x: 196, y: 196, w: 66, h: 14, kind: 'moss', biome: 'courtyard' },
      { x: 314, y: 244, w: 72, h: 12, kind: 'bridge', oneWay: true, biome: 'courtyard' },
      { x: 406, y: 214, w: 72, h: 12, kind: 'bridge', oneWay: true, biome: 'courtyard' },
      // Second ground terrace with a crystal bounce pad to reach high reward!
      { x: 516, y: 292, w: 230, h: 128, kind: 'moss', biome: 'courtyard' },
      { x: 684, y: 284, w: 28, h: 8, kind: 'bounce', oneWay: true, biome: 'courtyard' },
      { x: 642, y: 194, w: 80, h: 12, kind: 'bridge', oneWay: true, biome: 'courtyard' },
    ],
    updrafts: [],
    brambles: [],
    swingingLanterns: [],
    enemies: [
      {
        id: 10,
        kind: 'slime',
        x: 372,
        y: 304,
        vx: -28,
        vy: 0,
        w: 16,
        h: 14,
        hp: 3,
        maxHp: 3,
        facing: -1,
        patrolMinX: 308,
        patrolMaxX: 454,
        baseY: 304,
        phase: 0.4,
        hitFlashTimer: 0,
        telegraphTimer: 0,
        chargeTimer: 0,
        hopTimer: 1.4,
      },
      {
        id: 11,
        kind: 'arachnid',
        x: 615,
        y: 292,
        vx: 36,
        vy: 0,
        w: 18,
        h: 14,
        hp: 3,
        maxHp: 3,
        facing: 1,
        patrolMinX: 534,
        patrolMaxX: 676,
        baseY: 292,
        phase: 1.2,
        hitFlashTimer: 0,
        telegraphTimer: 0,
        chargeTimer: 0,
        hopTimer: 1.8,
      },
    ],
    feathers: [
      { id: 3, x: 229, y: 292, collected: false, bobOffset: 0.2 },
      { id: 4, x: 350, y: 224, collected: false, bobOffset: 1.1 },
      { id: 5, x: 440, y: 194, collected: false, bobOffset: 1.9 },
      { id: 7, x: 682, y: 174, collected: false, bobOffset: 2.4 },
    ],
    crystals: [],
    heartPickups: [],
    lanterns: [
      {
        id: 6,
        x: START_SPAWN_X,
        y: START_SPAWN_Y,
        zoneName: 'Taman Cahaya Bulan',
        biome: 'courtyard',
        activated: true,
      },
    ],
    tablets: [
      { x: 112, y: 304, label: 'JALAN', keyHint: 'A / D' },
      { x: 158, y: 304, label: 'MENUNDUK', keyHint: 'TAHAN S' },
      { x: 308, y: 304, label: 'SERANG', keyHint: 'F / KLIK' },
    ],
    frontierX: 746,
    lastExitY: 292,
    nextEntityId: 40,
    chunkIndex: 1,
    lastChunkType: 0,
  };

  ensureChunksAhead(level, 1800);
  return level;
}

export function ensureChunksAhead(level: SanctuaryLevel, targetX: number): void {
  while (level.frontierX < targetX) {
    appendNextChunk(level);
  }
}

export function pruneChunksBehind(level: SanctuaryLevel, minKeepX: number): void {
  level.platforms = level.platforms.filter((p) => p.x + p.w >= minKeepX);
  level.updrafts = level.updrafts.filter((u) => u.x + u.w >= minKeepX);
  level.brambles = level.brambles.filter((b) => b.x + b.w >= minKeepX);
  level.swingingLanterns = level.swingingLanterns.filter((s) => s.pivotX + s.length >= minKeepX);
  level.enemies = level.enemies.filter((e) => e.x + e.w >= minKeepX);
  level.feathers = level.feathers.filter((f) => f.x >= minKeepX);
  level.crystals = level.crystals.filter((c) => c.x >= minKeepX);
  level.heartPickups = level.heartPickups.filter((h) => h.x >= minKeepX);
  level.lanterns = level.lanterns.filter((l) => l.x >= minKeepX);
  level.tablets = level.tablets.filter((t) => t.x >= minKeepX);
}

function appendNextChunk(level: SanctuaryLevel): void {
  const idx = level.chunkIndex++;
  const difficulty = Math.min(0.95, idx / 32);
  const biome = getBiomeForChunk(idx);
  const groundKind = getGroundKindForBiome(biome);
  const subList = BIOME_SUBZONES[biome];
  const zoneName = subList[idx % subList.length];

  // Choose from 9 rich chunk archetypes weighted slightly by biome theme!
  let type: number;
  if (idx === 1) {
    type = 0; // Grand Biome Arena + Aerial Bridges
  } else if (idx === 2) {
    type = 6; // Watcher's Spire Moving Lift + Gargoyle
  } else if (idx === 3) {
    type = 7; // Bounce Tower Ascent + Shatter Ledges
  } else if (idx === 4) {
    type = 2; // Gale Wind Canyon
  } else if (idx === 5) {
    type = 5; // Split Dual Route (Crypt vs Sky Bridges)
  } else {
    const allTypes = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((t) => t !== level.lastChunkType);
    const seed = (idx * 17 + Math.floor(Math.random() * 113)) % allTypes.length;
    type = allTypes[seed];
  }
  level.lastChunkType = type;

  let x = level.frontierX;
  let y = level.lastExitY;

  const addPlat = (plat: Platform) => {
    level.platforms.push({ biome, ...plat });
  };

  const addFeather = (fx: number, fy: number) => {
    level.feathers.push({
      id: level.nextEntityId++,
      x: Math.round(fx),
      y: Math.round(fy),
      collected: false,
      bobOffset: (level.nextEntityId * 0.7) % (Math.PI * 2),
    });
  };

  const addCrystal = (cx: number, cy: number) => {
    level.crystals.push({
      id: level.nextEntityId++,
      x: Math.round(cx),
      y: Math.round(cy),
      collected: false,
      bobOffset: (level.nextEntityId * 0.9) % (Math.PI * 2),
    });
  };

  const addHeart = (hx: number, hy: number) => {
    level.heartPickups.push({
      id: level.nextEntityId++,
      x: Math.round(hx),
      y: Math.round(hy),
      collected: false,
      bobOffset: (level.nextEntityId * 1.2) % (Math.PI * 2),
    });
  };

  const addLantern = (lx: number, ly: number) => {
    level.lanterns.push({
      id: level.nextEntityId++,
      x: Math.round(lx),
      y: Math.round(ly),
      zoneName,
      biome,
      activated: false,
    });
  };

  const addBramble = (bx: number, by: number, bw: number) => {
    level.brambles.push({
      id: level.nextEntityId++,
      x: Math.round(bx),
      y: Math.round(by),
      w: Math.round(bw),
      h: 10,
    });
  };

  const addSwingingLantern = (
    px: number,
    py: number,
    length: number,
    maxAngle = 0.62,
    speed = 1.95
  ) => {
    const phase = (level.nextEntityId * 1.13) % (Math.PI * 2);
    level.swingingLanterns.push({
      id: level.nextEntityId++,
      pivotX: Math.round(px),
      pivotY: Math.round(py),
      length: Math.round(length),
      maxAngle,
      speed: speed + difficulty * 0.45,
      phase,
      bobX: Math.round(px),
      bobY: Math.round(py + length),
      angle: 0,
    });
  };

  const addEnemy = (
    kind: EnemyKind,
    ex: number,
    ey: number,
    minX: number,
    maxX: number,
    forceElite = false
  ) => {
    const id = level.nextEntityId++;
    const elite = forceElite || (idx >= 7 && id % 5 === 0);
    const bonusHp = (difficulty > 0.55 ? 1 : 0) + (elite ? 2 : 0);
    const baseHpMap: Record<EnemyKind, number> = {
      slime: 3,
      bat: 2,
      arachnid: 3,
      sentinel: 4,
      wraith: 4,
      gargoyle: 4,
      bell: 5,
      watchling: 3,
      glimmer_moth: 2,
    };
    const sizeMap: Record<EnemyKind, { w: number; h: number }> = {
      slime: { w: 16, h: 14 },
      bat: { w: 16, h: 14 },
      arachnid: { w: 18, h: 14 },
      sentinel: { w: 18, h: 24 },
      wraith: { w: 18, h: 26 },
      gargoyle: { w: 20, h: 20 },
      bell: { w: 20, h: 22 },
      watchling: { w: 16, h: 22 },
      glimmer_moth: { w: 16, h: 14 },
    };
    const hp = baseHpMap[kind] + bonusHp;
    const sz = sizeMap[kind];

    level.enemies.push({
      id,
      kind,
      x: Math.round(ex),
      y: Math.round(ey),
      vx: kind === 'sentinel' ? -24 : kind === 'arachnid' ? 38 : -30,
      vy: 0,
      w: sz.w,
      h: sz.h,
      hp,
      maxHp: hp,
      facing: -1,
      patrolMinX: Math.round(minX),
      patrolMaxX: Math.round(maxX),
      baseY: Math.round(ey),
      phase: (id * 0.85) % (Math.PI * 2),
      hitFlashTimer: 0,
      telegraphTimer: 0,
      chargeTimer: 0,
      hopTimer: 1.1 + (id % 3) * 0.4,
      alerted: false,
      alertPopTimer: 0,
      attackCooldown: 1.2 + (id % 3) * 0.45,
      elite,
    });
  };

  // Pick biome-flavored heavy & skirmisher monsters
  const groundSkirmisher: EnemyKind =
    biome === 'horizon' || biome === 'courtyard' ? 'arachnid' : 'slime';
  const heavyGuardian: EnemyKind =
    biome === 'assembly' || biome === 'archive'
      ? 'wraith'
      : biome === 'spire'
      ? 'bell'
      : 'sentinel';
  const airTerror: EnemyKind =
    biome === 'spire' || biome === 'archive' || biome === 'unity' ? 'gargoyle' : 'bat';

  if (type === 0) {
    // --- CHUNK 0: LONG BIOME ARENA + MULTI-TIER BRIDGES + MONSTER SQUAD ---
    const gap = 36 + Math.round(difficulty * 12);
    x += gap;
    y = clampY(y + (Math.random() > 0.5 ? 8 : -10));

    const deckW = 390;
    addPlat({ x, y, w: deckW, h: WORLD_HEIGHT - y, kind: groundKind });
    addLantern(x + 26, y);

    addPlat({ x: x + 82, y: y - 56, w: 90, h: 12, kind: 'bridge', oneWay: true });
    addPlat({ x: x + 216, y: y - 84, w: 94, h: 12, kind: 'bridge', oneWay: true });
    addPlat({ x: x + 334, y: y - 8, w: 28, h: 8, kind: 'bounce', oneWay: true });

    addEnemy(groundSkirmisher, x + 132, y, x + 70, x + 200);
    addEnemy(heavyGuardian, x + 276, y, x + 214, x + 330);
    addEnemy(airTerror, x + 262, y - 118, x + 206, x + 318);

    addBramble(x + 198, y, 20);
    addFeather(x + 127, y - 76);
    addFeather(x + 262, y - 104);

    x += deckW;
  } else if (type === 1) {
    // --- CHUNK 1: STEPPED RUIN TERRACES + CROUCH ARCH + SWINGING LANTERN ---
    x += 34;
    const y1 = clampY(y - 14);
    const w1 = 236;
    addPlat({ x, y: y1, w: w1, h: WORLD_HEIGHT - y1, kind: groundKind });
    addLantern(x + 24, y1);

    addPlat({ x: x + 68, y: y1 - 74, w: 72, h: 52, kind: 'stone' });
    addFeather(x + 104, y1 - 12);
    addPlat({ x: x + 66, y: y1 - 94, w: 76, h: 12, kind: 'bridge', oneWay: true });
    addEnemy(groundSkirmisher, x + 104, y1 - 94, x + 72, x + 136);
    addEnemy('wraith', x + 184, y1, x + 148, x + 222);

    x += w1 + 42 + Math.round(difficulty * 12);
    const y2 = clampY(y1 - 18);
    const w2 = 196;
    addPlat({ x, y: y2, w: w2, h: WORLD_HEIGHT - y2, kind: groundKind });
    addSwingingLantern(x + 64, y2 - 134, 78, 0.58, 1.9);
    addEnemy(heavyGuardian, x + 132, y2, x + 84, x + 180);
    addFeather(x + 132, y2 - 44);

    x += w2;
    y = y2;
  } else if (type === 2) {
    // --- CHUNK 2: GALE WIND CANYON + UPDRAFTS + GARGOYLE ---
    x += 34;
    const dockY = clampY(y - 6);
    addPlat({ x, y: dockY, w: 128, h: WORLD_HEIGHT - dockY, kind: groundKind });
    addLantern(x + 24, dockY);
    addEnemy(groundSkirmisher, x + 82, dockY, x + 46, x + 118);
    x += 128;

    const updraftW = 108;
    level.updrafts.push({ x: x + 16, y: 80, w: updraftW, h: 290, strength: 150 });
    addFeather(x + 70, dockY - 56);

    x += updraftW + 34;
    const islandY = clampY(dockY + 8);
    addPlat({ x, y: islandY, w: 144, h: WORLD_HEIGHT - islandY, kind: groundKind });
    addEnemy(airTerror, x + 72, islandY - 64, x + 22, x + 124);
    addFeather(x + 72, islandY - 22);
    x += 144;

    const updraft2W = 108;
    level.updrafts.push({ x: x + 14, y: 76, w: updraft2W, h: 294, strength: 152 });
    addPlat({
      x: x + 36,
      y: clampY(islandY - 64),
      w: 78,
      h: 12,
      kind: 'bridge',
      oneWay: true,
    });
    addFeather(x + 75, clampY(islandY - 84));

    x += updraft2W + 34;
    const endY = clampY(islandY + 8);
    addPlat({ x, y: endY, w: 152, h: WORLD_HEIGHT - endY, kind: groundKind });
    addEnemy(groundSkirmisher, x + 92, endY, x + 42, x + 138);
    x += 152;
    y = endY;
  } else if (type === 3) {
    // --- CHUNK 3: CRUMBLING CAUSEWAY + MOVING BRIDGE + ARACHNID AMBUSH ---
    x += 34;
    const launchY = clampY(y);
    addPlat({ x, y: launchY, w: 148, h: WORLD_HEIGHT - launchY, kind: groundKind });
    addLantern(x + 24, launchY);
    addEnemy(heavyGuardian, x + 98, launchY, x + 52, x + 138);
    x += 148;

    // Crumbling chasm bridge + hovering moving platform
    x += 40;
    const c1Y = clampY(launchY - 12);
    addPlat({
      x,
      y: c1Y,
      w: 58,
      h: 12,
      kind: 'crumbling',
      oneWay: true,
      crumbleState: 'solid',
      crumbleTimer: 0,
    });
    addFeather(x + 29, c1Y - 22);
    x += 58 + 44;

    const mY = clampY(c1Y - 18);
    addPlat({
      x,
      y: mY,
      w: 72,
      h: 12,
      kind: 'moving',
      oneWay: true,
      originX: x,
      originY: mY,
      moveAxis: 'x',
      moveRange: 34,
      moveSpeed: 1.45,
      movePhase: idx * 0.8,
      dx: 0,
      dy: 0,
    });
    addEnemy(airTerror, x + 36, mY - 58, x - 20, x + 92);
    x += 116;

    const endY = clampY(mY + 14);
    addPlat({ x, y: endY, w: 168, h: WORLD_HEIGHT - endY, kind: groundKind });
    addEnemy('arachnid', x + 94, endY, x + 30, x + 150);
    addBramble(x + 122, endY, 18);
    addFeather(x + 84, endY - 34);
    x += 168;
    y = endY;
  } else if (type === 4) {
    // --- CHUNK 4: MULTI-LEVEL SKY FORT + MUTE BELL ---
    x += 36;
    const baseY = clampY(y + 8);
    const fortW = 350;
    addPlat({ x, y: baseY, w: fortW, h: WORLD_HEIGHT - baseY, kind: groundKind });
    addLantern(x + 24, baseY);

    addEnemy(groundSkirmisher, x + 114, baseY, x + 64, x + 172);
    addBramble(x + 188, baseY, 20);
    addEnemy(heavyGuardian, x + 274, baseY, x + 220, x + 330);

    addPlat({ x: x + 68, y: baseY - 56, w: 96, h: 12, kind: 'bridge', oneWay: true });
    addPlat({ x: x + 196, y: baseY - 98, w: 102, h: 12, kind: 'bridge', oneWay: true });
    addEnemy(groundSkirmisher, x + 116, baseY - 56, x + 76, x + 156);
    addEnemy('bell', x + 248, baseY - 134, x + 204, x + 292);

    addFeather(x + 116, baseY - 76);
    addFeather(x + 248, baseY - 118);

    x += fortW;
    y = baseY;
  } else if (type === 5) {
    // --- CHUNK 5: SPLIT DUAL ROUTE (CRYPT TUNNEL BELOW VS SKY BRIDGES ABOVE) ---
    x += 34;
    const floorY = clampY(y + 10);
    const spanW = 380;
    addPlat({ x, y: floorY, w: spanW, h: WORLD_HEIGHT - floorY, kind: groundKind });
    addLantern(x + 24, floorY);

    // Bounce pad at entry so Tara can easily choose the upper sky bridge route
    addPlat({ x: x + 54, y: floorY - 8, w: 28, h: 8, kind: 'bounce', oneWay: true });

    // Overhead stone ceiling separating crypt from sky route
    addPlat({ x: x + 102, y: floorY - 76, w: 196, h: 50, kind: 'stone' });
    addPlat({ x: x + 102, y: floorY - 86, w: 196, h: 10, kind: groundKind });

    // Lower Crypt Route (crouch-access + Wraith + secret feathers)
    addEnemy('wraith', x + 206, floorY, x + 122, x + 286);
    addFeather(x + 160, floorY - 12);
    addFeather(x + 238, floorY - 12);

    // Upper Sky Route (Gargoyle + extra feathers + crumbling bonus ledge)
    addEnemy('gargoyle', x + 200, floorY - 126, x + 110, x + 290);
    addFeather(x + 148, floorY - 106);
    addFeather(x + 200, floorY - 106);
    addFeather(x + 252, floorY - 106);

    addEnemy(groundSkirmisher, x + 338, floorY, x + 306, x + 368);

    x += spanW;
    y = floorY;
  } else if (type === 6) {
    // --- CHUNK 6: MOVING LIFT TOWER & PENDULUM GAUNTLET ---
    x += 34;
    const baseY = clampY(y + 6);
    addPlat({ x, y: baseY, w: 136, h: WORLD_HEIGHT - baseY, kind: groundKind });
    addLantern(x + 22, baseY);
    addEnemy(groundSkirmisher, x + 86, baseY, x + 46, x + 124);
    x += 136;

    // Vertical moving lift
    x += 38;
    const liftY = clampY(baseY - 34);
    addPlat({
      x,
      y: liftY,
      w: 68,
      h: 12,
      kind: 'moving',
      oneWay: true,
      originX: x,
      originY: liftY,
      moveAxis: 'y',
      moveRange: 30,
      moveSpeed: 1.55,
      movePhase: 0.4,
      dx: 0,
      dy: 0,
    });
    addSwingingLantern(x + 34, liftY - 128, 72, 0.56, 1.85);
    addFeather(x + 34, liftY - 46);
    x += 68 + 42;

    // Mid shrine pillar with Gargoyle
    const midY = clampY(baseY - 22);
    addPlat({ x, y: midY, w: 112, h: WORLD_HEIGHT - midY, kind: 'pillar' });
    addEnemy('gargoyle', x + 56, midY - 62, x + 12, x + 100);
    addFeather(x + 56, midY - 24);
    x += 112 + 40;

    // Horizontal shuttle platform to exit deck
    const shutY = clampY(midY - 8);
    addPlat({
      x,
      y: shutY,
      w: 64,
      h: 12,
      kind: 'moving',
      oneWay: true,
      originX: x,
      originY: shutY,
      moveAxis: 'x',
      moveRange: 28,
      moveSpeed: 1.65,
      movePhase: 1.7,
      dx: 0,
      dy: 0,
    });
    x += 108;

    const exitY = clampY(midY + 12);
    addPlat({ x, y: exitY, w: 146, h: WORLD_HEIGHT - exitY, kind: groundKind });
    addEnemy(heavyGuardian, x + 88, exitY, x + 34, x + 132);
    x += 146;
    y = exitY;
  } else if (type === 7) {
    // --- CHUNK 7: CRYSTAL BOUNCE ASCENT & SKY SHRINES ---
    x += 34;
    const baseY = clampY(y + 12);
    addPlat({ x, y: baseY, w: 158, h: WORLD_HEIGHT - baseY, kind: groundKind });
    addLantern(x + 24, baseY);
    addPlat({ x: x + 114, y: baseY - 8, w: 30, h: 8, kind: 'bounce', oneWay: true });
    addEnemy(groundSkirmisher, x + 74, baseY, x + 40, x + 106);
    x += 158;

    // High sky shrine reachable via bounce pad + double jump/glide
    x += 36;
    const highY = clampY(baseY - 74);
    addPlat({ x, y: highY, w: 126, h: 14, kind: 'shrine', oneWay: true });
    addEnemy('bell', x + 63, highY - 38, x + 18, x + 108);
    addFeather(x + 40, highY - 22);
    addFeather(x + 86, highY - 22);

    // Lower safety bridge in case player misses the bounce
    addPlat({ x: x + 12, y: baseY - 12, w: 100, h: 12, kind: 'crumbling', oneWay: true, crumbleState: 'solid', crumbleTimer: 0 });
    x += 126 + 44;

    const exitY = clampY(baseY - 14);
    addPlat({ x, y: exitY, w: 164, h: WORLD_HEIGHT - exitY, kind: groundKind });
    addEnemy('arachnid', x + 94, exitY, x + 36, x + 148);
    x += 164;
    y = exitY;
  } else {
    // --- CHUNK 8: GRAND ARCHIVE / COLONNADE GAUNTLET (ELITE SHOWDOWN) ---
    x += 36;
    const arenaY = clampY(y);
    const arenaW = 410;
    addPlat({ x, y: arenaY, w: arenaW, h: WORLD_HEIGHT - arenaY, kind: groundKind });
    addLantern(x + 26, arenaY);

    // Ornate colonnade overhead tiers
    addPlat({ x: x + 76, y: arenaY - 62, w: 88, h: 12, kind: 'archive', oneWay: true });
    addPlat({ x: x + 190, y: arenaY - 96, w: 94, h: 12, kind: 'archive', oneWay: true });
    addPlat({ x: x + 302, y: arenaY - 56, w: 72, h: 12, kind: 'archive', oneWay: true });

    // Mixed menacing monsters + elite guardian
    addEnemy('arachnid', x + 114, arenaY, x + 62, x + 168);
    addEnemy('bell', x + 236, arenaY - 126, x + 190, x + 284);
    addEnemy(heavyGuardian, x + 318, arenaY, x + 224, x + 382, true);
    addEnemy('gargoyle', x + 120, arenaY - 98, x + 76, x + 164);

    addBramble(x + 192, arenaY, 22);
    addFeather(x + 120, arenaY - 82);
    addFeather(x + 237, arenaY - 116);
    addFeather(x + 338, arenaY - 76);

    x += arenaW;
    y = arenaY;
  }

  // Rare power-ups: Moonlight Crystal every 6 chunks, Extra Heart every 8 chunks
  if (idx > 0 && idx % 6 === 0) {
    addCrystal(x - 52, y - 30);
  }
  if (idx > 0 && idx % 8 === 0) {
    addHeart(x - 82, y - 24);
  }

  level.frontierX = x;
  level.lastExitY = y;
}
