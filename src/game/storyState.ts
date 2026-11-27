import { TOTAL_TRAINING_TARGETS } from './storyData';
import {
  DialogChoice,
  PrologChecklistItem,
  StoryProgress,
} from './storyTypes';

export const STORY_SAVE_KEY = 'vistara_story_save_v1';

export function createInitialStoryProgress(): StoryProgress {
  return {
    schemaVersion: 1,
    location: 'HUB_01',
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
  if (!progress.gatePreviewed) {
    return 'Semua siap! Pergi ke Gerbang Utara di ujung paling kanan & tekan [E].';
  }
  return 'Misi awal selesai! Gerbang menuju Bab 1: Menara Penjaga siap dibuka.';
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
    return {
      ...base,
      location: parsed.location === 'HUB_01' ? 'HUB_01' : 'HUB_01',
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
