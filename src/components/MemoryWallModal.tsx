import { Lock, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { MEMORY_ECHOES, REGION_SEALS } from '../game/storyData';
import { StoryProgress } from '../game/storyTypes';

interface MemoryWallModalProps {
  progress: StoryProgress;
  onClose: () => void;
}

export function MemoryWallModal({ progress, onClose }: MemoryWallModalProps) {
  const [tab, setTab] = useState<'regions' | 'echoes'>('regions');

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="absolute inset-0 z-40 bg-[#0F0A1E]/92 flex items-center justify-center p-3 sm:p-5 pointer-events-auto safe-area-p"
      role="dialog"
      aria-modal="true"
      aria-label="Dinding Sejarah — Peta 5 Wilayah & Catatan Cerita"
    >
      <div className="w-full max-w-2xl max-h-full bg-[#1A1230] border-2 border-[#C9A84C] shadow-[0_10px_0_#0F0A1E] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 px-4 py-3 bg-[#0F0A1E] border-b border-[#4A2C8A]">
          <div className="min-w-0">
            <h2 className="font-pixel text-sm sm:text-base text-[#EDE6F8] tracking-wide">
              DINDING SEJARAH
            </h2>
            <p className="text-[11px] sm:text-xs text-[#B99AE1] font-mono-num mt-0.5 leading-snug">
              <span>Peta 5 Wilayah VISTARA</span>
              <span className="mx-1.5 text-[#4A2C8A]" aria-hidden="true">·</span>
              <span>{progress.facetShards} Keping Cahaya</span>
              <span className="mx-1.5 text-[#4A2C8A]" aria-hidden="true">·</span>
              <span>{progress.mapFragmentsFound.length}/1 Peta Timo</span>
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            aria-label="Tutup Dinding Sejarah"
            className="min-h-[44px] min-w-[44px] px-3 sm:px-3.5 bg-[#2D1B69] hover:bg-[#4A2C8A] active:bg-[#6B3FA0] text-[#EDE6F8] border border-[#845CBC] font-pixel text-[11px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
          >
            <X className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Tutup [E]</span>
            <span className="sm:hidden">Tutup</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#4A2C8A] bg-[#140D26] px-2.5 sm:px-4 pt-2 gap-1.5 sm:gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('regions')}
            className={`min-h-[44px] px-2.5 min-[360px]:px-3.5 py-2 font-pixel text-[10px] min-[360px]:text-[11px] border-t border-x cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] ${
              tab === 'regions'
                ? 'bg-[#1A1230] border-[#C9A84C] text-[#C9A84C]'
                : 'bg-[#0F0A1E] border-[#2D1B69] text-[#B99AE1] hover:text-[#EDE6F8]'
            }`}
          >
            Peta 5 Wilayah
          </button>
          <button
            type="button"
            onClick={() => setTab('echoes')}
            className={`min-h-[44px] px-2.5 min-[360px]:px-3.5 py-2 font-pixel text-[10px] min-[360px]:text-[11px] border-t border-x cursor-pointer whitespace-nowrap shrink-0 font-mono-num transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] ${
              tab === 'echoes'
                ? 'bg-[#1A1230] border-[#C9A84C] text-[#C9A84C]'
                : 'bg-[#0F0A1E] border-[#2D1B69] text-[#B99AE1] hover:text-[#EDE6F8]'
            }`}
          >
            Catatan Cerita ({progress.echoesUnlocked.length}/{MEMORY_ECHOES.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1">
          {tab === 'regions' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {REGION_SEALS.map((seal) => {
                const isTarget = seal.status === 'active_target';
                const isHub = seal.status === 'active_hub';
                const statusText = isTarget
                  ? 'Tujuan Aktif'
                  : isHub
                    ? 'Markas Aman'
                    : 'Terkunci';
                return (
                  <div
                    key={seal.id}
                    className={`p-3.5 border ${
                      isTarget
                        ? 'bg-[#2D1B69]/70 border-[#C9A84C]'
                        : isHub
                          ? 'bg-[#2D1B69]/45 border-[#845CBC]'
                          : 'bg-[#0F0A1E]/75 border-[#2D1B69]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[11px] text-[#C9A84C] font-bold">
                        {seal.chapter}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-mono-num text-[#B99AE1]">
                        {seal.status === 'sealed' ? (
                          <Lock className="w-3 h-3 text-[#845CBC]" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-[#C9A84C]" aria-hidden="true" />
                        )}
                        <span>{statusText}</span>
                      </span>
                    </div>
                    <h3 className="font-pixel text-xs text-[#EDE6F8] mt-1.5">{seal.name}</h3>
                    <div className="text-[11px] text-[#B99AE1] mb-1.5">{seal.subtitle}</div>
                    <p className="text-xs text-[#EDE6F8]/88 leading-relaxed">
                      {seal.summary}
                    </p>
                    <p className="text-[11px] text-[#C9A84C]/90 mt-2 italic">
                      {seal.timoNote}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {MEMORY_ECHOES.map((echo) => {
                const unlocked = progress.echoesUnlocked.includes(echo.id);
                return (
                  <div
                    key={echo.id}
                    className={`p-3.5 border ${
                      unlocked
                        ? 'bg-[#2D1B69]/50 border-[#845CBC]'
                        : 'bg-[#0F0A1E]/75 border-[#2D1B69] opacity-80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-pixel text-xs text-[#EDE6F8]">
                        {unlocked ? echo.title : 'Catatan Terkunci'}
                      </h3>
                      <span className="font-mono-num text-[11px] text-[#C9A84C]">
                        {unlocked ? echo.source : 'Jelajahi Aula / Menara'}
                      </span>
                    </div>
                    <p className="text-xs text-[#EDE6F8]/88 mt-1.5 leading-relaxed">
                      {unlocked
                        ? echo.body
                        : 'Ngobrol sama Timo atau Pip, baca prasasti di Menara Penjaga, atau selesaikan latihan kristal untuk membuka catatan ini.'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
