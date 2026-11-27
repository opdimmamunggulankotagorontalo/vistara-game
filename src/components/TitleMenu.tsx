import { BookOpen, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { StoryLocationId } from '../game/storyTypes';

interface TitleMenuProps {
  hasSavedStory: boolean;
  savedShards: number;
  prologComplete: boolean;
  savedLocation: StoryLocationId;
  enteredSpire: boolean;
  pipHealed: boolean;
  w1R03AnchorActivated: boolean;
  bestDistanceMeters: number;
  onStartStory: (continueExisting: boolean) => void;
  onStartEndless: () => void;
}

export function TitleMenu({
  hasSavedStory,
  savedShards,
  prologComplete,
  savedLocation,
  enteredSpire,
  pipHealed,
  w1R03AnchorActivated,
  bestDistanceMeters,
  onStartStory,
  onStartEndless,
}: TitleMenuProps) {
  const inSpire = hasSavedStory && (enteredSpire || savedLocation !== 'HUB_01');
  const storyDescription = inSpire
    ? 'Bab 1 · Menara Penjaga — Menyelinap di bawah sorot pengintai, bantu Pip & nyalakan Batu Simpan.'
    : 'Misi Awal · Bangun di Aula Cahaya, ngobrol sama Timo, baca peta & latihan tembak kristal.';
  const storyCtaLabel = hasSavedStory
    ? inSpire
      ? 'Lanjut Menara'
      : prologComplete
        ? 'Lanjut Aula'
        : 'Lanjut Cerita'
    : 'Mulai Cerita';
  const savedStatusLabel = inSpire
    ? w1R03AnchorActivated
      ? `Pos Penjaga (${savedLocation}) · Anchor Aktif`
      : pipHealed
        ? `Menara (${savedLocation}) · Pip Aktif`
        : `Bab 1 (${savedLocation}) · Menara Penjaga`
    : prologComplete
      ? 'Siap ke Bab 1'
      : 'Misi Awal Aktif';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-between py-[5%] px-6 bg-gradient-to-b from-[#0F0A1E]/80 via-[#0F0A1E]/25 to-[#0F0A1E]/88">
      {/* VISTARA / TARA SVG Emblem */}
      <div className="flex flex-col items-center text-center mt-1">
        <svg
          viewBox="0 0 380 104"
          className="w-[min(70vw,460px)] h-auto drop-shadow-[0_4px_14px_rgba(15,10,30,0.9)]"
          role="img"
          aria-label="TARA: Sayap Senja — Dunia VISTARA"
        >
          <defs>
            <linearGradient id="taraTitleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5F0FC" />
              <stop offset="55%" stopColor="#B99AE1" />
              <stop offset="100%" stopColor="#845CBC" />
            </linearGradient>
          </defs>
          {/* Minimalist geometric wing accents */}
          <path
            d="M42 40 L84 40 L76 48 L50 48 Z M56 50 L82 50 L74 56 L62 56 Z"
            fill="#B99AE1"
            opacity="0.88"
          />
          <path
            d="M338 40 L296 40 L304 48 L330 48 Z M324 50 L298 50 L306 56 L318 56 Z"
            fill="#B99AE1"
            opacity="0.88"
          />
          <text
            x="190"
            y="18"
            textAnchor="middle"
            fill="#C9A84C"
            fontFamily="Silkscreen, monospace"
            fontWeight="400"
            fontSize="9"
            letterSpacing="3.5"
          >
            PETUALANGAN VISTARA
          </text>
          <text
            x="190"
            y="56"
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
            x="190"
            y="80"
            textAnchor="middle"
            fill="#EDE6F8"
            fontFamily="Silkscreen, monospace"
            fontWeight="400"
            fontSize="11"
            letterSpacing="3"
          >
            SAYAP CAHAYA SENJA
          </text>
        </svg>
        <p className="text-xs text-[#EDE6F8]/90 tracking-wide mt-1 max-w-md">
          Dunia tiba-tiba gelap karena 5 kristal wilayah padam. Bantu Tara menguasai sayap &amp; kekuatan kristalnya!
        </p>
      </div>

      {/* Mode Selection Cards */}
      <div className="w-full max-w-xl flex flex-col items-center gap-3 mb-1">
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Primary CTA: Story Mode */}
          <div className="bg-[#1A1230]/95 border-2 border-[#C9A84C] p-3.5 flex flex-col justify-between gap-2.5 shadow-[0_6px_0_#0F0A1E]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[#C9A84C] font-pixel text-[11px] tracking-wider">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>MODE CERITA</span>
                </div>
                <p className="text-[11px] text-[#EDE6F8]/85 mt-1 leading-snug">
                  {storyDescription}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStartStory(hasSavedStory);
                }}
                className="flex-1 min-h-[42px] px-4 py-2 bg-[#6B3FA0] hover:bg-[#845CBC] active:translate-y-0.5 text-[#F5F0FC] font-pixel text-xs tracking-wider border border-[#EDE6F8] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C9A84C]" />
                {storyCtaLabel}
              </button>

              {hasSavedStory && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartStory(false);
                  }}
                  title="Mulai ulang Cerita dari awal"
                  aria-label="Mulai Ulang Cerita"
                  className="min-h-[42px] min-w-[42px] px-2.5 bg-[#2D1B69] hover:bg-[#4A2C8A] text-[#EDE6F8] border border-[#845CBC] flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {hasSavedStory && (
              <div className="text-[10px] font-mono-num text-[#C9A84C]">
                Tersimpan · {savedShards} Keping Cahaya · {savedStatusLabel}
              </div>
            )}
          </div>

          {/* Secondary Mode: Endless Sanctuary */}
          <div className="bg-[#1A1230]/92 border-2 border-[#4A2C8A] p-3.5 flex flex-col justify-between gap-2.5 shadow-[0_6px_0_#0F0A1E]">
            <div>
              <div className="flex items-center gap-1.5 text-[#B99AE1] font-pixel text-[11px] tracking-wider">
                <Compass className="w-3.5 h-3.5" />
                <span>MODE BEBAS</span>
              </div>
              <p className="text-[11px] text-[#EDE6F8]/80 mt-1 leading-snug">
                Lari, terbang &amp; lawan monster tanpa batas melewati berbagai wilayah dunia VISTARA.
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onStartEndless();
              }}
              className="w-full min-h-[42px] px-4 py-2 bg-[#2D1B69] hover:bg-[#4A2C8A] active:translate-y-0.5 text-[#EDE6F8] font-pixel text-xs tracking-wider border border-[#B99AE1] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A84C]"
            >
              Main Mode Bebas
            </button>

            <div className="text-[10px] font-mono-num text-[#B99AE1]">
              {bestDistanceMeters > 0 ? `Rekor Jarak: ${bestDistanceMeters} m` : 'Rekor Jarak: 0 m'}
            </div>
          </div>
        </div>

        <p className="text-[11px] sm:text-xs text-[#EDE6F8]/85 text-center tracking-wide">
          A/D: Jalan · Space: Lompat / Terbang · Shift: Lari Cepat · F / Klik Kiri: Serang · Q / Klik Kanan: Ganti Senjata · E: Bicara / Cek
        </p>
      </div>
    </div>
  );
}
