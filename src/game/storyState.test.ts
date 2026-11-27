import assert from 'node:assert/strict';
import test from 'node:test';
import { createHubWorld, HUB_MAX_X, HUB_MIN_X, HUB_SPAWN_X, HUB_SPAWN_Y } from './hubLevel';
import {
  applyTimoChoice,
  createInitialStoryProgress,
  getActiveObjectiveText,
  getPrologChecklist,
  getPrologMissingSteps,
  isCrystalPracticeDone,
  isMovementMastered,
  isPrologReadyForGate,
  markMemoryWallChecked,
  markTrainingTargetHit,
  parseStorySave,
  serializeStorySave,
} from './storyState';

test('initial story progress starts clean in HUB_01', () => {
  const p = createInitialStoryProgress();
  assert.equal(p.schemaVersion, 1);
  assert.equal(p.location, 'HUB_01');
  assert.equal(p.metTimo, false);
  assert.equal(p.facetShards, 0);
  assert.equal(isPrologReadyForGate(p), false);
  assert.deepEqual(p.echoesUnlocked, ['echo_first_light']);
});

test('Timo choice A grants +15 Facet Shards once and choice B unlocks lore echo', () => {
  const base = createInitialStoryProgress();
  const afterA = applyTimoChoice(base, 'A');
  assert.equal(afterA.metTimo, true);
  assert.equal(afterA.timoChoice, 'A');
  assert.equal(afterA.facetShards, 15);

  // Re-applying choice A does not duplicate shards
  const repeatA = applyTimoChoice(afterA, 'A');
  assert.equal(repeatA.facetShards, 15);

  const afterB = applyTimoChoice(base, 'B');
  assert.equal(afterB.metTimo, true);
  assert.equal(afterB.timoChoice, 'B');
  assert.equal(afterB.facetShards, 0);
  assert.ok(afterB.echoesUnlocked.includes('echo_choice_stone'));
});

test('Memory Wall inspection marks flag and unlocks choice stone echo', () => {
  const base = createInitialStoryProgress();
  const checked = markMemoryWallChecked(base);
  assert.equal(checked.memoryWallChecked, true);
  assert.ok(checked.echoesUnlocked.includes('echo_choice_stone'));
});

test('Training target hits accumulate uniquely and reward +10 shards when all 3 hit', () => {
  let p = createInitialStoryProgress();
  const r1 = markTrainingTargetHit(p, 'target_atrium_low');
  assert.equal(r1.newlyHit, true);
  assert.equal(r1.justCompletedAll, false);
  p = r1.progress;

  // Duplicate hit on same target does not advance
  const dup = markTrainingTargetHit(p, 'target_atrium_low');
  assert.equal(dup.newlyHit, false);
  assert.equal(dup.progress.crystalTargetIdsHit.length, 1);

  p = markTrainingTargetHit(p, 'target_gallery_mid').progress;
  assert.equal(isCrystalPracticeDone(p), false);

  const r3 = markTrainingTargetHit(p, 'target_terrace_high');
  assert.equal(r3.newlyHit, true);
  assert.equal(r3.justCompletedAll, true);
  assert.equal(r3.progress.facetShards, 10);
  assert.equal(isCrystalPracticeDone(r3.progress), true);
  assert.ok(r3.progress.echoesUnlocked.includes('echo_crystal_resonance'));
});

test('Prolog checklist and Northern Gate unlock require Timo, Memory Wall, Movement, and 3 Crystal Targets', () => {
  let p = createInitialStoryProgress();
  p = applyTimoChoice(p, 'A');
  p = markMemoryWallChecked(p);
  p.movedLeftOrRight = true;
  p.jumpedOrGlided = true;
  assert.equal(isMovementMastered(p), false);
  assert.equal(isPrologReadyForGate(p), false);
  assert.ok(getPrologMissingSteps(p).some((s) => s.includes('latihan gerak')));

  p.dashed = true;
  p = markTrainingTargetHit(p, 'target_atrium_low').progress;
  p = markTrainingTargetHit(p, 'target_gallery_mid').progress;
  p = markTrainingTargetHit(p, 'target_terrace_high').progress;

  assert.equal(isPrologReadyForGate(p), true);
  assert.deepEqual(getPrologMissingSteps(p), []);
  const checklist = getPrologChecklist(p);
  assert.equal(checklist.filter((c) => c.done).length, 4);
  assert.match(getActiveObjectiveText(p), /Gerbang Utara/i);
});

test('Story save serialization round-trips and safely rejects corrupt data', () => {
  let p = createInitialStoryProgress();
  p = applyTimoChoice(p, 'A');
  p = markMemoryWallChecked(p);
  const raw = serializeStorySave(p);
  const restored = parseStorySave(raw);
  assert.ok(restored);
  assert.equal(restored.metTimo, true);
  assert.equal(restored.facetShards, 15);
  assert.equal(restored.memoryWallChecked, true);
  assert.ok(restored.savedAtIso);

  assert.equal(parseStorySave(null), null);
  assert.equal(parseStorySave('{bad json'), null);
  assert.equal(parseStorySave(JSON.stringify({ schemaVersion: 99 })), null);
});

test('HUB_01 world geometry keeps spawn grounded, bounded, and free of enemies/hazards', () => {
  const hub = createHubWorld();
  assert.equal(hub.level.enemies.length, 0);
  assert.equal(hub.level.brambles.length, 0);
  assert.equal(hub.level.swingingLanterns.length, 0);
  assert.equal(hub.trainingTargets.length, 3);
  assert.equal(hub.npcs.length, 1);
  assert.equal(hub.npcs[0].id, 'timo');

  // Main floor spans entire playable width
  const floor = hub.level.platforms.find(
    (plat) => plat.x <= HUB_MIN_X && plat.x + plat.w >= HUB_MAX_X && plat.y === HUB_SPAWN_Y
  );
  assert.ok(floor, 'HUB_01 must have continuous ground beneath spawn and interactables');
  assert.ok(HUB_SPAWN_X > HUB_MIN_X && HUB_SPAWN_X < HUB_MAX_X);

  // Interactables & targets are inside HUB bounds
  for (const item of hub.interactables) {
    assert.ok(item.x > HUB_MIN_X && item.x < HUB_MAX_X, `${item.id} out of bounds`);
  }
  for (const t of hub.trainingTargets) {
    assert.ok(t.x > HUB_MIN_X && t.x < HUB_MAX_X, `${t.id} out of bounds`);
  }
});

test('Sub-Area 1 progression updates checklist, Pip choice, Lens Shard, and W1_R03 respawn save', () => {
  let p = createInitialStoryProgress();
  p.enteredSpire = true;
  p.location = 'W1_R01';

  // Checklist switches to Sub-Area 1 objectives
  const spireList = getPrologChecklist(p);
  assert.ok(spireList.some((item) => item.id === 'meet_pip'));
  assert.ok(spireList.some((item) => item.id === 'w1_anchor'));
  assert.match(getActiveObjectiveText(p), /Pip/i);

  // Backwards-compatible parseStorySave preserves W1_R01..W1_R03 locations & flags
  p.metPip = true;
  p.gotPipShard = true;
  p.pipHealed = true;
  p.w1R03AnchorActivated = true;
  p.respawnLocation = 'W1_R03';
  p.location = 'W1_R03';
  p.mapFragmentsFound = ['w1_map_frag_1'];

  const restored = parseStorySave(serializeStorySave(p));
  assert.ok(restored);
  assert.equal(restored.location, 'W1_R03');
  assert.equal(restored.respawnLocation, 'W1_R03');
  assert.equal(restored.pipHealed, true);
  assert.equal(restored.w1R03AnchorActivated, true);
  assert.deepEqual(restored.mapFragmentsFound, ['w1_map_frag_1']);
});
