import { GameMode, StoryHudState } from './storyTypes';

export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type WeatherType = 'clear' | 'stardust' | 'aurora';

export type BiomeId = 'courtyard' | 'spire' | 'horizon' | 'unity' | 'assembly' | 'archive';

export interface TransitionState<T extends string> {
  from: T;
  to: T;
  progress: number;
}

export type WeaponMode = 'sword' | 'crystal';

export type EnemyKind =
  | 'slime'
  | 'sentinel'
  | 'bat'
  | 'wraith'
  | 'gargoyle'
  | 'arachnid'
  | 'bell'
  | 'watchling'
  | 'glimmer_moth';

export type ActionState =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'double_jump'
  | 'glide'
  | 'fall'
  | 'crouch'
  | 'crouch_walk'
  | 'dash';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type PlatformKind =
  | 'stone'
  | 'moss'
  | 'bridge'
  | 'pillar'
  | 'shrine'
  | 'spire'
  | 'archive'
  | 'moving'
  | 'crumbling'
  | 'bounce';

export interface Platform extends Rect {
  kind: PlatformKind;
  biome?: BiomeId;
  oneWay?: boolean;
  // Moving platform properties
  originX?: number;
  originY?: number;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  dx?: number;
  dy?: number;
  // Crumbling platform properties
  crumbleState?: 'solid' | 'shaking' | 'broken';
  crumbleTimer?: number;
}

export interface UpdraftZone extends Rect {
  strength: number;
}

export interface SpikedBramble {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SwingingLantern {
  id: number;
  pivotX: number;
  pivotY: number;
  length: number;
  maxAngle: number;
  speed: number;
  phase: number;
  bobX: number;
  bobY: number;
  angle: number;
}

export interface StoneTablet {
  x: number;
  y: number;
  label: string;
  keyHint: string;
}

export interface FeatherPickup {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export interface MoonlightCrystal {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export interface HeartPickup {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export interface CheckpointLantern {
  id: number;
  x: number;
  y: number;
  zoneName: string;
  biome: BiomeId;
  activated: boolean;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number; // bottom y for ground, center y for flying
  vx: number;
  vy: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  patrolMinX: number;
  patrolMaxX: number;
  baseY: number;
  phase: number;
  hitFlashTimer: number;
  telegraphTimer: number;
  chargeTimer: number;
  hopTimer: number;
  alerted?: boolean;
  alertPopTimer?: number;
  attackCooldown?: number;
  elite?: boolean;
}

export interface Projectile {
  id: number;
  kind: 'shard' | 'bolt' | 'comet' | 'vortex' | 'nova' | 'mini' | 'enemy_orb' | 'enemy_wave';
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  life: number;
  maxLife: number;
  rotation: number;
  radius: number;
  gravity?: number;
  wavePhase?: number;
  baseY?: number;
  facing?: 1 | -1;
  pierceLeft?: number;
  hitIds?: number[];
  fromEnemy?: boolean;
}

export interface CrystalBurst {
  id: number;
  x: number;
  y: number;
  facing: 1 | -1;
  kind: 'fan' | 'bloom' | 'supernova' | 'shatter';
  life: number;
  maxLife: number;
  scale: number;
}

export interface SlashArc {
  id: number;
  x: number;
  y: number;
  facing: 1 | -1;
  comboStep: 0 | 1 | 2 | 3 | 4;
  variant: 'normal' | 'dash' | 'crouch';
  life: number;
  maxLife: number;
  radiusX: number;
  radiusY: number;
}

export interface CrystalEruption {
  id: number;
  x: number;
  y: number;
  facing: 1 | -1;
  life: number;
  maxLife: number;
}

export interface HitSlashEffect {
  id: number;
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  heavy: boolean;
}

export interface CombatText {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  crouching: boolean;
  gliding: boolean;
  dashing: boolean;
  action: ActionState;

  coyoteTimer: number;
  jumpBufferTimer: number;
  dashBufferTimer: number;
  airJumpsLeft: number;
  airDashesLeft: number;
  dashTimer: number;
  dashCooldown: number;
  dashDir: 1 | -1;

  // Combat & weapon modes
  weaponMode: WeaponMode;
  attackTimer: number;
  attackDuration: number;
  attackCooldown: number;
  comboStep: 0 | 1 | 2 | 3 | 4;
  comboResetTimer: number;
  attackVariant: 'normal' | 'dash' | 'crouch';
  attackHitIds: number[];

  // Crystal Throw Energy & Cooldown
  crystalEnergy: number;
  maxCrystalEnergy: number;
  crystalOverheated: boolean;
  crystalEmptyFeedbackCd: number;

  invulnTimer: number;
  crystalTimer: number;
  hitFlashTimer: number;
  knockbackTimer: number;

  animTimer: number;
  animFrame: number;
  scaleX: number;
  scaleY: number;
  leanAngle: number;
  stepDustTimer: number;
  glideTrailTimer: number;
  afterimageTimer: number;

  spawnX: number;
  spawnY: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'dust' | 'feather' | 'spark' | 'wind' | 'ember' | 'leaf' | 'ring';
  gravity: number;
  windFactor: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  frameIndex: number;
  life: number;
  maxLife: number;
  scaleX: number;
  scaleY: number;
  leanAngle: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  action: ActionState;
  grounded: boolean;
  airJumpsLeft: number;
  airDashesLeft: number;
  dashReady: boolean;
  dashCooldownRatio: number;
  gliding: boolean;
  crouching: boolean;
  weaponMode: WeaponMode;
  comboStep: number;
  crystalEnergy: number;
  maxCrystalEnergy: number;
  crystalOverheated: boolean;
  enemiesDefeated: number;
  feathersCollected: number;
  distanceMeters: number;
  bestDistanceMeters: number;
  hearts: number;
  maxHearts: number;
  biome: BiomeId;
  biomeLabel: string;
  zoneName: string;
  weather: WeatherType;
  weatherLabel: string;
  crystalTimer: number;
  windStrength: number;
  muted: boolean;
  elapsedSeconds: number;
  spriteReady: boolean;
  mode: GameMode;
  story?: StoryHudState;
}
