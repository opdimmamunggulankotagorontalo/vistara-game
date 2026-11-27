import {
  DialogLine,
  MemoryEchoEntry,
  RegionSealEntry,
  StoryProgress,
} from './storyTypes';

export const HUB_LOCATION_NAME = 'Titik Awal — Aula Cahaya';
export const TOTAL_TRAINING_TARGETS = 3;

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
      'Menara tinggi yang menjaga kristal pertama. Sekarang dikuasai oleh bos penjaga bermata tajam—gerbang utaranya terus berkedip minta bantuan.',
    timoNote:
      'Catatan Timo: "Bos di puncak menara punya serangan mata laser. Siapin jurus Lari Cepat [Shift] & Lempar Kristal [Q]!"',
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
        text: 'Keren, bidikan kristalmu udah mantap! Jangan lupa sentuh Batu Simpan di sebelah kiri [tekan E] biar progresmu aman sebelum ke Gerbang Utara ya.',
      },
    ];
  }

  return [
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta',
      text: 'Semua latihan dan persiapan awal udah beres! Sekarang jalan aja ke ujung paling kanan lalu tekan E di depan Gerbang Utara buat lihat jalan ke Menara Penjaga!',
    },
  ];
}

export function buildRestingAnchorDialog(firstTime: boolean): DialogLine[] {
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
  missingSteps: string[]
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

  return [
    {
      speaker: 'GATE',
      speakerName: 'Gerbang Utara',
      speakerTitle: 'Menuju Bab 1: Menara Penjaga',
      text: 'Segel Gerbang Utara menyala terang merespons Batu Cahaya milikmu! Jalan menuju Bab 1: Menara Penjaga kini siap dibuka.',
    },
    {
      speaker: 'TIMO',
      speakerName: 'Timo',
      speakerTitle: 'Penjaga Peta',
      text: 'Mantap, Tara! Semua misi awal sudah 100% beres. Di babak selanjutnya kita bakal naik ke Menara Penjaga dan menantang Sang Penjaga Bermata Tajam!',
    },
  ];
}
