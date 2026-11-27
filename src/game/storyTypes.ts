import { ScanBeamConfig } from './scanBeam';

export type GameMode = 'endless' | 'story';

export type StoryLocationId = 'HUB_01' | 'W1_R01' | 'W1_R02' | 'W1_R03';

export type SpeakerId = 'TARA' | 'TIMO' | 'PIP' | 'ANCHOR' | 'GATE' | 'MEMORY';

export type DialogEffect =
  | 'timo_gift_shards'
  | 'timo_guide_atrium'
  | 'pip_tactical_choice'
  | 'pip_brave_choice'
  | 'enter_w1_r01'
  | 'open_memory_wall'
  | 'reset_story_confirm';

export interface DialogChoice {
  id: 'A' | 'B';
  label: string;
  nextLineIndex?: number;
  effect?: DialogEffect;
}

export interface DialogLine {
  speaker: SpeakerId;
  speakerName: string;
  speakerTitle: string;
  text: string;
  choices?: DialogChoice[];
}

export interface DialogSession {
  id: string;
  lines: DialogLine[];
  lineIndex: number;
  awaitingChoice: boolean;
  onCompleteEffect?:
    | 'mark_woke_up'
    | 'mark_timo_met'
    | 'mark_w1_entry_seen'
    | 'mark_pip_met'
    | 'enter_w1_r01'
    | 'open_memory_wall';
}

export interface TrainingTarget {
  id: string;
  x: number;
  y: number;
  radius: number;
  hit: boolean;
  label: string;
  hint: string;
  pulseOffset: number;
}

export type InteractableKind =
  | 'npc_timo'
  | 'npc_pip'
  | 'memory_wall'
  | 'resting_anchor'
  | 'north_gate'
  | 'pip_lens_shard'
  | 'map_fragment'
  | 'echo_shrine'
  | 'facet_cache'
  | 'switch_plate'
  | 'door_portal'
  | 'w1_r04_gate';

export interface StoryInteractable {
  id: string;
  kind: InteractableKind;
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  label: string;
  keyHint: string;
  targetLocation?: StoryLocationId;
  targetSpawnX?: number;
  targetSpawnY?: number;
  echoId?: string;
  shardReward?: number;
  switchId?: string;
  requiresPipHealed?: boolean;
  requiresSwitchId?: string;
  lockedDuringLockdown?: boolean;
}

export interface NpcActor {
  id: 'timo' | 'pip';
  name: string;
  x: number;
  y: number;
  facing: 1 | -1;
  bobPhase: number;
  damaged?: boolean;
}

export interface SecurityShutter {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  switchId: string;
  opened: boolean;
}

export interface RegionSealEntry {
  id: string;
  chapter: string;
  name: string;
  subtitle: string;
  status: 'active_hub' | 'active_target' | 'sealed';
  summary: string;
  timoNote: string;
}

export interface MemoryEchoEntry {
  id: string;
  title: string;
  source: string;
  body: string;
  unlockedByDefault?: boolean;
}

export interface StoryProgress {
  schemaVersion: 1;
  location: StoryLocationId;
  respawnLocation: StoryLocationId;
  wokeUp: boolean;
  metTimo: boolean;
  timoChoice: 'A' | 'B' | null;
  memoryWallChecked: boolean;
  movedLeftOrRight: boolean;
  jumpedOrGlided: boolean;
  dashed: boolean;
  crystalTargetIdsHit: string[];
  anchorActivated: boolean;
  gatePreviewed: boolean;
  // Chapter 1 Sub-Area 1 (W1_R01 - W1_R03)
  enteredSpire: boolean;
  w1EntrySeen: boolean;
  metPip: boolean;
  pipChoice: 'A' | 'B' | null;
  gotPipShard: boolean;
  pipHealed: boolean;
  w1R03AnchorActivated: boolean;
  w1R04Previewed: boolean;
  w1SwitchesFlipped: string[];
  w1ShardsCollected: string[];
  mapFragmentsFound: string[];
  lockdownsTriggered: number;
  facetShards: number;
  echoesUnlocked: string[];
  savedAtIso: string | null;
}

export interface PrologChecklistItem {
  id: string;
  label: string;
  done: boolean;
  detail?: string;
}

export interface StoryHudState {
  mode: GameMode;
  location: StoryLocationId;
  locationName: string;
  facetShards: number;
  activeObjective: string;
  checklist: PrologChecklistItem[];
  prologComplete: boolean;
  pipCompanionActive: boolean;
  stealthExposure: number; // 0..1
  lockdownRemaining: number; // seconds
  hasScanBeamsInRoom: boolean;
  nearbyPrompt: {
    id: string;
    kind: InteractableKind;
    label: string;
  } | null;
  activeDialog: DialogSession | null;
  memoryWallOpen: boolean;
  hasSavedStory: boolean;
  progress: StoryProgress;
}

export interface StoryRenderContext {
  active: boolean;
  location: StoryLocationId;
  npcs: NpcActor[];
  trainingTargets: TrainingTarget[];
  scanBeams: ScanBeamConfig[];
  shutters: SecurityShutter[];
  interactables: StoryInteractable[];
  collectedIds: string[];
  flippedSwitches: string[];
  pipCompanion: {
    active: boolean;
    x: number;
    y: number;
  };
  lockdownTimer: number;
  stealthExposure: number;
  memoryWallX: number;
  memoryWallY: number;
  memoryWallChecked: boolean;
  restingAnchorX: number;
  restingAnchorY: number;
  anchorActivated: boolean;
  northGateX: number;
  northGateY: number;
  prologReadyForGate: boolean;
  nearbyPrompt: {
    x: number;
    y: number;
    label: string;
    keyHint: string;
  } | null;
}
