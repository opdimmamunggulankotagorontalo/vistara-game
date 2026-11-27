import assert from 'node:assert/strict';
import test from 'node:test';
import { isPlayerExposedToScanBeams, OcclusionBox } from './scanBeam';
import { createStoryRoomWorld, createW1R01World, createW1R02World, createW1R03World } from './spireLevels';
import {
  activateGuardhouseAnchor,
  collectPipLensShard,
  createInitialStoryProgress,
  healPipWithLensShard,
} from './storyState';

test('W1_R01 spawns Tara safely out of Scan Beams and keeps Pip alcove safe', () => {
  const room = createW1R01World();
  const blockers: OcclusionBox[] = room.level.platforms
    .filter((p) => !p.oneWay)
    .map((p) => ({ x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.h }));

  // Default spawn point is completely safe across sample time steps
  for (let t = 0; t < 5; t += 0.25) {
    assert.equal(
      isPlayerExposedToScanBeams(room.defaultSpawnX, room.defaultSpawnY, false, false, room.scanBeams, t, blockers),
      false,
      `Spawn exposed at t=${t}`
    );
  }

  // Pip's alcove (x=562, y=304) is completely shielded by stone arch
  const pip = room.npcs.find((n) => n.id === 'pip');
  assert.ok(pip);
  for (let t = 0; t < 5; t += 0.25) {
    assert.equal(
      isPlayerExposedToScanBeams(pip.x, pip.y, false, false, room.scanBeams, t, blockers),
      false,
      `Pip alcove exposed at t=${t}`
    );
  }

  // Crouch tunnel beam at x=760 misses crouching Tara while hitting standing Tara when unobstructed
  assert.equal(
    isPlayerExposedToScanBeams(670, 304, true, false, room.scanBeams, 0, blockers),
    false,
    'Crouching should slip beneath Bay 2 horizontal beam'
  );
});

test('W1_R01 and W1_R02 security shutters open when their switch is flipped', () => {
  const lockedR01 = createW1R01World();
  assert.equal(lockedR01.shutters[0].opened, false);

  const unlockedProgress = createInitialStoryProgress();
  unlockedProgress.w1SwitchesFlipped = ['w1_r01_switch_gate', 'w1_r02_switch_vault'];

  const openR01 = createW1R01World(unlockedProgress);
  assert.equal(openR01.shutters[0].opened, true);

  const openR02 = createW1R02World(unlockedProgress);
  assert.equal(openR02.shutters[0].opened, true);
});

test('W1_R02 contains Pip Lens Shard, Map Fragment #1, Echo #2, Watchlings and Glimmer Moths', () => {
  const room = createW1R02World();
  assert.ok(room.interactables.some((i) => i.kind === 'pip_lens_shard'));
  assert.ok(room.interactables.some((i) => i.kind === 'map_fragment'));
  assert.ok(room.interactables.some((i) => i.echoId === 'echo_watcher_disconnected'));
  assert.ok(room.level.enemies.some((e) => e.kind === 'watchling'));
  assert.ok(room.level.enemies.some((e) => e.kind === 'glimmer_moth'));

  // Spawns safely out of Scan Beams
  const blockers: OcclusionBox[] = room.level.platforms
    .filter((p) => !p.oneWay)
    .map((p) => ({ x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.h }));
  for (let t = 0; t < 5; t += 0.25) {
    assert.equal(
      isPlayerExposedToScanBeams(room.defaultSpawnX, room.defaultSpawnY, false, false, room.scanBeams, t, blockers),
      false
    );
  }
});

test('W1_R03 Guardhouse is a peaceful sanctuary with Resting Anchor and Wing Left preview gate', () => {
  const room = createW1R03World();
  assert.equal(room.level.enemies.length, 0);
  assert.equal(room.scanBeams.length, 0);
  assert.ok(room.interactables.some((i) => i.kind === 'resting_anchor'));
  assert.ok(room.interactables.some((i) => i.kind === 'w1_r04_gate'));

  // Collected Lens Shard + healed Pip + Guardhouse Anchor progression flow
  let p = createInitialStoryProgress();
  p = collectPipLensShard(p).progress;
  assert.equal(p.gotPipShard, true);
  p = healPipWithLensShard(p).progress;
  assert.equal(p.pipHealed, true);
  const anchorRes = activateGuardhouseAnchor(p);
  assert.equal(anchorRes.firstTime, true);
  assert.equal(anchorRes.progress.w1R03AnchorActivated, true);
  assert.equal(anchorRes.progress.respawnLocation, 'W1_R03');

  // Unified factory resolves every StoryLocationId & hides duplicate floor Pip once healed
  assert.equal(createStoryRoomWorld('HUB_01', anchorRes.progress).location, 'HUB_01');
  const healedR01 = createStoryRoomWorld('W1_R01', anchorRes.progress);
  assert.equal(healedR01.location, 'W1_R01');
  assert.equal(healedR01.npcs.some((n) => n.id === 'pip'), false);
  assert.equal(healedR01.interactables.some((i) => i.id === 'npc_pip'), false);
  assert.equal(createStoryRoomWorld('W1_R02', anchorRes.progress).location, 'W1_R02');
  assert.equal(createStoryRoomWorld('W1_R03', anchorRes.progress).location, 'W1_R03');
});
