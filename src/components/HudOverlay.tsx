import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Pause,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ReactNode, useEffect, useRef, useState } from 'react';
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

export interface VirtualInputPatch {
  left?: boolean;
  right?: boolean;
  down?: boolean;
  jumpHeld?: boolean;
  jumpJustPressed?: boolean;
  dashJustPressed?: boolean;
}

interface TouchHoldButtonProps {
  ariaLabel: string;
  className: string;
  children: ReactNode;
  onPressChange?: (pressed: boolean) => void;
  onTap?: () => void;
  disabled?: boolean;
}

function TouchHoldButton({
  ariaLabel,
  className,
  children,
  onPressChange,
  onTap,
  disabled = false,
}: TouchHoldButtonProps) {
  const activePointersRef = useRef<Set<number>>(new Set());
  const onPressChangeRef = useRef(onPressChange);
  const [pressed, setPressed] = useState(false);

  onPressChangeRef.current = onPressChange;

  // Release held state only if disabled changes to true or on component unmount
  useEffect(() => {
    if (disabled && activePointersRef.current.size > 0) {
      activePointersRef.current.clear();
      setPressed(false);
      onPressChangeRef.current?.(false);
    }
  }, [disabled]);

  useEffect(() => {
    const pointers = activePointersRef.current;
    return () => {
      if (pointers.size > 0) {
        pointers.clear();
        onPressChangeRef.current?.(false);
      }
    };
  }, []);

  const releasePointer = (pointerId: number) => {
    if (!activePointersRef.current.has(pointerId)) return;
    activePointersRef.current.delete(pointerId);
    if (activePointersRef.current.size === 0) {
      setPressed(false);
      onPressChangeRef.current?.(false);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={onPressChange ? pressed : undefined}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (disabled) return;
        e.preventDefault();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore environments without pointer capture
        }
        const wasEmpty = activePointersRef.current.size === 0;
        activePointersRef.current.add(e.pointerId);
        if (wasEmpty) {
          setPressed(true);
          onPressChangeRef.current?.(true);
          onTap?.();
        }
      }}
      onPointerUp={(e) => releasePointer(e.pointerId)}
      onPointerCancel={(e) => releasePointer(e.pointerId)}
      onLostPointerCapture={(e) => releasePointer(e.pointerId)}
      className={`touch-pad-btn transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] ${
        pressed ? 'scale-95 brightness-125' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
}

interface HudOverlayProps {
  hud: HudSnapshot;
  layoutMode: 'portrait-deck' | 'overlay';
  showTouchControls: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenMemoryWall: () => void;
  onInteract: () => void;
  onVirtualInput: (patch: VirtualInputPatch) => void;
  onSwitchWeapon: () => void;
  onSetAttackHeld: (held: boolean) => void;
}

export function HudTopBar({
  hud,
  compact,
  missionOpen,
  onToggleMission,
  onToggleMute,
  onPause,
  onOpenMemoryWall,
}: {
  hud: HudSnapshot;
  compact: boolean;
  missionOpen: boolean;
  onToggleMission: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenMemoryWall: () => void;
}) {
  const isStory = hud.mode === 'story' && hud.story;
  const dialogActive = Boolean(hud.story?.activeDialog || hud.story?.memoryWallOpen);

  return (
    <header className="w-full bg-[#140D26]/95 border-b border-[#4A2C8A] px-2.5 py-1.5 sm:px-4 sm:py-2 flex flex-col gap-1 z-20 shrink-0">
      {/* Row 1: Hearts, Core Meters & Action Buttons */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* 5 Pixel Hearts */}
          <div
            className="flex items-center gap-0.5 sm:gap-1 shrink-0"
            aria-label={`Nyawa: ${hud.hearts} dari ${hud.maxHearts}`}
          >
            {Array.from({ length: hud.maxHearts }).map((_, i) => (
              <svg
                key={i}
                viewBox="0 0 12 12"
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                  i < hud.hearts ? 'text-[#f43f5e]' : 'text-[#2D1B69]'
                }`}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M2 2h3v1h2V2h3v1h1v3h-1v2H8v1H7v1H5V9H4V8H2V6H1V3h1V2z" />
              </svg>
            ))}
          </div>

          {/* Crystal Energy Mini Bar */}
          <div
            className="flex items-center gap-1 shrink-0"
            aria-label={`Energi Kristal ${Math.round(hud.crystalEnergy)}%`}
          >
            <svg
              viewBox="0 0 16 16"
              className={`w-3.5 h-3.5 ${
                hud.crystalOverheated
                  ? 'text-[#fb7185] animate-pulse motion-reduce:animate-none'
                  : 'text-[#e879f9]'
              }`}
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 1l4 5-4 9-4-9 4-5z" />
            </svg>
            <div className="w-9 sm:w-12 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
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

          {/* Dash Ready Mini Bar (visible >= 350px) */}
          <div
            className="hidden min-[350px]:flex items-center gap-1 shrink-0"
            aria-label={hud.dashReady ? 'Lari cepat siap' : 'Lari cepat mengisi'}
          >
            <Zap
              className={`w-3 h-3 ${hud.dashReady ? 'text-[#B99AE1]' : 'text-[#4A2C8A]'}`}
              aria-hidden="true"
            />
            <div className="w-7 sm:w-9 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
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
        </div>

        {/* Right Action Buttons (44px touch height) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isStory && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMemoryWall();
              }}
              aria-label="Buka Peta dan Dinding Sejarah"
              className="min-h-[44px] min-w-[42px] min-[360px]:min-w-[44px] px-2 flex items-center justify-center gap-1.5 bg-[#0F0A1E] hover:bg-[#2D1B69] active:bg-[#4A2C8A] text-[#EDE6F8] border border-[#845CBC] font-pixel text-[10px] cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
            >
              <BookOpen className="w-4 h-4 text-[#C9A84C] shrink-0" aria-hidden="true" />
              {!compact && <span>Peta</span>}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={hud.muted ? 'Nyalakan suara' : 'Matikan suara'}
            className="min-h-[44px] min-w-[42px] min-[360px]:min-w-[44px] flex items-center justify-center bg-[#0F0A1E] hover:bg-[#2D1B69] active:bg-[#4A2C8A] text-[#EDE6F8] border border-[#4A2C8A] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
          >
            {hud.muted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Jeda permainan"
            className="min-h-[44px] min-w-[42px] min-[360px]:min-w-[44px] flex items-center justify-center bg-[#0F0A1E] hover:bg-[#2D1B69] active:bg-[#4A2C8A] text-[#EDE6F8] border border-[#4A2C8A] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Row 2: Status Strip (Location/Stats + Collapsible Story Checklist Trigger) */}
      <div className="flex items-center justify-between gap-2 text-[11px] leading-tight">
        {isStory && hud.story ? (
          <>
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="font-pixel text-[10px] text-[#C9A84C] shrink-0">
                {hud.story.location === 'HUB_01' ? 'AULA' : hud.story.location}
              </span>
              <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
              <span className="font-mono-num text-[#EDE6F8] font-semibold shrink-0">
                {hud.story.facetShards} Keping
              </span>
              <span className="text-[#4A2C8A] hidden min-[380px]:inline" aria-hidden="true">·</span>
              <span className="hidden min-[380px]:inline text-[#EDE6F8]/85 truncate">
                {hud.story.activeObjective}
              </span>
            </div>

            {!dialogActive && (
              <button
                type="button"
                onClick={onToggleMission}
                aria-expanded={missionOpen}
                aria-label="Lihat daftar misi"
                className="min-h-[36px] min-w-[44px] px-2.5 bg-[#2D1B69]/90 hover:bg-[#4A2C8A] border border-[#845CBC] text-[#EDE6F8] font-pixel text-[9px] flex items-center justify-center gap-1 shrink-0 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
              >
                <span>Misi</span>
                {missionOpen ? (
                  <ChevronUp className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                )}
              </button>
            )}
          </>
        ) : (
          <div className="flex items-center justify-between w-full gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[#C9A84C] font-medium truncate">{hud.biomeLabel}</span>
              <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
              <span className="text-[#B99AE1] truncate">{hud.weatherLabel}</span>
            </div>
            <div className="flex items-center gap-2 font-mono-num font-semibold shrink-0">
              <span className="text-[#F5F0FC]">{hud.distanceMeters} m</span>
              <span className="text-[#f0abfc]">{hud.enemiesDefeated} KO</span>
              <span className="text-[#C9A84C]">{hud.feathersCollected} Bulu</span>
            </div>
          </div>
        )}
      </div>

      {/* Stealth / Lockdown alert bar when room has scan beams */}
      {isStory && hud.story && (hud.story.hasScanBeamsInRoom || hud.story.lockdownRemaining > 0) && (
        <div className="flex items-center gap-2 pt-0.5">
          <span
            className={`font-pixel text-[9px] shrink-0 ${
              hud.story.lockdownRemaining > 0
                ? 'text-[#fb7185] animate-pulse motion-reduce:animate-none'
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
    </header>
  );
}

export function MobileControllerDeck({
  hud,
  compact,
  showTouchControls = true,
  onInteract,
  onVirtualInput,
  onSwitchWeapon,
  onSetAttackHeld,
}: {
  hud: HudSnapshot;
  compact: boolean;
  showTouchControls?: boolean;
  onInteract: () => void;
  onVirtualInput: (patch: VirtualInputPatch) => void;
  onSwitchWeapon: () => void;
  onSetAttackHeld: (held: boolean) => void;
}) {
  const isStory = hud.mode === 'story' && hud.story;
  const nearby = isStory ? hud.story?.nearbyPrompt : null;

  // Compact overlay deck (for landscape touch screens)
  if (compact) {
    return (
      <section
        aria-label="Kontrol Sentuh Permainan"
        className="w-full flex items-end justify-between gap-2 pointer-events-none"
      >
        {/* Left Thumb Zone: Movement Pad */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <TouchHoldButton
            ariaLabel="Jalan ke kiri"
            onPressChange={(pressed) => onVirtualInput({ left: pressed })}
            className="w-11 h-11 bg-[#0F0A1E]/85 border-2 border-[#4A2C8A] text-[#EDE6F8] flex items-center justify-center shadow-[0_3px_0_#0F0A1E]"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </TouchHoldButton>

          <TouchHoldButton
            ariaLabel="Menunduk"
            onPressChange={(pressed) => onVirtualInput({ down: pressed })}
            className="w-11 h-11 bg-[#0F0A1E]/85 border-2 border-[#4A2C8A] text-[#C9A84C] flex items-center justify-center shadow-[0_3px_0_#0F0A1E]"
          >
            <ArrowDown className="w-5 h-5" aria-hidden="true" />
          </TouchHoldButton>

          <TouchHoldButton
            ariaLabel="Jalan ke kanan"
            onPressChange={(pressed) => onVirtualInput({ right: pressed })}
            className="w-11 h-11 bg-[#0F0A1E]/85 border-2 border-[#4A2C8A] text-[#EDE6F8] flex items-center justify-center shadow-[0_3px_0_#0F0A1E]"
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </TouchHoldButton>
        </div>

        {/* Center Contextual Interact Prompt on Landscape Touch */}
        {nearby && (
          <div className="pointer-events-auto mb-0.5 max-w-[220px]">
            <button
              type="button"
              onClick={onInteract}
              className="min-h-[44px] px-3 py-1.5 bg-[#0F0A1E]/92 border-2 border-[#C9A84C] text-[#EDE6F8] font-pixel text-[10px] tracking-wide shadow-lg cursor-pointer flex items-center gap-1.5 truncate focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
            >
              <span className="text-[#C9A84C] shrink-0">Cek:</span>
              <span className="truncate">{nearby.label}</span>
            </button>
          </div>
        )}

        {/* Right Thumb Zone: 2-Row Ergonomic Action Cluster */}
        <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-1.5">
            {isStory && (
              <TouchHoldButton
                ariaLabel={nearby ? `Interaksi: ${nearby.label}` : 'Interaksi'}
                onTap={onInteract}
                className={`min-w-[44px] min-h-[44px] px-2.5 border flex items-center justify-center font-pixel text-[9px] whitespace-nowrap ${
                  nearby
                    ? 'bg-[#2D1B69] border-[#C9A84C] text-[#C9A84C] shadow-[0_0_10px_rgba(201,168,76,0.3)]'
                    : 'bg-[#140D26]/85 border-[#4A2C8A] text-[#B99AE1]/70'
                }`}
              >
                <span>Cek</span>
              </TouchHoldButton>
            )}

            <TouchHoldButton
              ariaLabel={`Ganti senjata, saat ini ${
                hud.weaponMode === 'sword' ? 'Pedang' : 'Kristal'
              }`}
              onTap={onSwitchWeapon}
              className="min-w-[44px] min-h-[44px] px-2.5 bg-[#2D1B69]/85 border border-[#845CBC] text-[#EDE6F8] flex items-center justify-center gap-1 font-pixel text-[9px] whitespace-nowrap"
            >
              {hud.weaponMode === 'sword' ? (
                <Swords className="w-3.5 h-3.5 text-[#e879f9] shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {hud.weaponMode === 'sword' ? 'Pedang' : 'Kristal'}
              </span>
            </TouchHoldButton>

            <TouchHoldButton
              ariaLabel="Lari Cepat"
              onTap={() => onVirtualInput({ dashJustPressed: true })}
              className={`min-w-[44px] min-h-[44px] px-2.5 bg-[#2D1B69]/85 border ${
                hud.dashReady ? 'border-[#B99AE1] text-[#EDE6F8]' : 'border-[#4A2C8A] text-[#B99AE1]/60'
              } flex items-center justify-center font-pixel text-[9px] whitespace-nowrap`}
            >
              <span>Lari</span>
            </TouchHoldButton>
          </div>

          <div className="flex items-center gap-1.5">
            <TouchHoldButton
              ariaLabel="Serang"
              onPressChange={onSetAttackHeld}
              className="min-w-[58px] min-h-[44px] h-11 px-3 bg-[#4A2C8A] border-2 border-[#e879f9] text-[#F5F0FC] font-pixel text-[10px] flex items-center justify-center shadow-[0_3px_0_#0F0A1E] whitespace-nowrap"
            >
              Serang
            </TouchHoldButton>

            <TouchHoldButton
              ariaLabel="Lompat dan Terbang"
              onPressChange={(pressed) =>
                onVirtualInput(
                  pressed ? { jumpHeld: true, jumpJustPressed: true } : { jumpHeld: false }
                )
              }
              className="min-w-[66px] min-h-[44px] h-11 px-3 bg-[#6B3FA0] border-2 border-[#EDE6F8] text-white font-pixel text-[10px] flex items-center justify-center shadow-[0_3px_0_#0F0A1E] whitespace-nowrap"
            >
              <span>{hud.grounded ? 'Lompat' : hud.gliding ? 'Terbang' : 'Sayap'}</span>
            </TouchHoldButton>
          </div>
        </div>
      </section>
    );
  }

  // Full Handheld Portrait Deck below the 16:9 Canvas
  return (
    <section
      aria-label={showTouchControls ? 'Dek Informasi dan Kontrol Sentuh' : 'Dek Informasi Permainan'}
      className="w-full flex-1 min-h-0 bg-gradient-to-b from-[#140D26] via-[#110B21] to-[#0F0A1E] flex flex-col justify-between select-none"
    >
      {/* Upper Deck Context Strip: Live Objective / Interact Prompt / Stance */}
      <div className="px-3 pt-2.5 pb-1.5 flex flex-col gap-2">
        {isStory && hud.story ? (
          nearby ? (
            <button
              type="button"
              onClick={onInteract}
              className="w-full min-h-[44px] px-3 py-2 bg-[#2D1B69]/90 hover:bg-[#4A2C8A] active:bg-[#4A2C8A] border border-[#C9A84C] text-[#EDE6F8] flex items-center justify-between gap-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#C9A84C] shrink-0" aria-hidden="true" />
                <span className="text-xs font-medium truncate">{nearby.label}</span>
              </span>
              <span className="font-pixel text-[10px] text-[#C9A84C] shrink-0 whitespace-nowrap">
                Tap Cek
              </span>
            </button>
          ) : (
            <div className="bg-[#1A1230]/85 border border-[#2D1B69] px-3 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-pixel text-[#C9A84C] truncate">
                  {hud.story.locationName}
                </div>
                <p className="text-xs text-[#EDE6F8]/90 truncate mt-0.5">
                  {hud.story.activeObjective}
                </p>
              </div>
              <div className="flex flex-col items-end shrink-0 text-[10px] font-mono-num">
                <span className={hud.weaponMode === 'sword' ? 'text-[#e879f9]' : 'text-[#C9A84C]'}>
                  {hud.weaponMode === 'sword' ? 'Pedang' : 'Kristal'}
                </span>
                <span className="text-[#B99AE1]">
                  {hud.comboStep > 0
                    ? `Jurus ${hud.comboStep}/5`
                    : hud.crystalTimer > 0
                      ? `Bulan ${hud.crystalTimer.toFixed(1)}d`
                      : ACTION_LABELS[hud.action]}
                </span>
              </div>
            </div>
          )
        ) : (
          <div className="bg-[#1A1230]/85 border border-[#2D1B69] px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-pixel text-[#C9A84C] truncate">
                {hud.zoneName}
              </div>
              <p className="text-xs text-[#B99AE1] font-mono-num truncate mt-0.5">
                Rekor: {hud.bestDistanceMeters} m · Angin {hud.windStrength}
              </p>
            </div>
            <div className="flex flex-col items-end shrink-0 text-[10px] font-mono-num">
              <span className={hud.weaponMode === 'sword' ? 'text-[#e879f9]' : 'text-[#C9A84C]'}>
                {hud.weaponMode === 'sword' ? 'Pedang' : 'Kristal'}
              </span>
              <span className="text-[#B99AE1]">
                {hud.comboStep > 0
                  ? `Jurus ${hud.comboStep}/5`
                  : hud.crystalTimer > 0
                    ? `Bulan ${hud.crystalTimer.toFixed(1)}d`
                    : ACTION_LABELS[hud.action]}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Natural Thumb Zone */}
      {showTouchControls ? (
        <div className="w-full px-2 min-[360px]:px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 border-t border-[#2D1B69]/70 flex items-end justify-between gap-2">
          {/* Left Thumb Zone: Movement Pad */}
          <div className="flex items-center gap-1 min-[360px]:gap-1.5 pointer-events-auto">
            <TouchHoldButton
              ariaLabel="Jalan ke kiri"
              onPressChange={(pressed) => onVirtualInput({ left: pressed })}
              className="w-11 min-[360px]:w-12 min-[414px]:w-14 h-12 min-[360px]:h-14 bg-[#1A1230] border-2 border-[#4A2C8A] text-[#EDE6F8] flex items-center justify-center shadow-[0_3px_0_#0F0A1E]"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </TouchHoldButton>

            <TouchHoldButton
              ariaLabel="Menunduk"
              onPressChange={(pressed) => onVirtualInput({ down: pressed })}
              className="w-11 min-[360px]:w-12 min-[414px]:w-14 h-12 min-[360px]:h-14 bg-[#1A1230] border-2 border-[#4A2C8A] text-[#C9A84C] flex flex-col items-center justify-center shadow-[0_3px_0_#0F0A1E]"
            >
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
              <span className="font-pixel text-[8px] mt-0.5 leading-none">Tunduk</span>
            </TouchHoldButton>

            <TouchHoldButton
              ariaLabel="Jalan ke kanan"
              onPressChange={(pressed) => onVirtualInput({ right: pressed })}
              className="w-11 min-[360px]:w-12 min-[414px]:w-14 h-12 min-[360px]:h-14 bg-[#1A1230] border-2 border-[#4A2C8A] text-[#EDE6F8] flex items-center justify-center shadow-[0_3px_0_#0F0A1E]"
            >
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </TouchHoldButton>
          </div>

          {/* Right Thumb Zone: 2-Row Ergonomic Action Cluster */}
          <div className="flex flex-col items-end gap-1.5 min-[360px]:gap-2 pointer-events-auto">
            {/* Top Utility Row: Interact (Story) + Weapon Switch + Dash */}
            <div className="flex items-center gap-1 min-[360px]:gap-1.5">
              {isStory && (
                <TouchHoldButton
                  ariaLabel={nearby ? `Interaksi: ${nearby.label}` : 'Interaksi'}
                  onTap={onInteract}
                  className={`min-w-[44px] min-h-[44px] px-2 min-[360px]:px-2.5 border flex items-center justify-center font-pixel text-[9px] whitespace-nowrap ${
                    nearby
                      ? 'bg-[#2D1B69] border-[#C9A84C] text-[#C9A84C] shadow-[0_0_10px_rgba(201,168,76,0.3)]'
                      : 'bg-[#140D26]/85 border-[#4A2C8A] text-[#B99AE1]/65'
                  }`}
                >
                  <span>Cek</span>
                </TouchHoldButton>
              )}

              <TouchHoldButton
                ariaLabel={`Ganti senjata, saat ini ${
                  hud.weaponMode === 'sword' ? 'Pedang' : 'Kristal'
                }`}
                onTap={onSwitchWeapon}
                className="min-w-[44px] min-[360px]:min-w-[52px] min-h-[44px] px-2 min-[360px]:px-2.5 bg-[#2D1B69] border border-[#845CBC] text-[#EDE6F8] flex items-center justify-center gap-1 font-pixel text-[9px] whitespace-nowrap"
              >
                {hud.weaponMode === 'sword' ? (
                  <Swords className="w-3.5 h-3.5 text-[#e879f9] shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" aria-hidden="true" />
                )}
                <span className="hidden min-[380px]:inline">
                  {hud.weaponMode === 'sword' ? 'Pedang' : 'Kristal'}
                </span>
              </TouchHoldButton>

              <TouchHoldButton
                ariaLabel="Lari Cepat"
                onTap={() => onVirtualInput({ dashJustPressed: true })}
                className={`min-w-[44px] min-[360px]:min-w-[50px] min-h-[44px] px-2 min-[360px]:px-2.5 bg-[#2D1B69] border ${
                  hud.dashReady ? 'border-[#B99AE1] text-[#EDE6F8]' : 'border-[#4A2C8A] text-[#B99AE1]/60'
                } flex items-center justify-center font-pixel text-[9px] whitespace-nowrap`}
              >
                <span>Lari</span>
              </TouchHoldButton>
            </div>

            {/* Bottom Primary Row: Attack + Jump/Glide */}
            <div className="flex items-center gap-1.5">
              <TouchHoldButton
                ariaLabel="Serang"
                onPressChange={onSetAttackHeld}
                className="min-w-[58px] min-[360px]:min-w-[68px] min-[414px]:min-w-[76px] min-h-[48px] h-12 min-[360px]:h-14 px-2 min-[360px]:px-3.5 bg-[#4A2C8A] border-2 border-[#e879f9] text-[#F5F0FC] font-pixel text-[10px] min-[360px]:text-[11px] flex items-center justify-center shadow-[0_3px_0_#0F0A1E] whitespace-nowrap"
              >
                Serang
              </TouchHoldButton>

              <TouchHoldButton
                ariaLabel="Lompat dan Terbang"
                onPressChange={(pressed) =>
                  onVirtualInput(
                    pressed ? { jumpHeld: true, jumpJustPressed: true } : { jumpHeld: false }
                  )
                }
                className="min-w-[64px] min-[360px]:min-w-[76px] min-[414px]:min-w-[84px] min-h-[48px] h-12 min-[360px]:h-14 px-2 min-[360px]:px-3.5 bg-[#6B3FA0] border-2 border-[#EDE6F8] text-white font-pixel text-[10px] min-[360px]:text-[11px] flex items-center justify-center shadow-[0_3px_0_#0F0A1E] whitespace-nowrap"
              >
                <span>{hud.grounded ? 'Lompat' : hud.gliding ? 'Terbang' : 'Sayap'}</span>
              </TouchHoldButton>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-4 py-4 border-t border-[#2D1B69]/70 text-center">
          <p className="text-xs text-[#B99AE1] leading-relaxed">
            {isStory
              ? 'A/D: Jalan · Space: Lompat/Terbang · Shift: Lari Cepat · Q / Klik Kanan: Ganti Senjata · F / Klik Kiri: Serang · E: Interaksi'
              : 'F / Klik Kiri: Serang · Q / Klik Kanan: Ganti Pedang/Lempar · Shift: Lari Cepat · Space: Lompat/Terbang · S: Menunduk'}
          </p>
        </div>
      )}
    </section>
  );
}

export function HudOverlay({
  hud,
  layoutMode,
  showTouchControls,
  onToggleMute,
  onPause,
  onOpenMemoryWall,
  onInteract,
  onVirtualInput,
  onSwitchWeapon,
  onSetAttackHeld,
}: HudOverlayProps) {
  const [missionChecklistOpen, setMissionChecklistOpen] = useState(false);
  const [desktopMissionExpanded, setDesktopMissionExpanded] = useState(true);
  const isStory = hud.mode === 'story' && hud.story;
  const dialogActive = Boolean(hud.story?.activeDialog || hud.story?.memoryWallOpen);

  // In portrait-deck mode, HudTopBar and MobileControllerDeck sit outside the canvas in App.tsx.
  if (layoutMode === 'portrait-deck') {
    return null;
  }

  // Landscape Mobile / Tablet / Desktop Overlay Mode
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2 sm:p-3.5">
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-left: Hearts, Abilities, Weapon Mode & Story Tracker */}
        <div className="flex flex-col gap-1.5 text-xs text-[#EDE6F8] min-w-0">
          <div className="bg-[#0F0A1E]/78 border border-[#4A2C8A]/75 px-2.5 py-1.5 backdrop-blur-[2px] flex flex-col gap-1">
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              {/* 5 Pixel Hearts */}
              <div
                className="flex items-center gap-1"
                aria-label={`Nyawa: ${hud.hearts} dari ${hud.maxHearts}`}
              >
                {Array.from({ length: hud.maxHearts }).map((_, i) => (
                  <svg
                    key={i}
                    viewBox="0 0 12 12"
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                      i < hud.hearts ? 'text-[#f43f5e]' : 'text-[#2D1B69]'
                    }`}
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M2 2h3v1h2V2h3v1h1v3h-1v2H8v1H7v1H5V9H4V8H2V6H1V3h1V2z" />
                  </svg>
                ))}
              </div>

              <span className="text-[#845CBC]" aria-hidden="true">·</span>

              {/* Double Jump */}
              <div className="flex items-center gap-1.5">
                <svg
                  viewBox="0 0 16 16"
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    hud.airJumpsLeft > 0 ? 'text-[#C9A84C]' : 'text-[#4A2C8A]'
                  }`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M11 2h2v3l-2 2v3l-2 2H6l-2 2H3v-1l2-2V8l2-2h3l1-1V2z" />
                </svg>
                <span className="font-pixel text-[10px] sm:text-[11px] tracking-wide whitespace-nowrap">
                  <span className="hidden lg:inline">Lompat 2x </span>
                  {hud.airJumpsLeft > 0 ? 'Siap' : 'Habis'}
                </span>
              </div>

              <span className="text-[#845CBC]" aria-hidden="true">·</span>

              {/* Dash */}
              <div className="flex items-center gap-1.5">
                <svg
                  viewBox="0 0 16 16"
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    hud.dashReady ? 'text-[#B99AE1]' : 'text-[#4A2C8A]'
                  }`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M9 1L3 9h4l-1 6 7-8H9l0-6z" />
                </svg>
                <span className="hidden lg:inline font-pixel text-[11px] tracking-wide whitespace-nowrap">
                  Lari Cepat
                </span>
                <div className="w-8 sm:w-10 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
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

              <span className="text-[#845CBC]" aria-hidden="true">·</span>

              {/* Crystal Resonance Energy */}
              <div className="flex items-center gap-1.5">
                <svg
                  viewBox="0 0 16 16"
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    hud.crystalOverheated
                      ? 'text-[#fb7185] animate-pulse motion-reduce:animate-none'
                      : 'text-[#e879f9]'
                  }`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 1l4 5-4 9-4-9 4-5z" />
                </svg>
                <span className="hidden lg:inline font-pixel text-[11px] tracking-wide whitespace-nowrap">
                  {hud.crystalOverheated ? 'Isi Ulang' : 'Kristal'}
                </span>
                <div className="w-10 sm:w-12 h-1.5 bg-[#0F0A1E] border border-[#4A2C8A]">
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

            {/* Stance & Weapon Mode (Desktop & spacious tablets, hidden on short landscape phones) */}
            <div className="hidden [@media(min-width:640px)_and_(min-height:520px)]:flex items-center gap-2 text-[11px] text-[#B99AE1] flex-wrap">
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
          </div>

          {/* Story Mode Mission Tracker: Collapsible on Desktop & Compact on Landscape */}
          {isStory && hud.story && !dialogActive && (
            <>
              <div className="hidden lg:block pointer-events-auto bg-[#0F0A1E]/84 border border-[#4A2C8A] px-2.5 py-2 max-w-[280px] backdrop-blur-[2px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setDesktopMissionExpanded((prev) => !prev);
                  }}
                  aria-expanded={desktopMissionExpanded}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
                >
                  <span className="text-[10px] font-pixel text-[#C9A84C] tracking-wide truncate">
                    {hud.story.location === 'HUB_01'
                      ? 'MISI AWAL · AULA CAHAYA'
                      : 'BAB 1 · MENARA PENJAGA'}
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {hud.story.pipCompanionActive && (
                      <span className="font-pixel text-[9px] text-[#fde68a]">Pip</span>
                    )}
                    {desktopMissionExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5 text-[#B99AE1]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-[#B99AE1]" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {(hud.story.hasScanBeamsInRoom || hud.story.lockdownRemaining > 0) && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`font-pixel text-[9px] shrink-0 ${
                        hud.story.lockdownRemaining > 0
                          ? 'text-[#fb7185] animate-pulse motion-reduce:animate-none'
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

                {desktopMissionExpanded && (
                  <div className="mt-1.5">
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
                              aria-hidden="true"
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

              {/* Compact Collapsible Story Control on <1024px Landscape */}
              <div className="lg:hidden pointer-events-auto max-w-[260px]">
                <button
                  type="button"
                  onClick={() => setMissionChecklistOpen((prev) => !prev)}
                  className="min-h-[36px] px-2.5 py-1 bg-[#0F0A1E]/88 border border-[#4A2C8A] text-[10px] text-[#EDE6F8] flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
                >
                  <span className="font-pixel text-[#C9A84C] shrink-0">Misi</span>
                  <span className="truncate">{hud.story.activeObjective}</span>
                  {missionChecklistOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {missionChecklistOpen && (
                  <div className="mt-1 bg-[#0F0A1E]/95 border border-[#845CBC] p-2 space-y-1 shadow-xl">
                    {hud.story.checklist.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-2 text-[10px] ${
                          item.done ? 'text-[#B99AE1]/70 line-through' : 'text-[#EDE6F8]'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.detail && (
                          <span className="font-mono-num text-[9px] text-[#B99AE1] shrink-0">
                            {item.detail}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Top-right: Zone/Shards OR Endless Metrics + Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto shrink-0">
          <div className="bg-[#0F0A1E]/78 border border-[#4A2C8A]/75 px-2.5 py-1.5 backdrop-blur-[2px] flex items-center gap-2 text-xs text-[#EDE6F8]">
            {isStory && hud.story ? (
              <>
                <span className="hidden md:inline text-[#C9A84C] font-medium">
                  {hud.story.locationName}
                </span>
                <span className="hidden md:inline text-[#4A2C8A]" aria-hidden="true">·</span>
                <span className="font-mono-num text-[#EDE6F8] font-semibold whitespace-nowrap">
                  {hud.story.facetShards} Keping
                </span>
              </>
            ) : (
              <>
                <div className="hidden md:flex items-center gap-2">
                  <span className="text-[#C9A84C] font-medium">{hud.biomeLabel}</span>
                  <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
                  <span>{hud.zoneName}</span>
                  <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
                  <span className="text-[#B99AE1]">{hud.weatherLabel}</span>
                  <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#F5F0FC] font-semibold">
                    {hud.distanceMeters} m
                  </span>
                  <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#f0abfc] font-semibold">
                    {hud.enemiesDefeated} KO
                  </span>
                  <span className="text-[#4A2C8A]" aria-hidden="true">·</span>
                  <span className="font-mono-num text-[#C9A84C] font-semibold">
                    {hud.feathersCollected} Bulu Emas
                  </span>
                </div>

                <div className="flex md:hidden items-center gap-2 text-xs font-mono-num font-semibold">
                  <span className="text-[#F5F0FC]">{hud.distanceMeters}m</span>
                  <span className="text-[#f0abfc]">{hud.enemiesDefeated}KO</span>
                  <span className="text-[#C9A84C]">{hud.feathersCollected}B</span>
                </div>
              </>
            )}
          </div>

          {isStory && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMemoryWall();
              }}
              aria-label="Buka Peta & Dinding Sejarah"
              title="Peta & Dinding Sejarah"
              className="min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1.5 bg-[#0F0A1E]/90 hover:bg-[#2D1B69] text-[#EDE6F8] border border-[#845CBC] font-pixel text-[10px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
            >
              <BookOpen className="w-4 h-4 text-[#C9A84C] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Peta &amp; Sejarah</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={hud.muted ? 'Nyalakan audio' : 'Matikan audio'}
            title={hud.muted ? 'Nyalakan audio (M)' : 'Matikan audio (M)'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#0F0A1E]/90 hover:bg-[#2D1B69] text-[#EDE6F8] border border-[#4A2C8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
          >
            {hud.muted ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Jeda permainan"
            title="Jeda (Esc)"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#0F0A1E]/90 hover:bg-[#2D1B69] text-[#EDE6F8] border border-[#4A2C8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom Bar (hidden when DialogBox / MemoryWall is open) */}
      {!dialogActive && (
        <div className="flex items-end justify-between gap-2">
          {showTouchControls ? (
            <MobileControllerDeck
              hud={hud}
              compact={true}
              showTouchControls={true}
              onInteract={onInteract}
              onVirtualInput={onVirtualInput}
              onSwitchWeapon={onSwitchWeapon}
              onSetAttackHeld={onSetAttackHeld}
            />
          ) : (
            <p className="hidden sm:block mx-auto bg-[#0F0A1E]/78 border border-[#4A2C8A]/65 px-3 py-1 text-[11px] text-[#EDE6F8]/90 tracking-wide backdrop-blur-[2px]">
              {isStory
                ? 'A/D: Jalan · Space: Lompat/Terbang · Shift: Lari Cepat · Q / Klik Kanan: Ganti Senjata · F / Klik Kiri: Serang · E: Interaksi'
                : 'F / Klik Kiri: Serang · Q / Klik Kanan: Ganti Pedang/Lempar · Shift: Lari Cepat · Space: Lompat/Terbang · S: Menunduk'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
