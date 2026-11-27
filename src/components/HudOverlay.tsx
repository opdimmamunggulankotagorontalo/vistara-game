import { BookOpen, Check, Pause, Volume2, VolumeX } from 'lucide-react';
import { ActionState, HudSnapshot } from '../game/types';

const ACTION_LABELS: Record<ActionState, string> = {
  idle: 'Siap',
  walk: 'Berlari',
  jump: 'Melompat',
  double_jump: 'Lompat 2x',
  glide: 'Terbang',
  fall: 'Turun',
  crouch: 'Menunduk',
  crouch_walk: 'Jalan Pelan',
  dash: 'Lari Cepat',
};

interface HudOverlayProps {
  hud: HudSnapshot;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenMemoryWall: () => void;
  onInteract: () => void;
  onVirtualInput: (patch: {
    left?: boolean;
    right?: boolean;
    down?: boolean;
    jumpHeld?: boolean;
    jumpJustPressed?: boolean;
    dashJustPressed?: boolean;
  }) => void;
  onSwitchWeapon: () => void;
  onSetAttackHeld: (held: boolean) => void;
}

export function HudOverlay({
  hud,
  onToggleMute,
  onPause,
  onOpenMemoryWall,
  onInteract,
  onVirtualInput,
  onSwitchWeapon,
  onSetAttackHeld,
}: HudOverlayProps) {
  const isStory = hud.mode === 'story' && hud.story;
  const dialogActive = Boolean(hud.story?.activeDialog || hud.story?.memoryWallOpen);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
      <div className="flex items-start justify-between gap-4">
        {/* Top-left: Hearts, Abilities, Weapon Mode & Story Prolog Tracker */}
        <div className="flex flex-col gap-1.5 text-xs text-[#EDE6F8]">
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
                    i < hud.hearts ? 'text-[#f43f5e]' : 'text-[#2D1B69]'
                  }`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M2 2h3v1h2V2h3v1h1v3h-1v2H8v1H7v1H5V9H4V8H2V6H1V3h1V2z" />
                </svg>
              ))}
            </div>

            <span className="text-[#845CBC]" aria-hidden="true">
              ·
            </span>

            {/* Double Jump */}
            <div className="flex items-center gap-1.5">
              <svg
                viewBox="0 0 16 16"
                className={`w-4 h-4 ${
                  hud.airJumpsLeft > 0 ? 'text-[#C9A84C]' : 'text-[#4A2C8A]'
                }`}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M11 2h2v3l-2 2v3l-2 2H6l-2 2H3v-1l2-2V8l2-2h3l1-1V2z" />
              </svg>
              <span className="font-pixel text-[11px] tracking-wide">
                Lompat 2x {hud.airJumpsLeft > 0 ? 'Siap' : 'Habis'}
              </span>
            </div>

            <span className="text-[#845CBC]" aria-hidden="true">
              ·
            </span>

            {/* Dash */}
            <div className="flex items-center gap-1.5">
              <svg
                viewBox="0 0 16 16"
                className={`w-4 h-4 ${
                  hud.dashReady ? 'text-[#B99AE1]' : 'text-[#4A2C8A]'
                }`}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M9 1L3 9h4l-1 6 7-8H9l0-6z" />
              </svg>
              <span className="font-pixel text-[11px] tracking-wide">Lari Cepat</span>
              <div className="w-10 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
                <div
                  className="h-full transition-transform duration-75 origin-left"
                  style={{
                    backgroundColor: hud.crystalTimer > 0 ? '#67e8f9' : '#B99AE1',
                    transform: `scaleX(${
                      hud.dashReady ? 1 : Math.max(0.05, 1 - hud.dashCooldownRatio)
                    })`,
                  }}
                />
              </div>
            </div>

            <span className="text-[#845CBC]" aria-hidden="true">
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
                {hud.crystalOverheated ? 'Isi Ulang' : 'Kristal'}
              </span>
              <div className="w-12 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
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

          {/* Stance & Weapon Mode */}
          <div className="flex items-center gap-2 text-[11px] text-[#B99AE1] flex-wrap">
            <span className="font-mono-num">{ACTION_LABELS[hud.action]}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-pixel ${
                hud.weaponMode === 'sword'
                  ? 'text-[#e879f9]'
                  : hud.crystalOverheated
                    ? 'text-[#fb7185]'
                    : 'text-[#C9A84C]'
              }`}
            >
              {hud.weaponMode === 'sword'
                ? 'Pedang Kristal'
                : hud.crystalOverheated
                  ? 'Kristal Mengisi Ulang'
                  : 'Lempar Kristal'}
            </span>
            {hud.comboStep > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#f0abfc] font-pixel font-mono-num">
                  {hud.comboStep === 5 ? 'JURUS PAMUNGKAS 5/5!' : `Jurus ${hud.comboStep}/5`}
                </span>
              </>
            )}
            {hud.gliding && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#bae6fd] font-pixel">Sayap Terbuka</span>
              </>
            )}
            {hud.crouching && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C9A84C] font-pixel">Menunduk</span>
              </>
            )}
            {hud.crystalTimer > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#67e8f9] font-pixel font-mono-num">
                  Kekuatan Bulan {hud.crystalTimer.toFixed(1)}d
                </span>
              </>
            )}
          </div>

          {/* Compact Story Mode Mission Tracker & Spire Stealth Meter (Top-Left Corner only) */}
          {isStory && hud.story && !dialogActive && (
            <div className="mt-1 bg-[#0F0A1E]/88 border border-[#4A2C8A] px-2.5 py-2 max-w-[295px]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-pixel text-[#C9A84C] tracking-wide">
                  {hud.story.location === 'HUB_01'
                    ? 'MISI AWAL · AULA CAHAYA'
                    : 'BAB 1 · MENARA PENJAGA'}
                </span>
                {hud.story.pipCompanionActive && (
                  <span className="font-pixel text-[9px] text-[#fde68a] bg-[#2D1B69] border border-[#845CBC] px-1.5 py-0.5">
                    Pip Aktif
                  </span>
                )}
              </div>

              {(hud.story.hasScanBeamsInRoom || hud.story.lockdownRemaining > 0) && (
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className={`font-pixel text-[9px] shrink-0 ${
                      hud.story.lockdownRemaining > 0
                        ? 'text-[#fb7185] animate-pulse'
                        : hud.story.stealthExposure > 0.15
                          ? 'text-[#fde68a]'
                          : 'text-[#B99AE1]'
                    }`}
                  >
                    {hud.story.lockdownRemaining > 0
                      ? `LOCKDOWN ${hud.story.lockdownRemaining.toFixed(1)}d`
                      : 'Sorot Pengintai'}
                  </span>
                  <div className="flex-1 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
                    <div
                      className="h-full transition-transform duration-75 origin-left"
                      style={{
                        backgroundColor:
                          hud.story.lockdownRemaining > 0
                            ? '#f43f5e'
                            : hud.story.stealthExposure > 0.55
                              ? '#fb7185'
                              : '#fbbf24',
                        transform: `scaleX(${
                          hud.story.lockdownRemaining > 0
                            ? Math.min(1, hud.story.lockdownRemaining / 5.5)
                            : Math.max(0.04, hud.story.stealthExposure)
                        })`,
                      }}
                    />
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[#EDE6F8] leading-snug mb-1.5">
                {hud.story.activeObjective}
              </p>
              <div className="space-y-0.5">
                {hud.story.checklist.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 text-[10px] ${
                      item.done ? 'text-[#B99AE1]/70 line-through' : 'text-[#EDE6F8]/90'
                    }`}
                  >
                    <span className="flex items-center gap-1 truncate">
                      <Check
                        className={`w-3 h-3 shrink-0 ${
                          item.done ? 'text-[#C9A84C]' : 'text-[#4A2C8A]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.detail && (
                      <span className="font-mono-num text-[9px] text-[#B99AE1] shrink-0">
                        {item.detail}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top-right: Zone/Shards OR Endless Metrics + Buttons */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          {isStory && hud.story ? (
            <div className="hidden md:flex items-center gap-2.5 text-xs text-[#EDE6F8] mr-1">
              <span className="text-[#C9A84C] font-medium">{hud.story.locationName}</span>
              <span className="text-[#4A2C8A]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-num text-[#EDE6F8] font-semibold">
                {hud.story.facetShards} Keping Cahaya
              </span>
            </div>
          ) : (
            <>
              <div className="hidden md:flex items-center gap-2.5 text-xs text-[#EDE6F8] mr-1">
                <span className="text-[#C9A84C] font-medium">{hud.biomeLabel}</span>
                <span className="text-[#4A2C8A]" aria-hidden="true">
                  ·
                </span>
                <span>{hud.zoneName}</span>
                <span className="text-[#4A2C8A]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#B99AE1]">{hud.weatherLabel}</span>
                <span className="text-[#4A2C8A]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-num text-[#F5F0FC] font-semibold">
                  {hud.distanceMeters} m
                </span>
                <span className="text-[#4A2C8A]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-num text-[#f0abfc] font-semibold">
                  {hud.enemiesDefeated} KO
                </span>
                <span className="text-[#4A2C8A]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-num text-[#C9A84C] font-semibold">
                  {hud.feathersCollected} Bulu Emas
                </span>
              </div>

              <div className="flex md:hidden items-center gap-2 text-xs font-mono-num font-semibold mr-1">
                <span className="text-[#F5F0FC]">{hud.distanceMeters}m</span>
                <span className="text-[#f0abfc]">{hud.enemiesDefeated}KO</span>
                <span className="text-[#C9A84C]">{hud.feathersCollected}B</span>
              </div>
            </>
          )}

          {isStory && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMemoryWall();
              }}
              aria-label="Buka Peta & Dinding Sejarah"
              title="Peta & Dinding Sejarah"
              className="min-h-[40px] px-2.5 flex items-center gap-1.5 bg-[#0F0A1E]/90 hover:bg-[#2D1B69] text-[#EDE6F8] border border-[#845CBC] font-pixel text-[10px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#C9A84C]" />
              <span className="hidden sm:inline">Peta &amp; Sejarah</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            title={hud.muted ? 'Unmute (M)' : 'Mute (M)'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[#0F0A1E]/90 hover:bg-[#2D1B69] text-[#EDE6F8] border border-[#4A2C8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
          >
            {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause game"
            title="Pause (Esc)"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-[#0F0A1E]/90 hover:bg-[#2D1B69] text-[#EDE6F8] border border-[#4A2C8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Bar (hidden when DialogBox is visible to avoid overlap) */}
      {!dialogActive && (
        <div className="flex items-end justify-between">
          <div className="hidden [@media(pointer:coarse)]:flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              aria-label="Move Left"
              onPointerDown={() => onVirtualInput({ left: true })}
              onPointerUp={() => onVirtualInput({ left: false })}
              onPointerCancel={() => onVirtualInput({ left: false })}
              onPointerLeave={() => onVirtualInput({ left: false })}
              className="w-12 h-12 bg-[#0F0A1E]/85 border border-[#4A2C8A] text-[#EDE6F8] font-pixel text-base active:bg-[#4A2C8A]"
            >
              &lt;
            </button>
            <button
              type="button"
              aria-label="Crouch"
              onPointerDown={() => onVirtualInput({ down: true })}
              onPointerUp={() => onVirtualInput({ down: false })}
              onPointerCancel={() => onVirtualInput({ down: false })}
              onPointerLeave={() => onVirtualInput({ down: false })}
              className="w-12 h-12 bg-[#0F0A1E]/85 border border-[#4A2C8A] text-[#C9A84C] font-pixel text-xs active:bg-[#4A2C8A]"
            >
              Duck
            </button>
            <button
              type="button"
              aria-label="Move Right"
              onPointerDown={() => onVirtualInput({ right: true })}
              onPointerUp={() => onVirtualInput({ right: false })}
              onPointerCancel={() => onVirtualInput({ right: false })}
              onPointerLeave={() => onVirtualInput({ right: false })}
              className="w-12 h-12 bg-[#0F0A1E]/85 border border-[#4A2C8A] text-[#EDE6F8] font-pixel text-base active:bg-[#4A2C8A]"
            >
              &gt;
            </button>
          </div>

          <p className="hidden sm:block mx-auto text-[11px] text-[#EDE6F8]/80 tracking-wide">
            {isStory
              ? 'A/D: Jalan · Space: Lompat/Terbang · Shift: Lari Cepat · Q / Klik Kanan: Ganti Senjata · F / Klik Kiri: Serang · E: Interaksi'
              : 'F / Klik Kiri: Serang · Q / Klik Kanan: Ganti Pedang/Lempar · Shift: Lari Cepat · Space: Lompat/Terbang · S: Menunduk'}
          </p>

          <div className="hidden [@media(pointer:coarse)]:flex items-center gap-2 pointer-events-auto">
            {isStory && hud.story?.nearbyPrompt && (
              <button
                type="button"
                aria-label="Interact"
                onPointerDown={onInteract}
                className="min-w-[46px] h-12 px-2 bg-[#2D1B69]/90 border border-[#C9A84C] text-[#C9A84C] font-pixel text-[11px] active:bg-[#4A2C8A] whitespace-nowrap"
              >
                [E]
              </button>
            )}
            <button
              type="button"
              aria-label="Switch Weapon Mode"
              onPointerDown={onSwitchWeapon}
              className="min-w-[44px] h-12 px-2 bg-[#2D1B69]/85 border border-[#845CBC] text-[#EDE6F8] font-pixel text-[11px] active:bg-[#4A2C8A] whitespace-nowrap"
            >
              {hud.weaponMode === 'sword' ? 'Swd' : 'Orb'}
            </button>
            <button
              type="button"
              aria-label="Attack"
              onPointerDown={() => onSetAttackHeld(true)}
              onPointerUp={() => onSetAttackHeld(false)}
              onPointerCancel={() => onSetAttackHeld(false)}
              onPointerLeave={() => onSetAttackHeld(false)}
              className="min-w-[48px] h-12 px-2.5 bg-[#6B3FA0]/90 border border-[#EDE6F8] text-white font-pixel text-xs active:bg-[#845CBC] whitespace-nowrap"
            >
              Hit
            </button>
            <button
              type="button"
              aria-label="Dash"
              onPointerDown={() => onVirtualInput({ dashJustPressed: true })}
              className="w-12 h-12 bg-[#2D1B69]/85 border border-[#845CBC] text-[#EDE6F8] font-pixel text-xs active:bg-[#4A2C8A]"
            >
              Dash
            </button>
            <button
              type="button"
              aria-label="Jump and Glide"
              onPointerDown={() => onVirtualInput({ jumpHeld: true, jumpJustPressed: true })}
              onPointerUp={() => onVirtualInput({ jumpHeld: false })}
              onPointerCancel={() => onVirtualInput({ jumpHeld: false })}
              onPointerLeave={() => onVirtualInput({ jumpHeld: false })}
              className="w-14 h-12 bg-[#6B3FA0]/90 border border-[#EDE6F8] text-white font-pixel text-xs active:bg-[#845CBC]"
            >
              Jump
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
