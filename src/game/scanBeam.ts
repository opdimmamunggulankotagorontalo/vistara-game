export interface OcclusionBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface ScanBeamConfig {
  id: string;
  originX: number;
  originY: number;
  /** Center angle in radians (Math.PI / 2 = straight down, 0 = right, Math.PI = left). */
  baseAngle: number;
  /** Sweep half-angle amplitude in radians. */
  sweepAmplitude: number;
  /** Angular oscillation frequency in rad/s. */
  sweepSpeed: number;
  /** Initial phase offset in radians. */
  phase: number;
  /** Half-width of the light cone in radians. */
  halfSpread: number;
  /** Max beam reach in world pixels. */
  range: number;
  /** Beam duty cycle: 'always' | 'pulse'. */
  mode: 'always' | 'pulse';
  /** Cycle duration in seconds when mode === 'pulse'. */
  pulsePeriod?: number;
  /** Active duty ratio (0..1) when mode === 'pulse'. */
  pulseDuty?: number;
}

export interface TracedScanBeam {
  id: string;
  originX: number;
  originY: number;
  centerAngle: number;
  halfSpread: number;
  active: boolean;
  points: Array<{ x: number; y: number }>;
}

export interface StealthTickResult {
  detectionMeter: number;
  lockdownTimer: number;
  triggeredLockdown: boolean;
}

export function rayBoxDistance(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  box: OcclusionBox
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

export function normalizeAngleDiff(a: number, b: number): number {
  let diff = (a - b) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function getBeamCurrentAngle(beam: ScanBeamConfig, time: number): number {
  if (beam.sweepAmplitude === 0 || beam.sweepSpeed === 0) {
    return beam.baseAngle;
  }
  return beam.baseAngle + Math.sin(time * beam.sweepSpeed + beam.phase) * beam.sweepAmplitude;
}

export function isBeamActive(beam: ScanBeamConfig, time: number): boolean {
  if (beam.mode === 'always') return true;
  const period = Math.max(0.5, beam.pulsePeriod ?? 3.6);
  const duty = Math.max(0.1, Math.min(0.95, beam.pulseDuty ?? 0.58));
  const phaseTime = ((time + beam.phase * 0.4) % period + period) % period;
  return phaseTime < period * duty;
}

export function traceScanBeamFan(
  beam: ScanBeamConfig,
  time: number,
  blockers: ReadonlyArray<OcclusionBox>,
  rayCount = 26
): TracedScanBeam {
  const active = isBeamActive(beam, time);
  const centerAngle = getBeamCurrentAngle(beam, time);
  const points: Array<{ x: number; y: number }> = [];

  if (!active) {
    return {
      id: beam.id,
      originX: beam.originX,
      originY: beam.originY,
      centerAngle,
      halfSpread: beam.halfSpread,
      active: false,
      points,
    };
  }

  const steps = Math.max(4, rayCount);
  const startAngle = centerAngle - beam.halfSpread;
  const endAngle = centerAngle + beam.halfSpread;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = startAngle + (endAngle - startAngle) * t;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let dist = beam.range;
    for (let b = 0; b < blockers.length; b++) {
      const hit = rayBoxDistance(beam.originX, beam.originY, dx, dy, dist, blockers[b]);
      if (hit < dist) {
        dist = hit;
      }
    }
    points.push({
      x: beam.originX + dx * dist,
      y: beam.originY + dy * dist,
    });
  }

  return {
    id: beam.id,
    originX: beam.originX,
    originY: beam.originY,
    centerAngle,
    halfSpread: beam.halfSpread,
    active: true,
    points,
  };
}

export function isPointIlluminatedByBeam(
  px: number,
  py: number,
  beam: ScanBeamConfig,
  time: number,
  blockers: ReadonlyArray<OcclusionBox>
): boolean {
  if (!isBeamActive(beam, time)) return false;

  const dx = px - beam.originX;
  const dy = py - beam.originY;
  const dist = Math.hypot(dx, dy);
  if (dist > beam.range || dist < 1) {
    return dist < 1;
  }

  const centerAngle = getBeamCurrentAngle(beam, time);
  const angleToPoint = Math.atan2(dy, dx);
  const angleDiff = Math.abs(normalizeAngleDiff(angleToPoint, centerAngle));
  if (angleDiff > beam.halfSpread) {
    return false;
  }

  const ux = dx / dist;
  const uy = dy / dist;
  for (let i = 0; i < blockers.length; i++) {
    const hit = rayBoxDistance(beam.originX, beam.originY, ux, uy, dist, blockers[i]);
    if (hit < dist - 2.5) {
      return false;
    }
  }
  return true;
}

/**
 * Checks whether TARA is exposed to any active Scan Beam.
 * - V-Dash (`dashing = true`) passes cleanly through beams without triggering detection.
 * - Crouching (`crouching = true`) lowers TARA's check profile so she can duck under high beams
 *   and hide fully behind waist-high stone cover pillars.
 */
export function isPlayerExposedToScanBeams(
  playerX: number,
  playerFootY: number,
  crouching: boolean,
  dashing: boolean,
  beams: ReadonlyArray<ScanBeamConfig>,
  time: number,
  blockers: ReadonlyArray<OcclusionBox>
): boolean {
  if (dashing || beams.length === 0) return false;

  // Sample chest & head (or crouched torso) points
  const samplePoints = crouching
    ? [
        { x: playerX, y: playerFootY - 7 },
        { x: playerX - 4, y: playerFootY - 10 },
        { x: playerX + 4, y: playerFootY - 10 },
      ]
    : [
        { x: playerX, y: playerFootY - 22 },
        { x: playerX, y: playerFootY - 13 },
        { x: playerX - 3, y: playerFootY - 18 },
        { x: playerX + 3, y: playerFootY - 18 },
      ];

  for (let b = 0; b < beams.length; b++) {
    const beam = beams[b];
    for (let s = 0; s < samplePoints.length; s++) {
      const pt = samplePoints[s];
      if (isPointIlluminatedByBeam(pt.x, pt.y, beam, time, blockers)) {
        return true;
      }
    }
  }
  return false;
}

export function stepStealthDetection(
  detectionMeter: number,
  lockdownTimer: number,
  exposed: boolean,
  dt: number
): StealthTickResult {
  if (lockdownTimer > 0) {
    const nextLockdown = Math.max(0, lockdownTimer - dt);
    return {
      detectionMeter: nextLockdown > 0 ? 1 : 0,
      lockdownTimer: nextLockdown,
      triggeredLockdown: false,
    };
  }

  if (exposed) {
    // ~0.42s standing exposed in a beam triggers Lockdown Alert (fair reaction window)
    const nextMeter = Math.min(1, detectionMeter + dt / 0.42);
    if (nextMeter >= 1) {
      return {
        detectionMeter: 1,
        lockdownTimer: 5.5,
        triggeredLockdown: true,
      };
    }
    return {
      detectionMeter: nextMeter,
      lockdownTimer: 0,
      triggeredLockdown: false,
    };
  }

  return {
    detectionMeter: Math.max(0, detectionMeter - dt * 0.85),
    lockdownTimer: 0,
    triggeredLockdown: false,
  };
}
