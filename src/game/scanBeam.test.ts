import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isBeamActive,
  isPlayerExposedToScanBeams,
  isPointIlluminatedByBeam,
  OcclusionBox,
  ScanBeamConfig,
  stepStealthDetection,
  traceScanBeamFan,
} from './scanBeam';

const DOWN_BEAM: ScanBeamConfig = {
  id: 'beam_test',
  originX: 200,
  originY: 140,
  baseAngle: Math.PI / 2,
  sweepAmplitude: 0,
  sweepSpeed: 0,
  phase: 0,
  halfSpread: 0.24,
  range: 200,
  mode: 'always',
};

test('Scan Beam illuminates open floor and is occluded by stone cover pillars', () => {
  const pillar: OcclusionBox = { x0: 185, y0: 256, x1: 215, y1: 304 };

  // Directly above the pillar is illuminated
  assert.equal(isPointIlluminatedByBeam(200, 230, DOWN_BEAM, 0, [pillar]), true);

  // Behind/inside shadow beneath the pillar (e.g. crouched behind cover or below ceiling block)
  const sideBeam: ScanBeamConfig = {
    ...DOWN_BEAM,
    originX: 120,
    originY: 220,
    baseAngle: 0.35,
    halfSpread: 0.35,
    range: 220,
  };
  const coverPillar: OcclusionBox = { x0: 185, y0: 258, x1: 215, y1: 304 };

  // Standing in the open on the right without pillar -> exposed
  assert.equal(
    isPlayerExposedToScanBeams(245, 304, false, false, [sideBeam], 0, []),
    true
  );

  // Crouching behind cover pillar on the right -> safely occluded in shadow!
  assert.equal(
    isPlayerExposedToScanBeams(235, 304, true, false, [sideBeam], 0, [coverPillar]),
    false
  );
});

test('Crouching ducks under high horizontal beam and V-Dash bypasses beams', () => {
  const highSweep: ScanBeamConfig = {
    id: 'high_beam',
    originX: 100,
    originY: 280,
    baseAngle: 0,
    sweepAmplitude: 0,
    sweepSpeed: 0,
    phase: 0,
    halfSpread: 0.03,
    range: 220,
    mode: 'always',
  };

  // Standing (head at y=282, torso at y=291): hit by beam at y=280..286
  assert.equal(
    isPlayerExposedToScanBeams(180, 304, false, false, [highSweep], 0, []),
    true
  );

  // Crouching (top sample at y=294): safely ducks underneath high beam!
  assert.equal(
    isPlayerExposedToScanBeams(180, 304, true, false, [highSweep], 0, []),
    false
  );

  // Dashing through beam while standing: safely phases through!
  assert.equal(
    isPlayerExposedToScanBeams(180, 304, false, true, [highSweep], 0, []),
    false
  );
});

test('Pulse mode cycles active/inactive and traceScanBeamFan clips against blockers', () => {
  const pulseBeam: ScanBeamConfig = {
    ...DOWN_BEAM,
    mode: 'pulse',
    pulsePeriod: 4.0,
    pulseDuty: 0.5,
  };

  assert.equal(isBeamActive(pulseBeam, 0.5), true);
  assert.equal(isBeamActive(pulseBeam, 2.5), false);

  const floor: OcclusionBox = { x0: 0, y0: 304, x1: 400, y1: 420 };
  const fan = traceScanBeamFan(DOWN_BEAM, 0, [floor], 8);
  assert.equal(fan.active, true);
  assert.equal(fan.points.length, 9);
  for (const pt of fan.points) {
    assert.ok(pt.y <= 304.1, `Ray should stop at floor y=304, got ${pt.y}`);
  }
});

test('Stealth detection fills over ~0.42s exposed, triggers 5.5s lockdown, and decays in shadow', () => {
  let meter = 0;
  let lockdown = 0;

  // Exposed for 0.25s -> partial detection, no lockdown yet
  let res = stepStealthDetection(meter, lockdown, true, 0.25);
  assert.ok(res.detectionMeter > 0.5 && res.detectionMeter < 1);
  assert.equal(res.triggeredLockdown, false);

  // Hidden for 0.25s -> cools down
  res = stepStealthDetection(res.detectionMeter, res.lockdownTimer, false, 0.25);
  assert.ok(res.detectionMeter < 0.5);

  // Exposed continuously until full -> triggers Lockdown Alert once
  meter = 0.7;
  res = stepStealthDetection(meter, 0, true, 0.2);
  assert.equal(res.triggeredLockdown, true);
  assert.equal(res.lockdownTimer, 5.5);
  assert.equal(res.detectionMeter, 1);

  // During lockdown, countdown ticks down smoothly
  const tick = stepStealthDetection(res.detectionMeter, res.lockdownTimer, false, 2.0);
  assert.equal(tick.triggeredLockdown, false);
  assert.equal(tick.lockdownTimer, 3.5);
});
