import { Home, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DialogBox } from './components/DialogBox';
import { HudOverlay } from './components/HudOverlay';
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

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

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

  return (
    <main className="relative w-screen h-screen bg-[#0F0A1E] flex items-center justify-center overflow-hidden">
      {/* Isolated 16:9 crisp pixel viewport */}
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-[min(100vw,177.78vh)] h-[min(100vh,56.25vw)] bg-[#1A1230] overflow-hidden shadow-2xl select-none"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block pixel-canvas"
          aria-label="Tara: Wings of Twilight 2D Pixel Game Canvas"
        />

        {/* TITLE SCREEN OVERLAY (Story Mode vs Endless Sanctuary) */}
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

        {/* PLAYING HUD + STORY OVERLAYS */}
        {hud.phase === 'PLAYING' && (
          <>
            <HudOverlay
              hud={hud}
              onToggleMute={handleToggleMute}
              onPause={handlePause}
              onOpenMemoryWall={handleOpenMemoryWall}
              onInteract={handleInteract}
              onVirtualInput={(patch) => engineRef.current?.setVirtualInput(patch)}
              onSwitchWeapon={() => engineRef.current?.switchWeaponMode()}
              onSetAttackHeld={(held) => engineRef.current?.setAttackHeld(held)}
            />

            {hud.mode === 'story' && hud.story?.activeDialog && (
              <DialogBox
                session={hud.story.activeDialog}
                onAdvance={handleAdvanceDialog}
                onSelectChoice={handleSelectChoice}
              />
            )}

            {hud.mode === 'story' && hud.story?.memoryWallOpen && (
              <MemoryWallModal
                progress={hud.story.progress}
                onClose={handleCloseMemoryWall}
              />
            )}
          </>
        )}

        {/* PAUSED MODAL */}
        {hud.phase === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#0F0A1E]/88 flex items-center justify-center p-4 z-30">
            <div className="w-full max-w-sm bg-[#1A1230] border-2 border-[#6B3FA0] p-6 flex flex-col items-center text-center gap-5 shadow-2xl">
              <div className="space-y-1">
                <h2 className="font-pixel text-xl text-[#EDE6F8] tracking-wide">Jeda</h2>
                <p className="text-xs text-[#B99AE1] font-mono-num">
                  {hud.mode === 'story'
                    ? `Mode Cerita · ${hud.story?.facetShards ?? 0} Keping Cahaya`
                    : `${hud.distanceMeters} m · ${hud.biomeLabel} · ${hud.weatherLabel} · ${hud.feathersCollected} Bulu Emas`}
                </p>
              </div>

              <div className="w-full flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleResume}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#6B3FA0] hover:bg-[#845CBC] text-[#F5F0FC] font-pixel text-xs tracking-wider border border-[#EDE6F8] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  Lanjutkan
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#2D1B69] hover:bg-[#4A2C8A] text-[#EDE6F8] font-pixel text-xs tracking-wider border border-[#845CBC] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {hud.mode === 'story'
                    ? hud.story?.location === 'HUB_01'
                      ? 'Muat Ulang Aula'
                      : 'Muat Ulang Ruangan'
                    : 'Ulangi Lari'}
                </button>
                <button
                  type="button"
                  onClick={handleReturnTitle}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#0F0A1E] hover:bg-[#2D1B69] text-[#B99AE1] font-pixel text-xs tracking-wider border border-[#4A2C8A] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  Menu Utama
                </button>
              </div>

              <p className="text-[11px] text-[#B99AE1]/85">
                A/D: Jalan · Space: Lompat/Terbang · S: Menunduk · Shift: Lari Cepat · F: Serang · Q: Ganti Senjata · E: Interaksi
              </p>
            </div>
          </div>
        )}

        {/* GAME OVER MODAL (Mode Bebas) */}
        {hud.phase === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#0F0A1E]/88 flex items-center justify-center p-4 z-30">
            <div className="w-full max-w-sm bg-[#1A1230] border-2 border-[#C9A84C] p-6 flex flex-col items-center text-center gap-5 shadow-2xl">
              <div className="space-y-1.5">
                <h2 className="font-pixel text-xl text-[#C9A84C] tracking-wide">Perjalanan Selesai</h2>
                <p className="text-sm text-[#EDE6F8]">
                  Tara menjelajahi {hud.biomeLabel} — {hud.zoneName} ({hud.weatherLabel}).
                </p>
              </div>

              <div className="w-full grid grid-cols-4 gap-2 py-3 border-y border-[#4A2C8A] text-xs">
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

              <div className="text-[11px] font-mono-num text-[#B99AE1]">
                Waktu Bertahan: {formatTime(hud.elapsedSeconds)}
              </div>

              <div className="w-full flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#6B3FA0] hover:bg-[#845CBC] text-white font-pixel text-xs tracking-wider border border-[#EDE6F8] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Main Lagi
                </button>
                <button
                  type="button"
                  onClick={handleReturnTitle}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#0F0A1E] hover:bg-[#2D1B69] text-[#B99AE1] font-pixel text-xs tracking-wider border border-[#4A2C8A] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  Menu Utama
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
