import {
  DialogLine,
  MemoryEchoEntry,
  RegionSealEntry,
  StoryLocationId,
  StoryProgress,
} from './storyTypes';

export const HUB_LOCATION_NAME = 'Titik Awal — Aula Cahaya';
export const TOTAL_TRAINING_TARGETS = 3;

export const STORY_LOCATION_NAMES: Record<StoryLocationId, string> = {
  HUB_01: HUB_LOCATION_NAME,
  W1_R01: 'Menara Penjaga · Gerbang Luar (W1_R01)',
  W1_R02: 'Menara Penjaga · Lorong Sorot (W1_R02)',
  W1_R03: 'Menara Penjaga · Pos Penjaga (W1_R03)',
};

export const REGION_SEALS: RegionSealEntry[] = [
  {
    id: 'first_point',
    chapter: 'AWAL CERITA',
    name: 'Aula Cahaya',
    subtitle: 'Markas Utama Tara & Timo',
    status: 'active_hub',
    summary:
      'Ruangan aman tempat Tara bangun dan bersiap. Semua gerbang menuju 5 wilayah dunia VISTARA terhubung dari aula ini.',
    timoNote:
      'Catatan Timo: "Kalau capek atau butuh simpan progres, mampir aja ke Batu Pulih di sebelah kiri ya!"',
  },
  {
    id: 'watchers_spire',
    chapter: 'BAB 1',
    name: 'Menara Penjaga',
    subtitle: 'Wilayah Pertama · Sinyal Darurat Nyala',
    status: 'active_target',
    summary:
      'Menara tinggi yang menjaga kristal pertama. Lorong bawahnya dijaga sorot lampu pengintai dan drone Watchling akibat Protokol Tanpa Kedip.',
    timoNote:
      'Catatan Timo: "Sembunyi di balik pilar batu atau menunduk [S] di bawah sorot lampu! Jangan lupa cari Pip di bagian luar menara."',
  },
  {
    id: 'broken_horizon',
    chapter: 'BAB 2',
    name: 'Cakrawala Retak',
    subtitle: 'Jembatan Putus & Badai Angin',
    status: 'sealed',
    summary:
      'Langit terbelah dengan jurang berangin kencang. Kamu harus mahir terbang meluncur pakai sayapmu untuk melompati batu-batu melayang.',
    timoNote:
      'Catatan Timo: "Gerbangnya masih terkunci rapat. Beresin Menara Penjaga dulu baru lanjut ke sini!"',
  },
  {
    id: 'hall_of_unity',
    chapter: 'BAB 3',
    name: 'Aula Persatuan',
    subtitle: 'Ruang Cermin & Cahaya Kembar',
    status: 'sealed',
    summary:
      'Lorong megah tempat cahaya dan bayangan harus bekerja sama membuka kunci kristal kuno.',
    timoNote: 'Catatan Timo: "Katanya di dalam sana gema suaranya memantul sampai tujuh kali."',
  },
  {
    id: 'silent_assembly',
    chapter: 'BAB 4',
    name: 'Majelis Senyap',
    subtitle: 'Gedung Pertemuan yang Membisu',
    status: 'sealed',
    summary:
      'Panggung batu raksasa yang sunyi sejak malam padamnya cahaya dunia. Hanya langkah tenang dan tepat waktu yang bisa melewatinya.',
    timoNote: 'Catatan Timo: "Masih terkunci. Nanti di sana nggak boleh asal teriak."',
  },
  {
    id: 'archive_of_light',
    chapter: 'BAB 5',
    name: 'Arsip Cahaya Abadi',
    subtitle: 'Pusat Semua Kristal Dunia',
    status: 'sealed',
    summary:
      'Pusat seluruh ingatan dunia VISTARA sekaligus tempat asal kekuatan Batu Cahaya di dada Tara.',
    timoNote: 'Catatan Timo: "Ini tujuan akhir kita. Kalau sampai sini, dunia bakal terang lagi!"',
  },
];

export const MEMORY_ECHOES: MemoryEchoEntry[] = [
  {
    id: 'echo_first_light',
    title: 'Catatan #01 · Kenapa Dunia Gelap?',
    source: 'Aula Cahaya',
    body: 'Cahaya utama dunia pecah ke lima wilayah dan dicuri para penjaga korup. Batu Cahaya di dada Tara bergetar tiap kali ada gerbang wilayah yang butuh diselamatkan—sekarang giliran Menara Penjaga.',
    unlockedByDefault: true,
  },
  {
    id: 'echo_choice_stone',
    title: 'Catatan #02 · Kekuatan Batu Cahaya',
    source: 'Dinding Sejarah',
    body: 'Pilihan yang kamu ambil saat ngobrol dan bertualang menentukan arah cerita. Keping Cahaya yang kamu kumpulkan juga bakal jadi bekal penting di babak selanjutnya.',
  },
  {
    id: 'echo_crystal_resonance',
    title: 'Catatan #03 · Cara Pakai Pedang & Lempar Kristal',
    source: 'Area Latihan Timur',
    body: 'Pedang Kristal kuat untuk serangan jarak dekat, sedangkan Lempar Kristal menembak bola cahaya ke target jauh. Tekan Q atau Klik Kanan kapan saja untuk gonta-ganti senjata!',
  },
  {
    id: 'echo_pip_protocol',
    title: 'Catatan #04 · Protokol Tanpa Kedip',
    source: 'Pip · Gerbang Luar Menara',
    body: 'Sejak listrik kristal padam, Sang Penjaga (The Unblinking Warden) menyalakan "Protokol Tanpa Kedip". Lampu sorot mengawasi tiap lorong, dan Watchling memasang perisai depan saat memindai—serang dari belakang atau menyelinap lewat bayangan pilar!',
  },
  {
    id: 'echo_watcher_day_one',
    title: 'Catatan #05 · Hari Pertama Penjaga',
    source: 'Prasasti Gerbang Luar (W1_R01)',
    body: '"Hari 1 tanpa kedip. Kalau aku jaga gerbang cukup lama, nggak ada yang bakal hilang lagi dari menara ini." — Tulisan lama milik Warden masih terasa hangat, meski nadanya penuh rasa takut.',
  },
  {
    id: 'echo_watcher_disconnected',
    title: 'Catatan #06 · Surat Yang Tak Pernah Terkirim',
    source: 'Jembatan Lorong Sorot (W1_R02)',
    body: '"Kenapa surat-surat dari Aula Cahaya nggak pernah dibalas?" — Ternyata semua kabel pengirim pesan Menara Penjaga terputus sejak malam gelap. Warden bukan jahat dari lahir—dia cuma terkunci sendirian dan kelewat curiga.',
  },
];

export function buildWakeUpDialog(): DialogLine[] {
  return [
    {
      speaker: 'TARA',
      speakerName: 'Tara',
      speakerTitle: 'Pembawa Batu Cahaya',
      text: 'Aduh... kepalaku pusing banget. Kok ruangan ini gelap begini ya? Cahaya dunia kita kayaknya padam semua!',
    },
    {
      speaker: 'TARA',
      speakerName: 'Tara',
      speakerTitle: 'Pembawa Batu Cahaya',
      text: 'Eh, di sebelah kanan ada burung hantu kecil berkacamata melambai ke aku, terus gerbang di ujung sana juga berkedip. Samperin dia dulu ah biar jelas!',
    },
  ];
}

export function buildTimoIntroDialog(): DialogLine[] {
  return [
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta & Penunjuk Arah',
      text: 'Wah, akhirnya bangun juga pembawa Batu Cahaya! Kenalin, aku Timo. Dari tadi aku nungguin kamu siuman di Aula Cahaya ini.',
    },
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta & Penunjuk Arah',
      text: 'Gawat nih, Tara: 5 wilayah dunia kita mendadak gelap karena kristalnya padam! Gerbang Utara menuju Menara Penjaga udah nyala tanda darurat. Mau langsung berangkat atau pemanasan dulu di sini?',
      choices: [
        {
          id: 'A',
          label: 'Aku siap berangkat! Langsung kasih bekal jalan aja!',
          nextLineIndex: 2,
          effect: 'timo_gift_shards',
        },
        {
          id: 'B',
          label: 'Pelan-pelan dulu, ajarin aku peta & cara pakai senjatanya.',
          nextLineIndex: 3,
          effect: 'timo_guide_atrium',
        },
      ],
    },
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta & Penunjuk Arah',
      text: 'Semangat banget! Nih aku kasih +15 Keping Cahaya buat modal awal. Tapi sebelum buka Gerbang Utara, cek Dinding Sejarah di sebelah kananmu dulu, lalu panasin gerak & tembak 3 Target pakai Lempar Kristal [tekan Q] ya!',
    },
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta & Penunjuk Arah',
      text: 'Siap! Pertama, cek Dinding Sejarah di sebelah kananmu [E] buat lihat peta 5 wilayah. Kedua, coba jalan, lompat terbang [Space], lari cepat [Shift], terus tekan Q buat ganti ke Lempar Kristal dan tembak 3 Target di kanan!',
    },
  ];
}

export function buildTimoFollowUpDialog(progress: StoryProgress): DialogLine[] {
  const targetsLeft = Math.max(0, TOTAL_TRAINING_TARGETS - progress.crystalTargetIdsHit.length);

  if (progress.enteredSpire) {
    if (progress.mapFragmentsFound.length > 0 && !progress.w1R03AnchorActivated) {
      return [
        {
          speaker: 'TIMO',
          speakerName: 'Timo',
          speakerTitle: 'Penjaga Peta',
          text: 'Wah, kamu udah nemu Potongan Peta Menara bagian pertama?! Keren banget, Tara! Terusin bantu Pip dan nyalain Batu Simpan di Pos Penjaga ya!',
        },
      ];
    }
    return [
      {
        speaker: 'TIMO',
        speakerName: 'Timo',
        speakerTitle: 'Penjaga Peta',
        text: 'Kalau nyawa menipis di Menara Penjaga, kamu bisa mampir pulih di Aula Cahaya ini atau nyalain Batu Simpan di Pos Penjaga (W1_R03) biar nggak ngulang jauh!',
      },
    ];
  }

  if (!progress.memoryWallChecked) {
    return [
      {
        speaker: 'TIMO',
        speakerName: 'Timo',
        speakerTitle: 'Penjaga Peta',
        text: 'Eh Tara, baca Dinding Sejarah di sebelah kanan dulu yuk [tekan E]! Di situ ada peta 5 wilayah dan penjelasan kenapa dunia kita jadi gelap.',
      },
    ];
  }

  if (targetsLeft > 0) {
    return [
      {
        speaker: 'TIMO',
        speakerName: 'Timo',
        speakerTitle: 'Penjaga Peta',
        text: `Latihan nembaknya masih kurang ${targetsLeft} Target lagi nih! Tekan Q (atau Klik Kanan) buat ganti ke Lempar Kristal, lalu tekan F / Klik Kiri ke arah 3 bola kristal ungu di sebelah kanan.`,
      },
    ];
  }

  if (!progress.anchorActivated) {
    return [
      {
        speaker: 'TIMO',
        speakerName: 'Timo',
        speakerTitle: 'Penjaga Peta',
        text: 'Keren, bidikan kristalmu udah mantap! Jangan lupa sentuh Batu Simpan di sebelah kiri [tekan E] biar progresmu aman sebelum masuk Gerbang Utara ya.',
      },
    ];
  }

  return [
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta',
      text: 'Semua persiapan udah beres! Tinggal jalan ke Gerbang Utara di ujung kanan lalu tekan [E] untuk masuk ke Menara Penjaga!',
    },
  ];
}

export function buildRestingAnchorDialog(firstTime: boolean, isSpireGuardhouse = false): DialogLine[] {
  if (isSpireGuardhouse) {
    return [
      {
        speaker: 'ANCHOR',
        speakerName: 'Batu Simpan Pos Penjaga',
        speakerTitle: 'Titik Aman Menara Penjaga (W1_R03)',
        text: firstTime
          ? 'Klik! Batu Simpan pertama di dalam Menara Penjaga menyala terang! Nyawa & energi kristal pulih penuh, dan titik balikmu sekarang tersimpan aman di Pos Penjaga ini.'
          : 'Cahaya tenang menyelimuti sayapmu. Nyawa dan kristal penuh lagi, progresmu di Menara Penjaga tersimpan aman.',
      },
    ];
  }

  return [
    {
      speaker: 'ANCHOR',
      speakerName: 'Batu Simpan & Pulih',
      speakerTitle: 'Titik Aman Aula Cahaya',
      text: firstTime
        ? 'Cahaya hangat menyelimuti sayapmu. Nyawa dan energi kristal penuh lagi, dan progres ceritamu sudah tersimpan!'
        : 'Energi kembali stabil. Nyawa & kristal sudah penuh, dan datamu aman tersimpan.',
    },
  ];
}

export function buildNorthGateDialog(
  prologComplete: boolean,
  missingSteps: string[],
  alreadyEnteredSpire: boolean
): DialogLine[] {
  if (!prologComplete) {
    return [
      {
        speaker: 'GATE',
        speakerName: 'Gerbang Utara',
        speakerTitle: 'Menuju Bab 1: Menara Penjaga',
        text: `Gerbang ini masih terkunci karena persiapanmu belum lengkap. Selesaikan dulu: ${missingSteps.join(', ')}.`,
      },
    ];
  }

  if (alreadyEnteredSpire) {
    return [
      {
        speaker: 'GATE',
        speakerName: 'Gerbang Utara',
        speakerTitle: 'Portal Menuju Menara Penjaga (W1_R01)',
        text: 'Gerbang menuju Perimeter Bawah Menara Penjaga terbuka lebar. Mau lanjut masuk ke Menara Penjaga sekarang?',
        choices: [
          {
            id: 'A',
            label: 'Masuk ke Menara Penjaga (W1_R01)',
            effect: 'enter_w1_r01',
          },
          {
            id: 'B',
            label: 'Sebentar, aku masih mau cek Aula Cahaya dulu.',
          },
        ],
      },
    ];
  }

  return [
    {
      speaker: 'GATE',
      speakerName: 'Gerbang Utara',
      speakerTitle: 'Menuju Bab 1: Menara Penjaga',
      text: 'Segel Gerbang Utara menyala terang merespons Batu Cahaya milikmu! Di balik gerbang ini terbentang Perimeter Bawah Menara Penjaga.',
    },
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta',
      text: 'Hati-hati di sana ya, Tara! Menara lagi siaga pakai lampu sorot pengintai. Jangan lupa sembunyi di balik pilar batu atau menunduk [S] biar nggak ketahuan!',
      choices: [
        {
          id: 'A',
          label: 'Oke, meluncur ke Menara Penjaga (W1_R01)!',
          effect: 'enter_w1_r01',
        },
        {
          id: 'B',
          label: 'Tunggu sebentar, siapin diri di sini dulu.',
        },
      ],
    },
  ];
}

export function buildW1EntryDialog(): DialogLine[] {
  return [
    {
      speaker: 'TARA',
      speakerName: 'Tara',
      speakerTitle: 'Perimeter Bawah · W1_R01',
      text: 'Wih, dingin banget udara di luar menara ini... Terus itu cahaya kuning yang muter-muter di depan kayaknya lampu pengintai otomatis deh.',
    },
    {
      speaker: 'TARA',
      speakerName: 'Tara',
      speakerTitle: 'Perimeter Bawah · W1_R01',
      text: 'Aku harus sembunyi di balik bayangan pilar batu atau menunduk [S] di bawah sorotannya. Eh—di balik batu sebelah kanan kayak ada drone kecil lagi gemeteran!',
    },
  ];
}

export function buildPipIntroDialog(): DialogLine[] {
  return [
    {
      speaker: 'PIP',
      speakerName: 'Pip',
      speakerTitle: 'Drone Lensa Mini · Sayap Retak',
      text: 'Psst! Sini, jangan berdiri di tengah cahaya! Aku Pip—dulu tugasku bantu ngarahin tamu ke menara ini, sebelum semuanya jadi kacau.',
    },
    {
      speaker: 'PIP',
      speakerName: 'Pip',
      speakerTitle: 'Drone Lensa Mini · Sayap Retak',
      text: 'Sejak cahaya padam, si Penjaga Atas langsung panik dan nyalain "Protokol Tanpa Kedip". Aku disamber Watchling pas coba keluar, jadinya sayap kristalku retak dan pecahannya jatuh ke Lorong Sorot di sebelah kanan (W1_R02)...',
      choices: [
        {
          id: 'A',
          label: 'Tenang, aku cariin Lens Shard kamu! Kasih tahu titik butanya dulu dong.',
          nextLineIndex: 2,
          effect: 'pip_tactical_choice',
        },
        {
          id: 'B',
          label: 'Jangan takut Pip, tetap sembunyi ya. Aku bakal bawa pulang kristalmu!',
          nextLineIndex: 3,
          effect: 'pip_brave_choice',
        },
      ],
    },
    {
      speaker: 'PIP',
      speakerName: 'Pip',
      speakerTitle: 'Drone Lensa Mini',
      text: 'Beneran?! Nih catat triknya: sorot pengintai nggak tembus pilar batu, dan kalau Watchling lagi nyalain perisai depan, lompat aja ke belakang punggungnya! Aku tunggu di balik pilar ini ya!',
    },
    {
      speaker: 'PIP',
      speakerName: 'Pip',
      speakerTitle: 'Drone Lensa Mini',
      text: 'Makasih banyak, Kak Tara! Nih aku kasih +10 Keping Cahaya simpenanku buat jaga-jaga. Pecahan Lensaku berkilau ungu keemasan di balkon atas Lorong Sorot (W1_R02)—hati-hati sama Watchling dan lampu sorotnya!',
    },
  ];
}

export function buildPipFollowUpDialog(gotShard: boolean, healed: boolean): DialogLine[] {
  if (healed) {
    return [
      {
        speaker: 'PIP',
        speakerName: 'Pip',
        speakerTitle: 'Pendamping Lensa',
        text: 'Sayapku udah enteng banget sekarang! Aku udah buka kode segel ke Pos Penjaga (W1_R03) di ujung timur Lorong Sorot. Yuk nyalain Batu Simpan pertamamu di sana!',
      },
    ];
  }

  if (gotShard) {
    return [
      {
        speaker: 'PIP',
        speakerName: 'Pip',
        speakerTitle: 'Drone Lensa Mini',
        text: 'Eh—itu Lens Shard milikku!! Beneran ketemu?! Sini aku pasang lagi ke sayapku...',
      },
      {
        speaker: 'PIP',
        speakerName: 'Pip',
        speakerTitle: 'Pendamping Lensa · Pulih!',
        text: 'Bzzzt—KLIK! Wah, cahayaku balik lagi! Makasih banget, Tara! Mulai sekarang aku ikut terbang nemenin kamu dan udah kubuka segel pintu Pos Penjaga di ujung timur Lorong Sorot (W1_R02 -> W1_R03)!',
      },
    ];
  }

  return [
    {
      speaker: 'PIP',
      speakerName: 'Pip',
      speakerTitle: 'Drone Lensa Mini · Sayap Retak',
      text: 'Lens Shard punyaku ada di dalam Lorong Sorot (W1_R02) di sebelah kanan. Sembunyi di bayangan pilar, menunduk [S] atau Lari Cepat [Shift] nembus sorot lampu ya!',
    },
  ];
}

export function buildLensShardPickupDialog(): DialogLine[] {
  return [
    {
      speaker: 'MEMORY',
      speakerName: "Pip's Lens Shard",
      speakerTitle: 'Pecahan Lensa Kristal',
      text: 'Kamu mengambil Lens Shard milik Pip! Kristalnya masih bergetar hangat. Ayo balik sebentar ke tempat Pip di Gerbang Luar (W1_R01) buat nyembuhin sayapnya—atau cek jembatan timur sekalian!',
    },
  ];
}

export function buildMapFragmentDialog(): DialogLine[] {
  return [
    {
      speaker: 'MEMORY',
      speakerName: 'Potongan Peta Menara #1',
      speakerTitle: 'Koleksi Peta Timo',
      text: 'Mantap, kamu nemu gulungan Peta Menara bagian pertama di balkon rahasia! Timo pasti seneng banget kalau lihat ini di Aula Cahaya nanti.',
    },
  ];
}

export function buildEchoShrineDialog(echoId: string): DialogLine[] {
  const entry = MEMORY_ECHOES.find((e) => e.id === echoId);
  if (!entry) {
    return [
      {
        speaker: 'MEMORY',
        speakerName: 'Gema Ingatan',
        speakerTitle: 'Arsip Menara',
        text: 'Sebuah catatan lama terekam ke dalam Dinding Sejarah milikmu.',
      },
    ];
  }
  return [
    {
      speaker: 'MEMORY',
      speakerName: entry.title,
      speakerTitle: entry.source,
      text: entry.body,
    },
  ];
}

export function buildLockedGuardhouseDoorDialog(): DialogLine[] {
  return [
    {
      speaker: 'GATE',
      speakerName: 'Pintu Pos Penjaga (W1_R03)',
      speakerTitle: 'Segel Lensa Terkunci',
      text: 'Kunci optik pintu ini butuh sinyal drone pengenal! Bawa dulu Pip\'s Lens Shard (dari balkon tengah ruangan ini) kembali ke Pip di W1_R01 supaya Pip bisa bantu buka segelnya.',
    },
  ];
}

export function buildLockedShutterDialog(): DialogLine[] {
  return [
    {
      speaker: 'GATE',
      speakerName: 'Gerbang Jeruji Kristal',
      speakerTitle: 'Terkunci Saklar Keamanan',
      text: 'Gerbang besi ini dikunci oleh saklar di lantai atas! Cari dan injak/tekan [E] pada Pelat Saklar Kristal berwarna ungu-emas di balkon dekat sini.',
    },
  ];
}

export function buildW1R04GateDialog(anchorActivated: boolean): DialogLine[] {
  if (!anchorActivated) {
    return [
      {
        speaker: 'GATE',
        speakerName: 'Gerbang Sayap Kiri (W1_R04)',
        speakerTitle: 'The Measured Hall',
        text: 'Sebelum melangkah lebih jauh ke dalam Menara, nyalakan dulu Batu Simpan Pos Penjaga di sebelah kiri ruangan ini biar progresmu aman!',
      },
    ];
  }
  return [
    {
      speaker: 'GATE',
      speakerName: 'Gerbang Sayap Kiri · The Measured Hall',
      speakerTitle: 'Segera Hadir · Bagian 2 Menara Penjaga',
      text: 'Cahaya Batu Simpanmu stabil dan jalur menuju "The Measured Hall (W1_R04)" sudah terpetakan! Bagian 1: Perimeter Bawah (W1_R01–W1_R03) sudah selesai dengan gemilang—kamu bisa lanjut berburu rahasia & Keping Cahaya di lorong sekitar sini.',
    },
  ];
}
