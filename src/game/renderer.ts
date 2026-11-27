import { HUB_SKYLIGHT_OPENINGS, HUB_SKYLIGHT_PIERS, RayTracedLighting } from './lighting';
import { SanctuaryLevel, VIEW_HEIGHT, VIEW_WIDTH } from './level';
import {
  ANIMATION_MAP,
  CRYSTAL_COMBO_SEQUENCES,
  CRYSTAL_VFX_SIZE,
  ExtractedSprites,
  FRAME_SIZE,
  SWORD_COMBO_SEQUENCES,
  SWORD_ERUPTION_FRAME,
  SWORD_FRAME_SIZE,
} from './spriteSheet';
import { StoryRenderContext } from './storyTypes';
import {
  Afterimage,
  BiomeId,
  CombatText,
  CrystalBurst,
  CrystalEruption,
  Enemy,
  HitSlashEffect,
  Particle,
  Platform,
  PlayerState,
  Projectile,
  SlashArc,
  TransitionState,
  WeatherType,
} from './types';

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

interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
}

export const RENDER_SCALE = 2;

export class PixelRenderer {
  private stars: Star[] = [];
  private fireflies: Firefly[] = [];
  private lighting = new RayTracedLighting();

  constructor() {
    for (let i = 0; i < 84; i++) {
      this.stars.push({
        x: Math.floor((i * 97) % 520),
        y: Math.floor((i * 53) % 155),
        phase: i * 0.73,
        size: i % 7 === 0 ? 2 : 1,
      });
    }
    for (let i = 0; i < 38; i++) {
      this.fireflies.push({
        x: (i * 97) % 640,
        y: 95 + ((i * 67) % 190),
        phase: i * 1.1,
        speed: 0.8 + (i % 5) * 0.2,
      });
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    time: number,
    weatherTrans: TransitionState<WeatherType>,
    biomeTrans: TransitionState<BiomeId>,
    windStrength: number,
    camX: number,
    camY: number,
    camZoom: number,
    shakeX: number,
    shakeY: number,
    level: SanctuaryLevel,
    player: PlayerState,
    sprites: ExtractedSprites,
    particles: Particle[],
    afterimages: Afterimage[],
    projectiles: Projectile[],
    slashArcs: SlashArc[],
    eruptions: CrystalEruption[],
    crystalBursts: CrystalBurst[] = [],
    hitSlashes: HitSlashEffect[] = [],
    combatTexts: CombatText[] = [],
    impactFlash = 0,
    storyCtx?: StoryRenderContext
  ): void {
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const cx = Math.round(camX + shakeX);
    const cy = Math.round(camY + shakeY);
    const wt = smoothstep(weatherTrans.progress);
    const bt = smoothstep(biomeTrans.progress);
    const auroraWeight = Math.min(
      1,
      (weatherTrans.from === 'aurora' ? 1 - wt : 0) + (weatherTrans.to === 'aurora' ? wt : 0)
    );
    const stardustWeight = Math.min(
      1,
      (weatherTrans.from === 'stardust' ? 1 - wt : 0) + (weatherTrans.to === 'stardust' ? wt : 0)
    );

    ctx.save();
    if (camZoom > 1.001) {
      ctx.translate(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-VIEW_WIDTH / 2, -VIEW_HEIGHT / 2);
    }

    // 1. Smoothly Blended Biome & Weather Sky Backdrop + Celestial Landmarks
    this.drawSky(ctx, time, weatherTrans, biomeTrans, wt, bt, cx);

    // 2. Smoothly Fading Aurora sky ribbons
    if (auroraWeight > 0.01) {
      this.drawAuroraSky(ctx, time, cx, auroraWeight);
    }

    // 3. Rich Crossfaded Biome Parallax Mountains & Architectural Landmarks
    this.drawParallaxMountains(ctx, time, weatherTrans, biomeTrans, wt, bt, cx, cy);

    // 4. Smoothly Fading Falling Stardust sky layer
    if (stardustWeight > 0.01) {
      this.drawFallingStardust(ctx, time, stardustWeight);
    }

    // 5. Ambient Wind Streaks across sky
    this.drawAmbientWindStreaks(ctx, time, windStrength);

    // 6. World Space Geometry & Actors
    ctx.save();
    ctx.translate(-cx, -cy);

    this.drawUpdrafts(ctx, time, level);
    if (storyCtx?.active) {
      this.drawStoryArchitecture(ctx, time, storyCtx);
    }
    this.drawTablets(ctx, level);
    this.drawLanterns(ctx, time, level);

    for (const plat of level.platforms) {
      if (plat.x + plat.w < cx - 40 || plat.x > cx + VIEW_WIDTH + 40) continue;
      this.drawPlatform(ctx, time, windStrength, player, plat);
    }

    if (storyCtx?.active) {
      this.drawSecurityShutters(ctx, time, cx, storyCtx);
      this.drawStoryInteractables(ctx, time, cx, storyCtx);
    }

    this.drawBrambles(ctx, time, windStrength, cx, level);
    this.drawSwingingLanterns(ctx, time, cx, level);
    this.drawFeathers(ctx, time, level);
    this.drawCrystals(ctx, time, cx, level);
    this.drawHeartPickups(ctx, time, cx, level);
    this.drawFireflies(ctx, time, windStrength, cx);

    if (storyCtx?.active) {
      this.drawStoryNpcs(ctx, time, player, storyCtx);
    }

    // Detailed Scary Enemies + Alert Markers + HP Bars
    this.drawEnemies(ctx, time, cx, level.enemies);

    // Dash Afterimages
    this.drawAfterimages(ctx, afterimages, sprites);

    // Ground Contact Shadow under Tara
    this.drawPlayerShadow(ctx, player, level);

    // Tara Character + Purple Crystal Sword / Crystal Conjure
    this.drawPlayer(ctx, time, windStrength, player, sprites);

    // Base World Particles
    this.drawParticles(ctx, particles, false);

    ctx.restore();

    // 7. Real-time 2D Ray-Traced Lighting & Shadows
    this.lighting.renderLighting(
      ctx,
      time,
      weatherTrans,
      biomeTrans,
      cx,
      cy,
      level,
      player,
      projectiles,
      slashArcs,
      eruptions,
      crystalBursts,
      storyCtx
    );

    // 8. Emissive Combat Effects (Eruptions, Crystal Bursts, Slash Energy, Projectiles, Hit Slashes, Sparks, Combat Text)
    ctx.save();
    ctx.translate(-cx, -cy);
    if (storyCtx?.active) {
      this.drawTrainingTargets(ctx, time, storyCtx);
      this.drawInteractPrompt(ctx, time, storyCtx);
    }
    this.drawCrystalEruptions(ctx, time, eruptions, sprites);
    this.drawCrystalBursts(ctx, time, crystalBursts, sprites);
    this.drawSlashArcs(ctx, slashArcs);
    this.drawProjectiles(ctx, time, projectiles, sprites);
    this.drawHitSlashes(ctx, hitSlashes);
    this.drawParticles(ctx, particles, true);
    this.drawCombatTexts(ctx, combatTexts);
    ctx.restore();

    ctx.restore(); // End camera zoom transform

    // 9. Brief Thunderous Impact Flash on Combo Finishers / Heavy Hits
    if (impactFlash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(216, 180, 254, ${(impactFlash * 0.24).toFixed(3)})`;
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      ctx.restore();
    }
  }

  private drawSky(
    ctx: CanvasRenderingContext2D,
    time: number,
    weatherTrans: TransitionState<WeatherType>,
    biomeTrans: TransitionState<BiomeId>,
    wt: number,
    bt: number,
    camX: number
  ): void {
    const biomePalettes: Record<BiomeId, string[]> = {
      courtyard: ['#0f0b20', '#181233', '#221945', '#2d2057'],
      spire: ['#0a0d24', '#12183d', '#1c2454', '#272f6b'],
      horizon: ['#1a0b24', '#2b1236', '#3c1945', '#4f2254'],
      unity: ['#110a29', '#1d1342', '#2b1d5e', '#3a2778'],
      assembly: ['#090817', '#110f26', '#181536', '#211c47'],
      archive: ['#120a29', '#211347', '#301d63', '#3f287d'],
    };
    const stardustPal = ['#140a26', '#21113d', '#2e1854', '#3c216b'];
    const auroraPal = ['#081321', '#0f2036', '#182b4a', '#23365e'];

    const palA = biomePalettes[biomeTrans.from];
    const palB = biomePalettes[biomeTrans.to];
    const p = [0, 1, 2, 3].map((i) => {
      const biomeCol = lerpHex(palA[i], palB[i], bt);
      const fromWeatherCol =
        weatherTrans.from === 'stardust'
          ? stardustPal[i]
          : weatherTrans.from === 'aurora'
          ? auroraPal[i]
          : biomeCol;
      const toWeatherCol =
        weatherTrans.to === 'stardust'
          ? stardustPal[i]
          : weatherTrans.to === 'aurora'
          ? auroraPal[i]
          : biomeCol;
      return lerpHex(fromWeatherCol, toWeatherCol, wt);
    });

    const bandHeights = [
      { y: 0, h: 68, color: p[0] },
      { y: 68, h: 58, color: p[1] },
      { y: 126, h: 62, color: p[2] },
      { y: 188, h: 82, color: p[3] },
    ];
    for (const band of bandHeights) {
      ctx.fillStyle = band.color;
      ctx.fillRect(0, band.y, VIEW_WIDTH, band.h);
    }

    ctx.fillStyle = p[1];
    for (let x = 0; x < VIEW_WIDTH; x += 4) ctx.fillRect(x, 66, 2, 2);
    ctx.fillStyle = p[2];
    for (let x = 2; x < VIEW_WIDTH; x += 4) ctx.fillRect(x, 124, 2, 2);
    ctx.fillStyle = p[3];
    for (let x = 0; x < VIEW_WIDTH; x += 4) ctx.fillRect(x, 186, 2, 2);

    for (const s of this.stars) {
      const sx = ((s.x - Math.floor(camX * 0.05)) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const pulse = Math.sin(time * 2.4 + s.phase);
      if (pulse > -0.35) {
        ctx.fillStyle = pulse > 0.55 ? '#f5ecff' : '#9c89d9';
        ctx.fillRect(sx, s.y, s.size, s.size);
      }
    }

    // Celestial landmark tailored per biome with smooth crossfade
    const moonX = Math.round(378 - ((camX * 0.008) % 48));
    const moonY = 38;
    ctx.fillStyle = 'rgba(229, 213, 255, 0.1)';
    ctx.fillRect(moonX - 18, moonY - 18, 36, 36);
    ctx.fillStyle = 'rgba(229, 213, 255, 0.16)';
    ctx.fillRect(moonX - 14, moonY - 14, 28, 28);

    if (biomeTrans.from !== biomeTrans.to && bt < 0.999) {
      this.drawCelestialLandmark(ctx, moonX, moonY, biomeTrans.from, p[0], 1 - bt);
      this.drawCelestialLandmark(ctx, moonX, moonY, biomeTrans.to, p[0], bt);
    } else {
      this.drawCelestialLandmark(ctx, moonX, moonY, biomeTrans.to, p[0], 1);
    }
  }

  private drawCelestialLandmark(
    ctx: CanvasRenderingContext2D,
    moonX: number,
    moonY: number,
    biome: BiomeId,
    skyTop: string,
    alpha: number
  ): void {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    if (biome === 'spire' || biome === 'assembly') {
      ctx.fillStyle = biome === 'spire' ? '#c9a84c' : '#c084fc';
      this.fillPixelCircle(ctx, moonX, moonY, 12);
      ctx.fillStyle = skyTop;
      this.fillPixelCircle(ctx, moonX, moonY, 9);
      ctx.fillStyle =
        biome === 'spire' ? 'rgba(230, 200, 117, 0.4)' : 'rgba(192, 132, 252, 0.35)';
      ctx.fillRect(moonX - 20, moonY - 1, 40, 2);
    } else if (biome === 'horizon') {
      ctx.fillStyle = '#f9a8d4';
      this.fillPixelCircle(ctx, moonX, moonY, 10);
      ctx.fillStyle = skyTop;
      this.fillPixelCircle(ctx, moonX + 3, moonY - 2, 8);
      ctx.fillStyle = '#c4b5fd';
      this.fillPixelCircle(ctx, moonX - 26, moonY + 12, 5);
    } else {
      ctx.fillStyle = '#f2e9ff';
      this.fillPixelCircle(ctx, moonX, moonY, 11);
      ctx.fillStyle = skyTop;
      this.fillPixelCircle(ctx, moonX + 4, moonY - 2, 9);
    }
    ctx.restore();
  }

  private drawAuroraSky(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    weight: number
  ): void {
    ctx.save();
    ctx.globalAlpha = weight;
    for (let x = 0; x < VIEW_WIDTH; x += 4) {
      const wx = x + camX * 0.08;
      const wave = Math.sin(wx * 0.02 + time * 0.9) * 14 + Math.cos(wx * 0.045 - time * 0.6) * 8;
      const baseY = 36 + Math.round(wave);
      const h = 24 + Math.round(Math.sin(wx * 0.03 + time * 1.4) * 8);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.fillRect(x, baseY, 4, h);
      ctx.fillStyle = 'rgba(167, 139, 250, 0.12)';
      ctx.fillRect(x, baseY + 6, 4, Math.max(4, h - 8));
    }
    ctx.restore();
  }

  private drawFallingStardust(ctx: CanvasRenderingContext2D, time: number, weight: number): void {
    ctx.save();
    ctx.globalAlpha = weight;
    for (let i = 0; i < 22; i++) {
      const speed = 52 + (i % 4) * 18;
      const sx =
        (((i * 61 - time * speed * 0.45) % (VIEW_WIDTH + 60)) + (VIEW_WIDTH + 60)) %
          (VIEW_WIDTH + 60) -
        20;
      const sy = ((time * speed + i * 37) % (VIEW_HEIGHT + 20)) - 10;
      const x = Math.round(sx);
      const y = Math.round(sy);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 224, 71, 0.65)' : 'rgba(233, 213, 255, 0.55)';
      ctx.fillRect(x, y, 2, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(x + 2, y - 2, 2, 1);
      ctx.fillRect(x + 4, y - 4, 1, 1);
    }
    ctx.restore();
  }

  private fillPixelCircle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          ctx.fillRect(cx + dx, cy + dy, 1, 1);
        }
      }
    }
  }

  private drawParallaxMountains(
    ctx: CanvasRenderingContext2D,
    time: number,
    weatherTrans: TransitionState<WeatherType>,
    biomeTrans: TransitionState<BiomeId>,
    wt: number,
    bt: number,
    camX: number,
    camY: number
  ): void {
    const farColors: Record<BiomeId, string> = {
      courtyard: '#1c1438',
      spire: '#15193b',
      horizon: '#2d1438',
      unity: '#211547',
      assembly: '#121029',
      archive: '#22144a',
    };
    const midColors: Record<BiomeId, string> = {
      courtyard: '#261c4d',
      spire: '#1d2252',
      horizon: '#3d1b4a',
      unity: '#2d1f61',
      assembly: '#191638',
      archive: '#2f1d63',
    };

    const auroraMix = Math.min(
      1,
      (weatherTrans.from === 'aurora' ? 1 - wt : 0) + (weatherTrans.to === 'aurora' ? wt : 0)
    );
    const farBiomeColor = lerpHex(farColors[biomeTrans.from], farColors[biomeTrans.to], bt);
    const midBiomeColor = lerpHex(midColors[biomeTrans.from], midColors[biomeTrans.to], bt);
    const farFill = lerpHex(farBiomeColor, '#152440', auroraMix);
    const midFill = lerpHex(midBiomeColor, '#1c2d4f', auroraMix);

    const farOffset = Math.floor(camX * 0.14);
    const farY = 178 - Math.floor((camY - 110) * 0.15);
    const horizonMix =
      (biomeTrans.from === 'horizon' ? 1 - bt : 0) + (biomeTrans.to === 'horizon' ? bt : 0);
    ctx.fillStyle = farFill;
    for (let x = -20; x < VIEW_WIDTH + 20; x += 2) {
      const wx = x + farOffset;
      const stdH = Math.sin(wx * 0.015) * 18 + Math.cos(wx * 0.037) * 11 + 22;
      const horH = Math.abs(Math.sin(wx * 0.012)) * 28 + Math.cos(wx * 0.03) * 8 + 18;
      const h = Math.floor(stdH + (horH - stdH) * horizonMix);
      ctx.fillRect(x, farY - h, 2, VIEW_HEIGHT - (farY - h));
    }

    // Mid-layer Biome Architectural Silhouettes (crossfaded cleanly across biome transitions)
    const midOffset = Math.floor(camX * 0.32);
    const midY = 218 - Math.floor((camY - 110) * 0.35);

    if (biomeTrans.from !== biomeTrans.to && bt < 0.999) {
      this.drawBiomeArchitecture(ctx, time, biomeTrans.from, midFill, auroraMix, midOffset, midY, 1 - bt);
      this.drawBiomeArchitecture(ctx, time, biomeTrans.to, midFill, auroraMix, midOffset, midY, bt);
    } else {
      this.drawBiomeArchitecture(ctx, time, biomeTrans.to, midFill, auroraMix, midOffset, midY, 1);
    }
  }

  private drawBiomeArchitecture(
    ctx: CanvasRenderingContext2D,
    time: number,
    biome: BiomeId,
    midFill: string,
    auroraMix: number,
    midOffset: number,
    midY: number,
    alpha: number
  ): void {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 18; i++) {
      const rx = ((i * 156 - midOffset) % (VIEW_WIDTH + 240)) - 70;
      const towerH = 44 + ((i * 23) % 38);
      ctx.fillStyle = midFill;

      if (biome === 'spire') {
        ctx.fillRect(rx, midY - towerH, 14, towerH + 80);
        ctx.fillRect(rx + 3, midY - towerH - 10, 8, 10);
        ctx.fillRect(rx + 6, midY - towerH - 18, 2, 8);
        if (i % 2 === 0) {
          const scanShift = Math.round(Math.sin(time * 1.4 + i) * 6);
          ctx.fillStyle = 'rgba(201, 168, 76, 0.25)';
          ctx.fillRect(rx + 7 + scanShift, midY - towerH - 16, 12, 2);
        }
      } else if (biome === 'horizon') {
        ctx.fillRect(rx, midY - towerH, 18, towerH + 80);
        if (i % 2 === 0) {
          ctx.fillRect(rx + 18, midY - towerH + 10, 26, 4);
        } else {
          ctx.fillRect(rx - 14, midY - towerH + 14, 14, 4);
        }
      } else if (biome === 'unity') {
        ctx.fillRect(rx, midY - towerH, 12, towerH + 80);
        ctx.fillRect(rx + 28, midY - towerH, 12, towerH + 80);
        ctx.fillRect(rx - 2, midY - towerH - 4, 44, 6);
        ctx.fillStyle = '#a78bfa';
        ctx.fillRect(rx + 17, midY - towerH + 8, 6, 10);
      } else if (biome === 'assembly') {
        ctx.fillRect(rx + 2, midY - towerH - 8, 12, towerH + 88);
        ctx.fillStyle = i % 2 === 0 ? '#a855f7' : '#6366f1';
        ctx.fillRect(rx + 6, midY - towerH + 6, 4, 4);
        ctx.fillRect(rx + 6, midY - towerH + 14, 4, 6);
      } else if (biome === 'archive') {
        ctx.fillRect(rx - 2, midY - towerH - 12, 22, towerH + 92);
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(rx + 1, midY - towerH - 4, 16, 2);
        ctx.fillRect(rx + 1, midY - towerH + 8, 16, 2);
        ctx.fillStyle = '#e879f9';
        const floatY = Math.round(Math.sin(time * 2 + i) * 3);
        ctx.fillRect(rx + 7, midY - towerH - 24 + floatY, 4, 6);
      } else {
        ctx.fillRect(rx, midY - towerH, 16, towerH + 80);
        ctx.fillRect(rx - 3, midY - towerH, 22, 5);
        if (i % 2 === 0) {
          ctx.fillStyle = lerpHex('#8b6fd9', '#5eead4', auroraMix);
          ctx.fillRect(rx + 6, midY - towerH + 12, 4, 6);
        }
      }
    }
    ctx.restore();
  }

  private drawAmbientWindStreaks(
    ctx: CanvasRenderingContext2D,
    time: number,
    windStrength: number
  ): void {
    const speed = 75 + Math.abs(windStrength) * 2.4;
    const dir = windStrength >= 0 ? 1 : -1;
    for (let i = 0; i < 10; i++) {
      const rawX = (time * speed * (0.8 + (i % 3) * 0.22) + i * 73) % (VIEW_WIDTH + 60);
      const x = dir > 0 ? rawX - 30 : VIEW_WIDTH + 30 - rawX;
      const y = 32 + ((i * 37) % 210) + Math.sin(time * 2 + i) * 5;
      const len = 10 + (i % 4) * 5;
      ctx.fillStyle = 'rgba(216, 180, 254, 0.18)';
      ctx.fillRect(Math.round(x), Math.round(y), len, 1);
    }
  }

  private drawUpdrafts(ctx: CanvasRenderingContext2D, time: number, level: SanctuaryLevel): void {
    for (const u of level.updrafts) {
      ctx.fillStyle = 'rgba(139, 211, 255, 0.07)';
      ctx.fillRect(u.x, u.y, u.w, u.h);

      const colCount = Math.floor(u.w / 10);
      for (let i = 0; i < colCount; i++) {
        const sx = u.x + 4 + i * 10 + Math.round(Math.sin(time * 3 + i) * 3);
        const rawY = (time * 125 + i * 41) % u.h;
        const sy = u.y + u.h - Math.floor(rawY);
        const len = 10 + (i % 3) * 6;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 181, 253, 0.5)' : 'rgba(125, 211, 252, 0.45)';
        ctx.fillRect(sx, sy - len, 1, len);
        ctx.fillRect(sx + 1, sy - Math.floor(len * 0.6), 1, 2);
      }
    }
  }

  private drawTablets(ctx: CanvasRenderingContext2D, level: SanctuaryLevel): void {
    for (const t of level.tablets) {
      const tx = Math.round(t.x);
      const ty = Math.round(t.y);

      ctx.save();
      ctx.font = 'bold 9px "Plus Jakarta Sans", system-ui, sans-serif';
      const labelWorldW = ctx.measureText(t.label).width / RENDER_SCALE;
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      const hintWorldW = ctx.measureText(t.keyHint).width / RENDER_SCALE;
      ctx.restore();

      const halfW = Math.max(24, Math.ceil(Math.max(labelWorldW, hintWorldW) * 0.5) + 6);
      const boxW = halfW * 2;

      ctx.fillStyle = '#2b2248';
      ctx.fillRect(tx - halfW, ty - 28, boxW, 28);
      ctx.fillStyle = '#4f3f85';
      ctx.fillRect(tx - halfW + 1, ty - 27, boxW - 2, 2);
      ctx.fillStyle = '#1c1533';
      ctx.fillRect(tx - halfW + 2, ty - 24, boxW - 4, 21);

      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(1 / RENDER_SCALE, 1 / RENDER_SCALE);
      ctx.textAlign = 'center';
      ctx.font = 'bold 9px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = '#e9d5ff';
      ctx.fillText(t.label, 0, -16 * RENDER_SCALE);
      ctx.font = 'bold 8px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(t.keyHint, 0, -6 * RENDER_SCALE);
      ctx.restore();
    }
  }

  private drawLanterns(ctx: CanvasRenderingContext2D, time: number, level: SanctuaryLevel): void {
    for (const l of level.lanterns) {
      const lx = Math.round(l.x);
      const ly = Math.round(l.y);
      ctx.fillStyle = '#352b59';
      ctx.fillRect(lx - 1, ly - 24, 3, 24);
      ctx.fillRect(lx - 5, ly - 24, 11, 2);
      ctx.fillRect(lx - 3, ly - 2, 7, 2);

      ctx.fillStyle = '#4e3f80';
      ctx.fillRect(lx - 4, ly - 22, 8, 8);

      if (l.activated) {
        const flicker = Math.sin(time * 10 + l.id) > 0 ? 1 : 0;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(lx - 2, ly - 20, 4, 4 + flicker);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(lx - 1, ly - 19, 2, 2);
      } else {
        ctx.fillStyle = '#251d40';
        ctx.fillRect(lx - 2, ly - 20, 4, 4);
      }
    }
  }

  private drawPlatform(
    ctx: CanvasRenderingContext2D,
    time: number,
    windStrength: number,
    player: PlayerState,
    p: Platform
  ): void {
    let x = Math.round(p.x);
    const y = Math.round(p.y);
    const w = Math.round(p.w);
    const h = Math.round(p.h);

    if (p.kind === 'crumbling') {
      if (p.crumbleState === 'broken') {
        // Ghost respawn outline
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.28)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        return;
      }
      if (p.crumbleState === 'shaking') {
        x += Math.round(Math.sin(time * 65) * 2);
      }
      ctx.fillStyle = p.crumbleState === 'shaking' ? '#4c1d95' : '#322659';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = p.crumbleState === 'shaking' ? '#fb7185' : '#8b75c9';
      ctx.fillRect(x, y, w, 2);
      // Cracks
      ctx.fillStyle = '#140e24';
      for (let cx = x + 8; cx < x + w - 8; cx += 14) {
        ctx.fillRect(cx, y + 2, 2, 5);
        ctx.fillRect(cx + 2, y + 6, 3, 2);
      }
      return;
    }

    if (p.kind === 'moving') {
      ctx.fillStyle = '#3b2870';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(x + 4, y + h - 2, 8, 2);
      ctx.fillRect(x + w - 12, y + h - 2, 8, 2);
      ctx.fillStyle = '#fae8ff';
      ctx.fillRect(x + w / 2 - 4, y + 4, 8, 3);
      return;
    }

    if (p.kind === 'bounce') {
      const pulse = Math.round(Math.sin(time * 9) * 1.5);
      ctx.fillStyle = '#2e1a4d';
      ctx.fillRect(x, y + 3, w, h - 3);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(x + 2, y - pulse, w - 4, 4);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(x + 6, y - 1 - pulse, w - 12, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + w / 2 - 2, y - 2 - pulse, 4, 2);
      return;
    }

    if (p.kind === 'bridge') {
      ctx.fillStyle = '#4c3b7a';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#8b75c9';
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = '#2a2047';
      for (let bx = x + 6; bx < x + w - 4; bx += 12) {
        ctx.fillRect(bx, y + 3, 2, h - 4);
      }
      return;
    }

    if (p.kind === 'archive' && p.oneWay) {
      // Crystal Archive Shelf Ledge
      ctx.fillStyle = '#3b1e54';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = '#d946ef';
      ctx.fillRect(x + 4, y + 4, 6, 4);
      ctx.fillRect(x + w - 10, y + 4, 6, 4);
      return;
    }

    ctx.fillStyle = p.kind === 'spire' ? '#1c1b3b' : p.kind === 'archive' ? '#241738' : '#241c3d';
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = p.kind === 'spire' ? '#2a2b59' : p.kind === 'archive' ? '#362154' : '#2f254f';
    for (let by = y + 8; by < y + h - 4; by += 12) {
      const rowOffset = ((by - y) / 12) % 2 === 0 ? 0 : 8;
      for (let bx = x + 2 + rowOffset; bx < x + w - 8; bx += 16) {
        ctx.fillRect(bx, by, 12, 8);
      }
    }

    ctx.fillStyle = '#171129';
    ctx.fillRect(x, y, 2, h);
    ctx.fillRect(x + w - 2, y, 2, h);

    if (p.kind === 'moss' || p.kind === 'shrine') {
      ctx.fillStyle = p.kind === 'shrine' ? '#6d56b0' : '#4a3d7d';
      ctx.fillRect(x, y, w, 5);
      ctx.fillStyle = p.kind === 'shrine' ? '#c4b5fd' : '#8e7ad1';
      ctx.fillRect(x, y, w, 2);

      const windLean = Math.round(windStrength * 0.045);
      for (let gx = x + 4; gx < x + w - 4; gx += 7) {
        const sway = Math.round(Math.sin(time * 3.5 + gx * 0.15) * 1 + windLean);
        let push = 0;
        if (Math.abs(player.y - y) < 12 && Math.abs(player.x - gx) < 12) {
          push = player.x > gx ? -2 : 2;
        }
        ctx.fillStyle = p.kind === 'shrine' ? '#c4b5fd' : '#7b68bd';
        ctx.fillRect(gx, y - 2, 1, 2);
        ctx.fillRect(gx + sway + push, y - 4, 1, 2);
      }

      ctx.fillStyle = p.kind === 'shrine' ? '#6d56b0' : '#4a3d7d';
      for (let tx = x + 4; tx < x + w - 4; tx += 10) {
        const drop = ((tx * 7) % 3) + 2;
        const mSway = Math.round(Math.sin(time * 2.5 + tx * 0.1) + windLean * 0.5);
        ctx.fillRect(tx, y + 5, 2, drop);
        ctx.fillRect(tx + mSway, y + 5 + drop, 1, 2);
      }
    } else if (p.kind === 'spire') {
      ctx.fillStyle = '#474f8f';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(x, y, w, 1);
      for (let rx = x + 12; rx < x + w - 8; rx += 28) {
        ctx.fillRect(rx, y + 7, 3, 3);
      }
    } else if (p.kind === 'archive') {
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = '#e6c875';
      ctx.fillRect(x, y, w, 2);
      for (let sx = x + 10; sx < x + w - 10; sx += 24) {
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(sx, y + 10, 4, 8);
        ctx.fillStyle = '#e6c875';
        ctx.fillRect(sx + 6, y + 10, 3, 8);
      }
    } else if (p.kind === 'pillar') {
      ctx.fillStyle = '#57468c';
      ctx.fillRect(x - 2, y, w + 4, 4);
      ctx.fillStyle = '#9b87de';
      ctx.fillRect(x - 2, y, w + 4, 1);
    } else {
      ctx.fillStyle = '#3f3369';
      ctx.fillRect(x, y, w, 3);
      ctx.fillRect(x, y + h - 2, w, 2);
    }
  }

  private drawBrambles(
    ctx: CanvasRenderingContext2D,
    time: number,
    windStrength: number,
    camX: number,
    level: SanctuaryLevel
  ): void {
    const lean = Math.round(windStrength * 0.03);
    for (const b of level.brambles) {
      if (b.x + b.w < camX - 24 || b.x > camX + VIEW_WIDTH + 24) continue;
      const x = Math.round(b.x);
      const y = Math.round(b.y);

      ctx.fillStyle = '#2e0d2b';
      ctx.fillRect(x, y - 4, b.w, 4);
      ctx.fillStyle = '#591644';
      ctx.fillRect(x + 1, y - 5, b.w - 2, 2);

      for (let sx = x + 2; sx < x + b.w - 3; sx += 6) {
        const tipShift = Math.round(Math.sin(time * 4 + sx * 0.2) * 0.6) + lean;
        ctx.fillStyle = '#9d174d';
        ctx.fillRect(sx, y - 8, 3, 4);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(sx + 1 + tipShift, y - 10, 1, 3);
        ctx.fillStyle = '#ffe4e6';
        ctx.fillRect(sx + 1 + tipShift, y - 11, 1, 1);
      }
    }
  }

  private drawSwingingLanterns(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    level: SanctuaryLevel
  ): void {
    for (const sl of level.swingingLanterns) {
      if (sl.pivotX + sl.length < camX - 40 || sl.pivotX - sl.length > camX + VIEW_WIDTH + 40) {
        continue;
      }
      const px = Math.round(sl.pivotX);
      const py = Math.round(sl.pivotY);
      const bx = Math.round(sl.bobX);
      const by = Math.round(sl.bobY);

      ctx.fillStyle = '#4f3f85';
      ctx.fillRect(px - 4, py - 3, 8, 4);

      const steps = Math.max(6, Math.floor(sl.length / 6));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const lx = Math.round(px + (bx - px) * t);
        const ly = Math.round(py + (by - py) * t);
        ctx.fillStyle = i % 2 === 0 ? '#6e5ca8' : '#3d3069';
        ctx.fillRect(lx - 1, ly - 1, 2, 2);
      }

      ctx.fillStyle = '#2d1c3d';
      ctx.fillRect(bx - 6, by - 7, 12, 14);
      ctx.fillStyle = '#703b66';
      ctx.fillRect(bx - 7, by - 7, 14, 2);
      ctx.fillRect(bx - 7, by + 5, 14, 2);

      const flicker = Math.sin(time * 16 + sl.id) > 0 ? 1 : 0;
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(bx - 4, by - 4, 8, 8);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(bx - 3, by - 3 - flicker, 6, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx - 1, by - 2, 2, 3);
    }
  }

  private drawEnemies(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    enemies: Enemy[]
  ): void {
    for (const e of enemies) {
      if (e.x < camX - 48 || e.x > camX + VIEW_WIDTH + 48) continue;
      const ex = Math.round(e.x);
      const ey = Math.round(e.y);
      const flash = e.hitFlashTimer > 0;
      const telegraph = e.telegraphTimer > 0;

      // Elite Aura
      if (e.elite) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 1;
        const aY =
          e.kind === 'bat' ||
          e.kind === 'gargoyle' ||
          e.kind === 'bell' ||
          e.kind === 'glimmer_moth'
            ? ey - 14
            : ey - e.h - 2;
        ctx.strokeRect(ex - 12, aY, 24, e.h + 4);
      }

      if (e.kind === 'slime') {
        // Horned Void Ooze with glowing fangs
        const squish = Math.sin(time * 7 + e.phase) * 1.2;
        const w = Math.round(15 + squish);
        const h = Math.round(12 - squish * 0.6);
        ctx.fillStyle = flash ? '#ffffff' : '#2e1045';
        ctx.fillRect(ex - w / 2, ey - h, w, h);
        ctx.fillStyle = flash ? '#fdf4ff' : '#6b21a8';
        ctx.fillRect(ex - w / 2 + 1, ey - h + 1, w - 2, h - 3);
        // Jagged dorsal spikes
        ctx.fillStyle = flash ? '#ffffff' : '#c084fc';
        ctx.fillRect(ex - 4, ey - h - 2, 2, 2);
        ctx.fillRect(ex + 2, ey - h - 2, 2, 2);
        // Fanged eyes
        const eyeOffset = e.facing * 2;
        ctx.fillStyle = '#fde047';
        ctx.fillRect(ex + eyeOffset - 3, ey - h + 4, 2, 2);
        ctx.fillRect(ex + eyeOffset + 1, ey - h + 4, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex + eyeOffset - 2, ey - h + 8, 1, 2);
        ctx.fillRect(ex + eyeOffset + 2, ey - h + 8, 1, 2);
      } else if (e.kind === 'arachnid') {
        // Chitinous Six-Legged Rift Skitter
        const legWave = Math.round(Math.sin(time * 20 + e.phase) * 2);
        ctx.fillStyle = flash ? '#ffffff' : '#1f0c36';
        // Animated spider legs
        ctx.fillRect(ex - 10, ey - 6 + legWave, 3, 6 - legWave);
        ctx.fillRect(ex - 6, ey - 7 - legWave, 2, 7 + legWave);
        ctx.fillRect(ex + 4, ey - 7 + legWave, 2, 7 - legWave);
        ctx.fillRect(ex + 7, ey - 6 - legWave, 3, 6 + legWave);
        // Spiky abdomen + head
        ctx.fillStyle = flash ? '#ffffff' : telegraph ? '#9f1239' : '#4c1d95';
        ctx.fillRect(ex - 6, ey - 12, 12, 8);
        ctx.fillStyle = flash ? '#ffffff' : '#a855f7';
        ctx.fillRect(ex - 4, ey - 14, 8, 3);
        // Glowing red eyes & mandibles
        ctx.fillStyle = telegraph ? '#fef08a' : '#f43f5e';
        ctx.fillRect(ex + e.facing * 3 - 2, ey - 9, 2, 2);
        ctx.fillRect(ex + e.facing * 3 + 1, ey - 9, 2, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ex + e.facing * 5, ey - 6, 2, 2);
      } else if (e.kind === 'sentinel') {
        // Heavy Spiked Obsidian Knight
        const bob = Math.abs(e.vx) > 2 ? Math.round(Math.sin(time * 10 + e.phase)) : 0;
        ctx.fillStyle = flash ? '#ffffff' : telegraph ? '#7f1d1d' : '#19112b';
        ctx.fillRect(ex - 8, ey - 22 + bob, 16, 18);
        ctx.fillStyle = flash ? '#ffffff' : telegraph ? '#dc2626' : '#4c1d95';
        ctx.fillRect(ex - 6, ey - 20 + bob, 12, 14);
        // Shoulder spikes & horned helm
        ctx.fillStyle = flash ? '#ffffff' : '#7e22ce';
        ctx.fillRect(ex - 9, ey - 20 + bob, 3, 5);
        ctx.fillRect(ex + 6, ey - 20 + bob, 3, 5);
        ctx.fillRect(ex - 6, ey - 26 + bob, 3, 5);
        ctx.fillRect(ex + 3, ey - 26 + bob, 3, 5);
        // Greatspear
        ctx.fillStyle = '#c4b5fd';
        ctx.fillRect(ex + e.facing * 8, ey - 24 + bob, 2, 20);
        // Crimson visor
        ctx.fillStyle = telegraph ? '#fef08a' : '#f43f5e';
        ctx.fillRect(ex + e.facing * 2 - 2, ey - 18 + bob, 5, 2);
        // Greaves
        const stride = Math.round(Math.sin(time * 10 + e.phase) * 2);
        ctx.fillStyle = '#2e1065';
        ctx.fillRect(ex - 5 + stride, ey - 4, 4, 4);
        ctx.fillRect(ex + 1 - stride, ey - 4, 4, 4);
      } else if (e.kind === 'wraith') {
        // Hooded Spectral Script Wraith
        const drift = Math.round(Math.sin(time * 8 + e.phase) * 1.5);
        ctx.fillStyle = flash ? '#ffffff' : '#120824';
        ctx.fillRect(ex - 7, ey - 24, 14, 21);
        // Tattered floating cloak bottom ribbons
        ctx.fillRect(ex - 8, ey - 6 + drift, 4, 5);
        ctx.fillRect(ex - 2, ey - 5 - drift, 4, 5);
        ctx.fillRect(ex + 4, ey - 6 + drift, 4, 5);
        // Inner spectral ribglow + cowl trim
        ctx.fillStyle = flash ? '#fdf4ff' : telegraph ? '#e11d48' : '#6d28d9';
        ctx.fillRect(ex - 5, ey - 22, 10, 14);
        ctx.fillStyle = '#090412';
        ctx.fillRect(ex - 4, ey - 21, 8, 6);
        // Burning crimson-violet eyes
        ctx.fillStyle = telegraph ? '#ffffff' : '#fb7185';
        ctx.fillRect(ex + e.facing * 1 - 3, ey - 19, 2, 2);
        ctx.fillRect(ex + e.facing * 1 + 1, ey - 19, 2, 2);
        // Spectral claws
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(ex + e.facing * 8, ey - 14 + drift, 4, 2);
        ctx.fillRect(ex + e.facing * 8, ey - 10 - drift, 3, 2);
      } else if (e.kind === 'gargoyle') {
        // Winged Obsidian Spire Gargoyle
        const wingFlap = Math.round(Math.sin(time * 12 + e.phase) * 5);
        // Wings
        ctx.fillStyle = flash ? '#ffffff' : '#311b4f';
        ctx.fillRect(ex - 15, ey - 8 + wingFlap, 9, 6);
        ctx.fillRect(ex + 6, ey - 8 + wingFlap, 9, 6);
        ctx.fillStyle = flash ? '#fdf4ff' : '#7e22ce';
        ctx.fillRect(ex - 16, ey - 9 + wingFlap, 4, 3);
        ctx.fillRect(ex + 12, ey - 9 + wingFlap, 4, 3);
        // Stone demon torso & horns
        ctx.fillStyle = flash ? '#ffffff' : '#1f1636';
        ctx.fillRect(ex - 7, ey - 9, 14, 17);
        ctx.fillStyle = flash ? '#ffffff' : '#581c87';
        ctx.fillRect(ex - 7, ey - 13, 3, 4);
        ctx.fillRect(ex + 4, ey - 13, 3, 4);
        // Glowing chest furnace core + eyes
        ctx.fillStyle = telegraph ? '#fef08a' : '#f43f5e';
        ctx.fillRect(ex - 2, ey - 1, 4, 4);
        ctx.fillRect(ex + e.facing * 2 - 2, ey - 7, 2, 2);
        ctx.fillRect(ex + e.facing * 2 + 1, ey - 7, 2, 2);
      } else if (e.kind === 'bell') {
        // Cursed Floating Mute Bell
        const sway = Math.round(Math.sin(time * (telegraph ? 26 : 6) + e.phase) * 2);
        if (telegraph) {
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
          ctx.lineWidth = 1;
          ctx.strokeRect(ex - 14, ey - 14, 28, 28);
        }
        ctx.fillStyle = flash ? '#ffffff' : '#3d2459';
        ctx.fillRect(ex - 6, ey - 10, 12, 14);
        ctx.fillRect(ex - 9, ey + 2, 18, 4);
        ctx.fillStyle = flash ? '#ffffff' : '#c9a84c';
        ctx.fillRect(ex - 2, ey - 12, 4, 3);
        ctx.fillRect(ex - 8, ey + 3, 16, 2);
        // Cursed eye rune & swaying clapper
        ctx.fillStyle = telegraph ? '#fef08a' : '#f43f5e';
        ctx.fillRect(ex - 2, ey - 4, 4, 4);
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(ex - 1 + sway, ey + 6, 3, 4);
      } else if (e.kind === 'watchling') {
        // Spire Scout Sentinel with cyclops lens + brass front shield while scanning
        const scanning = e.chargeTimer > 0;
        const stride = !scanning && Math.abs(e.vx) > 2 ? Math.round(Math.sin(time * 9 + e.phase) * 1.5) : 0;
        if (scanning) {
          // Short amber scan cone in front of Watchling
          ctx.fillStyle = 'rgba(230, 200, 117, 0.22)';
          ctx.beginPath();
          ctx.moveTo(ex + e.facing * 6, ey - 14);
          ctx.lineTo(ex + e.facing * 72, ey - 26);
          ctx.lineTo(ex + e.facing * 72, ey - 2);
          ctx.closePath();
          ctx.fill();
        }
        // Legs
        ctx.fillStyle = '#171430';
        ctx.fillRect(ex - 5 + stride, ey - 5, 3, 5);
        ctx.fillRect(ex + 2 - stride, ey - 5, 3, 5);
        // Obsidian-violet armored body
        ctx.fillStyle = flash ? '#ffffff' : '#1c1838';
        ctx.fillRect(ex - 7, ey - 20, 14, 15);
        ctx.fillStyle = flash ? '#fdf4ff' : '#3b356e';
        ctx.fillRect(ex - 5, ey - 18, 10, 11);
        // Brass crown crest & cyclops optic lens
        ctx.fillStyle = flash ? '#ffffff' : '#c9a84c';
        ctx.fillRect(ex - 6, ey - 22, 12, 2);
        ctx.fillStyle = '#0f0a1e';
        ctx.fillRect(ex + e.facing * 2 - 3, ey - 17, 6, 6);
        ctx.fillStyle = scanning ? '#fde047' : telegraph ? '#fb7185' : '#e6c875';
        ctx.fillRect(ex + e.facing * 2 - 2, ey - 16, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex + e.facing * 3 - 1, ey - 15, 2, 2);
        // Front brass shield raised during scan phase
        if (scanning) {
          const sx = ex + e.facing * 8 - 2;
          ctx.fillStyle = '#92400e';
          ctx.fillRect(sx, ey - 20, 4, 16);
          ctx.fillStyle = '#e6c875';
          ctx.fillRect(sx + (e.facing > 0 ? 2 : 0), ey - 19, 2, 14);
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(sx + 1, ey - 14, 2, 4);
        }
      } else if (e.kind === 'glimmer_moth') {
        // Luminous Spire Moth with fluttering violet-gold wings & dive telegraph
        const wingFlap = Math.round(Math.sin(time * (telegraph ? 26 : 16) + e.phase) * 3.5);
        if (telegraph) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
          ctx.lineWidth = 1;
          ctx.strokeRect(ex - 11, ey - 10, 22, 20);
        }
        // Luminous wings
        ctx.fillStyle = flash ? '#ffffff' : telegraph ? '#fbbf24' : '#845cbc';
        ctx.fillRect(ex - 11, ey - 5 + wingFlap, 7, 6);
        ctx.fillRect(ex + 4, ey - 5 + wingFlap, 7, 6);
        ctx.fillStyle = flash ? '#ffffff' : '#e6c875';
        ctx.fillRect(ex - 10, ey - 3 + wingFlap, 4, 3);
        ctx.fillRect(ex + 6, ey - 3 + wingFlap, 4, 3);
        // Moth thorax + crystal dust core
        ctx.fillStyle = flash ? '#ffffff' : '#2d1b69';
        ctx.fillRect(ex - 4, ey - 6, 8, 12);
        ctx.fillStyle = telegraph ? '#ffffff' : '#ede6f8';
        ctx.fillRect(ex - 2, ey - 4, 4, 6);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(ex + e.facing - 2, ey - 5, 2, 2);
        ctx.fillRect(ex + e.facing + 1, ey - 5, 2, 2);
      } else {
        // Flying Dread Bat
        const wingFlap = Math.round(Math.sin(time * 16 + e.phase) * 4);
        ctx.fillStyle = flash ? '#ffffff' : '#261242';
        ctx.fillRect(ex - 5, ey - 5, 10, 9);
        ctx.fillRect(ex - 4, ey - 8, 2, 3);
        ctx.fillRect(ex + 2, ey - 8, 2, 3);
        ctx.fillStyle = flash ? '#fdf4ff' : '#6b21a8';
        ctx.fillRect(ex - 13, ey - 4 + wingFlap, 8, 4);
        ctx.fillRect(ex + 5, ey - 4 + wingFlap, 8, 4);
        ctx.fillStyle = flash ? '#ffffff' : '#c084fc';
        ctx.fillRect(ex - 14, ey - 3 + wingFlap, 3, 2);
        ctx.fillRect(ex + 11, ey - 3 + wingFlap, 3, 2);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(ex - 3, ey - 2, 2, 2);
        ctx.fillRect(ex + 1, ey - 2, 2, 2);
      }

      const isCentered =
        e.kind === 'bat' ||
        e.kind === 'gargoyle' ||
        e.kind === 'bell' ||
        e.kind === 'glimmer_moth';
      const topY = isCentered ? ey - Math.round(e.h / 2) : ey - e.h;

      // Encounter '!' Alert Pop Marker
      if (e.alertPopTimer && e.alertPopTimer > 0) {
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(ex - 1, topY - 14, 2, 5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(ex - 1, topY - 8, 2, 2);
      }

      // Crisp Pixel HP Bar above enemy!
      const barW = e.elite ? 22 : e.kind === 'sentinel' || e.kind === 'wraith' ? 18 : 14;
      const barY = topY - 6;
      ctx.fillStyle = '#0f091c';
      ctx.fillRect(ex - barW / 2 - 1, barY - 1, barW + 2, 4);
      const fillW = Math.max(1, Math.round((e.hp / e.maxHp) * barW));
      ctx.fillStyle = e.elite ? '#fbbf24' : e.hp / e.maxHp > 0.45 ? '#f43f5e' : '#fbbf24';
      ctx.fillRect(ex - barW / 2, barY, fillW, 2);
    }
  }

  private drawFeathers(ctx: CanvasRenderingContext2D, time: number, level: SanctuaryLevel): void {
    for (const f of level.feathers) {
      if (f.collected) continue;
      const fx = Math.round(f.x);
      const fy = Math.round(f.y + Math.sin(time * 3.4 + f.bobOffset) * 3);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
      ctx.fillRect(fx - 6, fy - 6, 12, 12);

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(fx - 2, fy - 4, 4, 7);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(fx - 1, fy - 5, 3, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx, fy - 4, 1, 5);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(fx - 1, fy + 3, 1, 2);
    }
  }

  private drawCrystals(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    level: SanctuaryLevel
  ): void {
    for (const c of level.crystals) {
      if (c.collected) continue;
      if (c.x < camX - 24 || c.x > camX + VIEW_WIDTH + 24) continue;
      const cx = Math.round(c.x);
      const cy = Math.round(c.y + Math.sin(time * 3.2 + c.bobOffset) * 3);

      const ox = Math.round(cx + Math.cos(time * 5 + c.id) * 8);
      const oy = Math.round(cy + Math.sin(time * 5 + c.id) * 4);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(ox, oy, 2, 2);

      ctx.fillStyle = '#0284c7';
      ctx.fillRect(cx - 4, cy - 3, 8, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 3, cy - 5, 6, 10);
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(cx - 2, cy - 6, 4, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 4, 2, 6);
    }
  }

  private drawHeartPickups(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    level: SanctuaryLevel
  ): void {
    for (const h of level.heartPickups) {
      if (h.collected) continue;
      if (h.x < camX - 24 || h.x > camX + VIEW_WIDTH + 24) continue;
      const hx = Math.round(h.x);
      const hy = Math.round(h.y + Math.sin(time * 3.0 + h.bobOffset) * 2.5);

      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.fillRect(hx - 6, hy - 6, 12, 12);

      ctx.fillStyle = '#e11d48';
      ctx.fillRect(hx - 4, hy - 3, 3, 4);
      ctx.fillRect(hx + 1, hy - 3, 3, 4);
      ctx.fillRect(hx - 3, hy - 2, 6, 4);
      ctx.fillRect(hx - 2, hy + 2, 4, 2);
      ctx.fillRect(hx - 1, hy + 4, 2, 1);
      ctx.fillStyle = '#fecdd3';
      ctx.fillRect(hx - 3, hy - 2, 1, 2);
    }
  }

  private drawFireflies(
    ctx: CanvasRenderingContext2D,
    time: number,
    windStrength: number,
    camX: number
  ): void {
    const span = VIEW_WIDTH + 120;
    for (const ff of this.fireflies) {
      const windDrift = time * windStrength * 0.25;
      const relX = (((ff.x + windDrift - camX * 0.85) % span) + span) % span - 60;
      const fx = Math.round(camX + relX + Math.sin(time * ff.speed + ff.phase) * 8);
      const fy = Math.round(ff.y + Math.cos(time * 1.3 * ff.speed + ff.phase) * 6);
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.5 * ff.speed + ff.phase));
      ctx.fillStyle = `rgba(216, 180, 254, ${alpha.toFixed(2)})`;
      ctx.fillRect(fx, fy, 2, 2);
    }
  }

  private drawAfterimages(
    ctx: CanvasRenderingContext2D,
    afterimages: Afterimage[],
    sprites: ExtractedSprites
  ): void {
    for (const img of afterimages) {
      const frame = sprites.tintedDashFrames[img.frameIndex] || sprites.frames[0];
      if (!frame) continue;
      const alpha = Math.max(0, (img.life / img.maxLife) * 0.62);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(img.x), Math.round(img.y));
      ctx.rotate(img.leanAngle);
      ctx.scale(img.facing * img.scaleX, img.scaleY);
      ctx.drawImage(frame, -FRAME_SIZE / 2, -FRAME_SIZE + 2, FRAME_SIZE, FRAME_SIZE);
      ctx.restore();
    }
  }

  private drawPlayerShadow(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    level: SanctuaryLevel
  ): void {
    let groundY: number | null = null;
    for (const p of level.platforms) {
      if (player.x >= p.x - 4 && player.x <= p.x + p.w + 4 && p.y >= player.y - 2) {
        if (groundY === null || p.y < groundY) {
          groundY = p.y;
        }
      }
    }
    if (groundY === null) return;
    const dist = groundY - player.y;
    if (dist > 120) return;
    const factor = 1 - dist / 120;
    const w = Math.max(4, Math.round((player.crouching ? 18 : 15) * factor));
    ctx.fillStyle = `rgba(8, 4, 18, ${(0.52 * factor).toFixed(2)})`;
    ctx.fillRect(Math.round(player.x - w / 2), Math.round(groundY - 1), w, 2);
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    time: number,
    windStrength: number,
    player: PlayerState,
    sprites: ExtractedSprites
  ): void {
    if (
      player.invulnTimer > 0 &&
      player.crystalTimer <= 0 &&
      Math.floor(time * 22) % 2 === 0 &&
      player.hitFlashTimer <= 0
    ) {
      return;
    }

    const seq = ANIMATION_MAP[player.action] || ANIMATION_MAP.idle;
    const frameIdx = seq[player.animFrame % seq.length] ?? 0;
    const useFlash = player.hitFlashTimer > 0;
    const frame = useFlash
      ? sprites.whiteFlashFrames[frameIdx] || sprites.frames[frameIdx]
      : sprites.frames[frameIdx] || sprites.frames[0];
    if (!frame) return;

    if (player.crystalTimer > 0) {
      const cy = Math.round(player.y - (player.crouching ? 8 : 16));
      const pulse = Math.sin(time * 18) * 1.5;
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        Math.round(player.x - 14 - pulse),
        Math.round(cy - 16 - pulse),
        Math.round(28 + pulse * 2),
        Math.round(32 + pulse * 2)
      );
      for (let k = 0; k < 3; k++) {
        const ang = time * 6.5 + (k * Math.PI * 2) / 3;
        const sx = Math.round(player.x + Math.cos(ang) * 16);
        const sy = Math.round(cy + Math.sin(ang) * 14);
        ctx.fillStyle = k === 0 ? '#ffffff' : '#67e8f9';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    // Procedural flowing twilight scarf
    const neckX = Math.round(player.x - player.facing * 4);
    const neckY = Math.round(player.y - (player.crouching ? 13 : 22));
    const tailDir = -player.facing;
    for (let s = 1; s <= 5; s++) {
      const wave = Math.sin(time * 12 - s * 0.9) * (player.dashing ? 1.5 : 2.2);
      const sx = Math.round(
        neckX +
          tailDir * s * (player.dashing ? 3.4 : 2.2) +
          windStrength * 0.04 * s -
          player.vx * 0.015 * s
      );
      const sy = Math.round(neckY + wave + s * 0.7 - Math.min(2.5, player.vy * 0.01 * s));
      ctx.fillStyle =
        player.crystalTimer > 0
          ? s <= 2
            ? '#38bdf8'
            : '#e0f2fe'
          : s <= 2
          ? '#a78bfa'
          : s <= 4
          ? '#ddd6fe'
          : '#f5f3ff';
      ctx.fillRect(sx, sy, s === 5 ? 1 : 2, 2);
    }

    if (player.gliding) {
      const wave = Math.sin(time * 16) * 2;
      ctx.fillStyle =
        player.crystalTimer > 0 ? 'rgba(103, 232, 249, 0.78)' : 'rgba(216, 180, 254, 0.7)';
      ctx.fillRect(Math.round(player.x - 16 * player.facing - 7), Math.round(player.y - 23 + wave), 9, 1);
      ctx.fillRect(Math.round(player.x - 12 * player.facing - 5), Math.round(player.y - 16 - wave), 7, 1);
    }

    const isSpriteSwordSwing =
      player.weaponMode === 'sword' &&
      player.attackTimer > 0 &&
      sprites.swordFrames.length >= 32;

    if (isSpriteSwordSwing) {
      const progress = Math.min(
        0.999,
        Math.max(0, 1 - player.attackTimer / Math.max(0.01, player.attackDuration))
      );
      const comboSeq = SWORD_COMBO_SEQUENCES[player.comboStep] || SWORD_COMBO_SEQUENCES[0];
      const swordFrameIdx = comboSeq[Math.floor(progress * comboSeq.length)] ?? 0;
      const swordFrame = useFlash
        ? sprites.whiteFlashSwordFrames[swordFrameIdx] || sprites.swordFrames[swordFrameIdx]
        : sprites.swordFrames[swordFrameIdx];

      if (swordFrame) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.translate(Math.round(player.x), Math.round(player.y));
        ctx.rotate(player.leanAngle);
        ctx.scale(player.facing * player.scaleX, player.scaleY);
        ctx.drawImage(
          swordFrame,
          -SWORD_FRAME_SIZE / 2,
          -SWORD_FRAME_SIZE + 2,
          SWORD_FRAME_SIZE,
          SWORD_FRAME_SIZE
        );
        ctx.restore();
        return;
      }
    }

    const isSpriteCrystalThrow =
      player.weaponMode === 'crystal' &&
      player.attackTimer > 0 &&
      sprites.crystalFrames.length >= 32;

    if (isSpriteCrystalThrow) {
      const progress = Math.min(
        0.999,
        Math.max(0, 1 - player.attackTimer / Math.max(0.01, player.attackDuration))
      );
      const comboSeq = CRYSTAL_COMBO_SEQUENCES[player.comboStep] || CRYSTAL_COMBO_SEQUENCES[0];
      const crystalFrameIdx = comboSeq[Math.floor(progress * comboSeq.length)] ?? 0;
      const crystalFrame = useFlash
        ? sprites.whiteFlashCrystalFrames[crystalFrameIdx] || sprites.crystalFrames[crystalFrameIdx]
        : sprites.crystalFrames[crystalFrameIdx];

      if (crystalFrame) {
        if (player.comboStep >= 3) {
          // Luminous amethyst summoning ring behind Tara during Skill 4 Vortex & Skill 5 Crystal Crown!
          const auraR = player.comboStep === 4 ? 22 : 16;
          ctx.save();
          ctx.globalAlpha = 0.72;
          ctx.strokeStyle = player.comboStep === 4 ? '#f0abfc' : '#c084fc';
          ctx.lineWidth = 1;
          ctx.strokeRect(
            Math.round(player.x - auraR),
            Math.round(player.y - 30 - (player.comboStep === 4 ? 6 : 0)),
            auraR * 2,
            26
          );
          ctx.restore();
        }
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.translate(Math.round(player.x), Math.round(player.y));
        ctx.rotate(player.leanAngle);
        ctx.scale(player.facing * player.scaleX, player.scaleY);
        ctx.drawImage(
          crystalFrame,
          -SWORD_FRAME_SIZE / 2,
          -SWORD_FRAME_SIZE + 2,
          SWORD_FRAME_SIZE,
          SWORD_FRAME_SIZE
        );
        ctx.restore();
        return;
      }
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(Math.round(player.x), Math.round(player.y));
    ctx.rotate(player.leanAngle);
    ctx.scale(player.facing * player.scaleX, player.scaleY);
    ctx.drawImage(frame, -FRAME_SIZE / 2, -FRAME_SIZE + 2, FRAME_SIZE, FRAME_SIZE);
    ctx.restore();

    // Poised Purple Crystal Sword (when idle/moving) or Crystal Throw Conjure Glow
    this.drawPlayerWeapon(ctx, time, player);
  }

  private drawPlayerWeapon(
    ctx: CanvasRenderingContext2D,
    time: number,
    player: PlayerState
  ): void {
    const handX = Math.round(player.x + player.facing * 5);
    const handY = Math.round(player.y - (player.crouching ? 10 : 16));
    const attacking = player.attackTimer > 0;
    const progress = attacking
      ? 1 - player.attackTimer / Math.max(0.01, player.attackDuration)
      : 0;

    if (player.weaponMode === 'sword') {
      let angle = -0.75; // Idle poised angle
      let bladeLen = 17;

      if (attacking) {
        if (player.attackVariant === 'dash') {
          angle = 0; // Piercing forward thrust!
          bladeLen = 22;
        } else if (player.attackVariant === 'crouch') {
          angle = -0.25 + progress * 0.7; // Low horizontal sweep
          bladeLen = 19;
        } else if (player.comboStep === 0) {
          angle = -1.45 + progress * 2.35; // Combo 1: Forehand downward cleave
        } else if (player.comboStep === 1) {
          angle = 0.95 - progress * 2.4; // Combo 2: Reverse upward crescent
          bladeLen = 19;
        } else {
          angle = -2.2 + progress * 4.4; // Combo 3: Heavy spinning twilight finisher!
          bladeLen = 23;
        }
      } else {
        angle = -0.65 + Math.sin(time * 4) * 0.08;
      }

      ctx.save();
      ctx.translate(handX, handY);
      ctx.scale(player.facing, 1);
      ctx.rotate(angle);

      // Hilt & crossguard
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-2, -3, 2, 6);
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(-5, -1, 3, 2);

      // Faceted Purple Crystal Blade
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(0, -2, bladeLen - 2, 4);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(0, -1, bladeLen, 2);
      ctx.fillStyle = '#fae8ff';
      ctx.fillRect(2, 0, bladeLen - 3, 1);
      ctx.restore();
    } else {
      // Crystal Throw mode: floating amethyst shard poised / conjuring burst
      const bob = Math.sin(time * 7) * 1.5;
      const thrust = attacking ? Math.sin(progress * Math.PI) * 7 : 0;
      const cx = Math.round(handX + player.facing * (5 + thrust));
      const cy = Math.round(handY - 2 + bob);

      ctx.fillStyle = attacking ? '#f0abfc' : '#a855f7';
      ctx.fillRect(cx - 2, cy - 3, 4, 6);
      ctx.fillStyle = '#fae8ff';
      ctx.fillRect(cx - 1, cy - 2, 2, 4);
      if (attacking) {
        ctx.fillStyle = 'rgba(232, 121, 249, 0.55)';
        ctx.fillRect(cx - 5, cy - 1, 10, 2);
      }
    }
  }

  private drawCrystalEruptions(
    ctx: CanvasRenderingContext2D,
    time: number,
    eruptions: CrystalEruption[],
    sprites: ExtractedSprites
  ): void {
    const sprite = sprites.swordFrames[SWORD_ERUPTION_FRAME];
    for (const er of eruptions) {
      const ratio = Math.max(0, er.life / er.maxLife);
      const pop =
        ratio > 0.78
          ? 0.85 + ((1 - ratio) / 0.22) * 0.55
          : 1.24 + Math.sin(time * 32) * 0.05;
      const ex = Math.round(er.x);
      const ey = Math.round(er.y);

      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.55);

      // Towering crystal light beam shooting skyward on impact
      const beamW = Math.round(14 * ratio + 4);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.24)';
      ctx.fillRect(ex - beamW, ey - 165, beamW * 2, 165);
      ctx.fillStyle = 'rgba(250, 232, 255, 0.42)';
      ctx.fillRect(ex - Math.max(2, Math.round(beamW * 0.4)), ey - 145, Math.max(4, Math.round(beamW * 0.8)), 145);

      // Luminous ground shockwave lines shooting outward
      const shockW = Math.round((1 - ratio) * 68 + 18);
      ctx.fillStyle = 'rgba(217, 70, 239, 0.6)';
      ctx.fillRect(ex - shockW, ey - 3, shockW * 2, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(ex - Math.round(shockW * 0.55), ey - 1, Math.round(shockW * 1.1), 1);

      if (sprite) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.translate(ex, ey);
        ctx.scale(er.facing * pop, pop);
        ctx.drawImage(
          sprite,
          -SWORD_FRAME_SIZE / 2,
          -SWORD_FRAME_SIZE + 4,
          SWORD_FRAME_SIZE,
          SWORD_FRAME_SIZE
        );
      } else {
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(ex - 14, ey - 42, 28, 42);
        ctx.fillStyle = '#fae8ff';
        ctx.fillRect(ex - 6, ey - 52, 12, 52);
      }
      ctx.restore();
    }
  }

  private drawSlashArcs(ctx: CanvasRenderingContext2D, slashArcs: SlashArc[]): void {
    for (const s of slashArcs) {
      const ratio = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 0.95);
      ctx.translate(Math.round(s.x), Math.round(s.y));
      ctx.scale(s.facing, 1);

      if (s.variant === 'dash' || s.comboStep === 2) {
        // Piercing Crystal Lance speed lines & luminous blast cone
        ctx.fillStyle = 'rgba(168, 85, 247, 0.42)';
        ctx.fillRect(0, -8, s.radiusX + 20, 16);
        ctx.fillStyle = 'rgba(232, 121, 249, 0.72)';
        ctx.fillRect(4, -5, s.radiusX + 18, 2);
        ctx.fillRect(4, 3, s.radiusX + 18, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(10, -1, s.radiusX + 22, 2);
      } else if (s.comboStep === 3) {
        // Combo 4: 360° Twilight Vortex double-ring wind echoes
        for (let i = 0; i < 22; i++) {
          const ang = (i / 22) * Math.PI * 2 + (1 - ratio) * 5.2;
          const rx = Math.round(Math.cos(ang) * (s.radiusX + 5));
          const ry = Math.round(Math.sin(ang) * (s.radiusY + 3));
          ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#e879f9' : '#c084fc';
          ctx.fillRect(rx - 1, ry - 1, 4, 2);
        }
      } else if (s.comboStep === 4) {
        // Combo 5: Vertical slam descent energy streaks
        ctx.fillStyle = 'rgba(217, 70, 239, 0.65)';
        ctx.fillRect(-14, -26, 3, 34);
        ctx.fillRect(12, -28, 3, 36);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(16, -18, 3, 24);
      } else {
        // Combos 1 & 2: Shimmering outer pixel crescent glints trailing the sprite slash
        const startAng = s.comboStep === 1 ? -0.75 : -1.1;
        const endAng = s.comboStep === 1 ? 0.75 : 1.1;
        const dir = s.comboStep === 1 ? -1 : 1;
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const ang = (startAng + (endAng - startAng) * t) * dir;
          const px = Math.round(Math.cos(ang) * (s.radiusX + 3));
          const py = Math.round(Math.sin(ang) * (s.radiusY + 3));
          ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#e879f9' : '#a855f7';
          ctx.fillRect(px - 1, py - 1, 3, 2);
        }
      }
      ctx.restore();
    }
  }

  private drawCrystalBursts(
    ctx: CanvasRenderingContext2D,
    time: number,
    crystalBursts: CrystalBurst[],
    sprites: ExtractedSprites
  ): void {
    const vfx = sprites.crystalVfxFrames;
    for (const cb of crystalBursts) {
      const ratio = Math.max(0, cb.life / cb.maxLife);
      const progress = Math.min(0.999, 1 - ratio);
      let frameIdx = 12;
      if (cb.kind === 'fan') {
        frameIdx = 7;
      } else if (cb.kind === 'bloom') {
        const seq = [12, 13, 14];
        frameIdx = seq[Math.floor(progress * seq.length)] ?? 13;
      } else if (cb.kind === 'supernova') {
        const seq = [12, 13, 14, 15];
        frameIdx = seq[Math.floor(progress * seq.length)] ?? 15;
      } else {
        const seq = [29, 29, 30];
        frameIdx = seq[Math.floor(progress * seq.length)] ?? 29;
      }

      const sprite = vfx[frameIdx];
      const bx = Math.round(cb.x);
      const by = Math.round(cb.y);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.45);
      if (cb.kind === 'supernova') {
        const beamSpan = Math.round(36 * ratio + 12);
        ctx.fillStyle = 'rgba(250, 232, 255, 0.35)';
        ctx.fillRect(bx - beamSpan, by - 2, beamSpan * 2, 4);
        ctx.fillRect(bx - 2, by - beamSpan, 4, beamSpan * 2);
      }
      if (sprite) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const pop = cb.scale * (0.9 + Math.sin(progress * Math.PI) * 0.25 + Math.sin(time * 24) * 0.03);
        ctx.translate(bx, by);
        ctx.scale(cb.facing * pop, pop);
        ctx.drawImage(
          sprite,
          -CRYSTAL_VFX_SIZE / 2,
          -CRYSTAL_VFX_SIZE / 2,
          CRYSTAL_VFX_SIZE,
          CRYSTAL_VFX_SIZE
        );
      } else {
        ctx.fillStyle = '#e879f9';
        ctx.fillRect(bx - 12, by - 12, 24, 24);
      }
      ctx.restore();
    }
  }

  private drawProjectiles(
    ctx: CanvasRenderingContext2D,
    time: number,
    projectiles: Projectile[],
    sprites: ExtractedSprites
  ): void {
    const vfx = sprites.crystalVfxFrames;
    for (const pr of projectiles) {
      const x = Math.round(pr.x);
      const y = Math.round(pr.y);
      const progress = Math.min(0.999, Math.max(0, 1 - pr.life / Math.max(0.01, pr.maxLife)));
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(x, y);

      if (pr.fromEnemy) {
        if (pr.kind === 'enemy_wave') {
          ctx.scale(pr.facing ?? 1, 1);
          ctx.fillStyle = '#be123c';
          ctx.fillRect(-3, -7, 6, 14);
          ctx.fillStyle = '#fb7185';
          ctx.fillRect(-1, -5, 4, 10);
          ctx.fillStyle = '#ffe4e6';
          ctx.fillRect(1, -3, 2, 6);
        } else {
          ctx.rotate(pr.rotation);
          ctx.fillStyle = '#9f1239';
          ctx.fillRect(-5, -5, 10, 10);
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(-4, -2, 8, 4);
          ctx.fillRect(-2, -4, 4, 8);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-1, -1, 2, 2);
        }
      } else if (pr.kind === 'bolt' && vfx[4]) {
        ctx.rotate(pr.rotation);
        const s = 0.72;
        ctx.scale(s, s);
        ctx.drawImage(
          vfx[4],
          -CRYSTAL_VFX_SIZE / 2 - 8,
          -CRYSTAL_VFX_SIZE / 2,
          CRYSTAL_VFX_SIZE,
          CRYSTAL_VFX_SIZE
        );
      } else if (pr.kind === 'comet' && vfx[19]) {
        const cometSeq = [19, 20, 21, 22, 23];
        const fIdx = cometSeq[Math.min(cometSeq.length - 1, Math.floor(progress * cometSeq.length * 1.4))];
        const sprite = vfx[fIdx] || vfx[22];
        ctx.scale((pr.facing ?? 1) * 0.75, 0.75);
        ctx.drawImage(
          sprite,
          -CRYSTAL_VFX_SIZE / 2,
          -CRYSTAL_VFX_SIZE / 2,
          CRYSTAL_VFX_SIZE,
          CRYSTAL_VFX_SIZE
        );
      } else if (pr.kind === 'vortex' && vfx[13]) {
        ctx.rotate(pr.rotation);
        const s = 0.62 + Math.sin(time * 20) * 0.06;
        ctx.scale(s, s);
        ctx.drawImage(
          vfx[13],
          -CRYSTAL_VFX_SIZE / 2,
          -CRYSTAL_VFX_SIZE / 2,
          CRYSTAL_VFX_SIZE,
          CRYSTAL_VFX_SIZE
        );
      } else if (pr.kind === 'nova' && (vfx[15] || vfx[14])) {
        ctx.rotate(pr.rotation);
        const pulse = 0.85 + Math.sin(time * 24) * 0.09;
        ctx.scale(pulse, pulse);
        ctx.drawImage(
          vfx[15] || vfx[14],
          -CRYSTAL_VFX_SIZE / 2,
          -CRYSTAL_VFX_SIZE / 2,
          CRYSTAL_VFX_SIZE,
          CRYSTAL_VFX_SIZE
        );
      } else if ((pr.kind === 'shard' || pr.kind === 'mini') && vfx[19]) {
        ctx.rotate(pr.rotation);
        const s = pr.kind === 'mini' ? 0.36 : 0.5;
        ctx.scale(s, s);
        ctx.drawImage(
          vfx[19],
          -CRYSTAL_VFX_SIZE / 2,
          -CRYSTAL_VFX_SIZE / 2,
          CRYSTAL_VFX_SIZE,
          CRYSTAL_VFX_SIZE
        );
      } else {
        ctx.rotate(pr.rotation);
        if (pr.kind === 'nova') {
          ctx.fillStyle = '#9333ea';
          ctx.fillRect(-5, -5, 10, 10);
          ctx.fillStyle = '#e879f9';
          ctx.fillRect(-6, -2, 12, 4);
          ctx.fillRect(-2, -6, 4, 12);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-2, -2, 4, 4);
        } else if (pr.kind === 'mini') {
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(-3, -1, 6, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-1, -1, 3, 2);
        } else {
          ctx.fillStyle = '#7e22ce';
          ctx.fillRect(-5, -2, 10, 4);
          ctx.fillStyle = '#d946ef';
          ctx.fillRect(-4, -1, 9, 2);
          ctx.fillStyle = '#fae8ff';
          ctx.fillRect(1, -1, 4, 2);
        }
      }
      ctx.restore();
    }
  }

  private drawHitSlashes(ctx: CanvasRenderingContext2D, hitSlashes: HitSlashEffect[]): void {
    for (const hs of hitSlashes) {
      const ratio = Math.max(0, hs.life / hs.maxLife);
      const len = Math.round((hs.heavy ? 24 : 16) * (1.2 - ratio * 0.4));
      const thick = hs.heavy ? 3 : 2;
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.4);
      ctx.translate(Math.round(hs.x), Math.round(hs.y));
      ctx.rotate(hs.angle);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(-len, -thick, len * 2, thick * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-len + 2, -1, len * 2 - 4, 2);
      if (hs.heavy) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#f0abfc';
        ctx.fillRect(-Math.round(len * 0.8), -1, Math.round(len * 1.6), 2);
      }
      ctx.restore();
    }
  }

  private drawCombatTexts(ctx: CanvasRenderingContext2D, combatTexts: CombatText[]): void {
    for (const ct of combatTexts) {
      const ratio = Math.max(0, ct.life / ct.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.5);
      const px = Math.round(ct.x);
      const py = Math.round(ct.y);
      ctx.translate(px, py);
      ctx.scale(1 / RENDER_SCALE, 1 / RENDER_SCALE);
      ctx.textAlign = 'center';
      const size = Math.round(12 * ct.scale);
      ctx.font = `bold ${size}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = '#0f081c';
      ctx.fillText(ct.text, 1, 1);
      ctx.fillStyle = ct.color;
      ctx.fillText(ct.text, 0, 0);
      ctx.restore();
    }
  }

  private drawParticles(
    ctx: CanvasRenderingContext2D,
    particles: Particle[],
    emissiveOnly: boolean
  ): void {
    for (const pt of particles) {
      const isEmissive = pt.kind === 'spark' || pt.kind === 'ember' || pt.kind === 'ring';
      if (isEmissive !== emissiveOnly) continue;

      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      if (pt.kind === 'feather') {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      } else if (pt.kind === 'wind') {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 6, 1);
      } else if (pt.kind === 'leaf') {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 1);
        ctx.fillRect(Math.round(pt.x + 1), Math.round(pt.y + 1), 2, 1);
      } else if (pt.kind === 'ring') {
        const radius = Math.round((1 - alpha) * (15 * pt.size) + 4);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(
          Math.round(pt.x - radius),
          Math.round(pt.y - radius * 0.55),
          radius * 2,
          Math.round(radius * 1.1)
        );
      } else {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.restore();
    }
  }

  private drawStoryArchitecture(
    ctx: CanvasRenderingContext2D,
    time: number,
    storyCtx: StoryRenderContext
  ): void {
    if (storyCtx.location === 'HUB_01') {
      this.drawStoryHubArchitecture(ctx, time, storyCtx);
    } else {
      this.drawStorySpireArchitecture(ctx, time, storyCtx);
    }
  }

  private drawStorySpireArchitecture(
    ctx: CanvasRenderingContext2D,
    time: number,
    storyCtx: StoryRenderContext
  ): void {
    const isGuardhouse = storyCtx.location === 'W1_R03';
    const roomSpan = storyCtx.location === 'W1_R02' ? 1960 : storyCtx.location === 'W1_R01' ? 1680 : 920;

    // 1. Background gothic stone ribs, lancet windows & astrolabe rings
    for (let x = 90; x < roomSpan - 60; x += 220) {
      ctx.fillStyle = '#121536';
      ctx.fillRect(x, 86, 18, 218);
      ctx.fillStyle = '#1b204d';
      ctx.fillRect(x + 3, 88, 12, 214);
      ctx.fillStyle = '#2d3573';
      ctx.fillRect(x - 2, 294, 22, 10);

      // Lancet window arch beside every second rib
      const wx = x + 88;
      if (wx < roomSpan - 90) {
        ctx.fillStyle = '#0d102b';
        ctx.fillRect(wx - 18, 118, 36, 92);
        ctx.fillStyle = '#191f4d';
        ctx.fillRect(wx - 14, 124, 28, 82);
        ctx.fillStyle = isGuardhouse ? 'rgba(201, 168, 76, 0.2)' : 'rgba(132, 92, 188, 0.16)';
        ctx.fillRect(wx - 10, 130, 8, 70);
        ctx.fillRect(wx + 2, 130, 8, 70);
        ctx.fillStyle = '#384185';
        ctx.fillRect(wx - 1, 122, 2, 84);
        ctx.fillRect(wx - 16, 206, 32, 4);
      }
    }

    // 2. Ceiling cornice strip
    ctx.fillStyle = '#10122e';
    ctx.fillRect(0, 0, roomSpan, 74);
    ctx.fillStyle = '#2a3066';
    ctx.fillRect(0, 74, roomSpan, 4);
    ctx.fillStyle = '#c9a84c';
    ctx.fillRect(0, 78, roomSpan, 1);

    // 3. Scan Beam Projector Housings
    const lockdown = storyCtx.lockdownTimer > 0;
    for (const beam of storyCtx.scanBeams) {
      const bx = Math.round(beam.originX);
      const by = Math.round(beam.originY);
      const pulse = Math.sin(time * 6 + beam.phase) > 0;
      // Mount bracket
      ctx.fillStyle = '#1f2454';
      ctx.fillRect(bx - 8, by - 10, 16, 12);
      ctx.fillStyle = '#474f8f';
      ctx.fillRect(bx - 6, by - 8, 12, 8);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(bx - 7, by - 10, 14, 2);
      // Optic lens emitter
      ctx.fillStyle = lockdown
        ? pulse
          ? '#fb7185'
          : '#e11d48'
        : '#e6c875';
      ctx.fillRect(bx - 3, by - 3, 6, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 1, by - 1, 2, 2);
    }
  }

  private drawSecurityShutters(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    storyCtx: StoryRenderContext
  ): void {
    for (const sh of storyCtx.shutters) {
      if (sh.x + sh.w < camX - 40 || sh.x > camX + VIEW_WIDTH + 40) continue;
      const sx = Math.round(sh.x);
      const sy = Math.round(sh.y);
      // Frame jambs
      ctx.fillStyle = '#2a2f63';
      ctx.fillRect(sx - 2, sy, sh.w + 4, 5);
      if (sh.opened) {
        // Retracted crystal latch glow
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(sx + 2, sy + 2, sh.w - 4, 3);
        continue;
      }
      // Locked vertical barrier rods
      ctx.fillStyle = '#181433';
      ctx.fillRect(sx + 2, sy + 4, sh.w - 4, sh.h - 4);
      const pulse = Math.sin(time * 7) > 0;
      ctx.fillStyle = pulse ? '#f43f5e' : '#a855f7';
      ctx.fillRect(sx + 4, sy + 6, 3, sh.h - 8);
      ctx.fillRect(sx + sh.w - 7, sy + 6, 3, sh.h - 8);
      for (let ry = sy + 14; ry < sy + sh.h - 6; ry += 16) {
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(sx + 2, ry, sh.w - 4, 2);
      }
    }
  }

  private drawStoryInteractables(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX: number,
    storyCtx: StoryRenderContext
  ): void {
    if (storyCtx.location === 'HUB_01') return;

    for (const item of storyCtx.interactables) {
      if (item.x < camX - 80 || item.x > camX + VIEW_WIDTH + 80) continue;
      const ix = Math.round(item.x);
      const iy = Math.round(item.y);

      if (item.kind === 'door_portal') {
        const lockedBySwitch =
          Boolean(item.requiresSwitchId) &&
          !storyCtx.flippedSwitches.includes(item.requiresSwitchId!);
        const lockedByLockdown = Boolean(item.lockedDuringLockdown) && storyCtx.lockdownTimer > 0;
        const locked = lockedBySwitch || lockedByLockdown;
        ctx.fillStyle = '#1b1640';
        ctx.fillRect(ix - 22, iy - 62, 44, 62);
        ctx.fillStyle = '#3c4280';
        ctx.fillRect(ix - 20, iy - 60, 6, 60);
        ctx.fillRect(ix + 14, iy - 60, 6, 60);
        ctx.fillRect(ix - 24, iy - 66, 48, 7);
        ctx.fillStyle = locked ? '#e11d48' : '#c9a84c';
        ctx.fillRect(ix - 24, iy - 66, 48, 2);
        // Inner portal glow
        ctx.fillStyle = locked ? 'rgba(225, 29, 72, 0.35)' : 'rgba(185, 154, 225, 0.45)';
        ctx.fillRect(ix - 12, iy - 54, 24, 54);
        ctx.fillStyle = locked ? '#fb7185' : '#ede6f8';
        ctx.fillRect(ix - 3, iy - 46, 6, 46);
      } else if (item.kind === 'w1_r04_gate') {
        ctx.fillStyle = '#18143a';
        ctx.fillRect(ix - 28, iy - 76, 56, 76);
        ctx.fillStyle = '#474f8f';
        ctx.fillRect(ix - 26, iy - 74, 10, 74);
        ctx.fillRect(ix + 16, iy - 74, 10, 74);
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(ix - 30, iy - 80, 60, 5);
        ctx.fillStyle = storyCtx.anchorActivated ? '#845cbc' : '#2d1b69';
        ctx.fillRect(ix - 14, iy - 66, 28, 66);
        ctx.fillStyle = storyCtx.anchorActivated ? '#fde68a' : '#6b3fa0';
        ctx.fillRect(ix - 2, iy - 52, 4, 24);
      } else if (item.kind === 'resting_anchor') {
        ctx.fillStyle = '#2d1b69';
        ctx.fillRect(ix - 16, iy - 6, 32, 6);
        ctx.fillStyle = storyCtx.anchorActivated ? '#c9a84c' : '#845cbc';
        ctx.fillRect(ix - 14, iy - 7, 28, 2);
      } else if (item.kind === 'switch_plate') {
        const flipped = item.switchId ? storyCtx.flippedSwitches.includes(item.switchId) : false;
        ctx.fillStyle = '#2a2452';
        ctx.fillRect(ix - 10, iy - 4, 20, 4);
        ctx.fillStyle = flipped ? '#c9a84c' : '#a855f7';
        const tilt = flipped ? 4 : -4;
        ctx.fillRect(ix + tilt - 2, iy - 16, 4, 12);
        ctx.fillStyle = flipped ? '#fef08a' : '#f0abfc';
        ctx.fillRect(ix + tilt - 3, iy - 19, 6, 4);
      } else if (item.kind === 'pip_lens_shard') {
        const bob = Math.round(Math.sin(time * 4) * 3);
        ctx.fillStyle = 'rgba(201, 168, 76, 0.25)';
        ctx.fillRect(ix - 9, iy - 22 + bob, 18, 18);
        ctx.fillStyle = '#845cbc';
        ctx.fillRect(ix - 4, iy - 20 + bob, 8, 12);
        ctx.fillStyle = '#ede6f8';
        ctx.fillRect(ix - 2, iy - 22 + bob, 4, 16);
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(ix - 6, iy - 16 + bob, 12, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix - 1, iy - 18 + bob, 2, 6);
      } else if (item.kind === 'map_fragment') {
        const bob = Math.round(Math.sin(time * 3.5) * 2.5);
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(ix - 7, iy - 15 + bob, 14, 10);
        ctx.fillStyle = '#ede6f8';
        ctx.fillRect(ix - 5, iy - 14 + bob, 10, 8);
        ctx.fillStyle = '#6b3fa0';
        ctx.fillRect(ix - 3, iy - 12 + bob, 6, 2);
        ctx.fillRect(ix - 3, iy - 9 + bob, 4, 2);
      } else if (item.kind === 'echo_shrine') {
        const unlocked = item.echoId ? storyCtx.collectedIds.includes(item.echoId) : false;
        ctx.fillStyle = '#1b1640';
        ctx.fillRect(ix - 11, iy - 32, 22, 32);
        ctx.fillStyle = '#383d75';
        ctx.fillRect(ix - 9, iy - 30, 18, 28);
        ctx.fillStyle = unlocked ? '#c9a84c' : '#b99ae1';
        ctx.fillRect(ix - 5, iy - 24, 10, 2);
        ctx.fillRect(ix - 4, iy - 19, 8, 2);
        ctx.fillRect(ix - 6, iy - 14, 12, 2);
        ctx.fillStyle = '#ede6f8';
        ctx.fillRect(ix - 2, iy - 28, 4, 2);
      } else if (item.kind === 'facet_cache') {
        const bob = Math.round(Math.sin(time * 4.5 + ix) * 2);
        ctx.fillStyle = '#c9a84c';
        ctx.fillRect(ix - 4, iy - 15 + bob, 8, 8);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(ix - 2, iy - 17 + bob, 4, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix - 1, iy - 14 + bob, 2, 5);
      }
    }
  }

  private drawStoryHubArchitecture(
    ctx: CanvasRenderingContext2D,
    time: number,
    storyCtx: StoryRenderContext
  ): void {
    // 0. Grand Sanctuary Vaulted Clerestory Piers, Arched Windows & Background Columns
    // Background fluted columns separating sanctuary bays (behind interactables)
    const pillarXs = [118, 218, 392, 558, 770, 846];
    for (const px of pillarXs) {
      ctx.fillStyle = '#140c29';
      ctx.fillRect(px, 168, 16, 136);
      ctx.fillStyle = '#1f133d';
      ctx.fillRect(px + 2, 170, 12, 132);
      ctx.fillStyle = '#2d1c54';
      ctx.fillRect(px + 4, 172, 3, 128);
      // Carved stone plinth & capital collar
      ctx.fillStyle = '#3c2670';
      ctx.fillRect(px - 2, 294, 20, 10);
      ctx.fillRect(px - 2, 172, 20, 6);
      ctx.fillStyle = '#6b3fa0';
      ctx.fillRect(px - 2, 172, 20, 2);
    }

    // Solid clerestory stone piers & roof overhang matching HUB_SKYLIGHT_PIERS
    for (const pier of HUB_SKYLIGHT_PIERS) {
      const pw = pier.x1 - pier.x0;
      const ph = pier.y1 - pier.y0;
      ctx.fillStyle = '#110a24';
      ctx.fillRect(pier.x0, pier.y0, pw, ph);
      ctx.fillStyle = '#1e123b';
      ctx.fillRect(pier.x0 + 3, pier.y0 + 120, Math.max(0, pw - 6), 52);
      // Lower carved cornice sill
      ctx.fillStyle = '#3b256b';
      ctx.fillRect(pier.x0, pier.y1 - 6, pw, 6);
      ctx.fillStyle = '#7e56c2';
      ctx.fillRect(pier.x0, pier.y1 - 2, pw, 2);
    }

    // Arched gothic mullions & diamond tracery inside the 5 open skylight bays
    for (const win of HUB_SKYLIGHT_OPENINGS) {
      const mid = Math.round((win.x0 + win.x1) / 2);
      // Side jamb trim
      ctx.fillStyle = '#3b256b';
      ctx.fillRect(win.x0, 132, 3, 44);
      ctx.fillRect(win.x1 - 3, 132, 3, 44);
      // Pointed arch top header spanning above camera edge
      ctx.fillStyle = '#110a24';
      ctx.fillRect(win.x0, 0, win.x1 - win.x0, 146);
      ctx.fillStyle = '#2c1b52';
      ctx.fillRect(win.x0, 144, win.x1 - win.x0, 5);
      // Central slender stone mullion + VISTARA diamond crest
      ctx.fillStyle = '#2d1c54';
      ctx.fillRect(mid - 1, 149, 2, 27);
      ctx.fillStyle = '#845cbc';
      ctx.fillRect(mid - 3, 160, 6, 4);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(mid - 1, 161, 2, 2);

      // Subtle floating dust motes catching the diagonal moonbeam
      for (let d = 0; d < 5; d++) {
        const t = (time * 0.14 + d * 0.21 + win.x0 * 0.01) % 1;
        const baseDx = win.x0 + 12 + ((d * 19 + win.x0) % (win.x1 - win.x0 - 20));
        const mx = baseDx - t * 34 + Math.sin(time * 1.8 + d) * 3;
        const my = 180 + t * 112;
        if (my < 300) {
          ctx.fillStyle = d % 2 === 0 ? 'rgba(226, 224, 255, 0.42)' : 'rgba(253, 230, 138, 0.34)';
          ctx.fillRect(Math.round(mx), Math.round(my), 1.5, 1.5);
        }
      }
    }

    // 1. Resting Anchor Pedestal Shrine Accent
    const ax = Math.round(storyCtx.restingAnchorX);
    const ay = Math.round(storyCtx.restingAnchorY);
    ctx.fillStyle = '#2d1b69';
    ctx.fillRect(ax - 16, ay - 6, 32, 6);
    ctx.fillStyle = storyCtx.anchorActivated ? '#c9a84c' : '#845cbc';
    ctx.fillRect(ax - 14, ay - 7, 28, 2);

    // 2. Timo's Cartography Map Table & Floating Scroll
    if (storyCtx.npcs[0] && storyCtx.npcs[0].id === 'timo') {
      const tx = Math.round(storyCtx.npcs[0].x + 22);
      const ty = Math.round(storyCtx.npcs[0].y);
      // Table legs & wooden slab
      ctx.fillStyle = '#261742';
      ctx.fillRect(tx - 14, ty - 14, 28, 4);
      ctx.fillRect(tx - 11, ty - 10, 3, 10);
      ctx.fillRect(tx + 8, ty - 10, 3, 10);
      // Unrolled parchment map + small amber desk lantern
      ctx.fillStyle = '#ede6f8';
      ctx.fillRect(tx - 10, ty - 16, 15, 3);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(tx - 7, ty - 16, 4, 1);
      ctx.fillStyle = '#4a2c8a';
      ctx.fillRect(tx + 7, ty - 20, 5, 6);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(tx + 8, ty - 18, 3, 3);
    }

    // 3. Memory Wall Monument (5 Region Seals)
    const mx = Math.round(storyCtx.memoryWallX);
    const my = Math.round(storyCtx.memoryWallY);
    // Outer stone frame
    ctx.fillStyle = '#140c29';
    ctx.fillRect(mx - 34, my - 86, 68, 86);
    ctx.fillStyle = '#2d1b69';
    ctx.fillRect(mx - 32, my - 84, 64, 82);
    ctx.fillStyle = '#1b1138';
    ctx.fillRect(mx - 26, my - 76, 52, 68);
    // Gold pediment trim
    ctx.fillStyle = storyCtx.memoryWallChecked ? '#c9a84c' : '#6b3fa0';
    ctx.fillRect(mx - 36, my - 88, 72, 3);
    ctx.fillRect(mx - 26, my - 76, 52, 2);

    // 5 Region Seal Runes arranged in VISTARA arc
    const sealOffsets = [
      { dx: -18, dy: -60, active: false },
      { dx: -9, dy: -48, active: false },
      { dx: 0, dy: -36, active: true }, // Watcher's Spire active emergency beacon
      { dx: 9, dy: -48, active: false },
      { dx: 18, dy: -60, active: false },
    ];
    sealOffsets.forEach((s, idx) => {
      const rx = mx + s.dx;
      const ry = my + s.dy;
      ctx.fillStyle = '#0f0a1e';
      ctx.fillRect(rx - 4, ry - 4, 8, 8);
      if (s.active) {
        const blink = Math.sin(time * 5.5) > -0.2;
        ctx.fillStyle = storyCtx.memoryWallChecked
          ? '#c9a84c'
          : blink
            ? '#fbbf24'
            : '#845cbc';
        ctx.fillRect(rx - 2, ry - 2, 4, 4);
      } else {
        const pulse = storyCtx.memoryWallChecked && Math.sin(time * 2 + idx) > 0.3;
        ctx.fillStyle = pulse ? '#b99ae1' : '#4a2c8a';
        ctx.fillRect(rx - 2, ry - 2, 4, 4);
      }
    });
    // Etched inscription lines
    ctx.fillStyle = storyCtx.memoryWallChecked ? '#b99ae1' : '#6b3fa0';
    ctx.fillRect(mx - 18, my - 22, 36, 2);
    ctx.fillRect(mx - 14, my - 17, 28, 2);

    // 4. Northern Gate (Five Gate Walk -> The Watcher's Spire)
    const gx = Math.round(storyCtx.northGateX);
    const gy = Math.round(storyCtx.northGateY);
    const ready = storyCtx.prologReadyForGate;

    // Twin guardian stone pillars
    ctx.fillStyle = '#1b1138';
    ctx.fillRect(gx - 28, gy - 84, 12, 84);
    ctx.fillRect(gx + 16, gy - 84, 12, 84);
    ctx.fillStyle = '#4a2c8a';
    ctx.fillRect(gx - 26, gy - 82, 8, 80);
    ctx.fillRect(gx + 18, gy - 82, 8, 80);

    // V-Form Lintel Crown
    ctx.fillStyle = '#2d1b69';
    ctx.fillRect(gx - 32, gy - 90, 64, 8);
    ctx.fillStyle = ready ? '#c9a84c' : '#845cbc';
    ctx.fillRect(gx - 32, gy - 90, 64, 2);

    // Portal inner field (flickers amber/violet until Prolog complete, then luminous lavender-gold)
    const flicker = ready ? 1 : Math.sin(time * 9) > 0 ? 0.72 : 0.34;
    ctx.save();
    ctx.globalAlpha = flicker;
    ctx.fillStyle = ready ? '#6b3fa0' : '#4a2c8a';
    ctx.fillRect(gx - 14, gy - 76, 28, 76);
    ctx.fillStyle = ready ? '#b99ae1' : '#c9a84c';
    ctx.fillRect(gx - 8, gy - 68, 16, 68);
    ctx.fillStyle = ready ? '#ede6f8' : '#fde68a';
    ctx.fillRect(gx - 2, gy - 58, 4, 58);
    ctx.restore();

    // Emergency signal crystal above Gate
    const beaconBlink = ready || Math.sin(time * 10) > 0;
    ctx.fillStyle = beaconBlink ? (ready ? '#ede6f8' : '#fbbf24') : '#4a2c8a';
    ctx.fillRect(gx - 3, gy - 98, 6, 6);
  }

  private drawPipDrone(
    ctx: CanvasRenderingContext2D,
    time: number,
    px: number,
    py: number,
    facing: number,
    damaged: boolean,
    label?: string
  ): void {
    const hover = Math.round(Math.sin(time * (damaged ? 2.6 : 4.2)) * (damaged ? 1 : 2.5));
    const bx = Math.round(px);
    const by = Math.round(py + hover);

    // Mini lens drone wings
    const wingBeat = damaged ? 1 : Math.round(Math.sin(time * 14) * 2);
    ctx.fillStyle = '#4a2c8a';
    ctx.fillRect(bx - 10, by - 4 + wingBeat, 4, 5);
    if (!damaged) {
      ctx.fillRect(bx + 6, by - 4 + wingBeat, 4, 5);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(bx - 11, by - 3 + wingBeat, 2, 2);
      ctx.fillRect(bx + 9, by - 3 + wingBeat, 2, 2);
    } else {
      // Cracked stub right wing
      ctx.fillStyle = '#2d1b69';
      ctx.fillRect(bx + 6, by - 2, 3, 2);
    }

    // Round dark-violet chassis
    ctx.fillStyle = '#1a1230';
    ctx.fillRect(bx - 6, by - 6, 12, 12);
    ctx.fillStyle = '#6b3fa0';
    ctx.fillRect(bx - 5, by - 5, 10, 10);
    // Gold lens bezel
    ctx.fillStyle = '#c9a84c';
    ctx.fillRect(bx - 3, by - 6, 6, 2);

    // Expressive eye iris (flickers dimly when damaged, glows bright amethyst when healed)
    const flicker = !damaged || Math.sin(time * 11) > -0.35;
    ctx.fillStyle = '#0f0a1e';
    ctx.fillRect(bx - 3 + facing, by - 3, 6, 6);
    if (flicker) {
      ctx.fillStyle = damaged ? '#b99ae1' : '#f0abfc';
      ctx.fillRect(bx - 2 + facing, by - 2, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 1 + facing, by - 1, 2, 2);
    }

    if (label) {
      ctx.save();
      ctx.translate(bx, by - 11);
      ctx.scale(1 / RENDER_SCALE, 1 / RENDER_SCALE);
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#0f0a1e';
      ctx.fillText(label, 1, 1);
      ctx.fillStyle = damaged ? '#b99ae1' : '#fde68a';
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }
  }

  private drawStoryNpcs(
    ctx: CanvasRenderingContext2D,
    time: number,
    player: PlayerState,
    storyCtx: StoryRenderContext
  ): void {
    for (const npc of storyCtx.npcs) {
      const nx = Math.round(npc.x);
      const ny = Math.round(npc.y);
      const facing = player.x < npc.x ? -1 : 1;

      if (npc.id === 'pip') {
        ctx.fillStyle = 'rgba(15, 10, 30, 0.5)';
        ctx.fillRect(nx - 5, ny - 1, 10, 2);
        this.drawPipDrone(ctx, time, nx, ny - 12, facing, Boolean(npc.damaged), 'PIP');
        continue;
      }

      const hover = Math.round(Math.sin(time * 3.4 + npc.bobPhase) * 1.5);

      // Soft contact shadow
      ctx.fillStyle = 'rgba(15, 10, 30, 0.55)';
      ctx.fillRect(nx - 6, ny - 1, 12, 2);

      // Cloak & tiny owl body
      const by = ny - 2 + hover;
      ctx.fillStyle = '#2d1b69';
      ctx.fillRect(nx - 6, by - 14, 12, 13);
      ctx.fillStyle = '#6b3fa0';
      ctx.fillRect(nx - 5, by - 13, 10, 10);
      // Scarf accent
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(nx - 5, by - 11, 10, 2);
      // Owl ear tufts & head
      ctx.fillStyle = '#ede6f8';
      ctx.fillRect(nx - 5, by - 21, 10, 8);
      ctx.fillStyle = '#b99ae1';
      ctx.fillRect(nx - 6, by - 23, 3, 3);
      ctx.fillRect(nx + 3, by - 23, 3, 3);
      // Oversized round archival glasses!
      ctx.fillStyle = '#0f0a1e';
      ctx.fillRect(nx - 5 + facing, by - 19, 4, 4);
      ctx.fillRect(nx + 1 + facing, by - 19, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(nx - 4 + facing, by - 18, 2, 2);
      ctx.fillRect(nx + 2 + facing, by - 18, 2, 2);
      // Little beak
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(nx + facing - 1, by - 16, 2, 2);

      // Floating mini map scroll beside Timo
      const scrollY = by - 13 + Math.round(Math.cos(time * 4.2) * 1.5);
      ctx.fillStyle = '#ede6f8';
      ctx.fillRect(nx + facing * 8 - 2, scrollY, 5, 6);
      ctx.fillStyle = '#c9a84c';
      ctx.fillRect(nx + facing * 8 - 2, scrollY, 5, 1);

      // Crisp HD name tag above Timo
      ctx.save();
      ctx.translate(nx, by - 26);
      ctx.scale(1 / RENDER_SCALE, 1 / RENDER_SCALE);
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#0f0a1e';
      ctx.fillText('TIMO', 1, 1);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('TIMO', 0, 0);
      ctx.restore();
    }

    // Hovering healed Pip Companion beside Tara
    if (storyCtx.pipCompanion.active) {
      this.drawPipDrone(
        ctx,
        time,
        storyCtx.pipCompanion.x,
        storyCtx.pipCompanion.y,
        player.facing,
        false
      );
    }
  }

  private drawTrainingTargets(
    ctx: CanvasRenderingContext2D,
    time: number,
    storyCtx: StoryRenderContext
  ): void {
    for (const target of storyCtx.trainingTargets) {
      const tx = Math.round(target.x);
      const ty = Math.round(target.y + Math.sin(time * 2.8 + target.pulseOffset) * 2.5);

      // Orbiting focus bracket
      ctx.strokeStyle = target.hit ? '#c9a84c' : 'rgba(185, 154, 225, 0.72)';
      ctx.lineWidth = 1;
      const box = target.hit ? 10 : 8 + Math.round(Math.sin(time * 5 + target.pulseOffset));
      ctx.strokeRect(tx - box, ty - box, box * 2, box * 2);

      // Crystal diamond core
      ctx.fillStyle = target.hit ? '#ede6f8' : '#6b3fa0';
      ctx.fillRect(tx - 5, ty - 5, 10, 10);
      ctx.fillStyle = target.hit ? '#c9a84c' : '#b99ae1';
      ctx.fillRect(tx - 3, ty - 7, 6, 14);
      ctx.fillRect(tx - 7, ty - 3, 14, 6);
      ctx.fillStyle = target.hit ? '#ffffff' : '#ede6f8';
      ctx.fillRect(tx - 2, ty - 2, 4, 4);

      // Crisp HD label above target
      ctx.save();
      ctx.translate(tx, ty - 14);
      ctx.scale(1 / RENDER_SCALE, 1 / RENDER_SCALE);
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px "Plus Jakarta Sans", system-ui, sans-serif';
      const label = target.hit ? 'KENA!' : target.label.toUpperCase();
      ctx.fillStyle = '#0f0a1e';
      ctx.fillText(label, 1, 1);
      ctx.fillStyle = target.hit ? '#fde68a' : '#e9d5ff';
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }
  }

  private drawInteractPrompt(
    ctx: CanvasRenderingContext2D,
    time: number,
    storyCtx: StoryRenderContext
  ): void {
    const prompt = storyCtx.nearbyPrompt;
    if (!prompt) return;

    const px = Math.round(prompt.x);
    const py = Math.round(prompt.y + Math.sin(time * 5.2) * 2);

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1 / RENDER_SCALE, 1 / RENDER_SCALE);
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px "Plus Jakarta Sans", system-ui, sans-serif';
    const text = `[${prompt.keyHint}] ${prompt.label}`;
    const width = Math.max(96, Math.round(ctx.measureText(text).width + 20));
    const h = 24;

    ctx.fillStyle = 'rgba(15, 10, 30, 0.94)';
    ctx.fillRect(-Math.floor(width / 2), -h, width, h);
    ctx.strokeStyle = '#c9a84c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-Math.floor(width / 2) + 1, -h + 1, width - 2, h - 2);

    ctx.fillStyle = '#f5f0fc';
    ctx.fillText(text, 0, -8);
    ctx.restore();
  }
}
