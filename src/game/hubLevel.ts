import { SanctuaryLevel } from './level';
import { NpcActor, StoryInteractable, StoryProgress, TrainingTarget } from './storyTypes';

export const HUB_MIN_X = 0;
export const HUB_MAX_X = 960;
export const HUB_SPAWN_X = 104;
export const HUB_SPAWN_Y = 304;

export interface HubWorldData {
  level: SanctuaryLevel;
  npcs: NpcActor[];
  interactables: StoryInteractable[];
  trainingTargets: TrainingTarget[];
}

export function createHubWorld(progress?: StoryProgress): HubWorldData {
  const hitSet = new Set(progress?.crystalTargetIdsHit ?? []);

  const level: SanctuaryLevel = {
    platforms: [
      // Solid outer sanctuary boundary walls so TARA never falls out
      { x: -32, y: 0, w: 32, h: 420, kind: 'stone', biome: 'courtyard' },
      { x: HUB_MAX_X, y: 0, w: 32, h: 420, kind: 'stone', biome: 'courtyard' },
      // Continuous Crystal Atrium floor
      { x: 0, y: 304, w: HUB_MAX_X, h: 116, kind: 'shrine', biome: 'courtyard' },
      // Elevated Cartography & Memory Alcove ledge
      { x: 258, y: 242, w: 72, h: 10, kind: 'bridge', oneWay: true, biome: 'courtyard' },
      // Practice Gallery platforms & Crystal Throw obstacles
      { x: 604, y: 250, w: 78, h: 10, kind: 'bridge', oneWay: true, biome: 'courtyard' },
      // Low stone parapet separating lower gallery from elevated target
      { x: 696, y: 266, w: 22, h: 38, kind: 'stone', biome: 'courtyard' },
      // Crystal bounce pad for playful vertical practice
      { x: 662, y: 296, w: 28, h: 8, kind: 'bounce', oneWay: true, biome: 'courtyard' },
      // Upper Quiet Garden Terrace (overlooking the Northern Gate)
      { x: 734, y: 204, w: 92, h: 12, kind: 'shrine', oneWay: true, biome: 'courtyard' },
    ],
    updrafts: [
      { x: 774, y: 120, w: 34, h: 184, strength: 130 },
    ],
    brambles: [],
    swingingLanterns: [],
    enemies: [],
    feathers: [
      { id: 901, x: 294, y: 224, collected: false, bobOffset: 0.4 },
      { id: 902, x: 642, y: 232, collected: false, bobOffset: 1.5 },
      { id: 903, x: 780, y: 184, collected: false, bobOffset: 2.6 },
    ],
    crystals: [],
    heartPickups: [],
    lanterns: [
      {
        id: 801,
        x: 164,
        y: 304,
        zoneName: 'Aula Cahaya · Batu Simpan',
        biome: 'courtyard',
        activated: Boolean(progress?.anchorActivated),
      },
      {
        id: 802,
        x: 892,
        y: 304,
        zoneName: 'Gerbang Utara · Menara Penjaga',
        biome: 'courtyard',
        activated: Boolean(progress?.gatePreviewed),
      },
    ],
    tablets: [
      { x: 214, y: 304, label: 'GERAK & LOMPAT', keyHint: 'A/D · SPACE' },
      { x: 562, y: 304, label: 'LEMPAR KRISTAL', keyHint: 'Q + F/KLIK' },
    ],
    frontierX: HUB_MAX_X,
    lastExitY: 304,
    nextEntityId: 1000,
    chunkIndex: 0,
    lastChunkType: 0,
  };

  const npcs: NpcActor[] = [
    {
      id: 'timo',
      name: 'Timo',
      x: 312,
      y: 304,
      facing: -1,
      bobPhase: 0,
    },
  ];

  const interactables: StoryInteractable[] = [
    {
      id: 'resting_anchor',
      kind: 'resting_anchor',
      x: 164,
      y: 304,
      radiusX: 28,
      radiusY: 42,
      label: 'Batu Simpan & Pulih',
      keyHint: 'E',
    },
    {
      id: 'npc_timo',
      kind: 'npc_timo',
      x: 312,
      y: 304,
      radiusX: 34,
      radiusY: 44,
      label: 'Ngobrol sama Timo',
      keyHint: 'E',
    },
    {
      id: 'memory_wall',
      kind: 'memory_wall',
      x: 462,
      y: 304,
      radiusX: 44,
      radiusY: 56,
      label: 'Baca Dinding Sejarah',
      keyHint: 'E',
    },
    {
      id: 'north_gate',
      kind: 'north_gate',
      x: 892,
      y: 304,
      radiusX: 38,
      radiusY: 60,
      label: 'Gerbang Utara (Menara Penjaga)',
      keyHint: 'E',
    },
  ];

  const trainingTargets: TrainingTarget[] = [
    {
      id: 'target_atrium_low',
      x: 646,
      y: 274,
      radius: 11,
      hit: hitSet.has('target_atrium_low'),
      label: 'Target 1',
      hint: 'Tembak lurus pakai Lempar Kristal (tekan Q lalu F/Klik Kiri)!',
      pulseOffset: 0.2,
    },
    {
      id: 'target_gallery_mid',
      x: 752,
      y: 242,
      radius: 11,
      hit: hitSet.has('target_gallery_mid'),
      label: 'Target 2',
      hint: 'Lompat ke atas jembatan lalu tembak ke kanan!',
      pulseOffset: 1.7,
    },
    {
      id: 'target_terrace_high',
      x: 806,
      y: 168,
      radius: 11,
      hit: hitSet.has('target_terrace_high'),
      label: 'Target 3',
      hint: 'Naik lewat arus angin atau lompat 2x ke teras atas!',
      pulseOffset: 3.1,
    },
  ];

  return {
    level,
    npcs,
    interactables,
    trainingTargets,
  };
}
