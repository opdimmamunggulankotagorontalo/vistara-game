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
      className="absolute inset-0 z-30 bg-[#0F0A1E]/90 flex items-center justify-center p-3 sm:p-5 pointer-events-auto"
      role="dialog"
      aria-label="Dinding Sejarah — Peta 5 Wilayah & Catatan Cerita"
    >
      <div className="w-full max-w-2xl max-h-full bg-[#1A1230] border-2 border-[#C9A84C] shadow-[0_10px_0_#0F0A1E] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#0F0A1E] border-b border-[#4A2C8A]">
          <div>
            <h2 className="font-pixel text-sm sm:text-base text-[#EDE6F8] tracking-wide">
              DINDING SEJARAH
            </h2>
            <p className="text-[11px] text-[#B99AE1]">
              Peta 5 Wilayah VISTARA &amp; Catatan · {progress.facetShards} Keping Cahaya ·{' '}
              {progress.mapFragmentsFound.length}/1 Peta Timo
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            className="min-h-[36px] px-3 bg-[#2D1B69] hover:bg-[#4A2C8A] text-[#EDE6F8] border border-[#845CBC] font-pixel text-[10px] flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Tutup [E]</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#4A2C8A] bg-[#140D26] px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('regions')}
            className={`px-3 py-1.5 font-pixel text-[11px] border-t border-x cursor-pointer ${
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
            className={`px-3 py-1.5 font-pixel text-[11px] border-t border-x cursor-pointer ${
              tab === 'echoes'
                ? 'bg-[#1A1230] border-[#C9A84C] text-[#C9A84C]'
                : 'bg-[#0F0A1E] border-[#2D1B69] text-[#B99AE1] hover:text-[#EDE6F8]'
            }`}
          >
            Catatan Cerita ({progress.echoesUnlocked.length}/{MEMORY_ECHOES.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto space-y-2.5">
          {tab === 'regions' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {REGION_SEALS.map((seal) => {
                const isTarget = seal.status === 'active_target';
                const isHub = seal.status === 'active_hub';
                return (
                  <div
                    key={seal.id}
                    className={`p-3 border ${
                      isTarget
                        ? 'bg-[#2D1B69]/70 border-[#C9A84C]'
                        : isHub
                          ? 'bg-[#2D1B69]/45 border-[#845CBC]'
                          : 'bg-[#0F0A1E]/75 border-[#2D1B69]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[10px] text-[#C9A84C] font-bold">
                        {seal.chapter}
                      </span>
                      {seal.status === 'sealed' ? (
                        <Lock className="w-3.5 h-3.5 text-[#845CBC]" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#C9A84C]" />
                      )}
                    </div>
                    <h3 className="font-pixel text-xs text-[#EDE6F8] mt-1">{seal.name}</h3>
                    <div className="text-[11px] text-[#B99AE1] mb-1.5">{seal.subtitle}</div>
                    <p className="text-[11px] text-[#EDE6F8]/85 leading-relaxed">{seal.summary}</p>
                    <p className="text-[10px] text-[#C9A84C]/90 mt-2 italic">{seal.timoNote}</p>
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
                    className={`p-3 border ${
                      unlocked
                        ? 'bg-[#2D1B69]/50 border-[#845CBC]'
                        : 'bg-[#0F0A1E]/75 border-[#2D1B69] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-pixel text-xs text-[#EDE6F8]">
                        {unlocked ? echo.title : 'Catatan Terkunci'}
                      </h3>
                      <span className="font-mono-num text-[10px] text-[#C9A84C]">
                        {unlocked ? echo.source : 'Jelajahi Aula / Menara'}
                      </span>
                    </div>
                    <p className="text-xs text-[#EDE6F8]/85 mt-1.5 leading-relaxed">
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
