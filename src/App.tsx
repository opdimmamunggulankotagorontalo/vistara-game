import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import { ActionState, HudSnapshot } from './game/types';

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
  biomeLabel: 'First Point',
  zoneName: 'Moonlit Courtyard',
  weather: 'clear',
  weatherLabel: 'Clear Twilight',
  crystalTimer: 0,
  windStrength: 12,
  muted: false,
  elapsedSeconds: 0,
  spriteReady: false,
};

const ACTION_LABELS: Record<ActionState, string> = {
  idle: 'Ready',
  walk: 'Running',
  jump: 'Jumping',
  double_jump: 'Double Jump',
  glide: 'Gliding',
  fall: 'Falling',
  crouch: 'Crouching',
  crouch_walk: 'Stealth Walk',
  dash: 'Dashing',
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

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current?.startGame();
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

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  return (
    <main className="relative w-screen h-screen bg-[#0c091a] flex items-center justify-center overflow-hidden">
      {/* Isolated 16:9 crisp pixel viewport */}
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="relative w-[min(100vw,177.78vh)] h-[min(100vh,56.25vw)] bg-[#110d24] overflow-hidden shadow-2xl select-none"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block pixel-canvas"
          aria-label="Tara: Wings of Twilight 2D Pixel Game Canvas"
        />

        {/* TITLE SCREEN OVERLAY */}
        {hud.phase === 'TITLE_MENU' && (
          <div className="absolute inset-0 flex flex-col items-center justify-between py-[6%] px-6 bg-gradient-to-b from-[#0c081c]/70 via-transparent to-[#0c081c]/80">
            <div className="flex flex-col items-center text-center mt-2">
              <svg
                viewBox="0 0 360 92"
                className="w-[min(68vw,460px)] h-auto drop-shadow-[0_4px_12px_rgba(10,6,24,0.85)]"
                role="img"
                aria-label="Tara: Wings of Twilight"
              >
                <defs>
                  <linearGradient id="taraTitleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fdfbff" />
                    <stop offset="55%" stopColor="#ddd6fe" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
                <path
                  d="M42 38 L78 38 L70 46 L48 46 Z M54 48 L76 48 L68 54 L58 54 Z"
                  fill="#c4b5fd"
                  opacity="0.85"
                />
                <path
                  d="M318 38 L282 38 L290 46 L312 46 Z M306 48 L284 48 L292 54 L302 54 Z"
                  fill="#c4b5fd"
                  opacity="0.85"
                />
                <text
                  x="180"
                  y="48"
                  textAnchor="middle"
                  fill="url(#taraTitleGrad)"
                  fontFamily="Silkscreen, monospace"
                  fontWeight="700"
                  fontSize="40"
                  letterSpacing="6"
                >
                  TARA
                </text>
                <text
                  x="180"
                  y="74"
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontFamily="Silkscreen, monospace"
                  fontWeight="400"
                  fontSize="12"
                  letterSpacing="3.5"
                >
                  ENDLESS SANCTUARY
                </text>
              </svg>
            </div>

            <div className="flex flex-col items-center gap-4 mb-2">
              <button
                type="button"
                onClick={handleStart}
                className="min-h-[44px] px-8 py-3 bg-[#7c5dfa] hover:bg-[#8e72ff] active:translate-y-0.5 text-[#fdfcff] font-pixel text-sm tracking-wider border-2 border-[#e9d5ff] shadow-[0_4px_0_#312163] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbbf24] cursor-pointer whitespace-nowrap"
              >
                Start Game
              </button>

              {hud.bestDistanceMeters > 0 && (
                <p className="text-xs font-mono-num text-[#fde68a]/90">
                  Best Distance: {hud.bestDistanceMeters} m
                </p>
              )}

              <p className="text-xs sm:text-sm text-[#ddd6fe]/90 font-medium tracking-wide text-center">
                A/D Move · Space Jump/Glide · S Crouch · Shift Dash · Hold LMB / F Combo · RMB Switch Mode
              </p>
            </div>
          </div>
        )}

        {/* PLAYING HUD */}
        {hud.phase === 'PLAYING' && (
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
            <div className="flex items-start justify-between gap-4">
              {/* Top-left: Hearts, Abilities & Moonlight Crystal Surge */}
              <div className="flex flex-col gap-1.5 text-xs text-[#efe9ff]">
                <div className="flex items-center gap-3 flex-wrap">
                  {/* 5 Pixel Hearts */}
                  <div
                    className="flex items-center gap-1"
                    aria-label={`Hearts: ${hud.hearts} of ${hud.maxHearts}`}
                  >
                    {Array.from({ length: hud.maxHearts }).map((_, i) => (
                      <svg
                        key={i}
                        viewBox="0 0 12 12"
                        className={`w-4 h-4 ${
                          i < hud.hearts ? 'text-[#f43f5e]' : 'text-[#392d61]'
                        }`}
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M2 2h3v1h2V2h3v1h1v3h-1v2H8v1H7v1H5V9H4V8H2V6H1V3h1V2z" />
                      </svg>
                    ))}
                  </div>

                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>

                  {/* Double Jump */}
                  <div className="flex items-center gap-1.5">
                    <svg
                      viewBox="0 0 16 16"
                      className={`w-4 h-4 ${
                        hud.airJumpsLeft > 0 ? 'text-[#fde68a]' : 'text-[#6a5c96]'
                      }`}
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M11 2h2v3l-2 2v3l-2 2H6l-2 2H3v-1l2-2V8l2-2h3l1-1V2z" />
                    </svg>
                    <span className="font-pixel text-[11px] tracking-wide">
                      2x Jump {hud.airJumpsLeft > 0 ? 'Ready' : 'Used'}
                    </span>
                  </div>

                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>

                  {/* Dash */}
                  <div className="flex items-center gap-1.5">
                    <svg
                      viewBox="0 0 16 16"
                      className={`w-4 h-4 ${
                        hud.dashReady ? 'text-[#c4b5fd]' : 'text-[#6a5c96]'
                      }`}
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M9 1L3 9h4l-1 6 7-8H9l0-6z" />
                    </svg>
                    <span className="font-pixel text-[11px] tracking-wide">Dash</span>
                    <div className="w-10 h-1.5 bg-[#1e163b] border border-[#4c3b80]">
                      <div
                        className="h-full transition-transform duration-75 origin-left"
                        style={{
                          backgroundColor: hud.crystalTimer > 0 ? '#67e8f9' : '#c4b5fd',
                          transform: `scaleX(${
                            hud.dashReady ? 1 : Math.max(0.05, 1 - hud.dashCooldownRatio)
                          })`,
                        }}
                      />
                    </div>
                  </div>

                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>

                  {/* Crystal Resonance Energy */}
                  <div className="flex items-center gap-1.5">
                    <svg
                      viewBox="0 0 16 16"
                      className={`w-4 h-4 ${
                        hud.crystalOverheated ? 'text-[#fb7185] animate-pulse' : 'text-[#e879f9]'
                      }`}
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M8 1l4 5-4 9-4-9 4-5z" />
                    </svg>
                    <span className="font-pixel text-[11px] tracking-wide">
                      {hud.crystalOverheated ? 'Cooling' : 'Crystal'}
                    </span>
                    <div className="w-12 h-1.5 bg-[#1e163b] border border-[#4c3b80]">
                      <div
                        className="h-full transition-transform duration-75 origin-left"
                        style={{
                          backgroundColor: hud.crystalOverheated
                            ? '#fb7185'
                            : hud.crystalTimer > 0
                              ? '#67e8f9'
                              : '#e879f9',
                          transform: `scaleX(${Math.max(
                            0.04,
                            hud.crystalEnergy / Math.max(1, hud.maxCrystalEnergy)
                          )})`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Stance, Weapon Mode & Active Combo / Surge */}
                <div className="flex items-center gap-2 text-[11px] text-[#c8bce8] flex-wrap">
                  <span className="font-mono-num">{ACTION_LABELS[hud.action]}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-pixel ${
                      hud.weaponMode === 'sword'
                        ? 'text-[#e879f9]'
                        : hud.crystalOverheated
                          ? 'text-[#fb7185]'
                          : 'text-[#c084fc]'
                    }`}
                  >
                    {hud.weaponMode === 'sword'
                      ? 'Crystal Sword'
                      : hud.crystalOverheated
                        ? 'Crystal Recharging'
                        : 'Crystal Throw'}
                  </span>
                  {hud.comboStep > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#f0abfc] font-pixel font-mono-num">
                        {hud.comboStep === 5
                          ? 'FINAL COMBO 5/5!'
                          : `Combo ${hud.comboStep}/5`}
                      </span>
                    </>
                  )}
                  {hud.gliding && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#bae6fd] font-pixel">Wings Open</span>
                    </>
                  )}
                  {hud.crouching && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#fde68a] font-pixel">Low Stance</span>
                    </>
                  )}
                  {hud.crystalTimer > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#67e8f9] font-pixel font-mono-num">
                        Moonlight Surge {hud.crystalTimer.toFixed(1)}s
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Top-right: Zone, Weather, Distance, Enemies, Feathers & Controls */}
              <div className="flex items-center gap-3 pointer-events-auto">
                <div className="hidden md:flex items-center gap-2.5 text-xs text-[#ddd6fe] mr-1">
                  <span className="text-[#fde68a] font-medium">{hud.biomeLabel}</span>
                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>
                  <span>{hud.zoneName}</span>
                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#a5f3fc]">{hud.weatherLabel}</span>
                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-num text-[#f5f0ff] font-semibold">
                    {hud.distanceMeters} m
                  </span>
                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-num text-[#f0abfc] font-semibold">
                    {hud.enemiesDefeated} KO
                  </span>
                  <span className="text-[#6a5c96]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-num text-[#fde68a] font-semibold">
                    {hud.feathersCollected} Feathers
                  </span>
                </div>

                <div className="flex md:hidden items-center gap-2 text-xs font-mono-num font-semibold mr-1">
                  <span className="text-[#f5f0ff]">{hud.distanceMeters}m</span>
                  <span className="text-[#f0abfc]">{hud.enemiesDefeated}KO</span>
                  <span className="text-[#fde68a]">{hud.feathersCollected}F</span>
                </div>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                  title={hud.muted ? 'Unmute (M)' : 'Mute (M)'}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[#181230]/85 hover:bg-[#271d4d] text-[#e9d5ff] border border-[#4f3f85] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#fbbf24]"
                >
                  {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={handlePause}
                  aria-label="Pause game"
                  title="Pause (Esc)"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[#181230]/85 hover:bg-[#271d4d] text-[#e9d5ff] border border-[#4f3f85] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#fbbf24]"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="flex items-end justify-between">
              <div className="hidden [@media(pointer:coarse)]:flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  aria-label="Move Left"
                  onPointerDown={() => engineRef.current?.setVirtualInput({ left: true })}
                  onPointerUp={() => engineRef.current?.setVirtualInput({ left: false })}
                  onPointerCancel={() => engineRef.current?.setVirtualInput({ left: false })}
                  onPointerLeave={() => engineRef.current?.setVirtualInput({ left: false })}
                  className="w-12 h-12 bg-[#1a1336]/80 border border-[#564491] text-[#efe9ff] font-pixel text-base active:bg-[#4f3f85]"
                >
                  &lt;
                </button>
                <button
                  type="button"
                  aria-label="Crouch"
                  onPointerDown={() => engineRef.current?.setVirtualInput({ down: true })}
                  onPointerUp={() => engineRef.current?.setVirtualInput({ down: false })}
                  onPointerCancel={() => engineRef.current?.setVirtualInput({ down: false })}
                  onPointerLeave={() => engineRef.current?.setVirtualInput({ down: false })}
                  className="w-12 h-12 bg-[#1a1336]/80 border border-[#564491] text-[#fde68a] font-pixel text-xs active:bg-[#4f3f85]"
                >
                  Duck
                </button>
                <button
                  type="button"
                  aria-label="Move Right"
                  onPointerDown={() => engineRef.current?.setVirtualInput({ right: true })}
                  onPointerUp={() => engineRef.current?.setVirtualInput({ right: false })}
                  onPointerCancel={() => engineRef.current?.setVirtualInput({ right: false })}
                  onPointerLeave={() => engineRef.current?.setVirtualInput({ right: false })}
                  className="w-12 h-12 bg-[#1a1336]/80 border border-[#564491] text-[#efe9ff] font-pixel text-base active:bg-[#4f3f85]"
                >
                  &gt;
                </button>
              </div>

              <p className="hidden sm:block mx-auto text-[11px] text-[#c8bce8]/75 tracking-wide">
                Hold LMB / F Attack Combo · RMB / Q Switch Sword / Throw · Shift Dash · Space Jump / Hold Glide · S Crouch
              </p>

              <div className="hidden [@media(pointer:coarse)]:flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  aria-label="Switch Weapon Mode"
                  onPointerDown={() => engineRef.current?.switchWeaponMode()}
                  className="min-w-[44px] h-12 px-2 bg-[#2d1f59]/85 border border-[#c084fc] text-[#f0abfc] font-pixel text-[11px] active:bg-[#5b43b0] whitespace-nowrap"
                >
                  {hud.weaponMode === 'sword' ? 'Swd' : 'Orb'}
                </button>
                <button
                  type="button"
                  aria-label="Attack"
                  onPointerDown={() => engineRef.current?.setAttackHeld(true)}
                  onPointerUp={() => engineRef.current?.setAttackHeld(false)}
                  onPointerCancel={() => engineRef.current?.setAttackHeld(false)}
                  onPointerLeave={() => engineRef.current?.setAttackHeld(false)}
                  className="min-w-[48px] h-12 px-2.5 bg-[#7e22ce]/85 border border-[#f0abfc] text-white font-pixel text-xs active:bg-[#a855f7] whitespace-nowrap"
                >
                  Hit
                </button>
                <button
                  type="button"
                  aria-label="Dash"
                  onPointerDown={() => engineRef.current?.setVirtualInput({ dashJustPressed: true })}
                  className="w-12 h-12 bg-[#2d1f59]/85 border border-[#8e72ff] text-[#ddd6fe] font-pixel text-xs active:bg-[#5b43b0]"
                >
                  Dash
                </button>
                <button
                  type="button"
                  aria-label="Jump and Glide"
                  onPointerDown={() =>
                    engineRef.current?.setVirtualInput({
                      jumpHeld: true,
                      jumpJustPressed: true,
                    })
                  }
                  onPointerUp={() => engineRef.current?.setVirtualInput({ jumpHeld: false })}
                  onPointerCancel={() => engineRef.current?.setVirtualInput({ jumpHeld: false })}
                  onPointerLeave={() => engineRef.current?.setVirtualInput({ jumpHeld: false })}
                  className="w-14 h-12 bg-[#6d4ef2]/85 border border-[#e9d5ff] text-white font-pixel text-xs active:bg-[#8e72ff]"
                >
                  Jump
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED MODAL */}
        {hud.phase === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#0b0718]/80 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[#181230] border-2 border-[#5b4899] p-6 flex flex-col items-center text-center gap-5 shadow-2xl">
              <div className="space-y-1">
                <h2 className="font-pixel text-xl text-[#f5f0ff] tracking-wide">Paused</h2>
                <p className="text-xs text-[#c8bce8] font-mono-num">
                  {hud.distanceMeters} m · {hud.biomeLabel} · {hud.weatherLabel} · {hud.feathersCollected} Feathers
                </p>
              </div>

              <div className="w-full flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleResume}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#7c5dfa] hover:bg-[#8e72ff] text-white font-pixel text-xs tracking-wider border border-[#e9d5ff] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  Resume
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] w-full px-5 py-2.5 bg-[#251c47] hover:bg-[#32275e] text-[#e9d5ff] font-pixel text-xs tracking-wider border border-[#5b4899] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart Run
                </button>
              </div>

              <p className="text-[11px] text-[#a797d6]">
                A/D Move · Space Jump/Glide · S Crouch · Shift Dash · Hold LMB / F Combo · RMB Switch Mode
              </p>
            </div>
          </div>
        )}

        {/* GAME OVER MODAL */}
        {hud.phase === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-[#0b0718]/82 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[#181230] border-2 border-[#fbbf24] p-6 flex flex-col items-center text-center gap-5 shadow-2xl">
              <div className="space-y-1.5">
                <h2 className="font-pixel text-xl text-[#fde68a] tracking-wide">Run Ended</h2>
                <p className="text-sm text-[#ddd6fe]">
                  Tara soared through {hud.biomeLabel} — {hud.zoneName} ({hud.weatherLabel}).
                </p>
              </div>

              <div className="w-full grid grid-cols-4 gap-2 py-3 border-y border-[#3b2e66] text-xs">
                <div>
                  <div className="text-[#a797d6]">Distance</div>
                  <div className="font-mono-num text-base font-bold text-[#f5f0ff] mt-0.5">
                    {hud.distanceMeters} m
                  </div>
                </div>
                <div>
                  <div className="text-[#a797d6]">Best</div>
                  <div className="font-mono-num text-base font-bold text-[#fde68a] mt-0.5">
                    {hud.bestDistanceMeters} m
                  </div>
                </div>
                <div>
                  <div className="text-[#a797d6]">KO</div>
                  <div className="font-mono-num text-base font-bold text-[#f0abfc] mt-0.5">
                    {hud.enemiesDefeated}
                  </div>
                </div>
                <div>
                  <div className="text-[#a797d6]">Feathers</div>
                  <div className="font-mono-num text-base font-bold text-[#c4b5fd] mt-0.5">
                    {hud.feathersCollected}
                  </div>
                </div>
              </div>

              <div className="text-[11px] font-mono-num text-[#a797d6]">
                Survival Time: {formatTime(hud.elapsedSeconds)}
              </div>

              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[44px] w-full px-5 py-2.5 bg-[#7c5dfa] hover:bg-[#8e72ff] text-white font-pixel text-xs tracking-wider border border-[#e9d5ff] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
