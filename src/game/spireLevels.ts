import { createHubWorld, HUB_MAX_X, HUB_MIN_X, HUB_SPAWN_X, HUB_SPAWN_Y } from './hubLevel';
import { SanctuaryLevel, WORLD_HEIGHT } from './level';
import { ScanBeamConfig } from './scanBeam';
import {
  NpcActor,
  SecurityShutter,
  StoryInteractable,
  StoryLocationId,
  StoryProgress,
  TrainingTarget,
} from './storyTypes';
import { BiomeId, Enemy } from './types';

export interface StoryRoomWorld {
  location: StoryLocationId;
  biome: BiomeId;
  minX: number;
  maxX: number;
  defaultSpawnX: number;
  defaultSpawnY: number;
  level: SanctuaryLevel;
  npcs: NpcActor[];
  interactables: StoryInteractable[];
  trainingTargets: TrainingTarget[];
  scanBeams: ScanBeamConfig[];
  shutters: SecurityShutter[];
}

function makeSpireEnemy(
  id: number,
  kind: 'watchling' | 'glimmer_moth',
  x: number,
  y: number,
  patrolMinX: number,
  patrolMaxX: number,
  elite = false
): Enemy {
  const isMoth = kind === 'glimmer_moth';
  const hp = isMoth ? 2 : elite ? 5 : 3;
  return {
    id,
    kind,
    x,
    y,
    vx: isMoth ? 28 : 30,
    vy: 0,
    w: isMoth ? 16 : 16,
    h: isMoth ? 14 : 22,
    hp,
    maxHp: hp,
    facing: -1,
    patrolMinX,
    patrolMaxX,
    baseY: y,
    phase: (id * 0.9) % (Math.PI * 2),
    hitFlashTimer: 0,
    telegraphTimer: 0,
    chargeTimer: 0,
    hopTimer: 1.5 + (id % 3) * 0.4,
    alerted: false,
    alertPopTimer: 0,
    attackCooldown: 1.4 + (id % 2) * 0.5,
    elite,
  };
}

export function createW1R01World(progress?: StoryProgress): StoryRoomWorld {
  const maxX = 1680;
  const switches = new Set(progress?.w1SwitchesFlipped ?? []);
  const collected = new Set(progress?.w1ShardsCollected ?? []);
  const gate1Open = switches.has('w1_r01_switch_gate');

  const shutters: SecurityShutter[] = [
    {
      id: 'shutter_w1_r01_east',
      x: 1506,
      y: 224,
      w: 16,
      h: 80,
      switchId: 'w1_r01_switch_gate',
      opened: gate1Open,
    },
  ];

  const level: SanctuaryLevel = {
    platforms: [
      // Outer room boundaries
      { x: -32, y: 0, w: 32, h: WORLD_HEIGHT, kind: 'spire', biome: 'spire' },
      { x: maxX, y: 0, w: 32, h: WORLD_HEIGHT, kind: 'spire', biome: 'spire' },
      // Continuous Lower Perimeter floor
      { x: 0, y: 304, w: maxX, h: WORLD_HEIGHT - 304, kind: 'spire', biome: 'spire' },

      // Bay 1: Twin waist-high stone cover pillars (cast ray-traced shadow pockets!)
      { x: 266, y: 266, w: 28, h: 38, kind: 'stone', biome: 'spire' },
      { x: 398, y: 262, w: 30, h: 42, kind: 'stone', biome: 'spire' },
      // Upper catwalk above Bay 1
      { x: 286, y: 212, w: 112, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },

      // Pip's safe stone alcove arch (overhang blocks ceiling beam + leaves 26px crawl gap below)
      { x: 498, y: 192, w: 28, h: 86, kind: 'stone', biome: 'spire' },
      { x: 526, y: 212, w: 86, h: 12, kind: 'spire', oneWay: true, biome: 'spire' },

      // Bay 2: Crouch-tunnel overhang beneath high horizontal scan beam + upper Echo gallery
      { x: 696, y: 204, w: 176, h: 74, kind: 'stone', biome: 'spire' },
      { x: 642, y: 250, w: 48, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },
      { x: 890, y: 244, w: 58, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },

      // Bay 3: Staggered cover pillars & Switch Gallery
      { x: 1024, y: 296, w: 28, h: 8, kind: 'bounce', oneWay: true, biome: 'spire' },
      { x: 1072, y: 264, w: 28, h: 40, kind: 'stone', biome: 'spire' },
      { x: 1220, y: 260, w: 30, h: 44, kind: 'stone', biome: 'spire' },
      { x: 1385, y: 264, w: 28, h: 40, kind: 'stone', biome: 'spire' },
      { x: 1130, y: 204, w: 144, h: 12, kind: 'bridge', oneWay: true, biome: 'spire' },
      { x: 1412, y: 208, w: 86, h: 12, kind: 'shrine', oneWay: true, biome: 'spire' },
      // Lintel above East Security Shutter
      { x: 1498, y: 0, w: 32, h: 224, kind: 'spire', biome: 'spire' },
    ],
    updrafts: [],
    brambles: [],
    swingingLanterns: [],
    enemies: [
      makeSpireEnemy(201, 'glimmer_moth', 810, 166, 725, 885),
      makeSpireEnemy(202, 'watchling', 875, 304, 785, 975),
      makeSpireEnemy(203, 'watchling', 1315, 304, 1265, 1375),
    ],
    feathers: [
      { id: 211, x: 342, y: 282, collected: false, bobOffset: 0.3 },
      { id: 212, x: 786, y: 290, collected: false, bobOffset: 1.4 },
      { id: 213, x: 1200, y: 184, collected: false, bobOffset: 2.2 },
    ],
    crystals: [],
    heartPickups: [],
    lanterns: [
      {
        id: 221,
        x: 96,
        y: 304,
        zoneName: 'Gerbang Luar Menara',
        biome: 'spire',
        activated: true,
      },
      {
        id: 222,
        x: 1554,
        y: 304,
        zoneName: 'Perbatasan Lorong Sorot',
        biome: 'spire',
        activated: false,
      },
    ],
    tablets: [
      { x: 170, y: 304, label: 'SEMBUNYI / TUNDUK', keyHint: 'TAHAN S · PILAR' },
      { x: 642, y: 304, label: 'LORONG RENDAH', keyHint: 'TAHAN S' },
    ],
    frontierX: maxX,
    lastExitY: 304,
    nextEntityId: 300,
    chunkIndex: 0,
    lastChunkType: 0,
  };

  const npcs: NpcActor[] = progress?.pipHealed
    ? []
    : [
        {
          id: 'pip',
          name: 'Pip',
          x: 562,
          y: 304,
          facing: -1,
          bobPhase: 0.6,
          damaged: true,
        },
      ];

  const scanBeams: ScanBeamConfig[] = [
    {
      id: 'w1_r01_beam_1',
      originX: 346,
      originY: 140,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.56,
      sweepSpeed: 1.05,
      phase: 0.2,
      halfSpread: 0.16,
      range: 205,
      mode: 'always',
    },
    {
      id: 'w1_r01_beam_2',
      originX: 650,
      originY: 274,
      baseAngle: 0.02,
      sweepAmplitude: 0.03,
      sweepSpeed: 1.4,
      phase: 0.8,
      halfSpread: 0.045,
      range: 195,
      mode: 'always',
    },
    {
      id: 'w1_r01_beam_3',
      originX: 1152,
      originY: 136,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.52,
      sweepSpeed: 1.15,
      phase: 1.1,
      halfSpread: 0.15,
      range: 210,
      mode: 'pulse',
      pulsePeriod: 4.2,
      pulseDuty: 0.62,
    },
    {
      id: 'w1_r01_beam_4',
      originX: 1326,
      originY: 136,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.5,
      sweepSpeed: 1.25,
      phase: 2.7,
      halfSpread: 0.15,
      range: 210,
      mode: 'always',
    },
  ];

  const interactables: StoryInteractable[] = [
    {
      id: 'portal_w1_r01_to_hub',
      kind: 'door_portal',
      x: 56,
      y: 304,
      radiusX: 28,
      radiusY: 48,
      label: 'Kembali ke Aula Cahaya (HUB_01)',
      keyHint: 'E',
      targetLocation: 'HUB_01',
      targetSpawnX: 846,
      targetSpawnY: 304,
    },
    {
      id: 'echo_shrine_day_one',
      kind: 'echo_shrine',
      x: 808,
      y: 204,
      radiusX: 28,
      radiusY: 44,
      label: 'Baca Prasasti Hari Pertama',
      keyHint: 'E',
      echoId: 'echo_watcher_day_one',
    },
    {
      id: 'w1_r01_switch_gate',
      kind: 'switch_plate',
      x: 1202,
      y: 204,
      radiusX: 26,
      radiusY: 36,
      label: gate1Open ? 'Saklar Gerbang Aktif' : 'Buka Gerbang Jeruji Timur',
      keyHint: 'E',
      switchId: 'w1_r01_switch_gate',
    },
    {
      id: 'portal_w1_r01_to_r02',
      kind: 'door_portal',
      x: 1622,
      y: 304,
      radiusX: 32,
      radiusY: 52,
      label: 'Masuk ke Lorong Sorot (W1_R02)',
      keyHint: 'E',
      targetLocation: 'W1_R02',
      targetSpawnX: 102,
      targetSpawnY: 304,
      requiresSwitchId: 'w1_r01_switch_gate',
      lockedDuringLockdown: true,
    },
  ];

  if (!progress?.pipHealed) {
    interactables.push({
      id: 'npc_pip',
      kind: 'npc_pip',
      x: 562,
      y: 304,
      radiusX: 34,
      radiusY: 44,
      label: progress?.gotPipShard ? 'Berikan Lens Shard ke Pip' : 'Ngobrol sama Pip',
      keyHint: 'E',
    });
  }

  if (!collected.has('w1_r01_shard_1')) {
    interactables.push({
      id: 'w1_r01_shard_1',
      kind: 'facet_cache',
      x: 342,
      y: 212,
      radiusX: 22,
      radiusY: 30,
      label: 'Ambil Keping Cahaya (+5)',
      keyHint: 'E',
      shardReward: 5,
    });
  }

  if (!collected.has('w1_r01_shard_2')) {
    interactables.push({
      id: 'w1_r01_shard_2',
      kind: 'facet_cache',
      x: 1456,
      y: 208,
      radiusX: 22,
      radiusY: 30,
      label: 'Ambil Keping Cahaya (+5)',
      keyHint: 'E',
      shardReward: 5,
    });
  }

  return {
    location: 'W1_R01',
    biome: 'spire',
    minX: 0,
    maxX,
    defaultSpawnX: 98,
    defaultSpawnY: 304,
    level,
    npcs,
    interactables,
    trainingTargets: [],
    scanBeams,
    shutters,
  };
}

export function createW1R02World(progress?: StoryProgress): StoryRoomWorld {
  const maxX = 1960;
  const switches = new Set(progress?.w1SwitchesFlipped ?? []);
  const collected = new Set(progress?.w1ShardsCollected ?? []);
  const mapFound = new Set(progress?.mapFragmentsFound ?? []);
  const vaultShutterOpen = switches.has('w1_r02_switch_vault');

  const shutters: SecurityShutter[] = [
    {
      id: 'shutter_w1_r02_east',
      x: 1518,
      y: 224,
      w: 16,
      h: 80,
      switchId: 'w1_r02_switch_vault',
      opened: vaultShutterOpen,
    },
  ];

  const level: SanctuaryLevel = {
    platforms: [
      { x: -32, y: 0, w: 32, h: WORLD_HEIGHT, kind: 'spire', biome: 'spire' },
      { x: maxX, y: 0, w: 32, h: WORLD_HEIGHT, kind: 'spire', biome: 'spire' },
      // West Floor Deck (0..692)
      { x: 0, y: 304, w: 692, h: WORLD_HEIGHT - 304, kind: 'spire', biome: 'spire' },
      // Zone A: Cover pillars + Upper Catwalk
      { x: 200, y: 296, w: 28, h: 8, kind: 'bounce', oneWay: true, biome: 'spire' },
      { x: 262, y: 264, w: 28, h: 40, kind: 'stone', biome: 'spire' },
      { x: 438, y: 262, w: 28, h: 42, kind: 'stone', biome: 'spire' },
      { x: 268, y: 212, w: 108, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },
      { x: 422, y: 196, w: 98, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },

      // Zone B: Chasm Crossing & Secret Map Balcony (692..868 gap)
      { x: 706, y: 294, w: 68, h: 12, kind: 'crumbling', oneWay: true, crumbleState: 'solid', crumbleTimer: 0, biome: 'spire' },
      {
        x: 794,
        y: 266,
        w: 62,
        h: 12,
        kind: 'moving',
        oneWay: true,
        originX: 794,
        originY: 266,
        moveAxis: 'x',
        moveRange: 18,
        moveSpeed: 1.35,
        movePhase: 0.5,
        dx: 0,
        dy: 0,
        biome: 'spire',
      },
      // Secret high balcony holding Timo's Map Fragment #1
      { x: 718, y: 168, w: 112, h: 12, kind: 'shrine', oneWay: true, biome: 'spire' },

      // Central Floor Deck (868..maxX)
      { x: 868, y: 304, w: maxX - 868, h: WORLD_HEIGHT - 304, kind: 'spire', biome: 'spire' },
      // Crouch tunnel under fixed beam & Watchling roof patrol
      { x: 938, y: 210, w: 132, h: 68, kind: 'stone', biome: 'spire' },
      { x: 882, y: 252, w: 48, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },

      // Zone C: Lens Vault Terrace
      { x: 1164, y: 296, w: 28, h: 8, kind: 'bounce', oneWay: true, biome: 'spire' },
      { x: 1218, y: 264, w: 28, h: 40, kind: 'stone', biome: 'spire' },
      { x: 1430, y: 262, w: 28, h: 42, kind: 'stone', biome: 'spire' },
      { x: 1228, y: 204, w: 202, h: 14, kind: 'shrine', oneWay: true, biome: 'spire' },
      // Lintel above East Vault Shutter
      { x: 1510, y: 0, w: 32, h: 224, kind: 'spire', biome: 'spire' },

      // Zone D: East Guard Bridge & Echo #2
      { x: 1626, y: 248, w: 72, h: 12, kind: 'bridge', oneWay: true, biome: 'spire' },
      { x: 1732, y: 204, w: 96, h: 12, kind: 'shrine', oneWay: true, biome: 'spire' },
    ],
    updrafts: [
      { x: 742, y: 108, w: 54, h: 186, strength: 140 },
    ],
    brambles: [
      { id: 351, x: 1630, y: 304, w: 26, h: 10 },
    ],
    swingingLanterns: [],
    enemies: [
      makeSpireEnemy(301, 'glimmer_moth', 392, 162, 300, 480),
      makeSpireEnemy(302, 'watchling', 560, 304, 488, 650),
      makeSpireEnemy(303, 'watchling', 1004, 210, 950, 1058),
      makeSpireEnemy(304, 'watchling', 1334, 304, 1264, 1412, true),
      makeSpireEnemy(305, 'glimmer_moth', 1325, 152, 1245, 1415),
    ],
    feathers: [
      { id: 311, x: 322, y: 192, collected: false, bobOffset: 0.4 },
      { id: 312, x: 774, y: 144, collected: false, bobOffset: 1.5 },
      { id: 313, x: 1662, y: 228, collected: false, bobOffset: 2.3 },
    ],
    crystals: [],
    heartPickups: [
      { id: 318, x: 1126, y: 282, collected: false, bobOffset: 0.9 },
    ],
    lanterns: [
      {
        id: 321,
        x: 102,
        y: 304,
        zoneName: 'Lorong Sorot Pengintai',
        biome: 'spire',
        activated: true,
      },
      {
        id: 322,
        x: 1580,
        y: 304,
        zoneName: 'Jembatan Pos Penjaga',
        biome: 'spire',
        activated: false,
      },
    ],
    tablets: [
      { x: 152, y: 304, label: 'WATCHLING BERPERISAI', keyHint: 'LOMPAT KE BELAKANG' },
    ],
    frontierX: maxX,
    lastExitY: 304,
    nextEntityId: 400,
    chunkIndex: 0,
    lastChunkType: 0,
  };

  const scanBeams: ScanBeamConfig[] = [
    {
      id: 'w1_r02_beam_1',
      originX: 352,
      originY: 132,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.62,
      sweepSpeed: 1.15,
      phase: 0.4,
      halfSpread: 0.17,
      range: 215,
      mode: 'always',
    },
    {
      id: 'w1_r02_beam_2',
      originX: 902,
      originY: 274,
      baseAngle: 0.02,
      sweepAmplitude: 0.02,
      sweepSpeed: 1.2,
      phase: 0.1,
      halfSpread: 0.045,
      range: 195,
      mode: 'always',
    },
    {
      id: 'w1_r02_beam_3',
      originX: 1272,
      originY: 118,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.48,
      sweepSpeed: 1.25,
      phase: 0.5,
      halfSpread: 0.15,
      range: 220,
      mode: 'pulse',
      pulsePeriod: 4.0,
      pulseDuty: 0.6,
    },
    {
      id: 'w1_r02_beam_4',
      originX: 1392,
      originY: 118,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.48,
      sweepSpeed: 1.25,
      phase: 2.6,
      halfSpread: 0.15,
      range: 220,
      mode: 'pulse',
      pulsePeriod: 4.0,
      pulseDuty: 0.6,
    },
    {
      id: 'w1_r02_beam_5',
      originX: 1712,
      originY: 134,
      baseAngle: Math.PI / 2,
      sweepAmplitude: 0.54,
      sweepSpeed: 1.1,
      phase: 1.3,
      halfSpread: 0.16,
      range: 210,
      mode: 'always',
    },
  ];

  const interactables: StoryInteractable[] = [
    {
      id: 'portal_w1_r02_to_r01',
      kind: 'door_portal',
      x: 56,
      y: 304,
      radiusX: 28,
      radiusY: 48,
      label: 'Kembali ke Gerbang Luar (W1_R01)',
      keyHint: 'E',
      targetLocation: 'W1_R01',
      targetSpawnX: 1564,
      targetSpawnY: 304,
    },
    {
      id: 'w1_r02_switch_vault',
      kind: 'switch_plate',
      x: 1396,
      y: 204,
      radiusX: 26,
      radiusY: 36,
      label: vaultShutterOpen ? 'Saklar Timur Aktif' : 'Buka Gerbang Jembatan Timur',
      keyHint: 'E',
      switchId: 'w1_r02_switch_vault',
    },
    {
      id: 'echo_shrine_disconnected',
      kind: 'echo_shrine',
      x: 1778,
      y: 304,
      radiusX: 28,
      radiusY: 44,
      label: 'Baca Surat Terputus Warden',
      keyHint: 'E',
      echoId: 'echo_watcher_disconnected',
    },
    {
      id: 'portal_w1_r02_to_r03',
      kind: 'door_portal',
      x: 1894,
      y: 304,
      radiusX: 32,
      radiusY: 54,
      label: progress?.pipHealed
        ? 'Masuk ke Pos Penjaga (W1_R03)'
        : 'Pintu Pos Penjaga (Butuh Sinyal Pip)',
      keyHint: 'E',
      targetLocation: 'W1_R03',
      targetSpawnX: 102,
      targetSpawnY: 304,
      requiresPipHealed: true,
      requiresSwitchId: 'w1_r02_switch_vault',
      lockedDuringLockdown: true,
    },
  ];

  if (!progress?.gotPipShard) {
    interactables.push({
      id: 'pip_lens_shard_pickup',
      kind: 'pip_lens_shard',
      x: 1316,
      y: 204,
      radiusX: 26,
      radiusY: 36,
      label: "Ambil Pip's Lens Shard",
      keyHint: 'E',
    });
  }

  if (!mapFound.has('w1_map_frag_1')) {
    interactables.push({
      id: 'w1_map_frag_1',
      kind: 'map_fragment',
      x: 774,
      y: 168,
      radiusX: 26,
      radiusY: 34,
      label: 'Ambil Potongan Peta Menara #1',
      keyHint: 'E',
    });
  }

  if (!collected.has('w1_r02_shard_1')) {
    interactables.push({
      id: 'w1_r02_shard_1',
      kind: 'facet_cache',
      x: 472,
      y: 196,
      radiusX: 22,
      radiusY: 30,
      label: 'Ambil Keping Cahaya (+5)',
      keyHint: 'E',
      shardReward: 5,
    });
  }

  if (!collected.has('w1_r02_shard_2')) {
    interactables.push({
      id: 'w1_r02_shard_2',
      kind: 'facet_cache',
      x: 1780,
      y: 204,
      radiusX: 22,
      radiusY: 30,
      label: 'Ambil Keping Cahaya (+5)',
      keyHint: 'E',
      shardReward: 5,
    });
  }

  return {
    location: 'W1_R02',
    biome: 'spire',
    minX: 0,
    maxX,
    defaultSpawnX: 102,
    defaultSpawnY: 304,
    level,
    npcs: [],
    interactables,
    trainingTargets: [],
    scanBeams,
    shutters,
  };
}

export function createW1R03World(progress?: StoryProgress): StoryRoomWorld {
  const maxX = 920;
  const collected = new Set(progress?.w1ShardsCollected ?? []);

  const level: SanctuaryLevel = {
    platforms: [
      { x: -32, y: 0, w: 32, h: WORLD_HEIGHT, kind: 'spire', biome: 'spire' },
      { x: maxX, y: 0, w: 32, h: WORLD_HEIGHT, kind: 'spire', biome: 'spire' },
      // Continuous Guardhouse sanctuary floor
      { x: 0, y: 304, w: maxX, h: WORLD_HEIGHT - 304, kind: 'shrine', biome: 'spire' },
      // Guardhouse rafters & observation shelf
      { x: 454, y: 238, w: 104, h: 10, kind: 'bridge', oneWay: true, biome: 'spire' },
      { x: 586, y: 194, w: 94, h: 12, kind: 'shrine', oneWay: true, biome: 'spire' },
    ],
    updrafts: [],
    brambles: [],
    swingingLanterns: [],
    enemies: [],
    feathers: [
      { id: 411, x: 506, y: 218, collected: false, bobOffset: 0.7 },
    ],
    crystals: [],
    heartPickups: [
      { id: 412, x: 633, y: 174, collected: false, bobOffset: 1.8 },
    ],
    lanterns: [
      {
        id: 421,
        x: 348,
        y: 304,
        zoneName: 'Pos Penjaga · Batu Simpan',
        biome: 'spire',
        activated: Boolean(progress?.w1R03AnchorActivated),
      },
      {
        id: 422,
        x: 846,
        y: 304,
        zoneName: 'Gerbang Sayap Kiri',
        biome: 'spire',
        activated: Boolean(progress?.w1R03AnchorActivated),
      },
    ],
    tablets: [
      { x: 530, y: 304, label: 'POS PENJAGA AMAN', keyHint: 'ANCHOR PERTAMA' },
    ],
    frontierX: maxX,
    lastExitY: 304,
    nextEntityId: 500,
    chunkIndex: 0,
    lastChunkType: 0,
  };

  const interactables: StoryInteractable[] = [
    {
      id: 'portal_w1_r03_to_r02',
      kind: 'door_portal',
      x: 56,
      y: 304,
      radiusX: 28,
      radiusY: 48,
      label: 'Kembali ke Lorong Sorot (W1_R02)',
      keyHint: 'E',
      targetLocation: 'W1_R02',
      targetSpawnX: 1838,
      targetSpawnY: 304,
    },
    {
      id: 'resting_anchor',
      kind: 'resting_anchor',
      x: 348,
      y: 304,
      radiusX: 32,
      radiusY: 44,
      label: progress?.w1R03AnchorActivated
        ? 'Pulih & Simpan di Batu Simpan'
        : 'Nyalakan Batu Simpan Pos Penjaga',
      keyHint: 'E',
    },
    {
      id: 'w1_r04_gate',
      kind: 'w1_r04_gate',
      x: 846,
      y: 304,
      radiusX: 36,
      radiusY: 56,
      label: 'Gerbang Sayap Kiri (W1_R04)',
      keyHint: 'E',
    },
  ];

  if (!collected.has('w1_r03_shard_1')) {
    interactables.push({
      id: 'w1_r03_shard_1',
      kind: 'facet_cache',
      x: 633,
      y: 194,
      radiusX: 22,
      radiusY: 30,
      label: 'Ambil Keping Cahaya (+10)',
      keyHint: 'E',
      shardReward: 10,
    });
  }

  return {
    location: 'W1_R03',
    biome: 'spire',
    minX: 0,
    maxX,
    defaultSpawnX: 104,
    defaultSpawnY: 304,
    level,
    npcs: [],
    interactables,
    trainingTargets: [],
    scanBeams: [],
    shutters: [],
  };
}

export function createStoryRoomWorld(
  location: StoryLocationId,
  progress?: StoryProgress
): StoryRoomWorld {
  if (location === 'W1_R01') {
    return createW1R01World(progress);
  }
  if (location === 'W1_R02') {
    return createW1R02World(progress);
  }
  if (location === 'W1_R03') {
    return createW1R03World(progress);
  }
  const hub = createHubWorld(progress);
  return {
    location: 'HUB_01',
    biome: 'courtyard',
    minX: HUB_MIN_X,
    maxX: HUB_MAX_X,
    defaultSpawnX: HUB_SPAWN_X,
    defaultSpawnY: HUB_SPAWN_Y,
    level: hub.level,
    npcs: hub.npcs,
    interactables: hub.interactables,
    trainingTargets: hub.trainingTargets,
    scanBeams: [],
    shutters: [],
  };
}
