import { SoundEngine } from './audio';
import {
  HUB_MAX_X,
  HUB_SPAWN_X,
  HUB_SPAWN_Y,
} from './hubLevel';
import {
  BIOME_LABELS,
  createSanctuaryLevel,
  ensureChunksAhead,
  getBiomeForChunk,
  pruneChunksBehind,
  SanctuaryLevel,
  START_SPAWN_X,
  START_SPAWN_Y,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WORLD_HEIGHT,
} from './level';
import { PixelRenderer, RENDER_SCALE } from './renderer';
import {
  isPlayerExposedToScanBeams,
  OcclusionBox,
  ScanBeamConfig,
  stepStealthDetection,
} from './scanBeam';
import { createStoryRoomWorld } from './spireLevels';
import {
  buildEchoShrineDialog,
  buildLensShardPickupDialog,
  buildLockedGuardhouseDoorDialog,
  buildLockedShutterDialog,
  buildMapFragmentDialog,
  buildNorthGateDialog,
  buildPipFollowUpDialog,
  buildPipIntroDialog,
  buildRestingAnchorDialog,
  buildTimoFollowUpDialog,
  buildTimoIntroDialog,
  buildW1EntryDialog,
  buildW1R04GateDialog,
  buildWakeUpDialog,
} from './storyData';
import {
  activateGuardhouseAnchor,
  applyPipChoice,
  applyTimoChoice,
  collectMapFragment,
  collectPipLensShard,
  collectSpireShard,
  createInitialStoryProgress,
  flipSecuritySwitch,
  getActiveObjectiveText,
  getPrologChecklist,
  getPrologMissingSteps,
  getStoryLocationName,
  healPipWithLensShard,
  isPrologReadyForGate,
  markMemoryWallChecked,
  markTrainingTargetHit,
  parseStorySave,
  serializeStorySave,
  STORY_SAVE_KEY,
  unlockEcho,
} from './storyState';
import {
  DialogChoice,
  DialogLine,
  DialogSession,
  GameMode,
  NpcActor,
  SecurityShutter,
  StoryInteractable,
  StoryLocationId,
  StoryProgress,
  StoryRenderContext,
  TrainingTarget,
} from './storyTypes';
import {
  ANIMATION_FPS,
  ANIMATION_MAP,
  ExtractedSprites,
  getImmediateFallbackSprites,
  loadTaraSprites,
} from './spriteSheet';
import {
  ActionState,
  Afterimage,
  BiomeId,
  CombatText,
  CrystalBurst,
  CrystalEruption,
  Enemy,
  GamePhase,
  HitSlashEffect,
  HudSnapshot,
  Particle,
  PlayerState,
  Projectile,
  SlashArc,
  TransitionState,
  WeatherType,
} from './types';

const STAND_W = 14;
const STAND_H = 28;
const CROUCH_W = 16;
const CROUCH_H = 16;

const MAX_RUN_SPEED = 132;
const CROUCH_WALK_SPEED = 60;
const GLIDE_HORIZ_SPEED = 142;
const GROUND_ACCEL = 1120;
const GROUND_DECEL = 1320;
const AIR_ACCEL = 780;
const AIR_DECEL = 400;

const GRAVITY = 770;
const MAX_FALL_SPEED = 320;
const GLIDE_MAX_FALL = 46;
const JUMP_VEL = -270;
const DOUBLE_JUMP_VEL = -256;
const JUMP_CUT_MULTIPLIER = 0.48;

const COYOTE_TIME = 0.105;
const JUMP_BUFFER_TIME = 0.115;
const DASH_BUFFER_TIME = 0.1;

const DASH_SPEED = 325;
const DASH_DURATION = 0.155;
const DASH_COOLDOWN = 0.42;

const MAX_HEARTS = 5;
const CRYSTAL_DURATION = 6.5;
const MAX_CRYSTAL_ENERGY = 100;
const CRYSTAL_SKILL_COSTS = [14, 18, 22, 24, 30];
const MAX_PARTICLES = 1500;
const BEST_DISTANCE_STORAGE_KEY = 'tara_endless_best_distance';

const WEATHER_ORDER: WeatherType[] = ['clear', 'stardust', 'aurora'];
const WEATHER_LABELS: Record<WeatherType, string> = {
  clear: 'Senja Cerah',
  stardust: 'Hujan Bintang',
  aurora: 'Angin Aurora',
};

export interface VirtualInputState {
  left: boolean;
  right: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  dashJustPressed: boolean;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new PixelRenderer();
  private audio = new SoundEngine();

  private sprites: ExtractedSprites = getImmediateFallbackSprites();
  private level: SanctuaryLevel = createSanctuaryLevel();
  private player: PlayerState;

  private phase: GamePhase = 'TITLE_MENU';
  private elapsedSeconds = 0;
  private worldTime = 0;
  private windStrength = 12;
  private weather: WeatherType = 'clear';
  private activeBiome: BiomeId = 'courtyard';
  private weatherTransition: TransitionState<WeatherType> = {
    from: 'clear',
    to: 'clear',
    progress: 1,
  };
  private biomeTransition: TransitionState<BiomeId> = {
    from: 'courtyard',
    to: 'courtyard',
    progress: 1,
  };
  private camX = 0;
  private camY = 128;
  private camZoom = 1.16;
  private targetCamZoom = 1.16;
  private timeScale = 1;
  private slowMoTimer = 0;
  private shakeTimer = 0;
  private shakeMagnitude = 0;
  private hitstopTimer = 0;
  private impactFlashTimer = 0;
  private activeZoneName = 'Taman Cahaya Bulan';
  private reducedMotion = false;
  private reducedMotionMedia: MediaQueryList | null = null;

  private feathersCollected = 0;
  private enemiesDefeated = 0;
  private maxXReached = START_SPAWN_X;
  private bestDistanceMeters = 0;
  private hearts = MAX_HEARTS;

  private particles: Particle[] = [];
  private afterimages: Afterimage[] = [];
  private projectiles: Projectile[] = [];
  private slashArcs: SlashArc[] = [];
  private eruptions: CrystalEruption[] = [];
  private crystalBursts: CrystalBurst[] = [];
  private hitSlashes: HitSlashEffect[] = [];
  private combatTexts: CombatText[] = [];
  private eruptionPending = false;
  private crystalComboPending = false;
  private nextCombatId = 1;
  private ambientSpawnTimer = 0;
  private hazardParticleTimer = 0;

  private heldKeys = new Set<string>();
  private jumpJustPressed = false;
  private jumpJustReleased = false;
  private dashJustPressed = false;
  private attackJustPressed = false;
  private mouseAttackHeld = false;
  private virtualAttackHeld = false;

  private virtualInput: VirtualInputState = {
    left: false,
    right: false,
    down: false,
    jumpHeld: false,
    jumpJustPressed: false,
    dashJustPressed: false,
  };

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private hudEmitTimer = 0;
  private lastHudKey = '';
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  // Story Mode (HUB_01 Prolog + Chapter 1 Spire Rooms) State
  private mode: GameMode = 'endless';
  private storyProgress: StoryProgress = createInitialStoryProgress();
  private hasSavedStory = false;
  private storyRoomMaxX = HUB_MAX_X;
  private hubNpcs: NpcActor[] = [];
  private hubInteractables: StoryInteractable[] = [];
  private hubTargets: TrainingTarget[] = [];
  private storyScanBeams: ScanBeamConfig[] = [];
  private storyShutters: SecurityShutter[] = [];
  private stealthExposure = 0;
  private lockdownTimer = 0;
  private lastScanWarnBeep = 0;
  private pipCompanionX = HUB_SPAWN_X;
  private pipCompanionY = HUB_SPAWN_Y - 26;
  private activeDialog: DialogSession | null = null;
  private memoryWallOpen = false;
  private swordTargetHintCd = 0;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    this.canvas.width = VIEW_WIDTH * RENDER_SCALE;
    this.canvas.height = VIEW_HEIGHT * RENDER_SCALE;
    this.ctx = canvas.getContext('2d')!;
    this.onHudUpdate = onHudUpdate;

    if (typeof window !== 'undefined') {
      if (window.matchMedia) {
        this.reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.reducedMotion = this.reducedMotionMedia.matches;
      }
      try {
        const saved = Number(window.localStorage.getItem(BEST_DISTANCE_STORAGE_KEY) || '0');
        if (Number.isFinite(saved) && saved > 0) {
          this.bestDistanceMeters = Math.floor(saved);
        }
        const savedStory = parseStorySave(window.localStorage.getItem(STORY_SAVE_KEY));
        if (savedStory) {
          this.storyProgress = savedStory;
          this.hasSavedStory = true;
        }
      } catch {
        // Ignore storage errors
      }
    }

    this.player = this.createInitialPlayer();

    void loadTaraSprites().then((loaded) => {
      this.sprites = loaded;
      this.emitHud(true);
    });

    this.bindEvents();
    this.emitHud(true);
  }

  private createInitialPlayer(): PlayerState {
    return {
      x: START_SPAWN_X,
      y: START_SPAWN_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: true,
      crouching: false,
      gliding: false,
      dashing: false,
      action: 'idle',
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      dashBufferTimer: 0,
      airJumpsLeft: 1,
      airDashesLeft: 1,
      dashTimer: 0,
      dashCooldown: 0,
      dashDir: 1,
      weaponMode: 'sword',
      attackTimer: 0,
      attackDuration: 0,
      attackCooldown: 0,
      comboStep: 0,
      comboResetTimer: 0,
      attackVariant: 'normal',
      attackHitIds: [],
      crystalEnergy: MAX_CRYSTAL_ENERGY,
      maxCrystalEnergy: MAX_CRYSTAL_ENERGY,
      crystalOverheated: false,
      crystalEmptyFeedbackCd: 0,
      invulnTimer: 0,
      crystalTimer: 0,
      hitFlashTimer: 0,
      knockbackTimer: 0,
      animTimer: 0,
      animFrame: 0,
      scaleX: 1,
      scaleY: 1,
      leanAngle: 0,
      stepDustTimer: 0,
      glideTrailTimer: 0,
      afterimageTimer: 0,
      spawnX: START_SPAWN_X,
      spawnY: START_SPAWN_Y,
    };
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
      e.preventDefault();
    }

    this.audio.unlock();

    if (!e.repeat) {
      if (code === 'Escape') {
        if (this.memoryWallOpen) {
          this.closeMemoryWall();
          return;
        }
        if (this.activeDialog && !this.activeDialog.awaitingChoice) {
          this.activeDialog = null;
          this.emitHud(true);
          return;
        }
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (this.phase === 'PLAYING' && !this.memoryWallOpen && !this.activeDialog) {
          this.setPhase('PAUSED');
        } else if (this.phase === 'PAUSED') {
          this.setPhase('PLAYING');
        }
        return;
      }

      if (code === 'KeyM') {
        this.toggleMute();
        return;
      }

      if (this.phase === 'TITLE_MENU' && (code === 'Enter' || code === 'Space')) {
        const activeEl = document.activeElement;
        if (!activeEl || activeEl === document.body) {
          this.startStoryMode(this.hasSavedStory);
        }
        return;
      }

      if (this.phase === 'GAME_OVER' && (code === 'Enter' || code === 'Space')) {
        this.restartGame();
        return;
      }

      if (this.phase === 'PLAYING') {
        if (this.memoryWallOpen) {
          if (code === 'KeyE' || code === 'Enter' || code === 'Space') {
            this.closeMemoryWall();
          }
          return;
        }

        if (this.activeDialog) {
          if (this.activeDialog.awaitingChoice) {
            if (code === 'Digit1' || code === 'KeyA') {
              this.selectDialogChoice('A');
            } else if (code === 'Digit2' || code === 'KeyB') {
              this.selectDialogChoice('B');
            }
          } else if (code === 'KeyE' || code === 'Space' || code === 'Enter') {
            this.advanceDialog();
          }
          return;
        }

        if (this.mode === 'story' && code === 'KeyE') {
          if (this.interact()) {
            return;
          }
        }

        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          this.jumpJustPressed = true;
        }
        if (
          code === 'ShiftLeft' ||
          code === 'ShiftRight' ||
          code === 'KeyJ' ||
          code === 'KeyK' ||
          code === 'KeyX'
        ) {
          this.dashJustPressed = true;
        }
        if (code === 'KeyF' || code === 'KeyZ') {
          this.attackJustPressed = true;
        }
        if (code === 'KeyQ' || code === 'Tab') {
          this.switchWeaponMode();
        }
        if (code === 'KeyR') {
          this.respawnAtCheckpoint(false);
        }
      }
    }

    this.heldKeys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    const code = e.code;
    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
      this.jumpJustReleased = true;
    }
    this.heldKeys.delete(code);
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (this.phase !== 'PLAYING') return;
    this.audio.unlock();
    if (e.button === 0) {
      this.attackJustPressed = true;
      this.mouseAttackHeld = true;
    } else if (e.button === 2) {
      e.preventDefault();
      this.switchWeaponMode();
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      this.mouseAttackHeld = false;
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private clearHeldInputs = (): void => {
    this.heldKeys.clear();
    this.mouseAttackHeld = false;
    this.virtualAttackHeld = false;
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.down = false;
    this.virtualInput.jumpHeld = false;
    this.audio.stopGlideHum();
  };

  private handleBlur = (): void => {
    this.clearHeldInputs();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearHeldInputs();
    } else {
      this.lastTimestamp = performance.now();
    }
  };

  private handleReducedMotionChange = (e: MediaQueryListEvent): void => {
    this.reducedMotion = e.matches;
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.reducedMotionMedia?.addEventListener('change', this.handleReducedMotionChange);
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.audio.stopGlideHum();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.reducedMotionMedia?.removeEventListener('change', this.handleReducedMotionChange);
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.draw();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public startGame(): void {
    this.startEndlessMode();
  }

  private getBaseCamZoom(): number {
    return this.mode === 'story' ? 1.32 : 1.16;
  }

  public startEndlessMode(): void {
    this.audio.unlock();
    this.audio.stopGlideHum();
    this.mode = 'endless';
    this.activeDialog = null;
    this.memoryWallOpen = false;
    this.storyRoomMaxX = HUB_MAX_X;
    this.hubNpcs = [];
    this.hubInteractables = [];
    this.hubTargets = [];
    this.storyScanBeams = [];
    this.storyShutters = [];
    this.stealthExposure = 0;
    this.lockdownTimer = 0;
    this.level = createSanctuaryLevel();
    this.player = this.createInitialPlayer();
    this.resetTransientRunState();
    this.activeZoneName = 'Taman Cahaya Bulan';
    this.snapCameraToPlayer();
    this.setPhase('PLAYING');
  }

  private loadStoryRoom(
    location: StoryLocationId,
    spawnX?: number,
    spawnY?: number,
    openEntryDialog = false
  ): void {
    const room = createStoryRoomWorld(location, this.storyProgress);
    this.level = room.level;
    this.hubNpcs = room.npcs;
    this.hubInteractables = room.interactables;
    this.hubTargets = room.trainingTargets;
    this.storyScanBeams = room.scanBeams;
    this.storyShutters = room.shutters;
    this.storyRoomMaxX = room.maxX;

    this.particles = [];
    this.afterimages = [];
    this.projectiles = [];
    this.slashArcs = [];
    this.eruptions = [];
    this.crystalBursts = [];
    this.hitSlashes = [];
    this.combatTexts = [];
    this.eruptionPending = false;
    this.crystalComboPending = false;
    this.stealthExposure = 0;
    this.lockdownTimer = 0;
    this.lastScanWarnBeep = 0;

    const sx = spawnX ?? room.defaultSpawnX;
    const sy = spawnY ?? room.defaultSpawnY;
    this.player.x = sx;
    this.player.y = sy;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dashing = false;
    this.player.gliding = false;
    this.player.crouching = false;
    this.player.attackTimer = 0;
    this.player.airJumpsLeft = 1;
    this.player.airDashesLeft = 1;
    this.player.spawnX = sx;
    this.player.spawnY = sy;

    this.pipCompanionX = sx - this.player.facing * 18;
    this.pipCompanionY = sy - 28;

    this.storyProgress = {
      ...this.storyProgress,
      location,
      enteredSpire: this.storyProgress.enteredSpire || location !== 'HUB_01',
    };
    this.saveStoryProgress();
    this.activeZoneName = getStoryLocationName(location);
    this.setBiomeSmooth(room.biome);
    this.setWeatherSmooth(
      location === 'HUB_01' && isPrologReadyForGate(this.storyProgress) ? 'stardust' : 'clear'
    );
    this.snapCameraToPlayer();
    this.emitHud(true);

    if (openEntryDialog && location === 'W1_R01' && !this.storyProgress.w1EntrySeen) {
      this.openDialog('w1_entry', buildW1EntryDialog(), 'mark_w1_entry_seen');
    }
  }

  public startStoryMode(continueExisting = true): void {
    this.audio.unlock();
    this.audio.stopGlideHum();
    this.mode = 'story';
    this.activeDialog = null;
    this.memoryWallOpen = false;

    if (!continueExisting) {
      this.storyProgress = createInitialStoryProgress();
      this.saveStoryProgress();
    } else {
      try {
        const saved = parseStorySave(window.localStorage.getItem(STORY_SAVE_KEY));
        if (saved) {
          this.storyProgress = saved;
          this.hasSavedStory = true;
        }
      } catch {
        // Ignore storage read errors
      }
    }

    this.player = this.createInitialPlayer();
    this.resetTransientRunState();

    const startLoc = continueExisting ? this.storyProgress.location : 'HUB_01';
    const anchorSpawnX =
      startLoc === 'W1_R03' && this.storyProgress.w1R03AnchorActivated
        ? 348
        : startLoc === 'HUB_01' && this.storyProgress.anchorActivated
          ? 164
          : undefined;
    this.loadStoryRoom(startLoc, anchorSpawnX, 304, false);
    this.setPhase('PLAYING');

    if (!this.storyProgress.wokeUp && startLoc === 'HUB_01') {
      this.openDialog('wakeup', buildWakeUpDialog(), 'mark_woke_up');
    }
  }

  public returnToTitle(): void {
    this.audio.stopGlideHum();
    this.mode = 'endless';
    this.activeDialog = null;
    this.memoryWallOpen = false;
    this.storyRoomMaxX = HUB_MAX_X;
    this.hubNpcs = [];
    this.hubInteractables = [];
    this.hubTargets = [];
    this.storyScanBeams = [];
    this.storyShutters = [];
    this.stealthExposure = 0;
    this.lockdownTimer = 0;
    this.level = createSanctuaryLevel();
    this.player = this.createInitialPlayer();
    this.resetTransientRunState();
    this.snapCameraToPlayer();
    this.setPhase('TITLE_MENU');
  }

  private resetTransientRunState(): void {
    this.particles = [];
    this.afterimages = [];
    this.projectiles = [];
    this.slashArcs = [];
    this.eruptions = [];
    this.crystalBursts = [];
    this.hitSlashes = [];
    this.combatTexts = [];
    this.eruptionPending = false;
    this.crystalComboPending = false;
    this.impactFlashTimer = 0;
    this.timeScale = 1;
    this.slowMoTimer = 0;
    this.stealthExposure = 0;
    this.lockdownTimer = 0;
    this.lastScanWarnBeep = 0;
    const baseZoom = this.getBaseCamZoom();
    this.camZoom = baseZoom;
    this.targetCamZoom = baseZoom;
    this.mouseAttackHeld = false;
    this.virtualAttackHeld = false;
    this.elapsedSeconds = 0;
    this.feathersCollected = 0;
    this.enemiesDefeated = 0;
    this.maxXReached = START_SPAWN_X;
    this.hearts = MAX_HEARTS;
    this.weather = 'clear';
    this.activeBiome = 'courtyard';
    this.weatherTransition = { from: 'clear', to: 'clear', progress: 1 };
    this.biomeTransition = { from: 'courtyard', to: 'courtyard', progress: 1 };
  }

  public restartGame(): void {
    if (this.mode === 'story') {
      this.startStoryMode(true);
    } else {
      this.startEndlessMode();
    }
  }

  public setPhase(next: GamePhase): void {
    this.phase = next;
    if (next !== 'PLAYING') {
      this.clearHeldInputs();
    }
    this.emitHud(true);
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    this.emitHud(true);
    return muted;
  }

  public triggerAttack(): void {
    if (this.phase !== 'PLAYING') return;
    this.audio.unlock();
    this.attackJustPressed = true;
  }

  public setAttackHeld(held: boolean): void {
    if (held) {
      if (this.phase !== 'PLAYING') return;
      this.audio.unlock();
      this.attackJustPressed = true;
    }
    this.virtualAttackHeld = held;
  }

  public switchWeaponMode(): void {
    if (this.phase !== 'PLAYING') return;
    this.audio.unlock();
    const p = this.player;
    p.weaponMode = p.weaponMode === 'sword' ? 'crystal' : 'sword';
    p.comboStep = 0;
    p.comboResetTimer = 0;
    this.audio.playWeaponSwitch();
    const ringColor = p.weaponMode === 'sword' ? '#c084fc' : '#f0abfc';
    this.spawnBurst(p.x, p.y - 14, 14, ringColor, 'spark');
    this.spawnRing(p.x, p.y - 14, '#fae8ff');
    this.emitHud(true);
  }

  public setVirtualInput(patch: Partial<VirtualInputState>): void {
    this.audio.unlock();
    if (patch.jumpJustPressed) this.jumpJustPressed = true;
    if (patch.dashJustPressed) this.dashJustPressed = true;
    if (patch.jumpHeld === false && this.virtualInput.jumpHeld) {
      this.jumpJustReleased = true;
    }
    Object.assign(this.virtualInput, patch);
  }

  private getDistanceMeters(): number {
    return Math.max(0, Math.floor((this.maxXReached - START_SPAWN_X) / 18));
  }

  private saveBestDistance(meters: number): void {
    if (meters > this.bestDistanceMeters) {
      this.bestDistanceMeters = meters;
      try {
        window.localStorage.setItem(BEST_DISTANCE_STORAGE_KEY, String(meters));
      } catch {
        // Ignore storage errors
      }
    }
  }

  private handleStoryZeroHearts(): void {
    const respawnLoc = this.storyProgress.respawnLocation;
    const rx = respawnLoc === 'W1_R03' ? 348 : this.storyProgress.anchorActivated ? 164 : HUB_SPAWN_X;
    this.hearts = MAX_HEARTS;
    this.player.crystalEnergy = MAX_CRYSTAL_ENERGY;
    this.player.crystalOverheated = false;
    this.player.invulnTimer = 1.25;
    this.loadStoryRoom(respawnLoc, rx, 304, false);
    this.audio.playRespawn();
    this.spawnBurst(rx, 290, 24, '#c9a84c', 'spark');
    this.spawnCombatText(rx, 268, 'PULIH DI BATU SIMPAN', '#fde68a', 1.05);
    this.emitHud(true);
  }

  private respawnAtCheckpoint(loseHeart: boolean): void {
    if (loseHeart) {
      this.hearts = Math.max(0, this.hearts - 1);
      if (this.hearts <= 0) {
        if (this.mode === 'story') {
          this.handleStoryZeroHearts();
          return;
        }
        this.saveBestDistance(this.getDistanceMeters());
        this.audio.playHurt();
        this.setPhase('GAME_OVER');
        return;
      }
    }

    const p = this.player;
    p.x = p.spawnX;
    p.y = p.spawnY;
    p.vx = 0;
    p.vy = 0;
    p.dashing = false;
    p.gliding = false;
    p.crouching = false;
    p.attackTimer = 0;
    p.airJumpsLeft = 1;
    p.airDashesLeft = 1;
    p.invulnTimer = 1.0;
    this.audio.stopGlideHum();
    this.audio.playRespawn();
    this.spawnBurst(p.x, p.y - 12, 22, '#c4b5fd', 'feather');
    this.spawnRing(p.x, p.y - 12, '#e9d5ff');
    this.emitHud(true);
  }

  private damagePlayer(sourceX: number): void {
    const p = this.player;
    if (p.crystalTimer > 0) {
      this.spawnBurst(p.x, p.y - 12, 8, '#67e8f9', 'spark');
      return;
    }
    if (p.invulnTimer > 0) return;

    this.hearts = Math.max(0, this.hearts - 1);
    p.invulnTimer = 1.05;
    p.hitFlashTimer = 0.16;
    p.knockbackTimer = 0.22;
    p.dashing = false;
    p.gliding = false;
    p.attackTimer = 0;
    this.audio.stopGlideHum();
    this.audio.playHurt();

    const away = p.x >= sourceX ? 1 : -1;
    p.vx = away * 102;
    p.vy = -142;
    p.scaleX = 1.26;
    p.scaleY = 0.76;

    this.hitstopTimer = 0.055;
    this.triggerShake(3.2, 0.16);
    this.spawnBurst(p.x, p.y - 14, 28, '#fb7185', 'spark');
    this.spawnBurst(p.x, p.y - 14, 12, '#fde68a', 'feather');
    this.spawnRing(p.x, p.y - 14, '#fb7185');

    if (this.hearts <= 0) {
      if (this.mode === 'story') {
        this.handleStoryZeroHearts();
      } else {
        this.saveBestDistance(this.getDistanceMeters());
        this.setPhase('GAME_OVER');
      }
    } else {
      this.emitHud(true);
    }
  }

  private setWeatherSmooth(next: WeatherType): void {
    if (next !== this.weatherTransition.to) {
      this.weatherTransition = {
        from: this.weatherTransition.progress > 0.5 ? this.weatherTransition.to : this.weatherTransition.from,
        to: next,
        progress: 0,
      };
    }
    this.weather = next;
  }

  private setBiomeSmooth(next: BiomeId): void {
    if (next !== this.biomeTransition.to) {
      this.biomeTransition = {
        from: this.biomeTransition.progress > 0.5 ? this.biomeTransition.to : this.biomeTransition.from,
        to: next,
        progress: 0,
      };
    }
    this.activeBiome = next;
  }

  private updateWeather(dt: number): void {
    if (this.phase === 'TITLE_MENU') {
      const idx = Math.floor(this.worldTime / 26) % WEATHER_ORDER.length;
      this.setWeatherSmooth(WEATHER_ORDER[idx]);
      const bIdx = Math.floor(this.worldTime / 26);
      this.setBiomeSmooth(getBiomeForChunk(bIdx * 5));
    } else if (this.mode === 'story') {
      if (this.storyProgress.location === 'HUB_01') {
        this.setBiomeSmooth('courtyard');
        this.setWeatherSmooth(isPrologReadyForGate(this.storyProgress) ? 'stardust' : 'clear');
      } else {
        this.setBiomeSmooth('spire');
        this.setWeatherSmooth('clear');
      }
    } else {
      const dist = this.getDistanceMeters();
      const stage = Math.floor(dist / 160) % WEATHER_ORDER.length;
      this.setWeatherSmooth(WEATHER_ORDER[stage]);
    }

    if (this.weatherTransition.progress < 1) {
      this.weatherTransition.progress = Math.min(1, this.weatherTransition.progress + dt / 4.2);
    }
    if (this.biomeTransition.progress < 1) {
      this.biomeTransition.progress = Math.min(1, this.biomeTransition.progress + dt / 3.8);
    }
  }

  private update(dt: number): void {
    this.worldTime += dt;
    this.updateWeather(dt);

    const wt = this.weatherTransition.progress;
    const auroraFactor =
      (this.weatherTransition.from === 'aurora' ? 1 - wt : 0) +
      (this.weatherTransition.to === 'aurora' ? wt : 0);
    const weatherWindBoost = auroraFactor * 10;
    this.windStrength =
      Math.sin(this.worldTime * 0.45) * 18 +
      Math.cos(this.worldTime * 1.15) * 10 +
      6 +
      weatherWindBoost;

    this.stepSwingingLanterns();

    if (this.phase === 'TITLE_MENU') {
      this.camX += 36 * dt;
      this.camY = 98 + Math.cos(this.worldTime * 0.2) * 8;
      ensureChunksAhead(this.level, this.camX + VIEW_WIDTH + 900);
      pruneChunksBehind(this.level, this.camX - 700);
      this.stepPlatforms(dt);
      this.stepEnemies(dt);
      this.stepAmbientParticles(dt);
      this.stepParticles(dt);
      this.player.action = 'idle';
      this.player.animTimer += dt * ANIMATION_FPS.idle;
      this.player.animFrame = Math.floor(this.player.animTimer);
      this.jumpJustPressed = false;
      this.jumpJustReleased = false;
      this.dashJustPressed = false;
      this.attackJustPressed = false;
      return;
    }

    if (this.phase === 'PAUSED' || this.phase === 'GAME_OVER') {
      this.jumpJustPressed = false;
      this.jumpJustReleased = false;
      this.dashJustPressed = false;
      this.attackJustPressed = false;
      return;
    }

    this.elapsedSeconds += dt;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    if (this.slowMoTimer > 0) {
      this.slowMoTimer -= dt;
      if (this.slowMoTimer <= 0) {
        this.timeScale = 1;
        this.targetCamZoom = this.getBaseCamZoom();
      }
    } else {
      this.timeScale += (1 - this.timeScale) * Math.min(1, dt * 12);
      this.targetCamZoom = this.getBaseCamZoom();
    }

    this.camZoom += (this.targetCamZoom - this.camZoom) * Math.min(1, dt * 14);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.impactFlashTimer > 0) {
      this.impactFlashTimer = Math.max(0, this.impactFlashTimer - dt);
    }

    const simDt = dt * this.timeScale;
    const prevPlayerY = this.player.y;
    this.stepPlatforms(simDt);
    if (!this.activeDialog && !this.memoryWallOpen) {
      this.stepPlayer(simDt);
    } else {
      // Keep Tara smoothly grounded & breathing during dialog / Memory Wall
      this.player.vx *= 0.72;
      this.player.gliding = false;
      this.player.dashing = false;
      this.player.action = 'idle';
      this.player.animTimer += dt * ANIMATION_FPS.idle;
      this.player.animFrame = Math.floor(this.player.animTimer);
      this.audio.stopGlideHum();
    }
    this.stepEnemies(simDt);
    this.stepProjectiles(simDt);
    this.stepSlashArcs(simDt);
    this.stepEruptions(simDt);
    this.stepCrystalBursts(simDt);
    this.stepHitSlashes(simDt);
    this.stepCombatTexts(dt);
    if (this.mode === 'story') {
      if (!this.activeDialog && !this.memoryWallOpen) {
        this.stepScanBeams(simDt);
      }
      if (this.storyProgress.pipHealed && this.storyProgress.location !== 'HUB_01') {
        const targetPx = this.player.x - this.player.facing * 20;
        const targetPy =
          this.player.y - (this.player.crouching ? 18 : 28) + Math.sin(this.worldTime * 3.8) * 3;
        const follow = 1 - Math.exp(-7 * dt);
        this.pipCompanionX += (targetPx - this.pipCompanionX) * follow;
        this.pipCompanionY += (targetPy - this.pipCompanionY) * follow;
      }
    }
    if (!this.activeDialog && !this.memoryWallOpen) {
      this.stepInteractions(prevPlayerY);
    }
    this.stepAmbientParticles(simDt);
    this.stepParticles(simDt);
    this.stepAfterimages(simDt);
    this.updateCamera(dt);

    if (this.mode === 'endless') {
      ensureChunksAhead(this.level, this.camX + VIEW_WIDTH + 900);
      const safePruneX = Math.min(this.camX - 750, this.player.spawnX - 240);
      pruneChunksBehind(this.level, safePruneX);
    }

    this.jumpJustPressed = false;
    this.jumpJustReleased = false;
    this.dashJustPressed = false;
    this.attackJustPressed = false;

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.06) {
      this.hudEmitTimer = 0;
      this.emitHud(false);
    }
  }

  private stepSwingingLanterns(): void {
    const windBias = this.windStrength * 0.004;
    for (const sl of this.level.swingingLanterns) {
      sl.angle = sl.maxAngle * Math.sin(this.worldTime * sl.speed + sl.phase) + windBias;
      sl.bobX = sl.pivotX + Math.sin(sl.angle) * sl.length;
      sl.bobY = sl.pivotY + Math.cos(sl.angle) * sl.length;
    }
  }

  private stepAmbientParticles(dt: number): void {
    const wt = this.weatherTransition.progress;
    const stardustChance =
      (this.weatherTransition.from === 'stardust' ? 1 - wt : 0) +
      (this.weatherTransition.to === 'stardust' ? wt : 0);
    const auroraChance =
      (this.weatherTransition.from === 'aurora' ? 1 - wt : 0) +
      (this.weatherTransition.to === 'aurora' ? wt : 0);

    this.ambientSpawnTimer -= dt;
    if (this.ambientSpawnTimer <= 0) {
      this.ambientSpawnTimer = 0.045 - stardustChance * 0.02;
      const isStardustParticle = Math.random() < stardustChance;
      const sx = this.camX + Math.random() * (VIEW_WIDTH + 80) - 40;
      const sy = isStardustParticle
        ? this.camY - 10
        : this.camY + Math.random() * VIEW_HEIGHT;

      if (isStardustParticle) {
        this.pushParticle({
          x: sx,
          y: sy,
          vx: -28 + this.windStrength * 0.4,
          vy: 76 + Math.random() * 48,
          life: 1.8,
          maxLife: 1.8,
          size: Math.random() > 0.5 ? 2 : 1,
          color: Math.random() > 0.4 ? '#fde68a' : '#e9d5ff',
          kind: 'spark',
          gravity: 12,
          windFactor: 0.4,
        });
      } else {
        const isAuroraLeaf = Math.random() < auroraChance;
        this.pushParticle({
          x: sx,
          y: sy,
          vx: this.windStrength * (0.9 + Math.random() * 0.6),
          vy: 6 + Math.random() * 14,
          life: 1.4 + Math.random() * 0.8,
          maxLife: 2.2,
          size: 2,
          color: isAuroraLeaf
            ? Math.random() > 0.5
              ? '#6ee7b7'
              : '#a78bfa'
            : Math.random() > 0.45
            ? '#c4b5fd'
            : '#a78bfa',
          kind: 'leaf',
          gravity: 4,
          windFactor: 1.2,
        });
      }
    }

    this.hazardParticleTimer -= dt;
    if (this.hazardParticleTimer <= 0) {
      this.hazardParticleTimer = 0.055;
      for (const sl of this.level.swingingLanterns) {
        if (sl.bobX < this.camX - 30 || sl.bobX > this.camX + VIEW_WIDTH + 30) continue;
        this.pushParticle({
          x: sl.bobX + (Math.random() * 8 - 4),
          y: sl.bobY + (Math.random() * 6 - 3),
          vx: this.windStrength * 0.4 + (Math.random() * 18 - 9),
          vy: -20 - Math.random() * 24,
          life: 0.48,
          maxLife: 0.48,
          size: Math.random() > 0.5 ? 2 : 1,
          color: Math.random() > 0.4 ? '#fb923c' : '#fde047',
          kind: 'ember',
          gravity: -18,
          windFactor: 0.9,
        });
      }
      for (const b of this.level.brambles) {
        if (b.x + b.w < this.camX - 20 || b.x > this.camX + VIEW_WIDTH + 20) continue;
        if (Math.random() > 0.5) continue;
        this.pushParticle({
          x: b.x + Math.random() * b.w,
          y: b.y - 6,
          vx: this.windStrength * 0.35 + (Math.random() * 12 - 6),
          vy: -10 - Math.random() * 12,
          life: 0.55,
          maxLife: 0.55,
          size: 1,
          color: '#fb7185',
          kind: 'spark',
          gravity: 8,
          windFactor: 0.7,
        });
      }
      for (const u of this.level.updrafts) {
        if (u.x + u.w < this.camX - 20 || u.x > this.camX + VIEW_WIDTH + 20) continue;
        this.pushParticle({
          x: u.x + Math.random() * u.w,
          y: u.y + u.h - 14,
          vx: this.windStrength * 0.3 + Math.sin(this.worldTime * 4) * 14,
          vy: -135 - Math.random() * 45,
          life: 0.75,
          maxLife: 0.75,
          size: 2,
          color: Math.random() > 0.5 ? '#bae6fd' : '#e9d5ff',
          kind: 'wind',
          gravity: -25,
          windFactor: 0.4,
        });
      }
    }
  }

  private isLeftHeld(): boolean {
    return this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft') || this.virtualInput.left;
  }

  private isRightHeld(): boolean {
    return this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight') || this.virtualInput.right;
  }

  private isDownHeld(): boolean {
    return this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown') || this.virtualInput.down;
  }

  private isJumpHeld(): boolean {
    return (
      this.heldKeys.has('Space') ||
      this.heldKeys.has('KeyW') ||
      this.heldKeys.has('ArrowUp') ||
      this.virtualInput.jumpHeld
    );
  }

  private isManualGlideHeld(): boolean {
    return this.mode === 'story' ? this.heldKeys.has('KeyG') : this.heldKeys.has('KeyE') || this.heldKeys.has('KeyG');
  }

  private isAttackHeld(): boolean {
    return (
      this.mouseAttackHeld ||
      this.virtualAttackHeld ||
      this.heldKeys.has('KeyF') ||
      this.heldKeys.has('KeyZ')
    );
  }

  private performAttack(): void {
    const p = this.player;
    const maxSteps = 5;
    const nextComboStep = (
      p.comboResetTimer > 0 ? (p.comboStep + 1) % maxSteps : 0
    ) as 0 | 1 | 2 | 3 | 4;

    if (p.weaponMode === 'crystal') {
      if (p.crystalOverheated) {
        if (p.crystalEmptyFeedbackCd <= 0) {
          p.crystalEmptyFeedbackCd = 0.45;
          p.attackCooldown = 0.22;
          this.audio.playCrystalEmpty();
          this.spawnCombatText(p.x, p.y - 34, 'ISI ULANG!', '#fbbf24', 1);
          this.spawnBurst(p.x + p.facing * 8, p.y - 16, 6, '#94a3b8', 'spark');
        }
        return;
      }

      const cost = CRYSTAL_SKILL_COSTS[nextComboStep] ?? 16;
      p.crystalEnergy = Math.max(0, p.crystalEnergy - cost);
      if (p.crystalEnergy <= 0) {
        p.crystalOverheated = true;
        this.audio.playCrystalEmpty();
        this.spawnCombatText(p.x, p.y - 38, 'JEDA SEBENTAR!', '#fb7185', 1.15);
      }
    }

    p.comboStep = nextComboStep;
    p.comboResetTimer = 0.92;
    p.attackHitIds = [];
    this.eruptionPending = false;
    this.crystalComboPending = false;

    if (p.weaponMode === 'sword') {
      const variant = p.dashing ? 'dash' : p.crouching ? 'crouch' : 'normal';
      if (variant === 'dash' && p.comboStep < 2) {
        p.comboStep = 2; // Dash strike launches directly into Piercing Crystal Thrust
      }
      p.attackVariant = variant;

      const durations = [0.22, 0.23, 0.28, 0.31, 0.4];
      const cooldowns = [0.16, 0.17, 0.22, 0.24, 0.33];
      p.attackDuration = durations[p.comboStep];
      p.attackTimer = p.attackDuration;
      p.attackCooldown = cooldowns[p.comboStep];

      p.scaleX = 1.2;
      p.scaleY = 0.86;
      this.audio.playSwordSlash(p.comboStep);

      const centerX = p.x + p.facing * 12;
      const centerY = p.y - (p.crouching ? 10 : 18);

      if (p.comboStep === 0) {
        // Combo 1: Diagonal Crescent Cleave
        if (p.grounded) p.vx += p.facing * 45;
        this.spawnBurst(centerX + p.facing * 8, centerY - 4, 34, '#e879f9', 'spark');
        this.spawnBurst(centerX + p.facing * 10, centerY, 10, '#fae8ff', 'ember');
        this.spawnBurst(centerX + p.facing * 6, centerY, 10, '#f5f3ff', 'feather');
        this.spawnRing(centerX + p.facing * 8, centerY - 2, '#d946ef', 1.2);
        this.triggerShake(1.4, 0.06);
      } else if (p.comboStep === 1) {
        // Combo 2: Horizontal Wide Cross-Cut
        if (p.grounded) p.vx += p.facing * 56;
        this.spawnBurst(centerX + p.facing * 14, centerY, 42, '#c084fc', 'spark');
        this.spawnBurst(centerX + p.facing * 10, centerY, 14, '#fde68a', 'ember');
        for (let i = 0; i < 14; i++) {
          this.pushParticle({
            x: centerX + p.facing * (4 + Math.random() * 14),
            y: centerY + (Math.random() * 18 - 9),
            vx: p.facing * (145 + Math.random() * 85),
            vy: Math.random() * 20 - 10,
            life: 0.28,
            maxLife: 0.28,
            size: 2,
            color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fae8ff' : '#d946ef',
            kind: 'wind',
            gravity: 0,
            windFactor: 0.3,
          });
        }
        this.spawnRing(centerX + p.facing * 10, centerY, '#f0abfc', 1.4);
        this.triggerShake(1.8, 0.075);
      } else if (p.comboStep === 2) {
        // Combo 3: Piercing Crystal Beam Thrust
        if (!p.dashing) {
          p.vx = p.facing * 205;
          p.vy = Math.min(p.vy, 0);
        }
        this.spawnBurst(centerX + p.facing * 16, centerY, 52, '#f0abfc', 'spark');
        this.spawnBurst(centerX + p.facing * 18, centerY, 20, '#ffffff', 'ember');
        for (let i = 0; i < 16; i++) {
          this.pushParticle({
            x: centerX + p.facing * (8 + Math.random() * 18),
            y: centerY + (Math.random() * 16 - 8),
            vx: p.facing * (190 + Math.random() * 110),
            vy: Math.random() * 24 - 12,
            life: 0.24,
            maxLife: 0.24,
            size: 2,
            color: i % 2 === 0 ? '#ffffff' : '#e879f9',
            kind: 'wind',
            gravity: 0,
            windFactor: 0.2,
          });
        }
        this.spawnRing(centerX + p.facing * 16, centerY, '#ffffff', 1.6);
        this.spawnRing(centerX + p.facing * 12, centerY, '#c084fc', 1.1);
        this.impactFlashTimer = Math.max(this.impactFlashTimer, 0.06);
        this.triggerShake(3.1, 0.13);
      } else if (p.comboStep === 3) {
        // Combo 4: 360° Twilight Spin Vortex
        if (p.grounded || p.vy > -35) {
          p.vy = -128;
          p.grounded = false;
        }
        p.vx += p.facing * 58;
        this.spawnBurst(p.x, p.y - 16, 62, '#e879f9', 'spark');
        this.spawnBurst(p.x, p.y - 16, 18, '#ffffff', 'ember');
        this.spawnBurst(p.x, p.y - 16, 16, '#fde68a', 'feather');
        this.spawnRing(p.x, p.y - 16, '#ffffff', 1.8);
        this.spawnRing(p.x, p.y - 16, '#f0abfc', 1.35);
        this.spawnRing(p.x, p.y - 16, '#9333ea', 0.95);
        this.impactFlashTimer = Math.max(this.impactFlashTimer, 0.07);
        this.triggerShake(3.3, 0.14);
      } else {
        // Combo 5 (FINAL COMBO): Aerial Slam + Crystal Eruption delayed to slam frame!
        if (p.grounded) {
          p.vy = -95;
          p.grounded = false;
        } else {
          p.vy = Math.max(p.vy, 115);
        }
        p.vx = p.facing * 88;
        this.eruptionPending = true;
        this.spawnBurst(p.x, p.y - 24, 34, '#fae8ff', 'spark');
        this.spawnBurst(p.x, p.y - 20, 12, '#fde68a', 'feather');
        this.spawnRing(p.x, p.y - 20, '#e879f9', 1.3);
      }

      const radiusX = p.comboStep === 2 ? 34 : p.comboStep >= 3 ? 28 : 22;
      const radiusY = p.comboStep === 3 ? 24 : variant === 'crouch' ? 12 : 18;
      this.slashArcs.push({
        id: this.nextCombatId++,
        x: p.x + p.facing * 8,
        y: p.y - (p.crouching ? 10 : 16),
        facing: p.facing,
        comboStep: p.comboStep,
        variant,
        life: p.attackDuration,
        maxLife: p.attackDuration,
        radiusX,
        radiusY,
      });
    } else {
      p.attackVariant = p.crouching ? 'crouch' : 'normal';
      const durations = [0.2, 0.24, 0.27, 0.31, 0.48];
      const cooldowns = [0.16, 0.19, 0.22, 0.25, 0.4];
      p.attackDuration = durations[p.comboStep];
      p.attackTimer = p.attackDuration;
      p.attackCooldown = cooldowns[p.comboStep];
      p.scaleX = p.comboStep === 4 ? 1.2 : 1.14;
      p.scaleY = p.comboStep === 4 ? 0.86 : 0.9;
      this.audio.playCrystalThrow(p.comboStep);

      const sx = p.x + p.facing * 12;
      const sy = p.y - (p.crouching ? 10 : 17);

      if (p.comboStep === 0) {
        // Skill 1: Quick Piercing Crystal Bolt
        this.projectiles.push({
          id: this.nextCombatId++,
          kind: 'bolt',
          x: sx,
          y: sy,
          vx: p.facing * 310,
          vy: 0,
          damage: 1,
          life: 1.15,
          maxLife: 1.15,
          rotation: p.facing > 0 ? 0 : Math.PI,
          radius: 6,
          facing: p.facing,
          pierceLeft: 1,
          hitIds: [],
        });
        this.spawnBurst(sx, sy, 24, '#e879f9', 'spark');
        this.spawnBurst(sx, sy, 6, '#fae8ff', 'ember');
        this.spawnRing(sx, sy, '#c084fc', 1.1);
        this.triggerShake(1.1, 0.05);
      } else if (p.comboStep === 1) {
        // Skill 2: Spread 3-Shard Fan + Multi-Shard Release Flash
        [-56, 0, 56].forEach((vy) => {
          this.projectiles.push({
            id: this.nextCombatId++,
            kind: 'shard',
            x: sx,
            y: sy,
            vx: p.facing * 270,
            vy,
            damage: 1,
            life: 1.05,
            maxLife: 1.05,
            rotation: Math.atan2(vy, p.facing * 270),
            radius: 5,
            facing: p.facing,
          });
        });
        this.crystalBursts.push({
          id: this.nextCombatId++,
          x: sx + p.facing * 10,
          y: sy,
          facing: p.facing,
          kind: 'fan',
          life: 0.18,
          maxLife: 0.18,
          scale: 0.95,
        });
        this.spawnBurst(sx, sy, 32, '#d946ef', 'spark');
        this.spawnBurst(sx, sy, 10, '#ffffff', 'ember');
        this.spawnRing(sx + p.facing * 6, sy, '#f0abfc', 1.35);
        this.triggerShake(1.5, 0.07);
      } else if (p.comboStep === 2) {
        // Skill 3: Aerial Leap & Dual Arcing Crystal Comets
        if (p.grounded) {
          p.vy = -105;
          p.grounded = false;
        }
        [
          { vx: p.facing * 215, vy: -150 },
          { vx: p.facing * 162, vy: -198 },
        ].forEach((vel) => {
          this.projectiles.push({
            id: this.nextCombatId++,
            kind: 'comet',
            x: sx,
            y: sy - 4,
            vx: vel.vx,
            vy: vel.vy,
            damage: 2,
            life: 1.45,
            maxLife: 1.45,
            rotation: Math.atan2(vel.vy, vel.vx),
            radius: 7,
            gravity: 430,
            facing: p.facing,
          });
        });
        this.spawnBurst(sx, sy - 4, 36, '#f0abfc', 'spark');
        this.spawnBurst(sx, sy - 4, 12, '#fde68a', 'feather');
        this.spawnRing(sx, sy - 4, '#ffffff', 1.45);
        this.triggerShake(2.0, 0.09);
      } else if (p.comboStep === 3) {
        // Skill 4: Swirling Twilight Crystal Vortex Spin (Twin Weaving Orbs)
        [0, Math.PI].forEach((wavePhase) => {
          this.projectiles.push({
            id: this.nextCombatId++,
            kind: 'vortex',
            x: sx + p.facing * 6,
            y: sy,
            vx: p.facing * 235,
            vy: 0,
            damage: 2,
            life: 1.35,
            maxLife: 1.35,
            rotation: 0,
            radius: 7,
            wavePhase,
            baseY: sy,
            facing: p.facing,
          });
        });
        this.spawnBurst(p.x, p.y - 16, 40, '#e879f9', 'spark');
        this.spawnBurst(p.x, p.y - 16, 14, '#ffffff', 'ember');
        this.spawnRing(p.x, p.y - 16, '#ffffff', 1.65);
        this.spawnRing(p.x, p.y - 16, '#c084fc', 1.2);
        this.impactFlashTimer = Math.max(this.impactFlashTimer, 0.055);
        this.triggerShake(2.5, 0.11);
      } else {
        // Skill 5 (FINAL COMBO): Crystal Crown Overdrive -> 7-Crystal Storm Summon -> Grand Barrage!
        if (p.grounded) {
          p.vy = -88;
          p.grounded = false;
        }
        p.vx = p.facing * 68;
        this.crystalComboPending = true;
        this.spawnBurst(p.x, p.y - 22, 34, '#f0abfc', 'spark');
        this.spawnBurst(p.x, p.y - 20, 12, '#fde68a', 'feather');
        this.spawnRing(p.x, p.y - 20, '#e879f9', 1.4);
      }
    }

    this.emitHud(true);
  }

  private triggerGrandCrystalBarrage(): void {
    const p = this.player;
    this.crystalComboPending = false;
    const sx = p.x + p.facing * 18;
    const sy = p.y - 18;

    this.audio.playCrystalEruption();
    this.impactFlashTimer = 0.16;
    this.hitstopTimer = 0.05;
    this.triggerSlowMo(0.32, 0.24, 1.055);
    this.triggerShake(5.5, 0.26);
    this.spawnCombatText(p.x, p.y - 38, 'LEDAKAN KRISTAL!', '#f0abfc', 1.2);

    // Royal Supernova Core in center
    this.projectiles.push({
      id: this.nextCombatId++,
      kind: 'nova',
      x: sx,
      y: sy,
      vx: p.facing * 238,
      vy: 0,
      damage: 3,
      life: 1.35,
      maxLife: 1.35,
      rotation: 0,
      radius: 10,
      facing: p.facing,
    });

    // 4 Fanned High-Speed Crystal Bolts flanking the Supernova!
    [-86, -34, 34, 86].forEach((vy) => {
      this.projectiles.push({
        id: this.nextCombatId++,
        kind: 'bolt',
        x: sx,
        y: sy,
        vx: p.facing * 295,
        vy,
        damage: 1,
        life: 1.0,
        maxLife: 1.0,
        rotation: Math.atan2(vy, p.facing * 295),
        radius: 6,
        facing: p.facing,
        pierceLeft: 1,
        hitIds: [],
      });
    });

    // Twin sprite bursts right at Tara's release point (Shatter + Supernova Bloom!)
    this.crystalBursts.push({
      id: this.nextCombatId++,
      x: sx + p.facing * 12,
      y: sy,
      facing: p.facing,
      kind: 'shatter',
      life: 0.44,
      maxLife: 0.44,
      scale: 1.18,
    });
    this.crystalBursts.push({
      id: this.nextCombatId++,
      x: sx + p.facing * 6,
      y: sy,
      facing: p.facing,
      kind: 'supernova',
      life: 0.36,
      maxLife: 0.36,
      scale: 0.95,
    });

    // Massive cascade of sparks, embers, wind streaks & 4 shockwave rings
    this.spawnBurst(sx, sy, 52, '#f0abfc', 'spark');
    this.spawnBurst(sx, sy, 22, '#ffffff', 'ember');
    this.spawnBurst(p.x, p.y - 16, 16, '#fde68a', 'feather');
    for (let i = 0; i < 14; i++) {
      this.pushParticle({
        x: sx + (Math.random() * 14 - 7),
        y: sy + (Math.random() * 28 - 14),
        vx: p.facing * (185 + Math.random() * 115),
        vy: (Math.random() - 0.5) * 44,
        life: 0.28,
        maxLife: 0.28,
        size: 2,
        color: i % 2 === 0 ? '#ffffff' : '#e879f9',
        kind: 'wind',
        gravity: 0,
        windFactor: 0.2,
      });
    }
    this.spawnRing(sx, sy, '#ffffff', 2.2);
    this.spawnRing(sx, sy, '#f0abfc', 1.7);
    this.spawnRing(sx, sy, '#d946ef', 1.25);
    this.spawnRing(p.x, p.y - 16, '#9333ea', 1.9);
  }

  private triggerCrystalBloom(
    x: number,
    y: number,
    kind: 'bloom' | 'supernova',
    aoeRadius: number,
    aoeDmg: number
  ): void {
    this.crystalBursts.push({
      id: this.nextCombatId++,
      x,
      y,
      facing: 1,
      kind,
      life: kind === 'supernova' ? 0.38 : 0.3,
      maxLife: kind === 'supernova' ? 0.38 : 0.3,
      scale: kind === 'supernova' ? 1.22 : 0.92,
    });
    if (kind === 'supernova') {
      this.crystalBursts.push({
        id: this.nextCombatId++,
        x,
        y,
        facing: 1,
        kind: 'shatter',
        life: 0.42,
        maxLife: 0.42,
        scale: 1.08,
      });
      this.impactFlashTimer = Math.max(this.impactFlashTimer, 0.08);
      this.triggerShake(3.2, 0.14);
    } else {
      this.triggerShake(1.8, 0.08);
    }

    this.spawnBurst(x, y, kind === 'supernova' ? 42 : 24, '#f0abfc', 'spark');
    this.spawnBurst(x, y, kind === 'supernova' ? 16 : 8, '#ffffff', 'ember');
    this.spawnRing(x, y, '#ffffff', kind === 'supernova' ? 1.9 : 1.35);
    this.spawnRing(x, y, '#d946ef', kind === 'supernova' ? 1.35 : 0.95);

    for (let i = this.level.enemies.length - 1; i >= 0; i--) {
      const e = this.level.enemies[i];
      const eb = this.getEnemyBounds(e);
      const cx = (eb.left + eb.right) / 2;
      const cy = (eb.top + eb.bottom) / 2;
      const dx = cx - x;
      const dy = cy - y;
      if (dx * dx + dy * dy <= aoeRadius * aoeRadius) {
        this.damageEnemy(e, aoeDmg, x);
      }
    }
  }

  private triggerCrystalEruption(): void {
    const p = this.player;
    this.eruptionPending = false;
    const ex = p.x + p.facing * 28;
    const ey = p.y;

    this.eruptions.push({
      id: this.nextCombatId++,
      x: ex,
      y: ey,
      facing: p.facing,
      life: 0.62,
      maxLife: 0.62,
    });

    this.audio.playCrystalEruption();
    this.impactFlashTimer = 0.17;
    this.hitstopTimer = 0.06;
    this.triggerSlowMo(0.28, 0.26, 1.065);
    this.triggerShake(6.2, 0.28);
    this.spawnCombatText(ex, ey - 52, 'HANCUR!', '#fae8ff', 1.25);

    // Massive fountain of rising amethyst shards, blazing embers, ground wave streaks & 5 shockwave rings!
    for (let i = 0; i < 78; i++) {
      const spreadX = (Math.random() - 0.5) * 40;
      const vx = spreadX * 4.5 + (Math.random() - 0.5) * 55;
      const vy = -(115 + Math.random() * 175);
      this.pushParticle({
        x: ex + spreadX * 0.65,
        y: ey - 4 - Math.random() * 18,
        vx,
        vy,
        life: 0.5 + Math.random() * 0.35,
        maxLife: 0.85,
        size: Math.random() > 0.35 ? 2 : 1,
        color:
          i % 4 === 0
            ? '#ffffff'
            : i % 3 === 0
            ? '#fde68a'
            : i % 2 === 0
            ? '#f0abfc'
            : '#a855f7',
        kind: i % 3 === 0 ? 'ember' : 'spark',
        gravity: 235,
        windFactor: 0.4,
      });
    }
    // Horizontal ground shockwave streaks racing outward left & right
    for (let i = 0; i < 16; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.pushParticle({
        x: ex + dir * 6,
        y: ey - 2 - Math.random() * 10,
        vx: dir * (130 + Math.random() * 110),
        vy: -Math.random() * 24,
        life: 0.34,
        maxLife: 0.34,
        size: 2,
        color: i % 3 === 0 ? '#ffffff' : '#e879f9',
        kind: 'wind',
        gravity: 0,
        windFactor: 0.2,
      });
    }
    this.spawnBurst(ex, ey - 8, 28, '#c4b5fd', 'dust');
    this.spawnBurst(ex, ey - 22, 20, '#fde68a', 'feather');
    this.spawnRing(ex, ey - 8, '#ffffff', 2.4);
    this.spawnRing(ex, ey - 14, '#f0abfc', 1.9);
    this.spawnRing(ex, ey - 20, '#d946ef', 1.45);
    this.spawnRing(ex, ey - 26, '#9333ea', 1.0);

    // Eruption shockwave hits all nearby enemies immediately!
    const hitMinX = ex - 44;
    const hitMaxX = ex + 44;
    const hitTop = ey - 76;
    const hitBot = ey + 12;
    for (let i = this.level.enemies.length - 1; i >= 0; i--) {
      const e = this.level.enemies[i];
      if (p.attackHitIds.includes(e.id)) continue;
      const eb = this.getEnemyBounds(e);
      if (eb.right >= hitMinX && eb.left <= hitMaxX && eb.bottom >= hitTop && eb.top <= hitBot) {
        p.attackHitIds.push(e.id);
        this.damageEnemy(e, 3, p.x, true);
      }
    }
  }

  private getEnemyBounds(e: Enemy): { left: number; right: number; top: number; bottom: number } {
    if (
      e.kind === 'bat' ||
      e.kind === 'gargoyle' ||
      e.kind === 'bell' ||
      e.kind === 'glimmer_moth'
    ) {
      return {
        left: e.x - e.w / 2,
        right: e.x + e.w / 2,
        top: e.y - e.h / 2,
        bottom: e.y + e.h / 2,
      };
    }
    return {
      left: e.x - e.w / 2,
      right: e.x + e.w / 2,
      top: e.y - e.h,
      bottom: e.y,
    };
  }

  private getStoryOcclusionBoxes(): OcclusionBox[] {
    const boxes: OcclusionBox[] = [];
    for (const plat of this.level.platforms) {
      if (plat.oneWay || plat.crumbleState === 'broken') continue;
      boxes.push({
        x0: plat.x,
        y0: plat.y,
        x1: plat.x + plat.w,
        y1: plat.y + plat.h,
      });
    }
    for (const sh of this.storyShutters) {
      if (sh.opened) continue;
      boxes.push({
        x0: sh.x,
        y0: sh.y,
        x1: sh.x + sh.w,
        y1: sh.y + sh.h,
      });
    }
    return boxes;
  }

  private stepScanBeams(dt: number): void {
    if (this.storyScanBeams.length === 0) {
      this.stealthExposure = 0;
      this.lockdownTimer = 0;
      return;
    }
    const blockers = this.getStoryOcclusionBoxes();
    const exposed = isPlayerExposedToScanBeams(
      this.player.x,
      this.player.y,
      this.player.crouching,
      this.player.dashing,
      this.storyScanBeams,
      this.worldTime,
      blockers
    );
    const res = stepStealthDetection(this.stealthExposure, this.lockdownTimer, exposed, dt);
    this.stealthExposure = res.detectionMeter;
    this.lockdownTimer = res.lockdownTimer;

    if (exposed && this.lockdownTimer <= 0 && this.stealthExposure > 0.14) {
      if (this.worldTime - this.lastScanWarnBeep >= 0.2) {
        this.lastScanWarnBeep = this.worldTime;
        this.audio.playScanWarn();
      }
    }

    if (res.triggeredLockdown) {
      this.audio.playLockdownAlarm();
      this.triggerShake(3.4, 0.22);
      this.storyProgress = {
        ...this.storyProgress,
        lockdownsTriggered: this.storyProgress.lockdownsTriggered + 1,
      };
      this.saveStoryProgress();
      this.spawnCombatText(this.player.x, this.player.y - 40, 'TERDETEKSI! LOCKDOWN', '#fb7185', 1.15);
      this.spawnBurst(this.player.x, this.player.y - 16, 22, '#f43f5e', 'spark');
      this.spawnRing(this.player.x, this.player.y - 16, '#fb7185', 1.8);
      for (const e of this.level.enemies) {
        if (Math.abs(e.x - this.player.x) < 260) {
          e.alerted = true;
          e.alertPopTimer = 0.9;
        }
      }
      this.emitHud(true);
    }
  }

  private damageEnemy(
    enemy: Enemy,
    dmg: number,
    sourceX: number,
    fromSword = false,
    bypassShield = false
  ): void {
    // Watchling raises a front brass shield during its scan phase
    if (enemy.kind === 'watchling' && enemy.chargeTimer > 0 && !bypassShield) {
      const fromFront = (sourceX - enemy.x) * enemy.facing >= -2;
      if (fromFront) {
        this.audio.playDeflect();
        this.spawnBurst(enemy.x + enemy.facing * 8, enemy.y - 12, 12, '#fde68a', 'spark');
        this.spawnRing(enemy.x + enemy.facing * 8, enemy.y - 12, '#c9a84c', 1.0);
        this.spawnCombatText(enemy.x, enemy.y - 26, 'PERISAI! LOMPAT KE BELAKANG', '#fde68a', 0.9);
        return;
      }
    }

    enemy.hp -= dmg;
    enemy.hitFlashTimer = 0.16;
    enemy.alerted = true;
    const pushDir = enemy.x >= sourceX ? 1 : -1;
    enemy.x = Math.max(enemy.patrolMinX, Math.min(enemy.patrolMaxX, enemy.x + pushDir * (dmg >= 2 ? 12 : 8)));

    const bounds = this.getEnemyBounds(enemy);
    const midY = (bounds.top + bounds.bottom) / 2;
    const heavy = dmg >= 2;

    if (fromSword) {
      this.restoreCrystalEnergy(heavy ? 16 : 11);
    }

    // Thunderous Hit Slash Cross + Impact Shockwaves + Floating Damage Callout!
    this.hitSlashes.push({
      id: this.nextCombatId++,
      x: enemy.x,
      y: midY,
      angle: (Math.random() - 0.5) * 1.1,
      life: 0.18,
      maxLife: 0.18,
      heavy,
    });
    this.spawnCombatText(
      enemy.x + (Math.random() * 10 - 5),
      bounds.top - 6,
      dmg >= 3 ? `CRIT -${dmg}!` : heavy ? `SMASH -${dmg}` : `-${dmg}`,
      dmg >= 3 ? '#fde047' : heavy ? '#f0abfc' : '#ffffff',
      heavy ? 1.15 : 0.9
    );

    this.hitstopTimer = Math.max(this.hitstopTimer, heavy ? 0.055 : 0.028);
    this.triggerShake(heavy ? 4.2 : 2.1, heavy ? 0.16 : 0.09);
    if (heavy) {
      this.camZoom = Math.max(this.camZoom, this.getBaseCamZoom() + 0.04);
      this.impactFlashTimer = Math.max(this.impactFlashTimer, 0.055);
    }
    this.spawnBurst(enemy.x, midY, heavy ? 34 : 22, '#e879f9', 'spark');
    this.spawnBurst(enemy.x, midY, heavy ? 14 : 7, '#ffffff', 'ember');
    if (heavy) {
      this.spawnRing(enemy.x, midY, '#fae8ff', 1.3);
    }

    if (enemy.hp <= 0) {
      const idx = this.level.enemies.indexOf(enemy);
      if (idx !== -1) {
        this.level.enemies.splice(idx, 1);
      }
      this.enemiesDefeated += 1;
      if (fromSword) {
        this.restoreCrystalEnergy(12);
      }

      const isBigKill =
        Boolean(enemy.elite) ||
        enemy.kind === 'sentinel' ||
        enemy.kind === 'wraith' ||
        enemy.kind === 'gargoyle' ||
        enemy.kind === 'bell';

      this.audio.playEnemyDefeat();
      if (isBigKill) {
        this.audio.playHeavyHit();
        this.triggerSlowMo(0.36, 0.2, 1.048);
        this.triggerShake(4.8, 0.2);
        this.impactFlashTimer = Math.max(this.impactFlashTimer, 0.1);
        this.spawnCombatText(enemy.x, bounds.top - 12, 'KALAH!', '#fde68a', 1.15);
      }

      this.spawnBurst(enemy.x, midY, isBigKill ? 56 : 38, '#c084fc', 'spark');
      this.spawnBurst(enemy.x, midY, isBigKill ? 20 : 12, '#fde68a', 'feather');
      this.spawnRing(enemy.x, midY, '#ffffff', isBigKill ? 2.1 : 1.6);
      this.spawnRing(enemy.x, midY, '#f0abfc', isBigKill ? 1.5 : 1.1);

      this.level.feathers.push({
        id: this.level.nextEntityId++,
        x: Math.round(enemy.x),
        y: Math.round(bounds.bottom - 12),
        collected: false,
        bobOffset: Math.random() * Math.PI * 2,
      });
      this.emitHud(true);
    } else {
      if (heavy) {
        this.audio.playHeavyHit();
      } else {
        this.audio.playEnemyHit();
      }
    }
  }

  private stepPlayer(dt: number): void {
    const p = this.player;
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    if (p.attackTimer > 0) p.attackTimer = Math.max(0, p.attackTimer - dt);
    if (p.crystalEmptyFeedbackCd > 0) p.crystalEmptyFeedbackCd = Math.max(0, p.crystalEmptyFeedbackCd - dt);
    if (this.swordTargetHintCd > 0) this.swordTargetHintCd = Math.max(0, this.swordTargetHintCd - dt);

    // Passive Crystal Energy / Cooldown Recharge
    const notCastingCrystal = !(p.attackTimer > 0 && p.weaponMode === 'crystal');
    if (p.crystalEnergy < p.maxCrystalEnergy && notCastingCrystal) {
      const rate = p.crystalOverheated ? 26 : 16;
      this.restoreCrystalEnergy(rate * dt);
    }

    if (p.comboResetTimer > 0) {
      p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
      if (p.comboResetTimer <= 0 && p.attackTimer <= 0) {
        p.comboStep = 0;
      }
    }

    if (p.crystalTimer > 0) {
      p.crystalTimer = Math.max(0, p.crystalTimer - dt);
      if (Math.random() > 0.35) {
        this.pushParticle({
          x: p.x + (Math.random() * 18 - 9),
          y: p.y - 4 - Math.random() * 22,
          vx: -p.vx * 0.15 + (Math.random() * 20 - 10),
          vy: -18 - Math.random() * 14,
          life: 0.36,
          maxLife: 0.36,
          size: Math.random() > 0.5 ? 2 : 1,
          color: Math.random() > 0.4 ? '#67e8f9' : '#e0f2fe',
          kind: 'spark',
          gravity: 10,
          windFactor: 0.3,
        });
      }
    }
    if (p.hitFlashTimer > 0) p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
    if (p.knockbackTimer > 0) p.knockbackTimer = Math.max(0, p.knockbackTimer - dt);

    const surging = p.crystalTimer > 0;
    const speedMult = surging ? 1.16 : 1;
    const dashSpeed = surging ? DASH_SPEED * 1.28 : DASH_SPEED;
    const dashCooldownMax = surging ? DASH_COOLDOWN * 0.52 : DASH_COOLDOWN;

    const moveDir =
      p.knockbackTimer > 0 ? 0 : (this.isRightHeld() ? 1 : 0) - (this.isLeftHeld() ? 1 : 0);
    if (moveDir !== 0 && !p.dashing) {
      p.facing = moveDir as 1 | -1;
    }

    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (this.jumpJustPressed) p.jumpBufferTimer = JUMP_BUFFER_TIME;
    else p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

    if (this.dashJustPressed) p.dashBufferTimer = DASH_BUFFER_TIME;
    else p.dashBufferTimer = Math.max(0, p.dashBufferTimer - dt);

    if (p.grounded) {
      p.coyoteTimer = COYOTE_TIME;
      p.airJumpsLeft = 1;
      p.airDashesLeft = 1;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    // --- CROUCH & CROUCH SLIDE ---
    const wantsCrouch = this.isDownHeld();
    const wasCrouching = p.crouching;
    if (!p.dashing) {
      if (p.grounded) {
        if (wantsCrouch) {
          p.crouching = true;
        } else if (p.crouching) {
          p.crouching = !this.hasHeadroomToStand(p);
        }
      } else {
        p.crouching = false;
      }
    }
    if (!wasCrouching && p.crouching && p.grounded) {
      p.scaleX = 1.24;
      p.scaleY = 0.72;
      if (Math.abs(p.vx) > 90) {
        p.vx *= 1.18;
        this.audio.playCrouchSlide();
        this.spawnBurst(p.x, p.y, 10, '#ddd6fe', 'dust');
      } else {
        this.audio.playCrouch();
        this.spawnBurst(p.x, p.y, 6, '#a78bfa', 'dust');
      }
    }

    // --- DASH INITIATION ---
    const canDash =
      p.dashBufferTimer > 0 &&
      !p.dashing &&
      p.dashCooldown <= 0 &&
      p.knockbackTimer <= 0 &&
      (p.grounded || p.airDashesLeft > 0);

    if (canDash) {
      p.dashBufferTimer = 0;
      p.dashing = true;
      p.gliding = false;
      this.audio.stopGlideHum();
      p.dashTimer = DASH_DURATION;
      p.dashCooldown = dashCooldownMax;
      p.dashDir = (moveDir !== 0 ? moveDir : p.facing) as 1 | -1;
      p.facing = p.dashDir;
      if (!p.grounded) {
        p.airDashesLeft = Math.max(0, p.airDashesLeft - 1);
      }
      if (p.crouching && !this.hasHeadroomToStand(p)) {
        p.crouching = true;
      } else if (p.crouching && !wantsCrouch) {
        p.crouching = false;
      }
      p.vx = p.dashDir * dashSpeed;
      p.vy = 0;
      p.scaleX = 1.32;
      p.scaleY = 0.78;
      p.afterimageTimer = 0;
      this.triggerShake(2.0, 0.09);
      this.audio.playDash();
      this.spawnBurst(p.x, p.y - 12, 20, surging ? '#67e8f9' : '#ddd6fe', 'spark');
      this.spawnBurst(p.x, p.y - 12, 8, '#f5f3ff', 'feather');
      this.spawnRing(p.x, p.y - 12, surging ? '#67e8f9' : '#c4b5fd');
    }

    // --- ATTACK TRIGGER (HOLD TO ATTACK CONTINUOUSLY!) ---
    if ((this.attackJustPressed || this.isAttackHeld()) && p.attackCooldown <= 0 && p.knockbackTimer <= 0) {
      this.performAttack();
    }

    if (p.dashing) {
      p.dashTimer -= dt;
      p.vx = p.dashDir * dashSpeed;
      p.vy = 0;
      p.afterimageTimer -= dt;
      this.spawnBurst(
        p.x - p.dashDir * 8,
        p.y - 12 + (Math.random() * 10 - 5),
        2,
        surging ? '#67e8f9' : '#c4b5fd',
        'spark'
      );
      if (p.afterimageTimer <= 0) {
        p.afterimageTimer = 0.026;
        const seq = ANIMATION_MAP[p.action] || ANIMATION_MAP.dash;
        const frameIndex = seq[p.animFrame % seq.length] ?? 23;
        this.afterimages.push({
          x: p.x,
          y: p.y,
          facing: p.facing,
          frameIndex,
          life: 0.22,
          maxLife: 0.22,
          scaleX: p.scaleX,
          scaleY: p.scaleY,
          leanAngle: p.leanAngle,
        });
      }
      if (p.dashTimer <= 0) {
        p.dashing = false;
        p.vx = p.dashDir * MAX_RUN_SPEED * speedMult * 0.95;
      }
    } else {
      // --- JUMP & DOUBLE JUMP ---
      if (p.jumpBufferTimer > 0 && p.knockbackTimer <= 0) {
        if (p.coyoteTimer > 0 && !(!this.hasHeadroomToStand(p) && p.crouching)) {
          p.jumpBufferTimer = 0;
          p.coyoteTimer = 0;
          p.grounded = false;
          p.crouching = false;
          p.vy = JUMP_VEL;
          p.scaleX = 0.78;
          p.scaleY = 1.28;
          this.audio.playJump();
          this.spawnBurst(p.x, p.y, 12, '#c4b5fd', 'dust');
          this.spawnRing(p.x, p.y - 2, '#a78bfa');
        } else if (!p.grounded && p.airJumpsLeft > 0) {
          p.jumpBufferTimer = 0;
          p.airJumpsLeft -= 1;
          p.gliding = false;
          this.audio.stopGlideHum();
          p.vy = DOUBLE_JUMP_VEL;
          p.scaleX = 0.76;
          p.scaleY = 1.3;
          this.audio.playDoubleJump();
          this.spawnBurst(p.x, p.y - 8, 18, '#f5f3ff', 'feather');
          this.spawnBurst(p.x, p.y - 8, 10, '#fde68a', 'spark');
          this.spawnRing(p.x, p.y - 6, '#f3e8ff');
        }
      }

      if (this.jumpJustReleased && p.vy < -65 && !p.gliding) {
        p.vy *= JUMP_CUT_MULTIPLIER;
      }

      // --- WING GLIDING ---
      const inUpdraft = this.getUpdraftAt(p.x, p.y - 12);
      const wantsGlide =
        !p.grounded &&
        !wantsCrouch &&
        p.knockbackTimer <= 0 &&
        (this.isManualGlideHeld() || (this.isJumpHeld() && p.vy > 10));

      const wasGliding = p.gliding;
      p.gliding = wantsGlide;
      if (!wasGliding && p.gliding) {
        this.audio.playGlideOpen();
        p.scaleX = 1.2;
        p.scaleY = 0.88;
        this.spawnBurst(p.x, p.y - 16, 10, '#ede9fe', 'feather');
      } else if (wasGliding && !p.gliding) {
        this.audio.stopGlideHum();
      }

      const windPush = p.gliding
        ? this.windStrength * 0.45
        : !p.grounded
        ? this.windStrength * 0.14
        : 0;
      const targetMax =
        (p.gliding
          ? GLIDE_HORIZ_SPEED
          : p.crouching
          ? CROUCH_WALK_SPEED
          : MAX_RUN_SPEED) * speedMult;
      const targetVx = moveDir * targetMax + (moveDir !== 0 || p.gliding ? windPush : 0);
      const accel = p.grounded
        ? moveDir !== 0
          ? GROUND_ACCEL
          : p.crouching && Math.abs(p.vx) > CROUCH_WALK_SPEED
          ? 380
          : GROUND_DECEL
        : moveDir !== 0
        ? AIR_ACCEL
        : AIR_DECEL;

      if (p.knockbackTimer <= 0) {
        if (p.vx < targetVx) {
          p.vx = Math.min(targetVx, p.vx + accel * dt);
        } else if (p.vx > targetVx) {
          p.vx = Math.max(targetVx, p.vx - accel * dt);
        }
      }

      const gravMult = wantsCrouch && !p.grounded ? 1.48 : 1;
      p.vy += GRAVITY * gravMult * dt;

      if (p.gliding) {
        if (inUpdraft) {
          p.vy -= (GRAVITY + inUpdraft.strength * 2.15) * dt;
          p.vy = Math.max(-122, p.vy);
        } else {
          p.vy = Math.min(p.vy, GLIDE_MAX_FALL);
        }

        p.glideTrailTimer -= dt;
        if (p.glideTrailTimer <= 0) {
          p.glideTrailTimer = 0.04;
          this.pushParticle({
            x: p.x - p.facing * 12,
            y: p.y - 18 + (Math.random() * 10 - 5),
            vx: -p.facing * 32 + this.windStrength * 0.4,
            vy: 6,
            life: 0.42,
            maxLife: 0.42,
            size: 2,
            color: inUpdraft ? '#bae6fd' : '#e9d5ff',
            kind: 'wind',
            gravity: 0,
            windFactor: 0.8,
          });
          if (Math.random() > 0.45) {
            this.pushParticle({
              x: p.x + (Math.random() * 16 - 8),
              y: p.y - 16,
              vx: this.windStrength * 0.5 - p.vx * 0.15,
              vy: 14,
              life: 0.55,
              maxLife: 0.55,
              size: 2,
              color: '#f5f3ff',
              kind: 'feather',
              gravity: 22,
              windFactor: 1.0,
            });
          }
        }
      } else {
        p.vy = Math.min(p.vy, MAX_FALL_SPEED);
      }
    }

    this.moveAndCollide(dt);

    // Active Combat: Sword hitboxes OR Crystal Throw casting trails & Combo 5 barrage release
    if (p.attackTimer > 0 && p.weaponMode === 'sword') {
      // Trigger Combo 5 Crystal Eruption right as Tara slams down into pose [30]
      if (this.eruptionPending && p.comboStep === 4 && p.attackTimer <= p.attackDuration * 0.56) {
        this.triggerCrystalEruption();
      }

      // Rich per-frame sword trail sparks & embers while swinging
      const trailCount = p.comboStep >= 3 ? 6 : 4;
      for (let t = 0; t < trailCount; t++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = p.comboStep === 3 ? 20 : 24;
        this.pushParticle({
          x: p.x + (p.comboStep === 3 ? Math.cos(ang) * dist : p.facing * (10 + Math.random() * 24)),
          y: p.y - 16 + (p.comboStep === 3 ? Math.sin(ang) * dist : (Math.random() * 26 - 13)),
          vx: p.facing * (35 + Math.random() * 65),
          vy: -20 + Math.random() * 40,
          life: 0.28,
          maxLife: 0.28,
          size: Math.random() > 0.45 ? 2 : 1,
          color: t % 3 === 0 ? '#ffffff' : t % 2 === 0 ? '#e879f9' : '#c084fc',
          kind: t === 0 ? 'ember' : 'spark',
          gravity: 25,
          windFactor: 0.4,
        });
      }

      const isSpin = p.comboStep === 3;
      const reach =
        p.comboStep === 4
          ? 48
          : p.comboStep === 2 || p.attackVariant === 'dash'
          ? 44
          : 34;
      const hitMinX = isSpin ? p.x - 30 : p.facing > 0 ? p.x - 6 : p.x - reach;
      const hitMaxX = isSpin ? p.x + 30 : p.facing > 0 ? p.x + reach : p.x + 6;
      const hitTop = p.y - (p.comboStep === 4 ? 44 : 34);
      const hitBot = p.y + 6;

      for (let i = this.level.enemies.length - 1; i >= 0; i--) {
        const e = this.level.enemies[i];
        if (p.attackHitIds.includes(e.id)) continue;
        const eb = this.getEnemyBounds(e);
        if (eb.right >= hitMinX && eb.left <= hitMaxX && eb.bottom >= hitTop && eb.top <= hitBot) {
          p.attackHitIds.push(e.id);
          const dmg = p.comboStep === 4 ? 3 : p.comboStep >= 2 ? 2 : 1;
          this.damageEnemy(e, dmg, p.x, true);
        }
      }

      // Sword swings can deflect / shatter incoming enemy projectiles!
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        if (!pr.fromEnemy) continue;
        if (
          pr.x + pr.radius >= hitMinX &&
          pr.x - pr.radius <= hitMaxX &&
          pr.y + pr.radius >= hitTop &&
          pr.y - pr.radius <= hitBot
        ) {
          this.audio.playDeflect();
          this.restoreCrystalEnergy(14);
          this.spawnBurst(pr.x, pr.y, 18, '#67e8f9', 'spark');
          this.spawnRing(pr.x, pr.y, '#ffffff', 1.2);
          this.spawnCombatText(pr.x, pr.y - 8, 'TANGKIS!', '#67e8f9', 1.0);
          this.projectiles.splice(i, 1);
        }
      }

      // Friendly hint when swinging Sword at a Crystal Throw Training Target in HUB_01
      if (this.mode === 'story' && this.swordTargetHintCd <= 0) {
        for (const target of this.hubTargets) {
          if (target.hit) continue;
          if (
            target.x + target.radius >= hitMinX &&
            target.x - target.radius <= hitMaxX &&
            target.y + target.radius >= hitTop &&
            target.y - target.radius <= hitBot
          ) {
            this.swordTargetHintCd = 0.7;
            this.spawnBurst(target.x, target.y, 10, '#b99ae1', 'spark');
            this.spawnCombatText(target.x, target.y - 18, 'GANTI LEMPAR KRISTAL [Q]!', '#fde68a', 0.9);
            break;
          }
        }
      }
    } else if (p.attackTimer > 0 && p.weaponMode === 'crystal') {
      // Trigger Combo 5 Grand Crystal Barrage right as Tara bursts into pose [28]
      if (this.crystalComboPending && p.comboStep === 4 && p.attackTimer <= p.attackDuration * 0.46) {
        this.triggerGrandCrystalBarrage();
      }
      const castCount = p.comboStep >= 3 ? 5 : 2;
      for (let t = 0; t < castCount; t++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = p.comboStep === 4 ? 22 : 16;
        this.pushParticle({
          x: p.x + Math.cos(ang) * rad,
          y: p.y - 16 + Math.sin(ang) * rad,
          vx: Math.cos(ang) * 28,
          vy: -18 - Math.random() * 24,
          life: 0.24,
          maxLife: 0.24,
          size: Math.random() > 0.45 ? 2 : 1,
          color: t % 3 === 0 ? '#ffffff' : t % 2 === 0 ? '#f0abfc' : '#a855f7',
          kind: t === 0 ? 'ember' : 'spark',
          gravity: -15,
          windFactor: 0.3,
        });
      }
    }

    if (this.mode === 'endless' && p.x > this.maxXReached) {
      this.maxXReached = p.x;
      this.saveBestDistance(this.getDistanceMeters());
    }

    if (p.y > WORLD_HEIGHT + 44) {
      this.respawnAtCheckpoint(true);
    }

    if (p.grounded && Math.abs(p.vx) > 22 && !p.dashing) {
      p.stepDustTimer -= dt;
      const interval = p.crouching ? 0.12 : 0.11;
      if (p.stepDustTimer <= 0) {
        p.stepDustTimer = interval;
        this.audio.playStep(p.crouching);
        this.spawnBurst(
          p.x - p.facing * 5,
          p.y,
          p.crouching ? 3 : 4,
          p.crouching ? '#c4b5fd' : '#9f8fe0',
          'dust'
        );
      }
    }

    const targetLean = p.dashing
      ? p.facing * 0.18
      : p.gliding
      ? Math.max(-0.14, Math.min(0.14, p.vx * 0.001))
      : p.grounded
      ? Math.max(-0.08, Math.min(0.08, p.vx * 0.0005))
      : 0;
    p.leanAngle += (targetLean - p.leanAngle) * Math.min(1, dt * 14);

    const targetScaleX = p.crouching ? 1.15 : 1;
    const targetScaleY = p.crouching ? 0.74 : 1;
    p.scaleX += (targetScaleX - p.scaleX) * Math.min(1, dt * 15);
    p.scaleY += (targetScaleY - p.scaleY) * Math.min(1, dt * 15);

    const nextAction = this.resolveActionState(p);
    if (nextAction !== p.action) {
      p.action = nextAction;
      p.animTimer = 0;
      p.animFrame = 0;
    } else {
      const fps = ANIMATION_FPS[p.action];
      p.animTimer += dt * fps;
      p.animFrame = Math.floor(p.animTimer);
    }

    if (this.mode === 'story') {
      let changed = false;
      if (!this.storyProgress.movedLeftOrRight && Math.abs(p.vx) > 25) {
        this.storyProgress = { ...this.storyProgress, movedLeftOrRight: true };
        changed = true;
      }
      if (
        !this.storyProgress.jumpedOrGlided &&
        (p.action === 'jump' || p.action === 'double_jump' || p.action === 'glide')
      ) {
        this.storyProgress = { ...this.storyProgress, jumpedOrGlided: true };
        changed = true;
      }
      if (!this.storyProgress.dashed && p.dashing) {
        this.storyProgress = { ...this.storyProgress, dashed: true };
        changed = true;
      }
      if (changed) {
        this.saveStoryProgress();
        this.emitHud(true);
      }
    }
  }

  private stepEnemies(dt: number): void {
    const p = this.player;
    for (const e of this.level.enemies) {
      if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
      if (e.alertPopTimer && e.alertPopTimer > 0) e.alertPopTimer = Math.max(0, e.alertPopTimer - dt);
      if (e.attackCooldown && e.attackCooldown > 0) e.attackCooldown = Math.max(0, e.attackCooldown - dt);

      if (e.x < this.camX - 190 || e.x > this.camX + VIEW_WIDTH + 190) continue;

      const dxToPlayer = p.x - e.x;
      const dyToPlayer = Math.abs(p.y - e.y);

      // Enemy Encounter Detection Audio + Visual '!' Feedback Loop
      if (
        this.phase === 'PLAYING' &&
        !e.alerted &&
        Math.abs(dxToPlayer) < 155 &&
        dyToPlayer < 88
      ) {
        e.alerted = true;
        e.alertPopTimer = 0.72;
        this.audio.playEnemyAlert(e.kind);
        this.spawnBurst(e.x, e.y - e.h - 4, 8, '#fb7185', 'spark');
      }

      if (e.kind === 'slime') {
        e.hopTimer -= dt;
        if (e.y >= e.baseY && e.hopTimer <= 0) {
          e.hopTimer = e.alerted ? 1.1 + Math.random() * 0.6 : 1.5 + Math.random() * 0.9;
          e.vy = -125;
        }
        if (e.y < e.baseY || e.vy < 0) {
          e.vy += 460 * dt;
          e.y += e.vy * dt;
          if (e.y >= e.baseY) {
            e.y = e.baseY;
            e.vy = 0;
          }
        }
        const spd = e.alerted && Math.abs(dxToPlayer) < 120 ? 36 : 28;
        e.x += e.facing * spd * dt;
        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.facing = 1;
        } else if (e.x >= e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.facing = -1;
        }
      } else if (e.kind === 'arachnid') {
        // Fast Skittering Rift Spider that pounces toward Tara!
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            e.vy = -168;
            e.chargeTimer = 0.45;
          }
        } else {
          if (e.y < e.baseY || e.vy < 0) {
            e.vy += 520 * dt;
            e.y += e.vy * dt;
            if (e.y >= e.baseY) {
              e.y = e.baseY;
              e.vy = 0;
            }
          }
          if (
            this.phase === 'PLAYING' &&
            e.y >= e.baseY &&
            (e.attackCooldown ?? 0) <= 0 &&
            Math.abs(dxToPlayer) < 105 &&
            dyToPlayer < 45
          ) {
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.telegraphTimer = 0.25;
            e.attackCooldown = 1.85;
            this.audio.playEnemyTelegraph('arachnid');
          } else {
            const spd = e.chargeTimer > 0 ? 105 : 44;
            if (e.chargeTimer > 0) e.chargeTimer = Math.max(0, e.chargeTimer - dt);
            e.x += e.facing * spd * dt;
          }
        }
        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.facing = 1;
          e.chargeTimer = 0;
        } else if (e.x >= e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.facing = -1;
          e.chargeTimer = 0;
        }
      } else if (e.kind === 'sentinel') {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx = 0;
          if (e.telegraphTimer <= 0) {
            e.chargeTimer = 0.45;
          }
        } else if (e.chargeTimer > 0) {
          e.chargeTimer -= dt;
          e.vx = e.facing * 88;
          e.x += e.vx * dt;
        } else {
          if (
            this.phase === 'PLAYING' &&
            Math.abs(dxToPlayer) < 96 &&
            dyToPlayer < 34 &&
            p.x >= e.patrolMinX - 24 &&
            p.x <= e.patrolMaxX + 24
          ) {
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.telegraphTimer = 0.36;
            this.audio.playEnemyTelegraph('sentinel');
          } else {
            e.vx = e.facing * 24;
            e.x += e.vx * dt;
          }
        }

        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.facing = 1;
          e.chargeTimer = 0;
        } else if (e.x >= e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.facing = -1;
          e.chargeTimer = 0;
        }
      } else if (e.kind === 'wraith') {
        // Script Wraith: floats & lunges rapidly after crimson telegraph!
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            e.chargeTimer = 0.42;
            this.audio.playEnemyShoot('wraith');
          }
        } else if (e.chargeTimer > 0) {
          e.chargeTimer -= dt;
          e.x += e.facing * 124 * dt;
          if (Math.random() > 0.3) {
            this.pushParticle({
              x: e.x,
              y: e.y - 14,
              vx: -e.facing * 35,
              vy: -12,
              life: 0.25,
              maxLife: 0.25,
              size: 2,
              color: '#f43f5e',
              kind: 'spark',
              gravity: 0,
              windFactor: 0.2,
            });
          }
        } else {
          if (
            this.phase === 'PLAYING' &&
            (e.attackCooldown ?? 0) <= 0 &&
            Math.abs(dxToPlayer) < 118 &&
            dyToPlayer < 42
          ) {
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.telegraphTimer = 0.42;
            e.attackCooldown = 2.0;
            this.audio.playEnemyTelegraph('wraith');
          } else {
            e.x += e.facing * 32 * dt;
          }
        }
        e.y = e.baseY + Math.sin(this.worldTime * 3.2 + e.phase) * 3;
        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.facing = 1;
          e.chargeTimer = 0;
        } else if (e.x >= e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.facing = -1;
          e.chargeTimer = 0;
        }
      } else if (e.kind === 'gargoyle') {
        // Winged Spire Gargoyle: swoops & fires aimed dark violet crystal orbs!
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.facing = dxToPlayer >= 0 ? 1 : -1;
          if (e.telegraphTimer <= 0) {
            const ang = Math.atan2(p.y - 14 - e.y, p.x - e.x);
            this.audio.playEnemyShoot('gargoyle');
            this.projectiles.push({
              id: this.nextCombatId++,
              kind: 'enemy_orb',
              x: e.x + e.facing * 6,
              y: e.y + 2,
              vx: Math.cos(ang) * 142,
              vy: Math.sin(ang) * 142,
              damage: 1,
              life: 2.0,
              maxLife: 2.0,
              rotation: ang,
              radius: 5,
              fromEnemy: true,
            });
          }
        } else {
          e.x += e.facing * 30 * dt;
          if (e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.facing = 1;
          } else if (e.x >= e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.facing = -1;
          }
          if (
            this.phase === 'PLAYING' &&
            (e.attackCooldown ?? 0) <= 0 &&
            Math.abs(dxToPlayer) < 165 &&
            dyToPlayer < 110
          ) {
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.telegraphTimer = 0.48;
            e.attackCooldown = 2.4;
            this.audio.playEnemyTelegraph('gargoyle');
          }
        }
        e.y = e.baseY + Math.sin(this.worldTime * 3.0 + e.phase) * 9;
      } else if (e.kind === 'bell') {
        // Cursed Mute Bell: levitates, charges resonance, fires twin shockwave orbs!
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            this.audio.playEnemyShoot('bell');
            this.spawnRing(e.x, e.y, '#f43f5e', 1.45);
            [-1, 1].forEach((dir) => {
              this.projectiles.push({
                id: this.nextCombatId++,
                kind: 'enemy_wave',
                x: e.x + dir * 8,
                y: e.y,
                vx: dir * 128,
                vy: 0,
                damage: 1,
                life: 1.45,
                maxLife: 1.45,
                rotation: 0,
                radius: 6,
                fromEnemy: true,
                facing: dir as 1 | -1,
              });
            });
          }
        } else {
          e.x += e.facing * 20 * dt;
          if (e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.facing = 1;
          } else if (e.x >= e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.facing = -1;
          }
          if (
            this.phase === 'PLAYING' &&
            (e.attackCooldown ?? 0) <= 0 &&
            Math.abs(dxToPlayer) < 150 &&
            dyToPlayer < 95
          ) {
            e.telegraphTimer = 0.56;
            e.attackCooldown = 2.6;
            this.audio.playEnemyTelegraph('bell');
          }
        }
        e.y = e.baseY + Math.sin(this.worldTime * 2.5 + e.phase) * 7;
      } else if (e.kind === 'watchling') {
        // Watchling Patrol Drone: patrols floor, pauses to project an amber scan cone with front brass shield!
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx = 0;
          if (e.telegraphTimer <= 0) {
            e.chargeTimer = 1.65;
          }
        } else if (e.chargeTimer > 0) {
          e.chargeTimer -= dt;
          e.vx = 0;
          const frontDist = (p.x - e.x) * e.facing;
          if (
            this.phase === 'PLAYING' &&
            this.mode === 'story' &&
            !this.activeDialog &&
            !this.memoryWallOpen &&
            !p.dashing &&
            frontDist >= 4 &&
            frontDist <= 74 &&
            Math.abs(p.y - e.y) < 34
          ) {
            this.stealthExposure = Math.min(1, this.stealthExposure + dt * 1.45);
            if (Math.random() > 0.65) {
              this.pushParticle({
                x: e.x + e.facing * (12 + Math.random() * 44),
                y: e.y - 12 + (Math.random() * 10 - 5),
                vx: e.facing * 24,
                vy: -8,
                life: 0.2,
                maxLife: 0.2,
                size: 1,
                color: '#fde68a',
                kind: 'spark',
                gravity: 0,
                windFactor: 0.1,
              });
            }
          }
        } else {
          if (
            this.phase === 'PLAYING' &&
            this.lockdownTimer <= 0 &&
            (e.attackCooldown ?? 0) <= 0 &&
            Math.abs(dxToPlayer) < 92 &&
            dyToPlayer < 40 &&
            p.x >= e.patrolMinX - 30 &&
            p.x <= e.patrolMaxX + 30
          ) {
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.telegraphTimer = 0.28;
            e.attackCooldown = 3.2;
            this.audio.playEnemyTelegraph('sentinel');
          } else {
            const chasing = this.lockdownTimer > 0 && Math.abs(dxToPlayer) < 130 && dyToPlayer < 52;
            if (chasing) {
              e.facing = dxToPlayer >= 0 ? 1 : -1;
            }
            const spd = chasing ? 68 : e.elite ? 34 : 26;
            e.vx = e.facing * spd;
            e.x += e.vx * dt;
          }
        }

        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.facing = 1;
        } else if (e.x >= e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.facing = -1;
        }
      } else if (e.kind === 'glimmer_moth') {
        // Glimmer Moth: hovers in figure-8 wave, telegraphs 380ms, then dives diagonally!
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.facing = dxToPlayer >= 0 ? 1 : -1;
          e.y += Math.sin(this.worldTime * 18) * 14 * dt;
          if (e.telegraphTimer <= 0) {
            e.vx = e.facing * 116;
            e.vy = 104;
            e.chargeTimer = 0.44;
            this.audio.playEnemyShoot('gargoyle');
          }
        } else if (e.chargeTimer > 0) {
          e.chargeTimer -= dt;
          e.x = Math.max(e.patrolMinX - 24, Math.min(e.patrolMaxX + 24, e.x + e.vx * dt));
          e.y = Math.min(294, e.y + e.vy * dt);
          if (Math.random() > 0.4) {
            this.pushParticle({
              x: e.x,
              y: e.y,
              vx: -e.vx * 0.15,
              vy: -14,
              life: 0.24,
              maxLife: 0.24,
              size: 2,
              color: Math.random() > 0.5 ? '#fde68a' : '#f0abfc',
              kind: 'spark',
              gravity: 0,
              windFactor: 0.2,
            });
          }
        } else {
          e.x += e.facing * 28 * dt;
          if (e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.facing = 1;
          } else if (e.x >= e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.facing = -1;
          }
          const hoverY = e.baseY + Math.sin(this.worldTime * 3.8 + e.phase) * 9;
          e.y += (hoverY - e.y) * Math.min(1, dt * 5);

          if (
            this.phase === 'PLAYING' &&
            (e.attackCooldown ?? 0) <= 0 &&
            Math.abs(dxToPlayer) < 118 &&
            p.y > e.y - 8 &&
            p.y - e.y < 120
          ) {
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.telegraphTimer = 0.38;
            e.attackCooldown = 2.5;
            this.audio.playEnemyTelegraph('gargoyle');
          }
        }
      } else {
        // Flying Dusk Bat
        e.x += e.facing * 36 * dt;
        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.facing = 1;
        } else if (e.x >= e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.facing = -1;
        }
        let targetY = e.baseY + Math.sin(this.worldTime * 3.6 + e.phase) * 12;
        if (this.phase === 'PLAYING' && Math.abs(p.x - e.x) < 88) {
          const dip = Math.max(-10, Math.min(20, p.y - 16 - e.baseY));
          targetY += dip * 0.45;
        }
        e.y += (targetY - e.y) * Math.min(1, dt * 6);
      }
    }
  }

  private stepProjectiles(dt: number): void {
    const p = this.player;
    const { w: pw, h: ph } = this.getHitboxSize(p.crouching);
    const phw = pw / 2;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      if (pr.life <= 0) {
        if (!pr.fromEnemy && (pr.kind === 'comet' || pr.kind === 'nova')) {
          this.triggerCrystalBloom(
            pr.x,
            pr.y,
            pr.kind === 'nova' ? 'supernova' : 'bloom',
            pr.kind === 'nova' ? 38 : 24,
            1
          );
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.gravity) {
        pr.vy += pr.gravity * dt;
      }

      pr.x += pr.vx * dt;
      if (pr.kind === 'vortex' && pr.baseY !== undefined && pr.wavePhase !== undefined) {
        const elapsed = pr.maxLife - pr.life;
        pr.y = pr.baseY + Math.sin(elapsed * 16 + pr.wavePhase) * 14;
        pr.rotation += 13 * dt;
      } else {
        pr.y += pr.vy * dt;
        if (pr.kind === 'nova' || pr.kind === 'enemy_orb') {
          pr.rotation += 11 * dt;
        } else if (pr.kind === 'comet' || pr.kind === 'bolt') {
          pr.rotation = Math.atan2(pr.vy, pr.vx);
        }
      }

      if (Math.random() > 0.28) {
        this.pushParticle({
          x: pr.x,
          y: pr.y,
          vx: -pr.vx * 0.09 + (Math.random() * 18 - 9),
          vy: -pr.vy * 0.06 + (Math.random() * 18 - 9),
          life: 0.25,
          maxLife: 0.25,
          size: pr.kind === 'nova' || pr.kind === 'comet' || pr.fromEnemy ? 2 : 1,
          color: pr.fromEnemy
            ? '#fb7185'
            : pr.kind === 'nova'
            ? '#ffffff'
            : pr.kind === 'comet' || pr.kind === 'vortex'
            ? '#f0abfc'
            : '#c084fc',
          kind: pr.kind === 'nova' ? 'ember' : 'spark',
          gravity: 0,
          windFactor: 0.2,
        });
      }

      let hitWall = false;
      for (const plat of this.level.platforms) {
        if (plat.crumbleState === 'broken') continue;
        if (plat.oneWay && pr.vy < 0) continue;
        if (
          pr.x + pr.radius > plat.x &&
          pr.x - pr.radius < plat.x + plat.w &&
          pr.y + pr.radius > plat.y &&
          pr.y - pr.radius < plat.y + plat.h
        ) {
          hitWall = true;
          break;
        }
      }
      if (!hitWall) {
        for (const sh of this.storyShutters) {
          if (sh.opened) continue;
          if (
            pr.x + pr.radius > sh.x &&
            pr.x - pr.radius < sh.x + sh.w &&
            pr.y + pr.radius > sh.y &&
            pr.y - pr.radius < sh.y + sh.h
          ) {
            hitWall = true;
            break;
          }
        }
      }

      if (hitWall) {
        if (pr.fromEnemy) {
          this.spawnBurst(pr.x, pr.y, 10, '#fb7185', 'spark');
          this.spawnRing(pr.x, pr.y, '#fda4af', 0.8);
        } else if (pr.kind === 'nova') {
          this.triggerCrystalBloom(pr.x, pr.y, 'supernova', 44, 2);
          this.burstNovaShards(pr.x, pr.y);
        } else if (pr.kind === 'comet') {
          this.triggerCrystalBloom(pr.x, pr.y, 'bloom', 28, 1);
        } else {
          this.spawnBurst(pr.x, pr.y, 14, '#e879f9', 'spark');
          this.spawnRing(pr.x, pr.y, '#c084fc', 0.85);
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.fromEnemy) {
        if (
          this.phase === 'PLAYING' &&
          pr.x + pr.radius >= p.x - phw + 1 &&
          pr.x - pr.radius <= p.x + phw - 1 &&
          pr.y + pr.radius >= p.y - ph + 2 &&
          pr.y - pr.radius <= p.y - 1
        ) {
          this.damagePlayer(pr.x);
          this.spawnBurst(pr.x, pr.y, 14, '#fb7185', 'spark');
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      let removeProjectile = false;

      if (this.mode === 'story') {
        for (const target of this.hubTargets) {
          const dx = pr.x - target.x;
          const dy = pr.y - target.y;
          const hitDist = pr.radius + target.radius + 3;
          if (dx * dx + dy * dy <= hitDist * hitDist) {
            this.handleTrainingTargetHit(target, pr.x, pr.y);
            removeProjectile = true;
            break;
          }
        }
      }

      if (!removeProjectile) {
        for (let j = this.level.enemies.length - 1; j >= 0; j--) {
          const e = this.level.enemies[j];
          if (pr.hitIds && pr.hitIds.includes(e.id)) continue;
          const eb = this.getEnemyBounds(e);
          if (
            pr.x + pr.radius >= eb.left &&
            pr.x - pr.radius <= eb.right &&
            pr.y + pr.radius >= eb.top &&
            pr.y - pr.radius <= eb.bottom
          ) {
            this.damageEnemy(e, pr.damage, pr.x, false);
            if (pr.hitIds) pr.hitIds.push(e.id);
            if (pr.pierceLeft && pr.pierceLeft > 0) {
              pr.pierceLeft -= 1;
              this.spawnBurst(pr.x, pr.y, 12, '#fae8ff', 'spark');
            } else {
              removeProjectile = true;
            }
            break;
          }
        }
      }

      if (removeProjectile) {
        if (pr.kind === 'nova') {
          this.triggerCrystalBloom(pr.x, pr.y, 'supernova', 44, 2);
          this.burstNovaShards(pr.x, pr.y);
        } else if (pr.kind === 'comet' || pr.kind === 'vortex') {
          this.triggerCrystalBloom(pr.x, pr.y, 'bloom', 28, 1);
        } else {
          this.spawnBurst(pr.x, pr.y, 14, '#e879f9', 'spark');
          this.spawnRing(pr.x, pr.y, '#f0abfc', 0.9);
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  private burstNovaShards(x: number, y: number): void {
    this.spawnBurst(x, y, 36, '#f0abfc', 'spark');
    this.spawnBurst(x, y, 14, '#ffffff', 'ember');
    this.spawnRing(x, y, '#ffffff', 1.8);
    this.spawnRing(x, y, '#e879f9', 1.2);
    const dirs = [
      { vx: 175, vy: -115 },
      { vx: 175, vy: 115 },
      { vx: -175, vy: -115 },
      { vx: -175, vy: 115 },
    ];
    for (const d of dirs) {
      this.projectiles.push({
        id: this.nextCombatId++,
        kind: 'mini',
        x,
        y,
        vx: d.vx,
        vy: d.vy,
        damage: 1,
        life: 0.42,
        maxLife: 0.42,
        rotation: Math.atan2(d.vy, d.vx),
        radius: 3,
      });
    }
  }

  private stepSlashArcs(dt: number): void {
    const p = this.player;
    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      const s = this.slashArcs[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.slashArcs.splice(i, 1);
        continue;
      }
      s.x = p.x + p.facing * 8;
      s.y = p.y - (p.crouching ? 10 : 16);
    }
  }

  private stepCrystalBursts(dt: number): void {
    for (let i = this.crystalBursts.length - 1; i >= 0; i--) {
      this.crystalBursts[i].life -= dt;
      if (this.crystalBursts[i].life <= 0) {
        this.crystalBursts.splice(i, 1);
      }
    }
  }

  private stepEruptions(dt: number): void {
    for (let i = this.eruptions.length - 1; i >= 0; i--) {
      const er = this.eruptions[i];
      er.life -= dt;
      if (er.life <= 0) {
        this.eruptions.splice(i, 1);
        continue;
      }
      for (let k = 0; k < 4; k++) {
        this.pushParticle({
          x: er.x + (Math.random() * 44 - 22),
          y: er.y - 4 - Math.random() * 38,
          vx: (Math.random() - 0.5) * 52,
          vy: -65 - Math.random() * 95,
          life: 0.36,
          maxLife: 0.36,
          size: Math.random() > 0.4 ? 2 : 1,
          color: k === 0 ? '#ffffff' : k === 1 ? '#fde68a' : '#f0abfc',
          kind: k === 2 ? 'ember' : 'spark',
          gravity: 95,
          windFactor: 0.4,
        });
      }
    }
  }

  private resolveActionState(p: PlayerState): ActionState {
    if (p.dashing) return 'dash';
    if (p.gliding) return 'glide';
    if (!p.grounded) {
      if (p.vy < 0) return p.airJumpsLeft === 0 ? 'double_jump' : 'jump';
      return 'fall';
    }
    if (p.crouching) {
      return Math.abs(p.vx) > 10 ? 'crouch_walk' : 'crouch';
    }
    if (Math.abs(p.vx) > 12) return 'walk';
    return 'idle';
  }

  private getHitboxSize(crouching: boolean): { w: number; h: number } {
    return crouching ? { w: CROUCH_W, h: CROUCH_H } : { w: STAND_W, h: STAND_H };
  }

  private hasHeadroomToStand(p: PlayerState): boolean {
    const hw = STAND_W / 2;
    const topY = p.y - STAND_H;
    const botY = p.y - CROUCH_H;
    for (const plat of this.level.platforms) {
      if (plat.oneWay || plat.crumbleState === 'broken') continue;
      if (p.x + hw > plat.x && p.x - hw < plat.x + plat.w) {
        if (topY < plat.y + plat.h && botY > plat.y) {
          return false;
        }
      }
    }
    for (const sh of this.storyShutters) {
      if (sh.opened) continue;
      if (p.x + hw > sh.x && p.x - hw < sh.x + sh.w) {
        if (topY < sh.y + sh.h && botY > sh.y) {
          return false;
        }
      }
    }
    return true;
  }

  private moveAndCollide(dt: number): void {
    const p = this.player;
    const { w, h } = this.getHitboxSize(p.crouching);
    const hw = w / 2;

    p.x += p.vx * dt;
    for (const plat of this.level.platforms) {
      if (plat.oneWay || plat.crumbleState === 'broken') continue;
      if (p.y > plat.y + 1 && p.y - h < plat.y + plat.h - 1) {
        if (p.x + hw > plat.x && p.x - hw < plat.x + plat.w) {
          if (p.vx > 0) {
            p.x = plat.x - hw;
            p.vx = 0;
          } else if (p.vx < 0) {
            p.x = plat.x + plat.w + hw;
            p.vx = 0;
          }
        }
      }
    }
    for (const sh of this.storyShutters) {
      if (sh.opened) continue;
      if (p.y > sh.y + 1 && p.y - h < sh.y + sh.h - 1) {
        if (p.x + hw > sh.x && p.x - hw < sh.x + sh.w) {
          if (p.vx > 0) {
            p.x = sh.x - hw;
            p.vx = 0;
          } else if (p.vx < 0) {
            p.x = sh.x + sh.w + hw;
            p.vx = 0;
          }
        }
      }
    }

    const prevY = p.y;
    const prevGrounded = p.grounded;
    const impactVy = p.vy;
    p.y += p.vy * dt;
    p.grounded = false;

    for (const plat of this.level.platforms) {
      if (plat.crumbleState === 'broken') continue;
      if (p.x + hw <= plat.x || p.x - hw >= plat.x + plat.w) continue;

      if (plat.oneWay) {
        if (p.vy >= 0 && prevY <= plat.y + 4 && p.y >= plat.y) {
          if (plat.kind === 'bounce') {
            p.y = plat.y;
            p.vy = -348;
            p.grounded = false;
            p.gliding = false;
            p.airJumpsLeft = 1;
            p.airDashesLeft = 1;
            p.scaleX = 0.72;
            p.scaleY = 1.34;
            this.audio.stopGlideHum();
            this.audio.playBouncePad();
            this.spawnBurst(plat.x + plat.w / 2, plat.y, 20, '#f0abfc', 'spark');
            this.spawnRing(plat.x + plat.w / 2, plat.y, '#67e8f9', 1.45);
            this.spawnCombatText(plat.x + plat.w / 2, plat.y - 12, 'LOMPAT TINGGI!', '#67e8f9', 0.9);
            return;
          }

          p.y = plat.y;
          p.vy = 0;
          p.grounded = true;

          if (plat.kind === 'moving') {
            p.x += plat.dx ?? 0;
            p.y += plat.dy ?? 0;
          } else if (plat.kind === 'crumbling' && plat.crumbleState === 'solid') {
            plat.crumbleState = 'shaking';
            plat.crumbleTimer = 0.65;
          }
        }
        continue;
      }

      if (p.y > plat.y && p.y - h < plat.y + plat.h) {
        if (p.vy >= 0 && prevY <= plat.y + 6) {
          p.y = plat.y;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy < 0 && prevY - h >= plat.y + plat.h - 6) {
          p.y = plat.y + plat.h + h;
          p.vy = 0;
        }
      }
    }

    if (!prevGrounded && p.grounded) {
      p.gliding = false;
      this.audio.stopGlideHum();
      const heavy = impactVy > 220;
      p.scaleX = heavy ? 1.28 : 1.16;
      p.scaleY = heavy ? 0.72 : 0.84;
      if (heavy) {
        this.triggerShake(1.8, 0.08);
        this.spawnRing(p.x, p.y - 1, '#c4b5fd');
      }
      this.audio.playLand(heavy);
      this.spawnBurst(p.x, p.y, heavy ? 16 : 8, '#b8a9eb', 'dust');
    }
  }

  private getUpdraftAt(x: number, y: number) {
    for (const u of this.level.updrafts) {
      if (x >= u.x && x <= u.x + u.w && y >= u.y && y <= u.y + u.h) {
        return u;
      }
    }
    return null;
  }

  private stepInteractions(prevPlayerY: number): void {
    const p = this.player;
    const { w, h } = this.getHitboxSize(p.crouching);
    const hw = w / 2;
    const centerY = p.y - h / 2;

    // 1. Enemies (Mario-style head stomp, Moonlight Surge ram, or take damage)
    for (let i = this.level.enemies.length - 1; i >= 0; i--) {
      const e = this.level.enemies[i];
      const eb = this.getEnemyBounds(e);
      if (
        p.x + hw - 1 > eb.left &&
        p.x - hw + 1 < eb.right &&
        p.y > eb.top + 1 &&
        p.y - h < eb.bottom - 1
      ) {
        if (p.crystalTimer > 0) {
          this.damageEnemy(e, 3, p.x);
          continue;
        }
        if (p.vy > 0 && prevPlayerY <= eb.top + 8) {
          p.vy = -215;
          p.airJumpsLeft = 1;
          p.scaleX = 1.24;
          p.scaleY = 0.78;
          this.damageEnemy(e, 1, p.x, false, true);
          break;
        } else {
          this.damagePlayer(e.x);
          break;
        }
      }
    }

    // 2. Spiked Brambles
    for (const b of this.level.brambles) {
      if (
        p.x + hw - 2 > b.x + 2 &&
        p.x - hw + 2 < b.x + b.w - 2 &&
        p.y > b.y - b.h + 2 &&
        p.y - h < b.y
      ) {
        this.damagePlayer(b.x + b.w / 2);
        break;
      }
    }

    // 3. Swinging Lanterns
    for (const sl of this.level.swingingLanterns) {
      const closestX = Math.max(p.x - hw, Math.min(sl.bobX, p.x + hw));
      const closestY = Math.max(p.y - h, Math.min(sl.bobY, p.y));
      const dx = sl.bobX - closestX;
      const dy = sl.bobY - closestY;
      if (dx * dx + dy * dy <= 5.5 * 5.5) {
        this.damagePlayer(sl.bobX);
        break;
      }
    }

    // 4. Starlight Feathers
    for (const f of this.level.feathers) {
      if (f.collected) continue;
      const dx = p.x - f.x;
      const dy = centerY - f.y;
      if (dx * dx + dy * dy <= 16 * 16) {
        f.collected = true;
        this.feathersCollected += 1;
        if (this.feathersCollected % 8 === 0 && this.hearts < MAX_HEARTS) {
          this.hearts += 1;
          this.audio.playHeartPickup();
        } else {
          this.audio.playFeatherCollect();
        }
        this.spawnBurst(f.x, f.y, 22, '#fde68a', 'spark');
        this.spawnRing(f.x, f.y, '#fef08a');
        this.emitHud(true);
      }
    }

    // 5. Moonlight Crystal Power-Up (Rare)
    for (const c of this.level.crystals) {
      if (c.collected) continue;
      const dx = p.x - c.x;
      const dy = centerY - c.y;
      if (dx * dx + dy * dy <= 18 * 18) {
        c.collected = true;
        p.crystalTimer = CRYSTAL_DURATION;
        p.dashCooldown = 0;
        p.airDashesLeft = 1;
        p.airJumpsLeft = 1;
        this.audio.playCrystalPickup();
        this.triggerShake(2.2, 0.12);
        this.spawnBurst(c.x, c.y, 28, '#67e8f9', 'spark');
        this.spawnBurst(c.x, c.y, 12, '#e0f2fe', 'feather');
        this.spawnRing(c.x, c.y, '#38bdf8');
        this.emitHud(true);
      }
    }

    // 6. Extra Heart Pickups (Rare)
    for (const hp of this.level.heartPickups) {
      if (hp.collected) continue;
      const dx = p.x - hp.x;
      const dy = centerY - hp.y;
      if (dx * dx + dy * dy <= 17 * 17) {
        hp.collected = true;
        if (this.hearts < MAX_HEARTS) {
          this.hearts += 1;
        } else {
          this.feathersCollected += 3;
        }
        this.audio.playHeartPickup();
        this.spawnBurst(hp.x, hp.y, 22, '#fb7185', 'spark');
        this.spawnRing(hp.x, hp.y, '#fda4af');
        this.emitHud(true);
      }
    }

    // 7. Checkpoint Lanterns & Smooth Biome Transitions (detect biome even while gliding high)
    for (const l of this.level.lanterns) {
      const dx = Math.abs(p.x - l.x);
      const dy = Math.abs(p.y - l.y);
      if (dx < 36) {
        this.activeZoneName = l.zoneName;
        if (l.biome !== this.activeBiome) {
          this.setBiomeSmooth(l.biome);
          this.audio.playBiomeEnter();
          this.spawnCombatText(p.x, p.y - 42, BIOME_LABELS[l.biome].toUpperCase(), '#fde68a', 1.1);
        }
        if (dx < 26 && dy < 40 && !l.activated) {
          l.activated = true;
          p.spawnX = l.x;
          p.spawnY = l.y;
          this.audio.playLanternActivate();
          this.spawnBurst(l.x, l.y - 18, 20, '#fbbf24', 'spark');
          this.spawnRing(l.x, l.y - 18, '#fde68a');
          this.emitHud(true);
        }
      }
    }
  }

  private restoreCrystalEnergy(amount: number): void {
    const p = this.player;
    const prev = p.crystalEnergy;
    p.crystalEnergy = Math.min(p.maxCrystalEnergy, prev + amount);
    if (p.crystalOverheated && p.crystalEnergy >= p.maxCrystalEnergy) {
      p.crystalOverheated = false;
      this.audio.playCrystalReady();
      this.spawnBurst(p.x, p.y - 16, 16, '#f0abfc', 'spark');
      this.spawnRing(p.x, p.y - 16, '#67e8f9', 1.25);
      this.spawnCombatText(p.x, p.y - 34, 'KRISTAL PENUH!', '#67e8f9', 1.0);
    }
  }

  private triggerSlowMo(scale: number, duration: number, zoomOffset = 1.045): void {
    if (this.reducedMotion) return;
    this.timeScale = Math.min(this.timeScale, scale);
    this.slowMoTimer = Math.max(this.slowMoTimer, duration);
    const zoomed = this.getBaseCamZoom() + Math.max(0, zoomOffset - 1);
    this.targetCamZoom = Math.max(this.targetCamZoom, zoomed);
    this.camZoom = Math.max(this.camZoom, zoomed);
    if (scale <= 0.34) {
      this.audio.playSlowMoBoom();
    }
  }

  private spawnCombatText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ): void {
    this.combatTexts.push({
      id: this.nextCombatId++,
      x: Math.round(x),
      y: Math.round(y),
      vy: -28,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
      scale,
    });
  }

  private stepPlatforms(dt: number): void {
    for (const plat of this.level.platforms) {
      if (plat.kind === 'moving' && plat.originX !== undefined && plat.originY !== undefined) {
        const prevX = plat.x;
        const prevY = plat.y;
        const offset =
          Math.sin(this.worldTime * (plat.moveSpeed ?? 1.4) + (plat.movePhase ?? 0)) *
          (plat.moveRange ?? 28);
        if (plat.moveAxis === 'y') {
          plat.y = plat.originY + offset;
        } else {
          plat.x = plat.originX + offset;
        }
        plat.dx = plat.x - prevX;
        plat.dy = plat.y - prevY;
      } else if (plat.kind === 'crumbling') {
        if (plat.crumbleState === 'shaking') {
          plat.crumbleTimer = (plat.crumbleTimer ?? 0) - dt;
          if ((plat.crumbleTimer ?? 0) <= 0) {
            plat.crumbleState = 'broken';
            plat.crumbleTimer = 2.9;
            this.audio.playPlatformCrumble();
            this.spawnBurst(plat.x + plat.w / 2, plat.y + 4, 16, '#8b75c9', 'dust');
          }
        } else if (plat.crumbleState === 'broken') {
          plat.crumbleTimer = (plat.crumbleTimer ?? 0) - dt;
          if ((plat.crumbleTimer ?? 0) <= 0) {
            plat.crumbleState = 'solid';
            this.spawnBurst(plat.x + plat.w / 2, plat.y + 4, 10, '#c4b5fd', 'spark');
          }
        }
      }
    }
  }

  private stepHitSlashes(dt: number): void {
    for (let i = this.hitSlashes.length - 1; i >= 0; i--) {
      this.hitSlashes[i].life -= dt;
      if (this.hitSlashes[i].life <= 0) {
        this.hitSlashes.splice(i, 1);
      }
    }
  }

  private stepCombatTexts(dt: number): void {
    for (let i = this.combatTexts.length - 1; i >= 0; i--) {
      const ct = this.combatTexts[i];
      ct.life -= dt;
      ct.y += ct.vy * dt;
      ct.vy *= 0.94;
      if (ct.life <= 0) {
        this.combatTexts.splice(i, 1);
      }
    }
  }

  private pushParticle(pt: Particle): void {
    if (this.particles.length >= MAX_PARTICLES) {
      this.particles.shift();
    }
    this.particles.push(pt);
  }

  private spawnRing(x: number, y: number, color: string, size = 1): void {
    this.pushParticle({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.28,
      maxLife: 0.28,
      size,
      color,
      kind: 'ring',
      gravity: 0,
      windFactor: 0,
    });
  }

  private stepParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.vx += this.windStrength * pt.windFactor * dt;
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
  }

  private stepAfterimages(dt: number): void {
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) {
        this.afterimages.splice(i, 1);
      }
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    kind: Particle['kind']
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = kind === 'feather' ? 28 + Math.random() * 52 : 20 + Math.random() * 68;
      this.pushParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'dust' ? 22 : 12),
        life: kind === 'feather' ? 0.58 : 0.38,
        maxLife: kind === 'feather' ? 0.58 : 0.38,
        size: Math.random() > 0.6 ? 2 : 1,
        color,
        kind,
        gravity: kind === 'feather' ? 36 : 125,
        windFactor: kind === 'feather' ? 1.1 : 0.35,
      });
    }
  }

  private triggerShake(magnitude: number, duration: number): void {
    if (this.reducedMotion) return;
    this.shakeMagnitude = magnitude;
    this.shakeTimer = duration;
  }

  private getCameraTargets(): { targetX: number; targetY: number } {
    const p = this.player;
    const z = Math.max(1, this.camZoom);
    const halfVisW = VIEW_WIDTH / 2 / z;
    const halfVisH = VIEW_HEIGHT / 2 / z;
    const minCamX = halfVisW - VIEW_WIDTH / 2;
    const maxCamX = this.mode === 'story' ? Math.max(minCamX, this.storyRoomMaxX - VIEW_WIDTH / 2 - halfVisW) : Infinity;
    const minCamY = halfVisH - VIEW_HEIGHT / 2;
    const maxCamY = Math.max(minCamY, WORLD_HEIGHT - VIEW_HEIGHT / 2 - halfVisH);

    const lookAhead = p.facing * 34 + p.vx * 0.14;
    const rawX = p.x - VIEW_WIDTH / 2 + lookAhead;
    const targetX = Math.max(minCamX, Math.min(maxCamX, rawX));
    const rawY = p.y - VIEW_HEIGHT * 0.62;
    const targetY = Math.max(minCamY, Math.min(maxCamY, rawY));
    return { targetX, targetY };
  }

  private snapCameraToPlayer(): void {
    const { targetX, targetY } = this.getCameraTargets();
    this.camX = targetX;
    this.camY = targetY;
  }

  private updateCamera(dt: number): void {
    const { targetX, targetY } = this.getCameraTargets();
    const smooth = 1 - Math.exp(-8.5 * dt);
    this.camX += (targetX - this.camX) * smooth;
    this.camY += (targetY - this.camY) * smooth;
  }

  private getNearbyInteractable(): StoryInteractable | null {
    if (this.mode !== 'story' || this.phase !== 'PLAYING') return null;
    const p = this.player;
    let best: StoryInteractable | null = null;
    let bestDist = Infinity;
    for (const item of this.hubInteractables) {
      const dx = Math.abs(p.x - item.x);
      const dy = Math.abs(p.y - item.y);
      if (dx <= item.radiusX && dy <= item.radiusY && dx < bestDist) {
        best = item;
        bestDist = dx;
      }
    }
    return best;
  }

  private buildStoryRenderContext(): StoryRenderContext | undefined {
    if (this.mode !== 'story' || this.phase === 'TITLE_MENU') return undefined;
    const nearby = !this.activeDialog && !this.memoryWallOpen ? this.getNearbyInteractable() : null;
    const loc = this.storyProgress.location;
    const anchorX = loc === 'W1_R03' ? 348 : 164;
    const anchorActive =
      loc === 'W1_R03' ? this.storyProgress.w1R03AnchorActivated : this.storyProgress.anchorActivated;

    return {
      active: true,
      location: loc,
      npcs: this.hubNpcs,
      trainingTargets: this.hubTargets,
      scanBeams: this.storyScanBeams,
      shutters: this.storyShutters,
      interactables: this.hubInteractables,
      collectedIds: [
        ...this.storyProgress.w1ShardsCollected,
        ...this.storyProgress.mapFragmentsFound,
        ...(this.storyProgress.gotPipShard ? ['pip_lens_shard_pickup'] : []),
      ],
      flippedSwitches: this.storyProgress.w1SwitchesFlipped,
      pipCompanion: {
        active: this.storyProgress.pipHealed && loc !== 'HUB_01',
        x: this.pipCompanionX,
        y: this.pipCompanionY,
      },
      lockdownTimer: this.lockdownTimer,
      stealthExposure: this.stealthExposure,
      memoryWallX: 462,
      memoryWallY: 304,
      memoryWallChecked: this.storyProgress.memoryWallChecked,
      restingAnchorX: anchorX,
      restingAnchorY: 304,
      anchorActivated: anchorActive,
      northGateX: 892,
      northGateY: 304,
      prologReadyForGate: isPrologReadyForGate(this.storyProgress),
      nearbyPrompt: nearby
        ? {
            x: nearby.x,
            y:
              nearby.kind === 'memory_wall'
                ? nearby.y - 96
                : nearby.kind === 'north_gate' || nearby.kind === 'w1_r04_gate'
                  ? nearby.y - 104
                  : nearby.kind === 'door_portal'
                    ? nearby.y - 78
                    : nearby.y - 36,
            label: nearby.label,
            keyHint: nearby.keyHint,
          }
        : null,
    };
  }

  private saveStoryProgress(): void {
    this.hasSavedStory = true;
    try {
      window.localStorage.setItem(STORY_SAVE_KEY, serializeStorySave(this.storyProgress));
    } catch {
      // Ignore storage errors
    }
  }

  private openDialog(
    id: string,
    lines: DialogLine[],
    onCompleteEffect?: DialogSession['onCompleteEffect']
  ): void {
    if (lines.length === 0) return;
    this.clearHeldInputs();
    const first = lines[0];
    this.activeDialog = {
      id,
      lines,
      lineIndex: 0,
      awaitingChoice: Boolean(first.choices && first.choices.length > 0),
      onCompleteEffect,
    };
    this.audio.playDialogBlip(first.speaker);
    this.emitHud(true);
  }

  public interact(): boolean {
    if (this.mode !== 'story' || this.phase !== 'PLAYING') return false;
    if (this.memoryWallOpen) {
      this.closeMemoryWall();
      return true;
    }
    if (this.activeDialog) {
      if (!this.activeDialog.awaitingChoice) {
        this.advanceDialog();
      }
      return true;
    }

    const nearby = this.getNearbyInteractable();
    if (!nearby) return false;

    this.audio.unlock();
    if (nearby.kind === 'npc_timo') {
      if (!this.storyProgress.metTimo) {
        this.openDialog('timo_intro', buildTimoIntroDialog(), 'mark_timo_met');
      } else {
        this.openDialog('timo_follow', buildTimoFollowUpDialog(this.storyProgress));
      }
      return true;
    }

    if (nearby.kind === 'npc_pip') {
      if (!this.storyProgress.metPip) {
        this.openDialog('pip_intro', buildPipIntroDialog(), 'mark_pip_met');
      } else if (this.storyProgress.gotPipShard && !this.storyProgress.pipHealed) {
        const res = healPipWithLensShard(this.storyProgress);
        if (res.newlyHealed) {
          this.storyProgress = res.progress;
          this.saveStoryProgress();
          const pipNpc = this.hubNpcs.find((n) => n.id === 'pip');
          if (pipNpc) {
            this.pipCompanionX = pipNpc.x;
            this.pipCompanionY = pipNpc.y - 16;
          }
          this.hubNpcs = this.hubNpcs.filter((n) => n.id !== 'pip');
          this.hubInteractables = this.hubInteractables.filter((item) => item.id !== 'npc_pip');
          this.audio.playStoryChime();
          this.spawnBurst(nearby.x, nearby.y - 18, 28, '#fde68a', 'spark');
          this.spawnRing(nearby.x, nearby.y - 18, '#c084fc', 1.6);
          this.spawnCombatText(nearby.x, nearby.y - 36, 'PIP PULIH! +15 KEPING', '#fde68a', 1.1);
        }
        this.openDialog('pip_heal', buildPipFollowUpDialog(true, false));
      } else {
        this.openDialog(
          'pip_follow',
          buildPipFollowUpDialog(this.storyProgress.gotPipShard, this.storyProgress.pipHealed)
        );
      }
      return true;
    }

    if (nearby.kind === 'memory_wall') {
      this.openMemoryWall();
      return true;
    }

    if (nearby.kind === 'pip_lens_shard') {
      const res = collectPipLensShard(this.storyProgress);
      if (res.newlyCollected) {
        this.storyProgress = res.progress;
        this.saveStoryProgress();
        const idx = this.hubInteractables.indexOf(nearby);
        if (idx !== -1) this.hubInteractables.splice(idx, 1);
        this.audio.playCrystalPickup();
        this.spawnBurst(nearby.x, nearby.y - 14, 28, '#c084fc', 'spark');
        this.spawnRing(nearby.x, nearby.y - 14, '#fde68a', 1.5);
        this.spawnCombatText(nearby.x, nearby.y - 30, '+10 KEPING · LENS SHARD!', '#fde68a', 1.1);
        this.openDialog('pip_lens_shard', buildLensShardPickupDialog());
      }
      return true;
    }

    if (nearby.kind === 'map_fragment') {
      const res = collectMapFragment(this.storyProgress, nearby.id);
      if (res.newlyCollected) {
        this.storyProgress = res.progress;
        this.saveStoryProgress();
        const idx = this.hubInteractables.indexOf(nearby);
        if (idx !== -1) this.hubInteractables.splice(idx, 1);
        this.audio.playStoryChime();
        this.spawnBurst(nearby.x, nearby.y - 14, 26, '#fde68a', 'spark');
        this.spawnRing(nearby.x, nearby.y - 14, '#ede6f8', 1.5);
        this.spawnCombatText(nearby.x, nearby.y - 30, 'PETA #1! +15 KEPING', '#fde68a', 1.05);
        this.openDialog('map_fragment', buildMapFragmentDialog());
      }
      return true;
    }

    if (nearby.kind === 'facet_cache') {
      const reward = nearby.shardReward ?? 5;
      const res = collectSpireShard(this.storyProgress, nearby.id, reward);
      if (res.newlyCollected) {
        this.storyProgress = res.progress;
        this.saveStoryProgress();
        const idx = this.hubInteractables.indexOf(nearby);
        if (idx !== -1) this.hubInteractables.splice(idx, 1);
        this.audio.playFeatherCollect();
        this.spawnBurst(nearby.x, nearby.y - 12, 20, '#fde68a', 'spark');
        this.spawnRing(nearby.x, nearby.y - 12, '#c9a84c', 1.25);
        this.spawnCombatText(nearby.x, nearby.y - 26, `+${reward} KEPING CAHAYA!`, '#fde68a', 1.0);
        this.emitHud(true);
      }
      return true;
    }

    if (nearby.kind === 'echo_shrine') {
      const echoId = nearby.echoId ?? '';
      if (echoId) {
        this.storyProgress = unlockEcho(this.storyProgress, echoId);
        this.saveStoryProgress();
      }
      this.audio.playStoryChime();
      this.spawnBurst(nearby.x, nearby.y - 20, 22, '#b99ae1', 'spark');
      this.spawnRing(nearby.x, nearby.y - 20, '#fde68a', 1.35);
      this.openDialog('echo_shrine', buildEchoShrineDialog(echoId));
      return true;
    }

    if (nearby.kind === 'switch_plate') {
      const switchId = nearby.switchId ?? nearby.id;
      const res = flipSecuritySwitch(this.storyProgress, switchId);
      if (res.newlyFlipped) {
        this.storyProgress = res.progress;
        this.saveStoryProgress();
        for (const sh of this.storyShutters) {
          if (sh.switchId === switchId) {
            sh.opened = true;
            this.spawnBurst(sh.x + sh.w / 2, sh.y + sh.h / 2, 22, '#67e8f9', 'spark');
          }
        }
        nearby.label = 'Saklar Gerbang Aktif';
        this.audio.playSwitchFlip();
        this.triggerShake(2.2, 0.12);
        this.spawnBurst(nearby.x, nearby.y - 8, 22, '#fde68a', 'spark');
        this.spawnRing(nearby.x, nearby.y - 8, '#c9a84c', 1.4);
        this.spawnCombatText(nearby.x, nearby.y - 26, 'GERBANG JERUJI TERBUKA!', '#67e8f9', 1.05);
        this.emitHud(true);
      } else {
        this.audio.playDialogBlip('GATE');
        this.spawnCombatText(nearby.x, nearby.y - 24, 'SUDAH AKTIF', '#b99ae1', 0.9);
      }
      return true;
    }

    if (nearby.kind === 'door_portal') {
      if (nearby.lockedDuringLockdown && this.lockdownTimer > 0) {
        this.audio.playCrystalEmpty();
        this.spawnCombatText(nearby.x, nearby.y - 38, 'TERKUNCI SAAT LOCKDOWN!', '#fb7185', 1.0);
        return true;
      }
      if (
        nearby.requiresSwitchId &&
        !this.storyProgress.w1SwitchesFlipped.includes(nearby.requiresSwitchId)
      ) {
        this.audio.playDialogBlip('GATE');
        this.openDialog('locked_shutter', buildLockedShutterDialog());
        return true;
      }
      if (nearby.requiresPipHealed && !this.storyProgress.pipHealed) {
        this.audio.playDialogBlip('GATE');
        this.openDialog('locked_guardhouse', buildLockedGuardhouseDoorDialog());
        return true;
      }
      this.audio.playBiomeEnter();
      this.loadStoryRoom(
        nearby.targetLocation ?? 'HUB_01',
        nearby.targetSpawnX,
        nearby.targetSpawnY,
        true
      );
      return true;
    }

    if (nearby.kind === 'resting_anchor') {
      this.hearts = MAX_HEARTS;
      this.player.crystalEnergy = MAX_CRYSTAL_ENERGY;
      this.player.crystalOverheated = false;
      this.player.spawnX = nearby.x;
      this.player.spawnY = nearby.y;

      if (this.storyProgress.location === 'W1_R03') {
        const res = activateGuardhouseAnchor(this.storyProgress);
        this.storyProgress = res.progress;
        for (const l of this.level.lanterns) {
          l.activated = true;
        }
        nearby.label = 'Pulih & Simpan di Batu Simpan';
        this.saveStoryProgress();
        this.audio.playLanternActivate();
        this.spawnBurst(nearby.x, nearby.y - 18, 28, '#c9a84c', 'spark');
        this.spawnRing(nearby.x, nearby.y - 18, '#ede6f8', 1.5);
        if (res.firstTime) {
          this.spawnCombatText(nearby.x, nearby.y - 36, 'ANCHOR AKTIF! +20 KEPING', '#fde68a', 1.1);
        }
        this.openDialog('resting_anchor', buildRestingAnchorDialog(res.firstTime, true));
      } else {
        const firstTime = !this.storyProgress.anchorActivated;
        const anchorLantern = this.level.lanterns.find((l) => l.id === 801);
        if (anchorLantern) anchorLantern.activated = true;
        this.storyProgress = { ...this.storyProgress, anchorActivated: true };
        this.saveStoryProgress();
        this.audio.playLanternActivate();
        this.spawnBurst(nearby.x, nearby.y - 18, 24, '#c9a84c', 'spark');
        this.spawnRing(nearby.x, nearby.y - 18, '#ede6f8', 1.4);
        this.openDialog('resting_anchor', buildRestingAnchorDialog(firstTime, false));
      }
      return true;
    }

    if (nearby.kind === 'north_gate') {
      const ready = isPrologReadyForGate(this.storyProgress);
      const missing = getPrologMissingSteps(this.storyProgress);
      if (ready) {
        this.storyProgress = { ...this.storyProgress, gatePreviewed: true };
        const gateLantern = this.level.lanterns.find((l) => l.id === 802);
        if (gateLantern) gateLantern.activated = true;
        this.saveStoryProgress();
        this.audio.playBiomeEnter();
        this.spawnBurst(nearby.x, nearby.y - 38, 32, '#c9a84c', 'spark');
        this.spawnRing(nearby.x, nearby.y - 38, '#ede6f8', 1.7);
      } else {
        this.audio.playDialogBlip('GATE');
      }
      this.openDialog(
        'north_gate',
        buildNorthGateDialog(ready, missing, this.storyProgress.enteredSpire)
      );
      return true;
    }

    if (nearby.kind === 'w1_r04_gate') {
      const ready = this.storyProgress.w1R03AnchorActivated;
      if (ready) {
        this.storyProgress = { ...this.storyProgress, w1R04Previewed: true };
        this.saveStoryProgress();
        this.audio.playBiomeEnter();
        this.spawnBurst(nearby.x, nearby.y - 38, 30, '#c9a84c', 'spark');
        this.spawnRing(nearby.x, nearby.y - 38, '#ede6f8', 1.6);
      } else {
        this.audio.playDialogBlip('GATE');
      }
      this.openDialog('w1_r04_gate', buildW1R04GateDialog(ready));
      return true;
    }

    return false;
  }

  public advanceDialog(): void {
    const dlg = this.activeDialog;
    if (!dlg || dlg.awaitingChoice) return;

    const currentLine = dlg.lines[dlg.lineIndex];
    // For branched Timo/Pip intro lines, jumping to end completes dialog cleanly
    const isBranchEnd = (dlg.id === 'timo_intro' || dlg.id === 'pip_intro') && dlg.lineIndex >= 2;
    const nextIdx = dlg.lineIndex + 1;

    if (isBranchEnd || nextIdx >= dlg.lines.length) {
      const effect = dlg.onCompleteEffect;
      this.activeDialog = null;
      if (effect === 'mark_woke_up') {
        this.storyProgress = { ...this.storyProgress, wokeUp: true };
        this.saveStoryProgress();
      } else if (effect === 'mark_timo_met' && !this.storyProgress.metTimo) {
        this.storyProgress = { ...this.storyProgress, metTimo: true };
        this.saveStoryProgress();
      } else if (effect === 'mark_pip_met' && !this.storyProgress.metPip) {
        this.storyProgress = { ...this.storyProgress, metPip: true };
        this.saveStoryProgress();
      } else if (effect === 'mark_w1_entry_seen' && !this.storyProgress.w1EntrySeen) {
        this.storyProgress = { ...this.storyProgress, w1EntrySeen: true };
        this.saveStoryProgress();
      } else if (effect === 'enter_w1_r01') {
        this.audio.playBiomeEnter();
        this.loadStoryRoom('W1_R01', 98, 304, true);
        return;
      }
      this.audio.playDialogBlip(currentLine.speaker);
      this.emitHud(true);
      return;
    }

    const nextLine = dlg.lines[nextIdx];
    this.activeDialog = {
      ...dlg,
      lineIndex: nextIdx,
      awaitingChoice: Boolean(nextLine.choices && nextLine.choices.length > 0),
    };
    this.audio.playDialogBlip(nextLine.speaker);
    this.emitHud(true);
  }

  public selectDialogChoice(choiceId: DialogChoice['id']): void {
    const dlg = this.activeDialog;
    if (!dlg || !dlg.awaitingChoice) return;
    const current = dlg.lines[dlg.lineIndex];
    const picked = current.choices?.find((c) => c.id === choiceId);
    if (!picked) return;

    if (picked.effect === 'enter_w1_r01') {
      this.activeDialog = null;
      this.audio.playBiomeEnter();
      this.loadStoryRoom('W1_R01', 98, 304, true);
      return;
    }

    if (picked.effect === 'timo_gift_shards' || picked.effect === 'timo_guide_atrium') {
      const prevShards = this.storyProgress.facetShards;
      this.storyProgress = applyTimoChoice(this.storyProgress, choiceId);
      this.saveStoryProgress();
      if (this.storyProgress.facetShards > prevShards) {
        this.spawnCombatText(this.player.x, this.player.y - 36, '+15 KEPING CAHAYA!', '#fde68a', 1.1);
        this.spawnBurst(this.player.x, this.player.y - 20, 22, '#c9a84c', 'spark');
      }
      this.audio.playStoryChime();
    } else if (picked.effect === 'pip_tactical_choice' || picked.effect === 'pip_brave_choice') {
      const prevShards = this.storyProgress.facetShards;
      this.storyProgress = applyPipChoice(this.storyProgress, choiceId);
      this.saveStoryProgress();
      if (this.storyProgress.facetShards > prevShards) {
        this.spawnCombatText(this.player.x, this.player.y - 36, '+10 KEPING CAHAYA!', '#fde68a', 1.1);
        this.spawnBurst(this.player.x, this.player.y - 20, 22, '#c9a84c', 'spark');
      }
      this.audio.playStoryChime();
    }

    const nextIdx = picked.nextLineIndex ?? dlg.lineIndex + 1;
    if (nextIdx >= dlg.lines.length) {
      this.activeDialog = null;
    } else {
      const nextLine = dlg.lines[nextIdx];
      this.activeDialog = {
        ...dlg,
        lineIndex: nextIdx,
        awaitingChoice: Boolean(nextLine.choices && nextLine.choices.length > 0),
      };
    }
    this.emitHud(true);
  }

  public openMemoryWall(): void {
    if (this.mode !== 'story') return;
    this.clearHeldInputs();
    this.activeDialog = null;
    this.memoryWallOpen = true;
    if (!this.storyProgress.memoryWallChecked) {
      this.storyProgress = markMemoryWallChecked(this.storyProgress);
      this.saveStoryProgress();
      if (this.storyProgress.location === 'HUB_01') {
        this.spawnBurst(462, 266, 22, '#b99ae1', 'spark');
      }
    }
    this.audio.playStoryChime();
    this.emitHud(true);
  }

  public closeMemoryWall(): void {
    if (!this.memoryWallOpen) return;
    this.memoryWallOpen = false;
    this.audio.playDialogBlip('MEMORY');
    this.emitHud(true);
  }

  private handleTrainingTargetHit(target: TrainingTarget, hitX: number, hitY: number): void {
    const res = markTrainingTargetHit(this.storyProgress, target.id);
    if (res.newlyHit) {
      target.hit = true;
      this.storyProgress = res.progress;
      this.saveStoryProgress();
      this.audio.playTrainingTargetHit(res.justCompletedAll);
      this.spawnBurst(target.x, target.y, res.justCompletedAll ? 36 : 22, '#c9a84c', 'spark');
      this.spawnRing(target.x, target.y, '#ede6f8', res.justCompletedAll ? 1.8 : 1.3);
      this.spawnCombatText(
        target.x,
        target.y - 18,
        res.justCompletedAll ? 'LATIHAN SELESAI! +10 KEPING' : 'TEPAT SASARAN!',
        res.justCompletedAll ? '#fde68a' : '#f0abfc',
        res.justCompletedAll ? 1.15 : 0.95
      );
      this.emitHud(true);
    } else {
      this.audio.playDialogBlip('MEMORY');
      this.spawnBurst(hitX, hitY, 10, '#b99ae1', 'spark');
      this.spawnRing(target.x, target.y, '#c9a84c', 1.0);
    }
  }

  private draw(): void {
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0 && !this.reducedMotion) {
      shakeX = (Math.random() * 2 - 1) * this.shakeMagnitude;
      shakeY = (Math.random() * 2 - 1) * this.shakeMagnitude;
    }
    this.renderer.render(
      this.ctx,
      this.worldTime,
      this.weatherTransition,
      this.biomeTransition,
      this.windStrength,
      this.camX,
      this.camY,
      this.camZoom,
      shakeX,
      shakeY,
      this.level,
      this.player,
      this.sprites,
      this.particles,
      this.afterimages,
      this.projectiles,
      this.slashArcs,
      this.eruptions,
      this.crystalBursts,
      this.hitSlashes,
      this.combatTexts,
      this.impactFlashTimer > 0 ? this.impactFlashTimer / 0.14 : 0,
      this.buildStoryRenderContext()
    );
  }

  private emitHud(force: boolean): void {
    const p = this.player;
    const surging = p.crystalTimer > 0;
    const maxCd = surging ? DASH_COOLDOWN * 0.52 : DASH_COOLDOWN;
    const dashCooldownRatio = p.dashCooldown > 0 ? p.dashCooldown / maxCd : 0;
    const dashReady = p.dashCooldown <= 0 && (p.grounded || p.airDashesLeft > 0);
    const sec = Math.floor(this.elapsedSeconds);
    const distanceMeters = this.getDistanceMeters();
    const windRounded = Math.round(this.windStrength);
    const crystalTenths = Math.ceil(p.crystalTimer * 10);
    const activeCombo = p.comboResetTimer > 0 ? p.comboStep + 1 : 0;
    const energyRounded = Math.round(p.crystalEnergy);
    const nearby = this.getNearbyInteractable();
    const storySig =
      this.mode === 'story' || this.phase === 'TITLE_MENU'
        ? `${this.mode}|${this.hasSavedStory}|${this.storyProgress.location}|${this.storyProgress.metTimo}|${this.storyProgress.memoryWallChecked}|${this.storyProgress.movedLeftOrRight}|${this.storyProgress.jumpedOrGlided}|${this.storyProgress.dashed}|${this.storyProgress.crystalTargetIdsHit.length}|${this.storyProgress.anchorActivated}|${this.storyProgress.gatePreviewed}|${this.storyProgress.enteredSpire}|${this.storyProgress.metPip}|${this.storyProgress.gotPipShard}|${this.storyProgress.pipHealed}|${this.storyProgress.w1R03AnchorActivated}|${this.storyProgress.w1R04Previewed}|${this.storyProgress.w1SwitchesFlipped.length}|${this.storyProgress.w1ShardsCollected.length}|${this.storyProgress.mapFragmentsFound.length}|${this.storyProgress.facetShards}|${Math.round(this.stealthExposure * 20)}|${Math.ceil(this.lockdownTimer * 5)}|${this.memoryWallOpen}|${nearby?.id ?? ''}|${this.activeDialog?.id ?? ''}:${this.activeDialog?.lineIndex ?? -1}:${this.activeDialog?.awaitingChoice ?? false}`
        : this.mode;

    const key = `${this.phase}|${p.action}|${p.grounded}|${p.airJumpsLeft}|${dashReady}|${Math.round(
      dashCooldownRatio * 20
    )}|${p.gliding}|${p.crouching}|${p.weaponMode}|${activeCombo}|${energyRounded}|${
      p.crystalOverheated
    }|${this.enemiesDefeated}|${this.feathersCollected}|${distanceMeters}|${
      this.bestDistanceMeters
    }|${this.hearts}|${this.activeBiome}|${this.activeZoneName}|${this.weather}|${crystalTenths}|${windRounded}|${this.audio.isMuted()}|${sec}|${
      this.sprites.loadedFromSheet
    }|${storySig}`;

    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    this.onHudUpdate({
      phase: this.phase,
      action: p.action,
      grounded: p.grounded,
      airJumpsLeft: p.airJumpsLeft,
      airDashesLeft: p.airDashesLeft,
      dashReady,
      dashCooldownRatio,
      gliding: p.gliding,
      crouching: p.crouching,
      weaponMode: p.weaponMode,
      comboStep: activeCombo,
      crystalEnergy: energyRounded,
      maxCrystalEnergy: p.maxCrystalEnergy,
      crystalOverheated: p.crystalOverheated,
      enemiesDefeated: this.enemiesDefeated,
      feathersCollected: this.feathersCollected,
      distanceMeters,
      bestDistanceMeters: this.bestDistanceMeters,
      hearts: this.hearts,
      maxHearts: MAX_HEARTS,
      biome: this.activeBiome,
      biomeLabel: BIOME_LABELS[this.activeBiome],
      zoneName: this.activeZoneName,
      weather: this.weather,
      weatherLabel: WEATHER_LABELS[this.weather],
      crystalTimer: p.crystalTimer,
      windStrength: windRounded,
      muted: this.audio.isMuted(),
      elapsedSeconds: sec,
      spriteReady: this.sprites.loadedFromSheet,
      mode: this.mode,
      story: {
        mode: this.mode,
        location: this.storyProgress.location,
        locationName: getStoryLocationName(this.storyProgress.location),
        facetShards: this.storyProgress.facetShards,
        activeObjective: getActiveObjectiveText(this.storyProgress),
        checklist: getPrologChecklist(this.storyProgress),
        prologComplete: isPrologReadyForGate(this.storyProgress),
        pipCompanionActive: this.storyProgress.pipHealed && this.storyProgress.location !== 'HUB_01',
        stealthExposure: this.stealthExposure,
        lockdownRemaining: this.lockdownTimer,
        hasScanBeamsInRoom: this.storyScanBeams.length > 0,
        nearbyPrompt: nearby
          ? { id: nearby.id, kind: nearby.kind, label: nearby.label }
          : null,
        activeDialog: this.activeDialog ? { ...this.activeDialog } : null,
        memoryWallOpen: this.memoryWallOpen,
        hasSavedStory: this.hasSavedStory,
        progress: this.storyProgress,
      },
    });
  }
}
