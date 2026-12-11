import { useEffect, useState } from 'react';
import { DialogChoice, DialogSession, SpeakerId } from '../game/storyTypes';

interface DialogBoxProps {
  session: DialogSession;
  onAdvance: () => void;
  onSelectChoice: (choiceId: DialogChoice['id']) => void;
}

function SpeakerPortrait({ speaker }: { speaker: SpeakerId }) {
  if (speaker === 'TIMO') {
    return (
      <svg viewBox="0 0 32 32" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect width="32" height="32" fill="#1A1230" />
        {/* Ear tufts */}
        <rect x="6" y="4" width="4" height="4" fill="#B99AE1" />
        <rect x="22" y="4" width="4" height="4" fill="#B99AE1" />
        {/* Head & Hood */}
        <rect x="7" y="7" width="18" height="14" fill="#EDE6F8" />
        <rect x="6" y="19" width="20" height="11" fill="#4A2C8A" />
        <rect x="8" y="20" width="16" height="3" fill="#C9A84C" />
        {/* Oversized Round Glasses */}
        <rect x="8" y="10" width="7" height="7" fill="#0F0A1E" />
        <rect x="17" y="10" width="7" height="7" fill="#0F0A1E" />
        <rect x="15" y="13" width="2" height="1" fill="#C9A84C" />
        <rect x="10" y="12" width="3" height="3" fill="#FEF08A" />
        <rect x="19" y="12" width="3" height="3" fill="#FEF08A" />
        {/* Beak */}
        <rect x="15" y="16" width="2" height="2" fill="#C9A84C" />
      </svg>
    );
  }

  if (speaker === 'PIP') {
    return (
      <svg viewBox="0 0 32 32" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect width="32" height="32" fill="#1A1230" />
        {/* Crystal Wings */}
        <rect x="2" y="12" width="5" height="7" fill="#845CBC" />
        <rect x="25" y="12" width="5" height="7" fill="#845CBC" />
        <rect x="3" y="14" width="3" height="3" fill="#EDE6F8" />
        <rect x="26" y="14" width="3" height="3" fill="#EDE6F8" />
        {/* Antenna */}
        <rect x="15" y="4" width="2" height="4" fill="#C9A84C" />
        <rect x="14" y="3" width="4" height="2" fill="#FDE68A" />
        {/* Chassis & Gold Bezel */}
        <rect x="8" y="8" width="16" height="16" fill="#2D1B69" />
        <rect x="9" y="9" width="14" height="14" fill="#4A2C8A" />
        <rect x="10" y="10" width="12" height="12" fill="#0F0A1E" />
        {/* Glowing Amethyst/Gold Optic Lens */}
        <rect x="11" y="11" width="10" height="10" fill="#C9A84C" />
        <rect x="12" y="12" width="8" height="8" fill="#1A1230" />
        <rect x="13" y="13" width="6" height="6" fill="#E879F9" />
        <rect x="14" y="14" width="3" height="3" fill="#FEF08A" />
        <rect x="17" y="17" width="2" height="2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (speaker === 'ANCHOR' || speaker === 'GATE' || speaker === 'MEMORY') {
    return (
      <svg viewBox="0 0 32 32" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <rect width="32" height="32" fill="#1A1230" />
        <rect x="14" y="4" width="4" height="24" fill="#6B3FA0" />
        <rect x="10" y="8" width="12" height="16" fill="#845CBC" />
        <rect x="12" y="11" width="8" height="10" fill="#EDE6F8" />
        <rect x="14" y="14" width="4" height="4" fill="#C9A84C" />
      </svg>
    );
  }

  // TARA Portrait (White-lavender hair, purple eyes, gold Choice Stone pin)
  return (
    <svg viewBox="0 0 32 32" className="w-11 h-11 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
      <rect width="32" height="32" fill="#1A1230" />
      {/* Hair back */}
      <rect x="7" y="5" width="18" height="18" fill="#B99AE1" />
      <rect x="8" y="6" width="16" height="14" fill="#EDE6F8" />
      {/* Face */}
      <rect x="10" y="11" width="12" height="10" fill="#FDE8DC" />
      {/* Fringe */}
      <rect x="9" y="7" width="14" height="5" fill="#EDE6F8" />
      {/* Purple Eyes */}
      <rect x="11" y="14" width="3" height="3" fill="#2D1B69" />
      <rect x="18" y="14" width="3" height="3" fill="#2D1B69" />
      <rect x="12" y="14" width="1" height="1" fill="#F5F0FC" />
      <rect x="19" y="14" width="1" height="1" fill="#F5F0FC" />
      {/* Blazer & Choice Stone pin */}
      <rect x="8" y="21" width="16" height="11" fill="#2D1B69" />
      <rect x="13" y="21" width="6" height="5" fill="#EDE6F8" />
      <rect x="15" y="23" width="2" height="3" fill="#C9A84C" />
    </svg>
  );
}

export function DialogBox({ session, onAdvance, onSelectChoice }: DialogBoxProps) {
  const line = session.lines[session.lineIndex];
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    if (!line) return;
    const total = line.text.length;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setVisibleChars(total);
      return;
    }

    setVisibleChars(0);
    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= total) {
          window.clearInterval(timer);
          return total;
        }
        return prev + 4;
      });
    }, 14);
    return () => window.clearInterval(timer);
  }, [session.id, session.lineIndex, line]);

  if (!line) return null;

  const isTyping = visibleChars < line.text.length;
  const displayedText = isTyping ? line.text.slice(0, visibleChars) : line.text;
  const hasChoices = Boolean(line.choices && line.choices.length > 0);

  const handlePrimaryInteract = () => {
    if (isTyping) {
      setVisibleChars(line.text.length);
      return;
    }
    if (!hasChoices) {
      onAdvance();
    }
  };

  return (
    <div className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-6 sm:bottom-4 z-30 pointer-events-auto flex justify-center safe-area-p">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Dialog dengan ${line.speakerName}`}
        className="w-full max-w-2xl bg-[#0F0A1E]/98 border-2 border-[#845CBC] shadow-[0_8px_0_rgba(15,10,30,0.92)] p-3 sm:p-4 max-h-[72dvh] sm:max-h-[65dvh] overflow-y-auto"
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div className="border-2 border-[#4A2C8A] bg-[#1A1230] p-0.5 shrink-0">
            <SpeakerPortrait speaker={line.speaker} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#2D1B69] pb-1.5 mb-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                <span className="font-pixel text-xs sm:text-sm text-[#C9A84C] tracking-wide">
                  {line.speakerName}
                </span>
                <span className="text-[11px] text-[#B99AE1] truncate max-w-full">
                  {line.speakerTitle}
                </span>
              </div>
              <span className="font-mono-num text-[11px] text-[#B99AE1]/85 shrink-0">
                {session.lineIndex + 1}/{session.lines.length}
              </span>
            </div>

            <p
              onClick={handlePrimaryInteract}
              className="text-[13px] sm:text-sm text-[#EDE6F8] leading-relaxed min-h-[2.75rem] cursor-pointer"
            >
              {displayedText}
            </p>
          </div>
        </div>

        {hasChoices && !isTyping ? (
          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {line.choices!.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectChoice(choice.id);
                }}
                className="min-h-[48px] sm:min-h-[44px] text-left px-3.5 py-2.5 bg-[#1A1230] hover:bg-[#4A2C8A] active:bg-[#6B3FA0] border border-[#C9A84C] text-[#EDE6F8] text-xs sm:text-[13px] leading-snug transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <span className="font-pixel text-[#C9A84C] mr-1.5">[{choice.id}]</span>
                <span>{choice.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#B99AE1]/75 sm:hidden">
              {isTyping ? 'Ketuk teks untuk mempercepat' : 'Ketuk Lanjut untuk meneruskan'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handlePrimaryInteract();
              }}
              className="ml-auto min-h-[44px] min-w-[96px] px-4 py-2 bg-[#2D1B69] hover:bg-[#4A2C8A] active:bg-[#6B3FA0] border border-[#B99AE1] text-[#EDE6F8] font-pixel text-[11px] tracking-wider cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
            >
              <span>{isTyping ? 'Lompati' : 'Lanjut'}</span>
              <span className="hidden sm:inline text-[#B99AE1] ml-1.5">
                {isTyping ? '[E]' : '[E / Space]'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
