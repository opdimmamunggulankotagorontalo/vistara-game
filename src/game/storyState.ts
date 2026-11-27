import { STORY_LOCATION_NAMES, TOTAL_TRAINING_TARGETS } from './storyData';
import {
  DialogChoice,
  PrologChecklistItem,
  StoryLocationId,
  StoryProgress,
} from './storyTypes';

export const STORY_SAVE_KEY = 'vistara_story_save_v1';

const VALID_LOCATIONS = new Set<StoryLocationId>(['HUB_01', 'W1_R01', 'W1_R02', 'W1_R03']);

export function getStoryLocationName(location: StoryLocationId): string {
  return STORY_LOCATION_NAMES[location] ?? STORY_LOCATION_NAMES.HUB_01;
}

export function createInitialStoryProgress(): StoryProgress {
  return {
    schemaVersion: 1,
    location: 'HUB_01',
    respawnLocation: 'HUB_01',
    wokeUp: false,
    metTimo: false,
    timoChoice: null,
    memoryWallChecked: false,
    movedLeftOrRight: false,
    jumpedOrGlided: false,
    dashed: false,
    crystalTargetIdsHit: [],
    anchorActivated: false,
    gatePreviewed: false,
    enteredSpire: false,
    w1EntrySeen: false,
    metPip: false,
    pipChoice: null,
    gotPipShard: false,
    pipHealed: false,
    w1R03AnchorActivated: false,
    w1R04Previewed: false,
    w1SwitchesFlipped: [],
    w1ShardsCollected: [],
    mapFragmentsFound: [],
    lockdownsTriggered: 0,
    facetShards: 0,
    echoesUnlocked: ['echo_first_light'],
    savedAtIso: null,
  };
}

export function unlockEcho(progress: StoryProgress, echoId: string): StoryProgress {
  if (progress.echoesUnlocked.includes(echoId)) return progress;
  return {
    ...progress,
    echoesUnlocked: [...progress.echoesUnlocked, echoId],
  };
}

export function applyTimoChoice(
  progress: StoryProgress,
  choice: DialogChoice['id']
): StoryProgress {
  const alreadyMet = progress.metTimo;
  let next: StoryProgress = {
    ...progress,
    metTimo: true,
    timoChoice: progress.timoChoice ?? choice,
  };
  if (!alreadyMet && choice === 'A') {
    next = {
      ...next,
      facetShards: next.facetShards + 15,
    };
  }
  if (choice === 'B') {
    next = unlockEcho(next, 'echo_choice_stone');
  }
  return next;
}

export function applyPipChoice(
  progress: StoryProgress,
  choice: DialogChoice['id']
): StoryProgress {
  const alreadyMet = progress.metPip;
  let next: StoryProgress = {
    ...progress,
    metPip: true,
    pipChoice: progress.pipChoice ?? choice,
  };
  if (choice === 'A') {
    next = unlockEcho(next, 'echo_pip_protocol');
  } else if (!alreadyMet && choice === 'B') {
    next = {
      ...next,
      facetShards: next.facetShards + 10,
    };
  }
  return next;
}

export function markMemoryWallChecked(progress: StoryProgress): StoryProgress {
  let next: StoryProgress = {
    ...progress,
    memoryWallChecked: true,
  };
  next = unlockEcho(next, 'echo_first_light');
  next = unlockEcho(next, 'echo_choice_stone');
  return next;
}

export function markTrainingTargetHit(
  progress: StoryProgress,
  targetId: string
): { progress: StoryProgress; newlyHit: boolean; justCompletedAll: boolean } {
  if (progress.crystalTargetIdsHit.includes(targetId)) {
    return { progress, newlyHit: false, justCompletedAll: false };
  }
  const updatedHits = [...progress.crystalTargetIdsHit, targetId];
  const justCompletedAll = updatedHits.length >= TOTAL_TRAINING_TARGETS;
  let next: StoryProgress = {
    ...progress,
    crystalTargetIdsHit: updatedHits,
    facetShards: progress.facetShards + (justCompletedAll ? 10 : 0),
  };
  if (justCompletedAll) {
    next = unlockEcho(next, 'echo_crystal_resonance');
  }
  return { progress: next, newlyHit: true, justCompletedAll };
}

export function collectPipLensShard(progress: StoryProgress): {
  progress: StoryProgress;
  newlyCollected: boolean;
} {
  if (progress.gotPipShard) {
    return { progress, newlyCollected: false };
  }
  return {
    progress: {
      ...progress,
      gotPipShard: true,
      facetShards: progress.facetShards + 10,
    },
    newlyCollected: true,
  };
}

export function healPipWithLensShard(progress: StoryProgress): {
  progress: StoryProgress;
  newlyHealed: boolean;
} {
  if (!progress.gotPipShard || progress.pipHealed) {
    return { progress, newlyHealed: false };
  }
  let next: StoryProgress = {
    ...progress,
    metPip: true,
    pipHealed: true,
    facetShards: progress.facetShards + 15,
  };
  next = unlockEcho(next, 'echo_pip_protocol');
  return { progress: next, newlyHealed: true };
}

export function activateGuardhouseAnchor(progress: StoryProgress): {
  progress: StoryProgress;
  firstTime: boolean;
} {
  const firstTime = !progress.w1R03AnchorActivated;
  let next: StoryProgress = {
    ...progress,
    w1R03AnchorActivated: true,
    respawnLocation: 'W1_R03',
    facetShards: progress.facetShards + (firstTime ? 20 : 0),
  };
  if (firstTime) {
    next = unlockEcho(next, 'echo_pip_protocol');
  }
  return { progress: next, firstTime };
}

export function collectSpireShard(
  progress: StoryProgress,
  shardId: string,
  amount = 5
): { progress: StoryProgress; newlyCollected: boolean } {
  if (progress.w1ShardsCollected.includes(shardId)) {
    return { progress, newlyCollected: false };
  }
  return {
    progress: {
      ...progress,
      w1ShardsCollected: [...progress.w1ShardsCollected, shardId],
      facetShards: progress.facetShards + amount,
    },
    newlyCollected: true,
  };
}

export function collectMapFragment(
  progress: StoryProgress,
  fragmentId: string
): { progress: StoryProgress; newlyCollected: boolean } {
  if (progress.mapFragmentsFound.includes(fragmentId)) {
    return { progress, newlyCollected: false };
  }
  return {
    progress: {
      ...progress,
      mapFragmentsFound: [...progress.mapFragmentsFound, fragmentId],
      facetShards: progress.facetShards + 15,
    },
    newlyCollected: true,
  };
}

export function flipSecuritySwitch(
  progress: StoryProgress,
  switchId: string
): { progress: StoryProgress; newlyFlipped: boolean } {
  if (progress.w1SwitchesFlipped.includes(switchId)) {
    return { progress, newlyFlipped: false };
  }
  return {
    progress: {
      ...progress,
      w1SwitchesFlipped: [...progress.w1SwitchesFlipped, switchId],
    },
    newlyFlipped: true,
  };
}

export function isMovementMastered(progress: StoryProgress): boolean {
  return progress.movedLeftOrRight && progress.jumpedOrGlided && progress.dashed;
}

export function isCrystalPracticeDone(progress: StoryProgress): boolean {
  return progress.crystalTargetIdsHit.length >= TOTAL_TRAINING_TARGETS;
}

export function getPrologMissingSteps(progress: StoryProgress): string[] {
  const missing: string[] = [];
  if (!progress.metTimo) missing.push('ngobrol sama Timo');
  if (!progress.memoryWallChecked) missing.push('baca Dinding Sejarah');
  if (!isMovementMastered(progress)) missing.push('latihan gerak (jalan, lompat, lari cepat)');
  if (!isCrystalPracticeDone(progress)) {
    missing.push(
      `tembak ${TOTAL_TRAINING_TARGETS - progress.crystalTargetIdsHit.length} Target pakai Lempar Kristal`
    );
  }
  return missing;
}

export function isPrologReadyForGate(progress: StoryProgress): boolean {
  return getPrologMissingSteps(progress).length === 0;
}

export function getPrologChecklist(progress: StoryProgress): PrologChecklistItem[] {
  if (progress.enteredSpire || progress.location !== 'HUB_01') {
    return [
      {
        id: 'meet_pip',
        label: 'Temui Pip di balik pilar (W1_R01)',
        done: progress.metPip,
        detail: progress.metPip ? 'Selesai' : 'Gerbang Luar',
      },
      {
        id: 'get_shard',
        label: "Ambil Pip's Lens Shard (W1_R02)",
        done: progress.gotPipShard,
        detail: progress.gotPipShard ? 'Didapat' : 'Lorong Sorot',
      },
      {
        id: 'heal_pip',
        label: 'Pulihkan sayap Pip (W1_R01)',
        done: progress.pipHealed,
        detail: progress.pipHealed ? 'Aktif' : progress.gotPipShard ? 'Kembali ke Pip' : 'Terkunci',
      },
      {
        id: 'w1_anchor',
        label: 'Nyalakan Batu Simpan (W1_R03)',
        done: progress.w1R03AnchorActivated,
        detail: progress.w1R03AnchorActivated ? 'Aktif' : 'Pos Penjaga',
      },
      {
        id: 'w1_secrets',
        label: 'Peta Timo #1 & Gema Ingatan',
        done:
          progress.mapFragmentsFound.includes('w1_map_frag_1') &&
          progress.echoesUnlocked.includes('echo_watcher_day_one') &&
          progress.echoesUnlocked.includes('echo_watcher_disconnected'),
        detail: `${progress.mapFragmentsFound.length}/1 Peta`,
      },
    ];
  }

  const moveStepsDone =
    (progress.movedLeftOrRight ? 1 : 0) +
    (progress.jumpedOrGlided ? 1 : 0) +
    (progress.dashed ? 1 : 0);

  return [
    {
      id: 'timo',
      label: 'Ngobrol sama Timo',
      done: progress.metTimo,
      detail: progress.metTimo ? 'Selesai' : 'Dekati & tekan [E]',
    },
    {
      id: 'memory_wall',
      label: 'Baca Dinding Sejarah',
      done: progress.memoryWallChecked,
      detail: progress.memoryWallChecked ? 'Selesai' : 'Tengah aula [E]',
    },
    {
      id: 'movement',
      label: 'Latihan Gerak (Jalan, Lompat, Lari Cepat)',
      done: isMovementMastered(progress),
      detail: `${moveStepsDone}/3`,
    },
    {
      id: 'crystal_throw',
      label: 'Latihan Lempar Kristal (3 Target)',
      done: isCrystalPracticeDone(progress),
      detail: `${Math.min(TOTAL_TRAINING_TARGETS, progress.crystalTargetIdsHit.length)}/${TOTAL_TRAINING_TARGETS}`,
    },
    {
      id: 'gate',
      label: 'Cek Gerbang Utara',
      done: progress.gatePreviewed,
      detail: isPrologReadyForGate(progress) ? 'Siap dibuka [E]' : 'Selesaikan dulu',
    },
  ];
}

export function getActiveObjectiveText(progress: StoryProgress): string {
  if (!progress.enteredSpire && progress.location === 'HUB_01') {
    if (!progress.metTimo) {
      return 'Jalan ke kanan, dekati Timo & tekan [E] untuk kenalan.';
    }
    if (!progress.memoryWallChecked) {
      return 'Cek Dinding Sejarah di tengah ruangan [E] untuk lihat peta 5 wilayah.';
    }
    if (!isMovementMastered(progress)) {
      const hints: string[] = [];
      if (!progress.movedLeftOrRight) hints.push('Jalan [A/D]');
      if (!progress.jumpedOrGlided) hints.push('Lompat/Terbang [Space]');
      if (!progress.dashed) hints.push('Lari Cepat [Shift]');
      return `Latihan Gerak: coba ${hints.join(', ')}.`;
    }
    if (!isCrystalPracticeDone(progress)) {
      return `Tekan [Q] untuk mode Lempar Kristal, lalu tembak 3 bola target [F / Klik Kiri] (${progress.crystalTargetIdsHit.length}/${TOTAL_TRAINING_TARGETS}).`;
    }
    return 'Semua siap! Pergi ke Gerbang Utara di ujung kanan & tekan [E] untuk masuk Menara Penjaga.';
  }

  if (!progress.metPip) {
    return 'Sembunyi di balik pilar batu [S] dan temui Pip di W1_R01 [E].';
  }
  if (!progress.gotPipShard) {
    return "Masuk ke Lorong Sorot (W1_R02) di kanan, lewati sorot lampu & ambil Pip's Lens Shard.";
  }
  if (!progress.pipHealed) {
    return "Bawa Pip's Lens Shard kembali ke Pip di W1_R01 [E] untuk pulihkan sayapnya!";
  }
  if (!progress.w1R03AnchorActivated) {
    return 'Lanjut lewat pintu timur W1_R02 ke Pos Penjaga (W1_R03) & nyalakan Batu Simpan pertama [E]!';
  }
  return 'Anchor W1_R03 aktif! Cek gerbang Sayap Kiri (W1_R04) di ujung kanan atau cari rahasia menara.';
}

export function serializeStorySave(progress: StoryProgress): string {
  return JSON.stringify({
    ...progress,
    schemaVersion: 1,
    savedAtIso: new Date().toISOString(),
  });
}

export function parseStorySave(raw: string | null): StoryProgress | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoryProgress> | null;
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
      return null;
    }
    const base = createInitialStoryProgress();
    const loc: StoryLocationId =
      typeof parsed.location === 'string' && VALID_LOCATIONS.has(parsed.location as StoryLocationId)
        ? (parsed.location as StoryLocationId)
        : 'HUB_01';
    const respawnLoc: StoryLocationId =
      typeof parsed.respawnLocation === 'string' &&
      VALID_LOCATIONS.has(parsed.respawnLocation as StoryLocationId)
        ? (parsed.respawnLocation as StoryLocationId)
        : parsed.w1R03AnchorActivated
          ? 'W1_R03'
          : 'HUB_01';

    return {
      ...base,
      location: loc,
      respawnLocation: respawnLoc,
      wokeUp: Boolean(parsed.wokeUp),
      metTimo: Boolean(parsed.metTimo),
      timoChoice: parsed.timoChoice === 'A' || parsed.timoChoice === 'B' ? parsed.timoChoice : null,
      memoryWallChecked: Boolean(parsed.memoryWallChecked),
      movedLeftOrRight: Boolean(parsed.movedLeftOrRight),
      jumpedOrGlided: Boolean(parsed.jumpedOrGlided),
      dashed: Boolean(parsed.dashed),
      crystalTargetIdsHit: Array.isArray(parsed.crystalTargetIdsHit)
        ? parsed.crystalTargetIdsHit.filter((id): id is string => typeof id === 'string')
        : [],
      anchorActivated: Boolean(parsed.anchorActivated),
      gatePreviewed: Boolean(parsed.gatePreviewed),
      enteredSpire: Boolean(parsed.enteredSpire) || loc !== 'HUB_01',
      w1EntrySeen: Boolean(parsed.w1EntrySeen),
      metPip: Boolean(parsed.metPip),
      pipChoice: parsed.pipChoice === 'A' || parsed.pipChoice === 'B' ? parsed.pipChoice : null,
      gotPipShard: Boolean(parsed.gotPipShard),
      pipHealed: Boolean(parsed.pipHealed),
      w1R03AnchorActivated: Boolean(parsed.w1R03AnchorActivated),
      w1R04Previewed: Boolean(parsed.w1R04Previewed),
      w1SwitchesFlipped: Array.isArray(parsed.w1SwitchesFlipped)
        ? parsed.w1SwitchesFlipped.filter((id): id is string => typeof id === 'string')
        : [],
      w1ShardsCollected: Array.isArray(parsed.w1ShardsCollected)
        ? parsed.w1ShardsCollected.filter((id): id is string => typeof id === 'string')
        : [],
      mapFragmentsFound: Array.isArray(parsed.mapFragmentsFound)
        ? parsed.mapFragmentsFound.filter((id): id is string => typeof id === 'string')
        : [],
      lockdownsTriggered:
        typeof parsed.lockdownsTriggered === 'number' && Number.isFinite(parsed.lockdownsTriggered)
          ? Math.max(0, Math.floor(parsed.lockdownsTriggered))
          : 0,
      facetShards:
        typeof parsed.facetShards === 'number' && Number.isFinite(parsed.facetShards) && parsed.facetShards >= 0
          ? Math.floor(parsed.facetShards)
          : 0,
      echoesUnlocked: Array.isArray(parsed.echoesUnlocked)
        ? Array.from(
            new Set([
              'echo_first_light',
              ...parsed.echoesUnlocked.filter((id): id is string => typeof id === 'string'),
            ])
          )
        : ['echo_first_light'],
      savedAtIso: typeof parsed.savedAtIso === 'string' ? parsed.savedAtIso : null,
    };
  } catch {
    return null;
  }
}
