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
    <div className="absolute inset-0 z-20 overflow-y-auto bg-gradient-to-b from-[#0F0A1E]/85 via-[#0F0A1E]/45 to-[#0F0A1E]/92 safe-area-p">
      <div className="min-h-full w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-5 sm:gap-7 px-3.5 py-4 sm:px-6 sm:py-8">
        {/* VISTARA / TARA SVG Emblem */}
        <header className="flex flex-col items-center text-center">
          <svg
            viewBox="0 0 380 104"
            className="w-[min(88vw,420px)] sm:w-[min(68vw,460px)] h-auto drop-shadow-[0_4px_14px_rgba(15,10,30,0.9)]"
            role="img"
            aria-label="TARA: Sayap Cahaya Senja — Petualangan VISTARA"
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
          <p className="text-xs sm:text-sm text-[#EDE6F8]/95 tracking-wide mt-2 max-w-md leading-relaxed text-balance">
            Dunia tiba-tiba gelap karena 5 kristal wilayah padam. Bantu Tara menguasai sayap &amp; kekuatan kristalnya.
          </p>
        </header>

        {/* Mode Selection Cards */}
        <section
          aria-label="Pilihan Mode Permainan"
          className="w-full flex flex-col items-center gap-3.5 sm:gap-4"
        >
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Primary CTA: Story Mode */}
            <div className="bg-[#1A1230]/95 border-2 border-[#C9A84C] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-[0_6px_0_#0F0A1E]">
              <div>
                <div className="flex items-center gap-1.5 text-[#C9A84C] font-pixel text-xs tracking-wider">
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>MODE CERITA</span>
                </div>
                <p className="text-xs text-[#EDE6F8]/90 mt-1.5 leading-relaxed">
                  {storyDescription}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-start="true"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onStartStory(hasSavedStory);
                    }}
                    className="flex-1 min-w-0 min-h-[48px] sm:min-h-[44px] px-2.5 min-[360px]:px-4 py-2.5 bg-[#6B3FA0] hover:bg-[#845CBC] active:translate-y-0.5 text-[#F5F0FC] font-pixel text-[11px] min-[360px]:text-xs tracking-wider border border-[#EDE6F8] flex items-center justify-center gap-1.5 min-[360px]:gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" aria-hidden="true" />
                    <span className="truncate">{storyCtaLabel}</span>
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
                      className="min-h-[48px] min-w-[48px] sm:min-h-[44px] sm:min-w-[44px] px-3 bg-[#2D1B69] hover:bg-[#4A2C8A] text-[#EDE6F8] border border-[#845CBC] flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
                    >
                      <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {hasSavedStory && (
                  <div className="text-[11px] font-mono-num text-[#C9A84C] leading-snug">
                    <span>Tersimpan</span>
                    <span className="mx-1.5 text-[#845CBC]" aria-hidden="true">·</span>
                    <span>{savedShards} Keping Cahaya</span>
                    <span className="mx-1.5 text-[#845CBC]" aria-hidden="true">·</span>
                    <span>{savedStatusLabel}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Secondary Mode: Endless Sanctuary */}
            <div className="bg-[#1A1230]/92 border-2 border-[#4A2C8A] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-[0_6px_0_#0F0A1E]">
              <div>
                <div className="flex items-center gap-1.5 text-[#B99AE1] font-pixel text-xs tracking-wider">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>MODE BEBAS</span>
                </div>
                <p className="text-xs text-[#EDE6F8]/88 mt-1.5 leading-relaxed">
                  Lari, terbang &amp; lawan monster tanpa batas melewati berbagai wilayah dunia VISTARA.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onStartEndless();
                  }}
                  className="w-full min-h-[48px] sm:min-h-[44px] px-3 min-[360px]:px-4 py-2.5 bg-[#2D1B69] hover:bg-[#4A2C8A] active:translate-y-0.5 text-[#EDE6F8] font-pixel text-[11px] min-[360px]:text-xs tracking-wider border border-[#B99AE1] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
                >
                  Main Mode Bebas
                </button>

                <div className="text-[11px] font-mono-num text-[#B99AE1]">
                  {bestDistanceMeters > 0 ? `Rekor Jarak: ${bestDistanceMeters} m` : 'Rekor Jarak: 0 m'}
                </div>
              </div>
            </div>
          </div>

          {/* Adaptive Control Hint: Touch on mobile, Keyboard/Mouse on desktop */}
          <p className="sm:hidden [@media(pointer:coarse)]:block bg-[#0F0A1E]/75 border border-[#4A2C8A]/60 px-3 py-1.5 text-[11px] text-[#EDE6F8]/90 text-center leading-relaxed max-w-sm">
            Sentuh tombol kontrol di layar untuk berjalan, melompat, membuka sayap, lari cepat, dan menyerang.
          </p>
          <p className="hidden sm:block [@media(pointer:coarse)]:hidden bg-[#0F0A1E]/75 border border-[#4A2C8A]/60 px-3.5 py-1.5 text-[11px] text-[#EDE6F8]/90 text-center tracking-wide">
            A/D: Jalan · Space: Lompat / Terbang · Shift: Lari Cepat · F / Klik Kiri: Serang · Q / Klik Kanan: Ganti Senjata · E: Bicara / Cek
          </p>
        </section>
      </div>
    </div>
  );
}
