import { VIEW_HEIGHT, VIEW_WIDTH } from './level';
import { SanctuaryLevel } from './level';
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

const BASE_RAY_COUNT = 28;
const BASE_ANGLES: number[] = Array.from(
  { length: BASE_RAY_COUNT },
  (_, i) => (Math.PI * 2 * i) / BASE_RAY_COUNT - Math.PI
);

function rayBoxDistance(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  box: Box
): number {
  const invDx = dx === 0 ? 1e9 : 1 / dx;
  const invDy = dy === 0 ? 1e9 : 1 / dy;

  const t1 = (box.x0 - ox) * invDx;
  const t2 = (box.x1 - ox) * invDx;
  const t3 = (box.y0 - oy) * invDy;
  const t4 = (box.y1 - oy) * invDy;

  const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tmax < 0 || tmin > tmax || tmin > maxDist) {
    return maxDist;
  }
  return tmin < 0 ? 0 : tmin;
}

const BIOME_AMBIENT: Record<BiomeId, string> = {
  courtyard: '#53457d',
  spire: '#484a7d',
  horizon: '#633f6e',
  unity: '#5b4585',
  assembly: '#3e3969',
  archive: '#574285',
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

export class RayTracedLighting {
  private lightCanvas: HTMLCanvasElement;
  private lctx: CanvasRenderingContext2D;
  private angleBuffer: number[] = [];

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = VIEW_WIDTH;
    this.lightCanvas.height = VIEW_HEIGHT;
    this.lctx = this.lightCanvas.getContext('2d')!;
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
    crystalBursts: CrystalBurst[] = []
  ): void {
    const lctx = this.lctx;

    // 1. Ambient nocturnal shadow floor smoothly blended across active biome & weather transitions
    const bt = smoothstep(biomeTrans.progress);
    const wt = smoothstep(weatherTrans.progress);
    const biomeBase = lerpHex(
      BIOME_AMBIENT[biomeTrans.from] || '#53457d',
      BIOME_AMBIENT[biomeTrans.to] || '#53457d',
      bt
    );
    const weatherColor = (w: WeatherType) =>
      w === 'stardust' ? '#5b4787' : w === 'aurora' ? '#435478' : biomeBase;

    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = lerpHex(weatherColor(weatherTrans.from), weatherColor(weatherTrans.to), wt);
    lctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // 2. Collect visible solid light-blocking geometry in screen space
    const blockers: Box[] = [];
    for (const p of level.platforms) {
      if (p.oneWay || p.crumbleState === 'broken') continue;
      if (p.x + p.w < camX - 140 || p.x > camX + VIEW_WIDTH + 140) continue;
      blockers.push({
        x0: p.x - camX,
        y0: p.y - camY,
        x1: p.x + p.w - camX,
        y1: p.y + p.h - camY,
      });
    }

    // 3. Directional Ray-Traced Moonlight Shafts from upper-right moon
    this.drawMoonlightShafts(lctx, blockers, camX);

    // 4. Gather dynamic point lights in screen space
    const lights: LightSource[] = [];

    // Tara's twilight aura (luminous cyan-violet when Moonlight Crystal is active!)
    const px = player.x - camX;
    const py = player.y - (player.crouching ? 9 : 16) - camY;
    const surging = player.crystalTimer > 0;
    lights.push({
      x: px,
      y: py,
      radius: surging ? 128 : player.dashing ? 112 : player.gliding ? 100 : 88,
      innerColor: surging
        ? 'rgba(165, 243, 252, 0.98)'
        : player.dashing
        ? 'rgba(221, 214, 254, 0.92)'
        : 'rgba(212, 198, 255, 0.78)',
      midColor: surging ? 'rgba(56, 189, 248, 0.48)' : 'rgba(167, 139, 250, 0.34)',
      glowColor: surging
        ? 'rgba(103, 232, 249, 0.28)'
        : player.dashing
        ? 'rgba(196, 181, 253, 0.22)'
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

    // Active Purple Crystal Sword Slash Arcs
    for (const s of slashArcs) {
      const sx = s.x - camX;
      const sy = s.y - camY;
      lights.push({
        x: sx,
        y: sy,
        radius: 56 + s.comboStep * 14,
        innerColor: 'rgba(245, 208, 254, 0.95)',
        midColor: 'rgba(168, 85, 247, 0.45)',
        glowColor: 'rgba(217, 70, 239, 0.3)',
        castShadows: false,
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
          : 54;
      lights.push({
        x: bx,
        y: by,
        radius: baseR * (0.65 + ratio * 0.35),
        innerColor: 'rgba(250, 232, 255, 0.96)',
        midColor: 'rgba(217, 70, 239, 0.5)',
        glowColor: 'rgba(232, 121, 249, 0.32)',
        castShadows: cb.kind === 'supernova' || cb.kind === 'shatter',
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

    // Thrown Crystal Projectiles & Enemy Orbs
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
            ? 72
            : pr.kind === 'comet' || pr.kind === 'vortex'
            ? 52
            : pr.kind === 'bolt'
            ? 44
            : 34,
        innerColor:
          pr.kind === 'nova' ? 'rgba(250, 232, 255, 0.94)' : 'rgba(232, 121, 249, 0.85)',
        midColor: 'rgba(147, 51, 234, 0.38)',
        glowColor: 'rgba(192, 132, 252, 0.24)',
        castShadows: false,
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

    // 6. Multiply lightmap onto rendered pixel world -> crisp ray-traced shadows!
    mainCtx.save();
    mainCtx.globalCompositeOperation = 'multiply';
    mainCtx.drawImage(this.lightCanvas, 0, 0);

    // 7. Additive bloom pass for fiery lanterns, Tara dash/glide energy & feathers
    mainCtx.globalCompositeOperation = 'lighter';
    for (const light of lights) {
      const grad = mainCtx.createRadialGradient(
        light.x,
        light.y,
        1,
        light.x,
        light.y,
        light.radius * 0.55
      );
      grad.addColorStop(0, light.glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      mainCtx.fillStyle = grad;
      mainCtx.beginPath();
      mainCtx.arc(light.x, light.y, light.radius * 0.55, 0, Math.PI * 2);
      mainCtx.fill();
    }
    mainCtx.restore();
  }

  private drawMoonlightShafts(
    lctx: CanvasRenderingContext2D,
    blockers: Box[],
    camX: number
  ): void {
    // Ray direction from upper-right crescent moon
    const dx = -0.34;
    const dy = 0.94;
    const step = 16;
    const offset = ((Math.floor(camX) % step) + step) % step;

    lctx.save();
    lctx.globalCompositeOperation = 'lighter';
    for (let sx = -offset; sx < VIEW_WIDTH + 90; sx += step) {
      // Trace ray from top of viewport downward until it hits a stone roof/pillar
      let hitDist = VIEW_HEIGHT + 40;
      for (const b of blockers) {
        const d = rayBoxDistance(sx, -10, dx, dy, hitDist, b);
        if (d < hitDist) hitDist = d;
      }
      if (hitDist < 24) continue;
      const ex = sx + dx * hitDist;
      const ey = -10 + dy * hitDist;
      const grad = lctx.createLinearGradient(sx, 0, ex, ey);
      grad.addColorStop(0, 'rgba(198, 185, 255, 0.14)');
      grad.addColorStop(0.7, 'rgba(165, 152, 235, 0.06)');
      grad.addColorStop(1, 'rgba(165, 152, 235, 0)');
      lctx.strokeStyle = grad;
      lctx.lineWidth = 10;
      lctx.beginPath();
      lctx.moveTo(sx, -10);
      lctx.lineTo(ex, ey);
      lctx.stroke();
    }
    lctx.restore();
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
    const nearby: Box[] = [];
    for (const b of allBlockers) {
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

    for (const b of nearby) {
      const corners = [
        [b.x0, b.y0],
        [b.x1, b.y0],
        [b.x1, b.y1],
        [b.x0, b.y1],
      ];
      for (const [cx, cy] of corners) {
        const dx = cx - lx;
        const dy = cy - ly;
        if (dx * dx + dy * dy <= radius * radius * 1.15) {
          const base = Math.atan2(dy, dx);
          angles.push(base - 0.0012, base, base + 0.0012);
        }
      }
    }

    angles.sort((a, b) => a - b);

    lctx.save();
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
    lctx.clip();

    const grad = lctx.createRadialGradient(lx, ly, 1, lx, ly, radius);
    grad.addColorStop(0, light.innerColor);
    grad.addColorStop(0.55, light.midColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = grad;
    lctx.fillRect(lx - radius, ly - radius, radius * 2, radius * 2);

    lctx.restore();
  }
}
