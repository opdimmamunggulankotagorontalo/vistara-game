import { Home, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DialogBox } from './components/DialogBox';
import { HudOverlay, HudTopBar, MobileControllerDeck } from './components/HudOverlay';
import { MemoryWallModal } from './components/MemoryWallModal';
import { TitleMenu } from './components/TitleMenu';
import { GameEngine } from './game/engine';
import { createInitialStoryProgress } from './game/storyState';
import { DialogChoice } from './game/storyTypes';
import { HudSnapshot } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE_MENU',
  action: 'idle',
  grounded: true,
  airJumpsLeft: 1,
  airDashesLeft: 1,
  dashReady: true,
  dashCooldownRatio: 0,
  gliding: false,
  crouching: false,
  weaponMode: 'sword',
  comboStep: 0,
  crystalEnergy: 100,
  maxCrystalEnergy: 100,
  crystalOverheated: false,
  enemiesDefeated: 0,
  feathersCollected: 0,
  distanceMeters: 0,
  bestDistanceMeters: 0,
  hearts: 5,
  maxHearts: 5,
  biome: 'courtyard',
  biomeLabel: 'Aula Cahaya',
  zoneName: 'Taman Cahaya Bulan',
  weather: 'clear',
  weatherLabel: 'Senja Cerah',
  crystalTimer: 0,
  windStrength: 12,
  muted: false,
  elapsedSeconds: 0,
  spriteReady: false,
  mode: 'endless',
  story: {
    mode: 'endless',
    location: 'HUB_01',
    locationName: 'Titik Awal — Aula Cahaya',
    facetShards: 0,
    activeObjective: '',
    checklist: [],
    prologComplete: false,
    pipCompanionActive: false,
    stealthExposure: 0,
    lockdownRemaining: 0,
    hasScanBeamsInRoom: false,
    nearbyPrompt: null,
    activeDialog: null,
    memoryWallOpen: false,
    hasSavedStory: false,
    progress: createInitialStoryProgress(),
  },
};

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function useViewportLayout() {
  const [layout, setLayout] = useState(() => {
    if (typeof window === 'undefined') {
      return { isPortraitLayout: false, showTouchControls: false };
    }
    const width = window.innerWidth;
    const height = window.innerHeight;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    return {
      isPortraitLayout: height > width && width < 900,
      showTouchControls: coarse || width < 768,
    };
  });

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      const nextPortrait = height > width && width < 900;
      const nextTouch = coarse || width < 768;
      setLayout((prev) =>
        prev.isPortraitLayout === nextPortrait && prev.showTouchControls === nextTouch
          ? prev
          : { isPortraitLayout: nextPortrait, showTouchControls: nextTouch }
      );
    };

    const coarseMedia = window.matchMedia?.('(pointer: coarse)');
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    coarseMedia?.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      coarseMedia?.removeEventListener('change', update);
    };
  }, []);

  return layout;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const resumeBtnRef = useRef<HTMLButtonElement | null>(null);
  const playAgainBtnRef = useRef<HTMLButtonElement | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [portraitMissionOpen, setPortraitMissionOpen] = useState(false);
  const { isPortraitLayout, showTouchControls } = useViewportLayout();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.startLoop();

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const autostart = params.get('autostart');
      if (autostart === 'endless') {
        engine.startEndlessMode();
      } else if (autostart === '1' || autostart === 'story') {
        engine.startStoryMode(false);
      }
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const stateMap: Record<HudSnapshot['phase'], string> = {
      TITLE_MENU: 'title',
      PLAYING: 'playing',
      PAUSED: 'paused',
      GAME_OVER: 'gameover',
    };
    document.body.dataset.state = stateMap[hud.phase];
    document.body.dataset.mode = hud.mode;
    document.body.dataset.location = hud.story?.location ?? 'HUB_01';
    document.body.dataset.nearby = hud.story?.nearbyPrompt?.id ?? '';
  }, [hud.phase, hud.mode, hud.story?.location, hud.story?.nearbyPrompt?.id]);

  // Close portrait mission dropdown automatically if dialog or pause opens
  useEffect(() => {
    if (hud.phase !== 'PLAYING' || hud.story?.activeDialog || hud.story?.memoryWallOpen) {
      setPortraitMissionOpen(false);
    }
  }, [hud.phase, hud.story?.activeDialog, hud.story?.memoryWallOpen]);

  // Focus primary modal action when Pause or Game Over opens for keyboard accessibility
  useEffect(() => {
    if (hud.phase === 'PAUSED') {
      resumeBtnRef.current?.focus();
    } else if (hud.phase === 'GAME_OVER') {
      playAgainBtnRef.current?.focus();
    }
  }, [hud.phase]);

  const handleStartStory = useCallback((continueExisting: boolean) => {
    engineRef.current?.startStoryMode(continueExisting);
  }, []);

  const handleStartEndless = useCallback(() => {
    engineRef.current?.startEndlessMode();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.setPhase('PLAYING');
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.setPhase('PAUSED');
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.restartGame();
  }, []);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleAdvanceDialog = useCallback(() => {
    engineRef.current?.advanceDialog();
  }, []);

  const handleSelectChoice = useCallback((choiceId: DialogChoice['id']) => {
    engineRef.current?.selectDialogChoice(choiceId);
  }, []);

  const handleOpenMemoryWall = useCallback(() => {
    engineRef.current?.openMemoryWall();
  }, []);

  const handleCloseMemoryWall = useCallback(() => {
    engineRef.current?.closeMemoryWall();
  }, []);

  const handleInteract = useCallback(() => {
    engineRef.current?.interact();
  }, []);

  const handleVirtualInput = useCallback((patch: Parameters<GameEngine['setVirtualInput']>[0]) => {
    engineRef.current?.setVirtualInput(patch);
  }, []);

  const handleSwitchWeapon = useCallback(() => {
    engineRef.current?.switchWeaponMode();
  }, []);

  const handleSetAttackHeld = useCallback((held: boolean) => {
    engineRef.current?.setAttackHeld(held);
  }, []);

  const isPortraitPlaying = isPortraitLayout && hud.phase === 'PLAYING';
  const dialogActive = Boolean(hud.story?.activeDialog || hud.story?.memoryWallOpen);

  return (
    <main
      className={`relative w-screen h-[100dvh] bg-[#0F0A1E] overflow-hidden select-none ${
        isPortraitPlaying
          ? 'flex flex-col justify-between safe-area-p'
          : 'flex items-center justify-center'
      }`}
    >
      {/* Portrait Mobile/Tablet Top HUD Bar (sits cleanly above the 16:9 canvas) */}
      {isPortraitPlaying && (
        <HudTopBar
          hud={hud}
          compact={true}
          missionOpen={portraitMissionOpen}
          onToggleMission={() => setPortraitMissionOpen((prev) => !prev)}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onOpenMemoryWall={handleOpenMemoryWall}
        />
      )}

      {/* Isolated 16:9 crisp pixel viewport */}
      <div
        onContextMenu={(e) => e.preventDefault()}
        className={
          isPortraitPlaying
            ? 'relative w-[min(100%,81.78dvh)] aspect-video mx-auto bg-[#1A1230] overflow-hidden shrink-0 border-b border-[#2D1B69]'
            : 'relative w-[min(100vw,177.78dvh)] h-[min(100dvh,56.25vw)] bg-[#1A1230] overflow-hidden shadow-2xl'
        }
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block pixel-canvas"
          aria-label="Tara: Wings of Twilight 2D Pixel Game Canvas"
        />

        {/* PLAYING HUD OVERLAY (Landscape & Desktop) */}
        {hud.phase === 'PLAYING' && (
          <HudOverlay
            hud={hud}
            layoutMode={isPortraitPlaying ? 'portrait-deck' : 'overlay'}
            showTouchControls={showTouchControls}
            onToggleMute={handleToggleMute}
            onPause={handlePause}
            onOpenMemoryWall={handleOpenMemoryWall}
            onInteract={handleInteract}
            onVirtualInput={handleVirtualInput}
            onSwitchWeapon={handleSwitchWeapon}
            onSetAttackHeld={handleSetAttackHeld}
          />
        )}

        {/* Portrait Mobile Expandable Story Checklist */}
        {isPortraitPlaying && portraitMissionOpen && hud.mode === 'story' && hud.story && !dialogActive && (
          <div className="absolute inset-x-2 top-2 z-20 bg-[#0F0A1E]/96 border border-[#845CBC] p-3 shadow-2xl pointer-events-auto max-h-[calc(100%-1rem)] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-pixel text-[10px] text-[#C9A84C] truncate">
                {hud.story.locationName}
              </span>
              <button
                type="button"
                onClick={() => setPortraitMissionOpen(false)}
                className="min-h-[36px] min-w-[44px] text-[10px] font-pixel text-[#EDE6F8] bg-[#2D1B69] px-2.5 py-1 border border-[#845CBC] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
              >
                Tutup
              </button>
            </div>
            <div className="space-y-1.5">
              {hud.story.checklist.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 text-[11px] ${
                    item.done ? 'text-[#B99AE1]/70 line-through' : 'text-[#EDE6F8]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.detail && (
                    <span className="font-mono-num text-[10px] text-[#B99AE1] shrink-0">
                      {item.detail}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Portrait Mobile/Tablet Bottom Handheld Deck */}
      {isPortraitPlaying && !dialogActive && (
        <MobileControllerDeck
          hud={hud}
          compact={false}
          showTouchControls={showTouchControls}
          onInteract={handleInteract}
          onVirtualInput={handleVirtualInput}
          onSwitchWeapon={handleSwitchWeapon}
          onSetAttackHeld={handleSetAttackHeld}
        />
      )}

      {/* Portrait Mobile filler when DialogBox is open so layout stays anchored */}
      {isPortraitPlaying && dialogActive && <div className="flex-1 min-h-0" aria-hidden="true" />}

      {/* FULL-VIEWPORT OVERLAYS (Never clipped on 320px-430px phones or short landscape screens) */}

      {/* TITLE SCREEN OVERLAY */}
      {hud.phase === 'TITLE_MENU' && (
        <TitleMenu
          hasSavedStory={Boolean(hud.story?.hasSavedStory)}
          savedShards={hud.story?.facetShards ?? 0}
          prologComplete={Boolean(hud.story?.prologComplete)}
          savedLocation={hud.story?.progress.location ?? 'HUB_01'}
          enteredSpire={Boolean(hud.story?.progress.enteredSpire)}
          pipHealed={Boolean(hud.story?.progress.pipHealed)}
          w1R03AnchorActivated={Boolean(hud.story?.progress.w1R03AnchorActivated)}
          bestDistanceMeters={hud.bestDistanceMeters}
          onStartStory={handleStartStory}
          onStartEndless={handleStartEndless}
        />
      )}

      {/* STORY DIALOG & MEMORY WALL OVERLAYS */}
      {hud.phase === 'PLAYING' && hud.mode === 'story' && hud.story?.activeDialog && (
        <DialogBox
          session={hud.story.activeDialog}
          onAdvance={handleAdvanceDialog}
          onSelectChoice={handleSelectChoice}
        />
      )}

      {hud.phase === 'PLAYING' && hud.mode === 'story' && hud.story?.memoryWallOpen && (
        <MemoryWallModal
          progress={hud.story.progress}
          onClose={handleCloseMemoryWall}
        />
      )}

      {/* PAUSED MODAL */}
      {hud.phase === 'PAUSED' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu Jeda"
          className="absolute inset-0 bg-[#0F0A1E]/90 flex items-center justify-center p-3 sm:p-4 z-40 overflow-y-auto safe-area-p"
        >
          <div className="w-full max-w-sm bg-[#1A1230] border-2 border-[#6B3FA0] p-4 sm:p-6 flex flex-col items-center text-center gap-3 sm:gap-5 shadow-2xl my-auto">
            <div className="space-y-1">
              <h2 className="font-pixel text-lg sm:text-xl text-[#EDE6F8] tracking-wide">Jeda</h2>
              <p className="text-xs text-[#B99AE1] font-mono-num">
                {hud.mode === 'story'
                  ? `Mode Cerita · ${hud.story?.facetShards ?? 0} Keping Cahaya`
                  : `${hud.distanceMeters} m · ${hud.biomeLabel} · ${hud.weatherLabel} · ${hud.feathersCollected} Bulu Emas`}
              </p>
            </div>

            <div className="w-full flex flex-col gap-2">
              <button
                ref={resumeBtnRef}
                type="button"
                onClick={handleResume}
                className="min-h-[46px] sm:min-h-[44px] w-full px-4 py-2 bg-[#6B3FA0] hover:bg-[#845CBC] active:bg-[#845CBC] text-[#F5F0FC] font-pixel text-xs tracking-wider border border-[#EDE6F8] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Lanjutkan</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[46px] sm:min-h-[44px] w-full px-4 py-2 bg-[#2D1B69] hover:bg-[#4A2C8A] active:bg-[#4A2C8A] text-[#EDE6F8] font-pixel text-xs tracking-wider border border-[#845CBC] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>
                  {hud.mode === 'story'
                    ? hud.story?.location === 'HUB_01'
                      ? 'Muat Ulang Aula'
                      : 'Muat Ulang Ruangan'
                    : 'Ulangi Lari'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleReturnTitle}
                className="min-h-[46px] sm:min-h-[44px] w-full px-4 py-2 bg-[#0F0A1E] hover:bg-[#2D1B69] active:bg-[#2D1B69] text-[#B99AE1] font-pixel text-xs tracking-wider border border-[#4A2C8A] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <Home className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Menu Utama</span>
              </button>
            </div>

            {showTouchControls ? (
              <p className="text-[11px] text-[#B99AE1]/90 leading-relaxed">
                Gunakan tombol sentuh kiri untuk berjalan &amp; menunduk, dan tombol kanan untuk lompat, terbang, lari cepat, dan menyerang.
              </p>
            ) : (
              <p className="text-[11px] text-[#B99AE1]/90 leading-relaxed">
                A/D: Jalan · Space: Lompat/Terbang · S: Menunduk · Shift: Lari Cepat · F: Serang · Q: Ganti Senjata · E: Interaksi
              </p>
            )}
          </div>
        </div>
      )}

      {/* GAME OVER MODAL (Mode Bebas) */}
      {hud.phase === 'GAME_OVER' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Perjalanan Selesai"
          className="absolute inset-0 bg-[#0F0A1E]/90 flex items-center justify-center p-3 sm:p-4 z-40 overflow-y-auto safe-area-p"
        >
          <div className="w-full max-w-sm bg-[#1A1230] border-2 border-[#C9A84C] p-4 sm:p-6 flex flex-col items-center text-center gap-3.5 sm:gap-5 shadow-2xl my-auto">
            <div className="space-y-1">
              <h2 className="font-pixel text-base sm:text-xl text-[#C9A84C] tracking-wide">
                Perjalanan Selesai
              </h2>
              <p className="text-xs sm:text-sm text-[#EDE6F8] leading-relaxed text-balance">
                Tara menjelajahi {hud.biomeLabel} — {hud.zoneName} ({hud.weatherLabel}).
              </p>
            </div>

            <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2 py-2.5 sm:py-3 border-y border-[#4A2C8A] text-xs">
              <div>
                <div className="text-[#B99AE1]">Jarak</div>
                <div className="font-mono-num text-base font-bold text-[#F5F0FC] mt-0.5">
                  {hud.distanceMeters} m
                </div>
              </div>
              <div>
                <div className="text-[#B99AE1]">Rekor</div>
                <div className="font-mono-num text-base font-bold text-[#C9A84C] mt-0.5">
                  {hud.bestDistanceMeters} m
                </div>
              </div>
              <div>
                <div className="text-[#B99AE1]">Musuh</div>
                <div className="font-mono-num text-base font-bold text-[#f0abfc] mt-0.5">
                  {hud.enemiesDefeated}
                </div>
              </div>
              <div>
                <div className="text-[#B99AE1]">Bulu Emas</div>
                <div className="font-mono-num text-base font-bold text-[#EDE6F8] mt-0.5">
                  {hud.feathersCollected}
                </div>
              </div>
            </div>

            <div className="text-xs font-mono-num text-[#B99AE1]">
              Waktu Bertahan: {formatTime(hud.elapsedSeconds)}
            </div>

            <div className="w-full flex flex-col gap-2">
              <button
                ref={playAgainBtnRef}
                type="button"
                onClick={handleRestart}
                className="min-h-[46px] sm:min-h-[44px] w-full px-4 py-2 bg-[#6B3FA0] hover:bg-[#845CBC] active:bg-[#845CBC] text-white font-pixel text-xs tracking-wider border border-[#EDE6F8] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Main Lagi</span>
              </button>
              <button
                type="button"
                onClick={handleReturnTitle}
                className="min-h-[46px] sm:min-h-[44px] w-full px-4 py-2 bg-[#0F0A1E] hover:bg-[#2D1B69] active:bg-[#2D1B69] text-[#B99AE1] font-pixel text-xs tracking-wider border border-[#4A2C8A] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <Home className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Menu Utama</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
