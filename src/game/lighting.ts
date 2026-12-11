import { VIEW_HEIGHT, VIEW_WIDTH } from './level';
import { SanctuaryLevel } from './level';
import { rayBoxDistance, traceScanBeamFan, TracedScanBeam } from './scanBeam';
import { StoryRenderContext } from './storyTypes';
import {
  BiomeId,
  CrystalBurst,
  CrystalEruption,
  PlayerState,
  Projectile,
  SlashArc,
  TransitionState,
  WeatherType,
} from './types';

interface LightSource {
  x: number;
  y: number;
  radius: number;
  innerColor: string;
  midColor: string;
  glowColor: string;
  castShadows: boolean;
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const BASE_RAY_COUNT = 24;
const LIGHTMAP_SCALE = 1;
const BASE_ANGLES: number[] = Array.from(
  { length: BASE_RAY_COUNT },
  (_, i) => (Math.PI * 2 * i) / BASE_RAY_COUNT - Math.PI
);

// Aligned 1-to-1 with HUB_01 cathedral skylight openings in renderer.ts
export const HUB_SKYLIGHT_PIERS: ReadonlyArray<Box> = [
  { x0: -40, y0: 0, x1: 136, y1: 176 },
  { x0: 210, y0: 0, x1: 312, y1: 176 },
  { x0: 386, y0: 0, x1: 478, y1: 176 },
  { x0: 552, y0: 0, x1: 690, y1: 176 },
  { x0: 764, y0: 0, x1: 860, y1: 176 },
  { x0: 932, y0: 0, x1: 1000, y1: 176 },
];

export const HUB_SKYLIGHT_OPENINGS: ReadonlyArray<{ x0: number; x1: number }> = [
  { x0: 136, x1: 210 },
  { x0: 312, x1: 386 },
  { x0: 478, x1: 552 },
  { x0: 690, x1: 764 },
  { x0: 860, x1: 932 },
];

const BIOME_AMBIENT: Record<BiomeId, string> = {
  courtyard: '#5c4c91',
  spire: '#4e528c',
  horizon: '#6b457a',
  unity: '#604994',
  assembly: '#464178',
  archive: '#5d478f',
};

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  if (t <= 0) return hexA;
  if (t >= 1) return hexB;
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

interface TracedRay {
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  dist: number;
}

export class RayTracedLighting {
  private lightCanvas: HTMLCanvasElement;
  private lctx: CanvasRenderingContext2D;
  private bloomCanvas: HTMLCanvasElement;
  private bctx: CanvasRenderingContext2D;
  private angleBuffer: number[] = [];
  private blockersBuffer: Box[] = [];
  private lightsBuffer: LightSource[] = [];
  private nearbyBuffer: Box[] = [];

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = VIEW_WIDTH * LIGHTMAP_SCALE;
    this.lightCanvas.height = VIEW_HEIGHT * LIGHTMAP_SCALE;
    this.lctx = this.lightCanvas.getContext('2d')!;

    this.bloomCanvas = document.createElement('canvas');
    this.bloomCanvas.width = VIEW_WIDTH;
    this.bloomCanvas.height = VIEW_HEIGHT;
    this.bctx = this.bloomCanvas.getContext('2d')!;
  }

  public renderLighting(
    mainCtx: CanvasRenderingContext2D,
    time: number,
    weatherTrans: TransitionState<WeatherType>,
    biomeTrans: TransitionState<BiomeId>,
    camX: number,
    camY: number,
    level: SanctuaryLevel,
    player: PlayerState,
    projectiles: Projectile[],
    slashArcs: SlashArc[],
    eruptions: CrystalEruption[],
    crystalBursts: CrystalBurst[] = [],
    storyCtx?: StoryRenderContext
  ): void {
    const lctx = this.lctx;
    lctx.setTransform(LIGHTMAP_SCALE, 0, 0, LIGHTMAP_SCALE, 0, 0);
    lctx.imageSmoothingEnabled = true;

    // 1. Ambient nocturnal shadow floor smoothly blended across active biome & weather transitions
    const bt = smoothstep(biomeTrans.progress);
    const wt = smoothstep(weatherTrans.progress);
    const biomeBase = lerpHex(
      BIOME_AMBIENT[biomeTrans.from] || '#53457d',
      BIOME_AMBIENT[biomeTrans.to] || '#53457d',
      bt
    );
    const weatherColor = (w: WeatherType) =>
      w === 'stardust' ? '#513e7d' : w === 'aurora' ? '#3d4d70' : biomeBase;

    lctx.globalCompositeOperation = 'source-over';
    const isStory = Boolean(storyCtx?.active);
    const isHub = Boolean(storyCtx?.active && storyCtx.location === 'HUB_01');
    const isSpireRoom = Boolean(storyCtx?.active && storyCtx.location !== 'HUB_01');
    const baseAmbient = isHub
      ? '#43346e'
      : isSpireRoom
        ? storyCtx?.location === 'W1_R03'
          ? '#463770'
          : '#332859'
        : lerpHex(weatherColor(weatherTrans.from), weatherColor(weatherTrans.to), wt);
    lctx.fillStyle = baseAmbient;
    lctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // 2. Collect visible solid light-blocking geometry in screen space
    const blockers = this.blockersBuffer;
    blockers.length = 0;
    for (const p of level.platforms) {
      // In Story Mode, elevated bridges & terraces cast crisp ray-traced shadows;
      // in Spire rooms only solid non-oneWay blocks (pillars, arches, walls) block Scan Beams.
      if (!isStory && p.oneWay) continue;
      if (isSpireRoom && p.oneWay) continue;
      if (isStory && p.kind === 'bounce') continue;
      if (p.crumbleState === 'broken') continue;
      if (p.x + p.w < camX - 240 || p.x > camX + VIEW_WIDTH + 240) continue;
      blockers.push({
        x0: p.x - camX,
        y0: p.y - camY,
        x1: p.x + p.w - camX,
        y1: p.y + p.h - camY,
      });
    }

    if (isSpireRoom && storyCtx) {
      for (const sh of storyCtx.shutters) {
        if (sh.opened) continue;
        blockers.push({
          x0: sh.x - camX,
          y0: sh.y - camY,
          x1: sh.x + sh.w - camX,
          y1: sh.y + sh.h - camY,
        });
      }
    }

    if (isHub && storyCtx) {
      // Clerestory ceiling piers separating the 5 skylight openings
      for (const pier of HUB_SKYLIGHT_PIERS) {
        blockers.push({
          x0: pier.x0 - camX,
          y0: pier.y0 - camY,
          x1: pier.x1 - camX,
          y1: pier.y1 - camY,
        });
      }

      // Memory Wall upper stone pediment & slender side buttresses
      const mx = storyCtx.memoryWallX;
      const my = storyCtx.memoryWallY;
      blockers.push(
        { x0: mx - 36 - camX, y0: my - 90 - camY, x1: mx + 36 - camX, y1: my - 80 - camY },
        { x0: mx - 34 - camX, y0: my - 80 - camY, x1: mx - 28 - camX, y1: my - camY },
        { x0: mx + 28 - camX, y0: my - 80 - camY, x1: mx + 34 - camX, y1: my - camY }
      );

      // Northern Gate twin pillars & overhead crown lintel
      const gx = storyCtx.northGateX;
      const gy = storyCtx.northGateY;
      blockers.push(
        { x0: gx - 28 - camX, y0: gy - 84 - camY, x1: gx - 16 - camX, y1: gy - camY },
        { x0: gx + 16 - camX, y0: gy - 84 - camY, x1: gx + 28 - camX, y1: gy - camY },
        { x0: gx - 32 - camX, y0: gy - 90 - camY, x1: gx + 32 - camX, y1: gy - 82 - camY }
      );

      // Tablet bases cast subtle sweeping shadows along the atrium floor as Tara moves past
      for (const tab of level.tablets) {
        blockers.push({
          x0: tab.x - 8 - camX,
          y0: tab.y - 14 - camY,
          x1: tab.x + 8 - camX,
          y1: tab.y - camY,
        });
      }
    }

    // 3. Directional Ray-Traced Moonlight Shafts (traced once, used in both lightmap & volumetric pass)
    const moonRays = isHub
      ? this.traceStorySkylightShafts(blockers, camX, camY)
      : isSpireRoom
        ? []
        : this.traceEndlessMoonlightShafts(blockers, camX, camY);
    this.drawMoonlightShaftsToLightmap(lctx, moonRays, isHub);

    // 3b. Trace Spire Scan Beams with real shadow occlusion behind cover pillars
    const tracedBeams: TracedScanBeam[] = [];
    if (isSpireRoom && storyCtx) {
      for (const beam of storyCtx.scanBeams) {
        if (beam.originX < camX - beam.range - 40 || beam.originX > camX + VIEW_WIDTH + beam.range + 40) {
          continue;
        }
        const screenBeam = {
          ...beam,
          originX: beam.originX - camX,
          originY: beam.originY - camY,
        };
        const traced = traceScanBeamFan(screenBeam, time, blockers, 28);
        if (traced.active && traced.points.length >= 2) {
          tracedBeams.push(traced);
        }
      }
      this.drawScanBeamsToLightmap(lctx, tracedBeams, storyCtx.lockdownTimer > 0);
    }

    // 4. Gather dynamic point lights in screen space
    const lights = this.lightsBuffer;
    lights.length = 0;

    // Tara's twilight aura (luminous cyan-violet when Moonlight Crystal is active!)
    const px = player.x - camX;
    const py = player.y - (player.crouching ? 9 : 16) - camY;
    const surging = player.crystalTimer > 0;
    lights.push({
      x: px,
      y: py,
      radius: surging
        ? 148
        : player.dashing
        ? 132
        : player.gliding
        ? 120
        : isStory
        ? 110
        : 92,
      innerColor: surging
        ? 'rgba(165, 243, 252, 0.98)'
        : player.dashing
        ? 'rgba(232, 224, 255, 0.96)'
        : isStory
        ? 'rgba(238, 230, 255, 0.94)'
        : 'rgba(218, 206, 255, 0.84)',
      midColor: surging
        ? 'rgba(56, 189, 248, 0.5)'
        : isStory
        ? 'rgba(162, 128, 248, 0.44)'
        : 'rgba(167, 139, 250, 0.36)',
      glowColor: surging
        ? 'rgba(103, 232, 249, 0.28)'
        : player.dashing
        ? 'rgba(196, 181, 253, 0.22)'
        : isStory
        ? 'rgba(178, 148, 252, 0.13)'
        : 'rgba(167, 139, 250, 0.1)',
      castShadows: true,
    });

    // Swinging hazard lanterns (dynamic pendulum lights casting sweeping shadows!)
    for (const sl of level.swingingLanterns) {
      const sx = sl.bobX - camX;
      const sy = sl.bobY - camY;
      if (sx < -130 || sx > VIEW_WIDTH + 130) continue;
      const flicker = 1 + Math.sin(time * 17 + sl.id * 2.3) * 0.04;
      lights.push({
        x: sx,
        y: sy,
        radius: 112 * flicker,
        innerColor: 'rgba(255, 168, 92, 0.96)',
        midColor: 'rgba(244, 63, 94, 0.42)',
        glowColor: 'rgba(251, 146, 60, 0.24)',
        castShadows: true,
      });
    }

    // Checkpoint lanterns
    for (const cl of level.lanterns) {
      if (!cl.activated) continue;
      const lx = cl.x - camX;
      const ly = cl.y - 18 - camY;
      if (lx < -110 || lx > VIEW_WIDTH + 110) continue;
      const pulse = 1 + Math.sin(time * 9 + cl.id) * 0.035;
      lights.push({
        x: lx,
        y: ly,
        radius: 96 * pulse,
        innerColor: 'rgba(253, 224, 130, 0.92)',
        midColor: 'rgba(245, 158, 11, 0.36)',
        glowColor: 'rgba(251, 191, 36, 0.18)',
        castShadows: true,
      });
    }

    // Starlight feathers (fast soft point glow)
    for (const f of level.feathers) {
      if (f.collected) continue;
      const fx = f.x - camX;
      const fy = f.y - camY;
      if (fx < -60 || fx > VIEW_WIDTH + 60) continue;
      lights.push({
        x: fx,
        y: fy,
        radius: 42,
        innerColor: 'rgba(254, 243, 199, 0.72)',
        midColor: 'rgba(251, 191, 36, 0.25)',
        glowColor: 'rgba(253, 224, 71, 0.14)',
        castShadows: false,
      });
    }

    // Moonlight Crystals (cyan ray-traced glow)
    for (const c of level.crystals) {
      if (c.collected) continue;
      const cx = c.x - camX;
      const cy = c.y - camY;
      if (cx < -90 || cx > VIEW_WIDTH + 90) continue;
      lights.push({
        x: cx,
        y: cy,
        radius: 76,
        innerColor: 'rgba(165, 243, 252, 0.92)',
        midColor: 'rgba(56, 189, 248, 0.38)',
        glowColor: 'rgba(103, 232, 249, 0.22)',
        castShadows: true,
      });
    }

    // Extra Heart Pickups (warm rose glow)
    for (const h of level.heartPickups) {
      if (h.collected) continue;
      const hx = h.x - camX;
      const hy = h.y - camY;
      if (hx < -70 || hx > VIEW_WIDTH + 70) continue;
      lights.push({
        x: hx,
        y: hy,
        radius: 56,
        innerColor: 'rgba(254, 205, 211, 0.85)',
        midColor: 'rgba(244, 63, 94, 0.32)',
        glowColor: 'rgba(251, 113, 133, 0.2)',
        castShadows: false,
      });
    }

    // Story Mode HUB_01 & Spire Room Ray-Traced Lights
    if (isHub && storyCtx) {
      const anchorFlicker = 1 + Math.sin(time * 8.5) * 0.03 + Math.cos(time * 13) * 0.015;
      // Resting Anchor warm amber-violet shrine firelight
      lights.push({
        x: storyCtx.restingAnchorX - camX,
        y: storyCtx.restingAnchorY - 20 - camY,
        radius: (storyCtx.anchorActivated ? 112 : 82) * anchorFlicker,
        innerColor: storyCtx.anchorActivated
          ? 'rgba(255, 232, 178, 0.96)'
          : 'rgba(214, 184, 255, 0.84)',
        midColor: storyCtx.anchorActivated
          ? 'rgba(218, 148, 72, 0.42)'
          : 'rgba(140, 102, 212, 0.34)',
        glowColor: storyCtx.anchorActivated
          ? 'rgba(232, 178, 92, 0.2)'
          : 'rgba(132, 92, 188, 0.14)',
        castShadows: true,
      });

      // Timo's Map Table Desk Lantern (offset to the lantern prop for realistic side-lighting & underside shadows)
      for (const npc of storyCtx.npcs) {
        const lampFlicker = 1 + Math.sin(time * 14 + 1.2) * 0.028 + Math.cos(time * 22) * 0.015;
        lights.push({
          x: npc.x + 30 - camX,
          y: npc.y - 18 - camY,
          radius: 92 * lampFlicker,
          innerColor: 'rgba(255, 234, 172, 0.96)',
          midColor: 'rgba(226, 150, 62, 0.42)',
          glowColor: 'rgba(251, 191, 36, 0.2)',
          castShadows: true,
        });
      }

      // Memory Wall central mystical rune core (glows from between the twin side pilasters!)
      lights.push({
        x: storyCtx.memoryWallX - camX,
        y: storyCtx.memoryWallY - 42 - camY,
        radius: storyCtx.memoryWallChecked ? 104 : 84,
        innerColor: storyCtx.memoryWallChecked
          ? 'rgba(232, 224, 255, 0.94)'
          : 'rgba(196, 168, 250, 0.86)',
        midColor: 'rgba(124, 82, 214, 0.42)',
        glowColor: 'rgba(168, 128, 245, 0.2)',
        castShadows: true,
      });

      // Crystal Training Targets (crisp compact shimmer so they stand out in the Practice Gallery)
      for (const target of storyCtx.trainingTargets) {
        const tx = target.x - camX;
        const ty = target.y - camY;
        if (tx < -90 || tx > VIEW_WIDTH + 90) continue;
        lights.push({
          x: tx,
          y: ty,
          radius: target.hit ? 68 : 48,
          innerColor: target.hit
            ? 'rgba(254, 242, 198, 0.96)'
            : 'rgba(206, 178, 255, 0.85)',
          midColor: target.hit
            ? 'rgba(218, 168, 72, 0.4)'
            : 'rgba(126, 82, 206, 0.34)',
          glowColor: target.hit
            ? 'rgba(251, 191, 36, 0.22)'
            : 'rgba(167, 139, 250, 0.16)',
          castShadows: false,
        });
      }

      // Stone Tablets small reading glint above the shadow-casting base
      for (const tab of level.tablets) {
        const tx = tab.x - camX;
        const ty = tab.y - 22 - camY;
        if (tx < -80 || tx > VIEW_WIDTH + 80) continue;
        lights.push({
          x: tx,
          y: ty,
          radius: 34,
          innerColor: 'rgba(232, 222, 255, 0.48)',
          midColor: 'rgba(167, 139, 250, 0.16)',
          glowColor: 'rgba(132, 92, 188, 0.08)',
          castShadows: false,
        });
      }

      // Northern Gate portal light pouring outward through its twin pillars
      const gateFlicker = storyCtx.prologReadyForGate
        ? 1 + Math.sin(time * 4) * 0.04
        : 0.78 + Math.sin(time * 13) * 0.22;
      lights.push({
        x: storyCtx.northGateX - camX,
        y: storyCtx.northGateY - 36 - camY,
        radius: (storyCtx.prologReadyForGate ? 128 : 96) * gateFlicker,
        innerColor: storyCtx.prologReadyForGate
          ? 'rgba(238, 232, 255, 0.96)'
          : 'rgba(252, 204, 88, 0.9)',
        midColor: storyCtx.prologReadyForGate
          ? 'rgba(148, 108, 224, 0.48)'
          : 'rgba(214, 158, 64, 0.38)',
        glowColor: storyCtx.prologReadyForGate
          ? 'rgba(168, 130, 245, 0.24)'
          : 'rgba(245, 180, 66, 0.22)',
        castShadows: true,
      });
    } else if (isSpireRoom && storyCtx) {
      // Pip NPC subtle violet-lilac beacon in W1_R01
      for (const npc of storyCtx.npcs) {
        const nx = npc.x - camX;
        const ny = npc.y - 14 - camY;
        if (nx < -100 || nx > VIEW_WIDTH + 100) continue;
        lights.push({
          x: nx,
          y: ny,
          radius: npc.damaged ? 58 : 88,
          innerColor: npc.damaged ? 'rgba(185, 154, 225, 0.78)' : 'rgba(232, 220, 255, 0.94)',
          midColor: 'rgba(132, 92, 188, 0.36)',
          glowColor: 'rgba(185, 154, 225, 0.18)',
          castShadows: true,
        });
      }

      // Healed Pip Companion hovering beside TARA
      if (storyCtx.pipCompanion.active) {
        lights.push({
          x: storyCtx.pipCompanion.x - camX,
          y: storyCtx.pipCompanion.y - camY,
          radius: 62,
          innerColor: 'rgba(237, 230, 248, 0.88)',
          midColor: 'rgba(185, 154, 225, 0.34)',
          glowColor: 'rgba(201, 168, 76, 0.14)',
          castShadows: false,
        });
      }

      // Spire interactable focal glows (Lens Shard, Map Fragment, Echo Shrines, Switches, Portals, Guardhouse Anchor)
      for (const item of storyCtx.interactables) {
        const ix = item.x - camX;
        const iy = item.y - 18 - camY;
        if (ix < -120 || ix > VIEW_WIDTH + 120) continue;
        if (item.kind === 'pip_lens_shard') {
          lights.push({
            x: ix,
            y: iy,
            radius: 78,
            innerColor: 'rgba(254, 240, 138, 0.95)',
            midColor: 'rgba(185, 154, 225, 0.45)',
            glowColor: 'rgba(201, 168, 76, 0.24)',
            castShadows: false,
          });
        } else if (item.kind === 'map_fragment' || item.kind === 'facet_cache') {
          lights.push({
            x: ix,
            y: iy,
            radius: 52,
            innerColor: 'rgba(254, 243, 199, 0.88)',
            midColor: 'rgba(201, 168, 76, 0.34)',
            glowColor: 'rgba(230, 200, 117, 0.16)',
            castShadows: false,
          });
        } else if (item.kind === 'echo_shrine') {
          lights.push({
            x: ix,
            y: iy,
            radius: 66,
            innerColor: 'rgba(237, 230, 248, 0.86)',
            midColor: 'rgba(132, 92, 188, 0.36)',
            glowColor: 'rgba(185, 154, 225, 0.18)',
            castShadows: false,
          });
        } else if (item.kind === 'switch_plate') {
          const flipped = item.switchId ? storyCtx.flippedSwitches.includes(item.switchId) : false;
          lights.push({
            x: ix,
            y: iy + 10,
            radius: 48,
            innerColor: flipped ? 'rgba(254, 243, 199, 0.88)' : 'rgba(240, 171, 252, 0.82)',
            midColor: flipped ? 'rgba(201, 168, 76, 0.32)' : 'rgba(147, 51, 234, 0.3)',
            glowColor: 'rgba(201, 168, 76, 0.16)',
            castShadows: false,
          });
        } else if (item.kind === 'resting_anchor') {
          const act = storyCtx.anchorActivated;
          lights.push({
            x: ix,
            y: iy,
            radius: act ? 128 : 88,
            innerColor: act ? 'rgba(255, 234, 178, 0.96)' : 'rgba(214, 184, 255, 0.86)',
            midColor: act ? 'rgba(218, 148, 72, 0.44)' : 'rgba(132, 92, 188, 0.34)',
            glowColor: act ? 'rgba(232, 178, 92, 0.22)' : 'rgba(167, 139, 250, 0.14)',
            castShadows: true,
          });
        } else if (item.kind === 'door_portal' || item.kind === 'w1_r04_gate') {
          lights.push({
            x: ix,
            y: iy - 12,
            radius: 86,
            innerColor: 'rgba(220, 210, 255, 0.86)',
            midColor: 'rgba(107, 63, 160, 0.38)',
            glowColor: 'rgba(185, 154, 225, 0.18)',
            castShadows: false,
          });
        }
      }
    }

    // Active Purple Crystal Sword Slash Arcs
    for (const s of slashArcs) {
      const sx = s.x - camX;
      const sy = s.y - camY;
      lights.push({
        x: sx,
        y: sy,
        radius: 62 + s.comboStep * 14,
        innerColor: 'rgba(245, 208, 254, 0.95)',
        midColor: 'rgba(168, 85, 247, 0.45)',
        glowColor: 'rgba(217, 70, 239, 0.3)',
        castShadows: isStory,
      });
    }

    // Combo 5 Final Crystal Eruption Pillars (Ray-traced light bursts!)
    for (const er of eruptions) {
      const ex = er.x - camX;
      const ey = er.y - 24 - camY;
      const ratio = er.life / er.maxLife;
      lights.push({
        x: ex,
        y: ey,
        radius: 138 * (0.55 + ratio * 0.45),
        innerColor: 'rgba(250, 232, 255, 0.98)',
        midColor: 'rgba(217, 70, 239, 0.56)',
        glowColor: 'rgba(232, 121, 249, 0.36)',
        castShadows: true,
      });
    }

    // Crystal Throw Bursts, Bloom Explosions & Supernovas
    for (const cb of crystalBursts) {
      const bx = cb.x - camX;
      const by = cb.y - camY;
      if (bx < -120 || bx > VIEW_WIDTH + 120) continue;
      const ratio = cb.life / cb.maxLife;
      const baseR =
        cb.kind === 'supernova'
          ? 124
          : cb.kind === 'shatter'
          ? 110
          : cb.kind === 'bloom'
          ? 86
          : 58;
      lights.push({
        x: bx,
        y: by,
        radius: baseR * (0.65 + ratio * 0.35),
        innerColor: 'rgba(250, 232, 255, 0.96)',
        midColor: 'rgba(217, 70, 239, 0.5)',
        glowColor: 'rgba(232, 121, 249, 0.32)',
        castShadows: true,
      });
    }

    // Bounce Pad Resonance Crystals
    for (const plat of level.platforms) {
      if (plat.kind !== 'bounce') continue;
      const bx = plat.x + plat.w / 2 - camX;
      const by = plat.y - camY;
      if (bx < -80 || bx > VIEW_WIDTH + 80) continue;
      lights.push({
        x: bx,
        y: by,
        radius: 54,
        innerColor: 'rgba(232, 121, 249, 0.85)',
        midColor: 'rgba(139, 92, 246, 0.35)',
        glowColor: 'rgba(240, 171, 252, 0.22)',
        castShadows: false,
      });
    }

    // Menacing Enemy Eyes / Telegraph Cores
    for (const e of level.enemies) {
      const ex = e.x - camX;
      const ey = (e.kind === 'bat' || e.kind === 'gargoyle' || e.kind === 'bell' ? e.y : e.y - e.h * 0.55) - camY;
      if (ex < -70 || ex > VIEW_WIDTH + 70) continue;
      if (e.telegraphTimer > 0 || e.elite || e.kind === 'wraith' || e.kind === 'bell' || e.kind === 'gargoyle') {
        const charging = e.telegraphTimer > 0;
        lights.push({
          x: ex,
          y: ey,
          radius: charging ? 64 : e.elite ? 52 : 36,
          innerColor: charging ? 'rgba(254, 202, 202, 0.92)' : 'rgba(244, 63, 94, 0.55)',
          midColor: charging ? 'rgba(225, 29, 72, 0.42)' : 'rgba(147, 51, 234, 0.25)',
          glowColor: charging ? 'rgba(251, 113, 133, 0.28)' : 'rgba(225, 29, 72, 0.14)',
          castShadows: false,
        });
      }
    }

    // Thrown Crystal Projectiles & Enemy Orbs (player projectiles cast live sweeping shadows!)
    for (const pr of projectiles) {
      const rx = pr.x - camX;
      const ry = pr.y - camY;
      if (rx < -60 || rx > VIEW_WIDTH + 60) continue;
      if (pr.fromEnemy) {
        lights.push({
          x: rx,
          y: ry,
          radius: pr.kind === 'enemy_wave' ? 58 : 42,
          innerColor: 'rgba(254, 205, 211, 0.92)',
          midColor: 'rgba(225, 29, 72, 0.42)',
          glowColor: 'rgba(244, 63, 94, 0.26)',
          castShadows: false,
        });
        continue;
      }
      lights.push({
        x: rx,
        y: ry,
        radius:
          pr.kind === 'nova'
            ? 84
            : pr.kind === 'comet' || pr.kind === 'vortex'
            ? 62
            : pr.kind === 'bolt'
            ? 52
            : 44,
        innerColor:
          pr.kind === 'nova' ? 'rgba(250, 232, 255, 0.96)' : 'rgba(232, 121, 249, 0.9)',
        midColor: 'rgba(147, 51, 234, 0.42)',
        glowColor: 'rgba(192, 132, 252, 0.25)',
        castShadows: true,
      });
    }

    // 5. Render each ray-traced visibility fan onto lightmap with 'lighter' accumulation
    lctx.globalCompositeOperation = 'lighter';
    for (const light of lights) {
      if (light.castShadows) {
        this.drawRayTracedLight(lctx, light, blockers);
      } else {
        this.drawRadialLight(lctx, light);
      }
    }

    // 6. Multiply lightmap onto rendered world with fast bilinear falloff
    mainCtx.save();
    mainCtx.imageSmoothingEnabled = true;
    mainCtx.imageSmoothingQuality = 'low';
    mainCtx.globalCompositeOperation = 'multiply';
    mainCtx.drawImage(this.lightCanvas, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // 7. Batch volumetric moonbeams, scan beams & point bloom at 480x270 then blit once
    const bctx = this.bctx;
    bctx.globalCompositeOperation = 'source-over';
    bctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    bctx.globalCompositeOperation = 'lighter';
    this.drawVolumetricMoonbeams(bctx, moonRays, isHub);
    if (tracedBeams.length > 0 && storyCtx) {
      this.drawVolumetricScanBeams(bctx, tracedBeams, storyCtx.lockdownTimer > 0, storyCtx.stealthExposure);
    }

    for (const light of lights) {
      const r = light.radius * 0.55;
      const grad = bctx.createRadialGradient(light.x, light.y, 1, light.x, light.y, r);
      grad.addColorStop(0, light.glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = grad;
      bctx.beginPath();
      bctx.arc(light.x, light.y, r, 0, Math.PI * 2);
      bctx.fill();
    }

    mainCtx.globalCompositeOperation = 'lighter';
    mainCtx.drawImage(this.bloomCanvas, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    mainCtx.restore();
  }

  private drawScanBeamsToLightmap(
    lctx: CanvasRenderingContext2D,
    beams: TracedScanBeam[],
    lockdown: boolean
  ): void {
    lctx.save();
    lctx.globalCompositeOperation = 'lighter';
    for (const beam of beams) {
      const mid = beam.points[Math.floor(beam.points.length / 2)];
      const grad = lctx.createLinearGradient(beam.originX, beam.originY, mid.x, mid.y);
      if (lockdown) {
        grad.addColorStop(0, 'rgba(254, 190, 180, 0.85)');
        grad.addColorStop(0.7, 'rgba(244, 63, 94, 0.55)');
        grad.addColorStop(1, 'rgba(225, 29, 72, 0.35)');
      } else {
        grad.addColorStop(0, 'rgba(255, 236, 172, 0.82)');
        grad.addColorStop(0.65, 'rgba(230, 200, 117, 0.52)');
        grad.addColorStop(1, 'rgba(201, 168, 76, 0.28)');
      }
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.moveTo(beam.originX, beam.originY);
      for (let i = 0; i < beam.points.length; i++) {
        lctx.lineTo(beam.points[i].x, beam.points[i].y);
      }
      lctx.closePath();
      lctx.fill();
    }
    lctx.restore();
  }

  private drawVolumetricScanBeams(
    mainCtx: CanvasRenderingContext2D,
    beams: TracedScanBeam[],
    lockdown: boolean,
    exposure: number
  ): void {
    const alertShift = lockdown ? 1 : Math.min(1, exposure * 0.8);
    for (const beam of beams) {
      const mid = beam.points[Math.floor(beam.points.length / 2)];
      const grad = mainCtx.createLinearGradient(beam.originX, beam.originY, mid.x, mid.y);
      if (lockdown) {
        grad.addColorStop(0, 'rgba(254, 205, 211, 0.36)');
        grad.addColorStop(0.6, 'rgba(244, 63, 94, 0.22)');
        grad.addColorStop(1, 'rgba(225, 29, 72, 0.10)');
      } else if (alertShift > 0.25) {
        grad.addColorStop(0, 'rgba(254, 226, 170, 0.34)');
        grad.addColorStop(0.6, 'rgba(245, 158, 11, 0.2)');
        grad.addColorStop(1, 'rgba(230, 200, 117, 0.08)');
      } else {
        grad.addColorStop(0, 'rgba(254, 243, 199, 0.28)');
        grad.addColorStop(0.6, 'rgba(230, 200, 117, 0.16)');
        grad.addColorStop(1, 'rgba(201, 168, 76, 0.06)');
      }

      mainCtx.fillStyle = grad;
      mainCtx.beginPath();
      mainCtx.moveTo(beam.originX, beam.originY);
      for (let i = 0; i < beam.points.length; i++) {
        mainCtx.lineTo(beam.points[i].x, beam.points[i].y);
      }
      mainCtx.closePath();
      mainCtx.fill();

      // Crisp edge outline rays for clear stealth sight-line readability
      const first = beam.points[0];
      const last = beam.points[beam.points.length - 1];
      mainCtx.strokeStyle = lockdown
        ? 'rgba(251, 113, 133, 0.55)'
        : 'rgba(230, 200, 117, 0.38)';
      mainCtx.lineWidth = 1;
      mainCtx.beginPath();
      mainCtx.moveTo(beam.originX, beam.originY);
      mainCtx.lineTo(first.x, first.y);
      mainCtx.moveTo(beam.originX, beam.originY);
      mainCtx.lineTo(last.x, last.y);
      mainCtx.stroke();
    }
  }

  private traceStorySkylightShafts(
    blockers: Box[],
    camX: number,
    camY: number
  ): TracedRay[][] {
    const dx = -0.34;
    const dy = 0.94;
    const step = 4;
    const segments: TracedRay[][] = [];

    for (const win of HUB_SKYLIGHT_OPENINGS) {
      if (win.x1 < camX - 90 || win.x0 > camX + VIEW_WIDTH + 180) continue;
      let current: TracedRay[] = [];
      const startY = 176 - camY;
      let prevDist = -1;

      for (let wx = win.x0 + 2; wx <= win.x1 - 2; wx += step) {
        const sx = wx - camX;
        let hitDist = 260;
        for (let i = 0; i < blockers.length; i++) {
          const b = blockers[i];
          if (b.y1 <= startY + 1) continue;
          const d = rayBoxDistance(sx, startY, dx, dy, hitDist, b);
          if (d < hitDist) hitDist = d;
        }
        if (hitDist < 12) {
          if (current.length >= 2) segments.push(current);
          current = [];
          prevDist = -1;
          continue;
        }
        if (prevDist >= 0 && Math.abs(hitDist - prevDist) > 18) {
          if (current.length >= 2) segments.push(current);
          current = [];
        }
        current.push({
          sx,
          sy: startY,
          ex: sx + dx * hitDist,
          ey: startY + dy * hitDist,
          dist: hitDist,
        });
        prevDist = hitDist;
      }
      if (current.length >= 2) {
        segments.push(current);
      }
    }
    return segments;
  }

  private traceEndlessMoonlightShafts(
    blockers: Box[],
    camX: number,
    camY: number
  ): TracedRay[][] {
    const dx = -0.34;
    const dy = 0.94;
    const step = 12;
    const worldStartY = camY - 12;
    const sy = worldStartY - camY;
    const worldMinX = Math.floor((camX - 40) / step) * step;
    const worldMaxX = camX + VIEW_WIDTH + 140;
    const rays: TracedRay[] = [];

    for (let wx = worldMinX; wx <= worldMaxX; wx += step) {
      const sx = wx - camX;
      let hitDist = VIEW_HEIGHT + 60;
      for (let i = 0; i < blockers.length; i++) {
        const d = rayBoxDistance(sx, sy, dx, dy, hitDist, blockers[i]);
        if (d < hitDist) hitDist = d;
      }
      if (hitDist < 24) continue;
      rays.push({
        sx,
        sy,
        ex: sx + dx * hitDist,
        ey: sy + dy * hitDist,
        dist: hitDist,
      });
    }
    return rays.length >= 2 ? [rays] : [];
  }

  private drawMoonlightShaftsToLightmap(
    lctx: CanvasRenderingContext2D,
    beams: TracedRay[][],
    isStory: boolean
  ): void {
    if (beams.length === 0) return;
    lctx.save();
    lctx.globalCompositeOperation = 'lighter';

    if (isStory) {
      for (const poly of beams) {
        if (poly.length < 2) continue;
        const first = poly[0];
        const last = poly[poly.length - 1];
        const midSx = (first.sx + last.sx) * 0.5;
        let maxEy = first.ey;
        let sumEx = 0;
        for (let i = 0; i < poly.length; i++) {
          if (poly[i].ey > maxEy) maxEy = poly[i].ey;
          sumEx += poly[i].ex;
        }
        const midEx = sumEx / poly.length;

        const grad = lctx.createLinearGradient(midSx, first.sy, midEx, maxEy);
        grad.addColorStop(0, 'rgba(220, 226, 255, 0.44)');
        grad.addColorStop(0.65, 'rgba(194, 200, 255, 0.30)');
        grad.addColorStop(1, 'rgba(182, 190, 255, 0.22)');

        lctx.fillStyle = grad;
        lctx.beginPath();
        lctx.moveTo(first.sx, first.sy);
        lctx.lineTo(last.sx, last.sy);
        for (let i = poly.length - 1; i >= 0; i--) {
          lctx.lineTo(poly[i].ex, poly[i].ey);
        }
        lctx.closePath();
        lctx.fill();
      }
    } else {
      for (const rays of beams) {
        for (const r of rays) {
          const grad = lctx.createLinearGradient(r.sx, r.sy, r.ex, r.ey);
          grad.addColorStop(0, 'rgba(198, 185, 255, 0.14)');
          grad.addColorStop(0.7, 'rgba(165, 152, 235, 0.06)');
          grad.addColorStop(1, 'rgba(165, 152, 235, 0)');
          lctx.strokeStyle = grad;
          lctx.lineWidth = 10;
          lctx.beginPath();
          lctx.moveTo(r.sx, r.sy);
          lctx.lineTo(r.ex, r.ey);
          lctx.stroke();
        }
      }
    }
    lctx.restore();
  }

  private drawVolumetricMoonbeams(
    mainCtx: CanvasRenderingContext2D,
    beams: TracedRay[][],
    isStory: boolean
  ): void {
    if (!isStory || beams.length === 0) return;

    for (const poly of beams) {
      if (poly.length < 2) continue;
      const first = poly[0];
      const last = poly[poly.length - 1];
      const midSx = (first.sx + last.sx) * 0.5;
      let maxEy = first.ey;
      let sumEx = 0;
      for (let i = 0; i < poly.length; i++) {
        if (poly[i].ey > maxEy) maxEy = poly[i].ey;
        sumEx += poly[i].ex;
      }
      const midEx = sumEx / poly.length;

      const grad = mainCtx.createLinearGradient(midSx, first.sy, midEx, maxEy);
      grad.addColorStop(0, 'rgba(214, 220, 255, 0.14)');
      grad.addColorStop(0.55, 'rgba(186, 178, 255, 0.075)');
      grad.addColorStop(1, 'rgba(176, 168, 255, 0.03)');

      mainCtx.fillStyle = grad;
      mainCtx.beginPath();
      mainCtx.moveTo(first.sx, first.sy);
      mainCtx.lineTo(last.sx, last.sy);
      for (let i = poly.length - 1; i >= 0; i--) {
        mainCtx.lineTo(poly[i].ex, poly[i].ey);
      }
      mainCtx.closePath();
      mainCtx.fill();

      // Specular surface bounce rim line where the beam hits horizontal floor/bridges
      mainCtx.strokeStyle = 'rgba(226, 224, 255, 0.24)';
      mainCtx.lineWidth = 1.5;
      mainCtx.beginPath();
      mainCtx.moveTo(first.ex, first.ey);
      for (let i = 1; i < poly.length; i++) {
        mainCtx.lineTo(poly[i].ex, poly[i].ey);
      }
      mainCtx.stroke();
    }
  }

  private drawRadialLight(lctx: CanvasRenderingContext2D, light: LightSource): void {
    const grad = lctx.createRadialGradient(light.x, light.y, 1, light.x, light.y, light.radius);
    grad.addColorStop(0, light.innerColor);
    grad.addColorStop(0.55, light.midColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = grad;
    lctx.beginPath();
    lctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
    lctx.fill();
  }

  private drawRayTracedLight(
    lctx: CanvasRenderingContext2D,
    light: LightSource,
    allBlockers: Box[]
  ): void {
    const { x: lx, y: ly, radius } = light;
    const nearby = this.nearbyBuffer;
    nearby.length = 0;
    for (let i = 0; i < allBlockers.length; i++) {
      const b = allBlockers[i];
      if (
        b.x1 >= lx - radius &&
        b.x0 <= lx + radius &&
        b.y1 >= ly - radius &&
        b.y0 <= ly + radius
      ) {
        nearby.push(b);
      }
    }

    if (nearby.length === 0) {
      this.drawRadialLight(lctx, light);
      return;
    }

    // Build ray angles toward every corner inside radius + base circle rays
    const angles = this.angleBuffer;
    angles.length = 0;
    for (let i = 0; i < BASE_ANGLES.length; i++) {
      angles.push(BASE_ANGLES[i]);
    }

    const radiusSqThreshold = radius * radius * 1.18;
    const pushCorner = (cx: number, cy: number) => {
      const dx = cx - lx;
      const dy = cy - ly;
      if (dx * dx + dy * dy <= radiusSqThreshold) {
        const base = Math.atan2(dy, dx);
        angles.push(base - 0.0014, base, base + 0.0014);
      }
    };

    for (let i = 0; i < nearby.length; i++) {
      const b = nearby[i];
      pushCorner(b.x0, b.y0);
      pushCorner(b.x1, b.y0);
      pushCorner(b.x1, b.y1);
      pushCorner(b.x0, b.y1);
    }

    angles.sort((a, b) => a - b);

    const grad = lctx.createRadialGradient(lx, ly, 1, lx, ly, radius);
    grad.addColorStop(0, light.innerColor);
    grad.addColorStop(0.54, light.midColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = grad;

    lctx.beginPath();
    for (let i = 0; i < angles.length; i++) {
      const ang = angles[i];
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      let minT = radius;
      for (let j = 0; j < nearby.length; j++) {
        const t = rayBoxDistance(lx, ly, dx, dy, minT, nearby[j]);
        if (t < minT) minT = t;
      }
      const hx = lx + dx * minT;
      const hy = ly + dy * minT;
      if (i === 0) {
        lctx.moveTo(hx, hy);
      } else {
        lctx.lineTo(hx, hy);
      }
    }
    lctx.closePath();
    lctx.fill();
  }
}
