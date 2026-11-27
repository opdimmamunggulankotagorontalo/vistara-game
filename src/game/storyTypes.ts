export type GameMode = 'endless' | 'story';

export type StoryLocationId = 'HUB_01';

export type SpeakerId = 'TARA' | 'TIMO' | 'ANCHOR' | 'GATE' | 'MEMORY';

export interface DialogChoice {
  id: 'A' | 'B';
  label: string;
  nextLineIndex?: number;
  effect?: 'timo_gift_shards' | 'timo_guide_atrium' | 'open_memory_wall' | 'reset_story_confirm';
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
  onCompleteEffect?: 'mark_woke_up' | 'mark_timo_met' | 'open_memory_wall';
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
  | 'memory_wall'
  | 'resting_anchor'
  | 'north_gate';

export interface StoryInteractable {
  id: string;
  kind: InteractableKind;
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  label: string;
  keyHint: string;
}

export interface NpcActor {
  id: 'timo';
  name: string;
  x: number;
  y: number;
  facing: 1 | -1;
  bobPhase: number;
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
  locationName: string;
  facetShards: number;
  activeObjective: string;
  checklist: PrologChecklistItem[];
  prologComplete: boolean;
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
  npcs: NpcActor[];
  trainingTargets: TrainingTarget[];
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

