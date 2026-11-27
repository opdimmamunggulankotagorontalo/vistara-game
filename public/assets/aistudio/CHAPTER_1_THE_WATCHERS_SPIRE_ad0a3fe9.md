# VISTARA: THE LOST LIGHT OF VISTARA
## Dokumen Desain Terperinci — Chapter 1: *The Watcher's Spire* (Komisi 1 — Pengawasan)

> **Tagline:** *Satu Pilihan. Satu Gerakan. Seribu Perubahan.*  
> **Versi Dokumen:** 1.0 (Chapter 1 Deep-Dive Master Design)  
> **Mode:** Story Mode (Berdampingan dengan *Endless Sanctuary*)  
> **Target Durasi Chapter 1:** 3–4 Jam Gameplay (Utama ±2,5–3 Jam | Eksplorasi & Rahasia 100% ±3,5–4+ Jam)  
> **Inspirasi Wilayah:** Komisi 1 — Pengawasan (OPDIM VISTARA 2026–2027)  
> **Gaya Bahasa & Narasi:** Bahasa Indonesia Kasual (Gaul, Fun, Hangat, Tetap Santun & Bermartabat)  
> **Protagonis:** TARA — Maskot Burung Hantu Muda (*The Choice Stone*)  

---

## Daftar Isi

1. [Identitas, Filosofi & Tone Chapter 1](#1-identitas-filosofi--tone-chapter-1)
2. [Dunia & Lore Mendalam: Sejarah *The Watcher's Spire*](#2-dunia--lore-mendalam-sejarah-the-watchers-spire)
3. [Pemeran Karakter & NPC Chapter 1](#3-pemeran-karakter--npc-chapter-1)
4. [Lima Poin Cerita Naratif Utama (Bahasa Indonesia Kasual & Gaul)](#4-lima-poin-cerita-naratif-utama-bahasa-indonesia-kasual--gaul)
5. [Sistem Pilihan Bermakna (*Satu Pilihan Seribu Perubahan*)](#5-sistem-pilihan-bermakna-satu-pilihan-seribu-perubahan)
6. [Mekanika Permainan Inti: Rintangan Bertema Pengawasan](#6-mekanika-permainan-inti-rintangan-bertema-pengawasan)
7. [Katalog Musuh, Mini-Boss & Koleksi (*Collectibles*)](#7-katalog-musuh-mini-boss--koleksi-collectibles)
8. [Arsitektur Peta Metroidvania & Pacing 3–4 Jam (14 Ruangan)](#8-arsitektur-peta-metroidvania--pacing-34-jam-14-ruangan)
9. [Boss Utama: *The Unblinking Warden* & Mekanika *Focus Lens*](#9-boss-utama-the-unblinking-warden--mekanika-focus-lens)
10. [Side-Quest, *Memory Echoes*, & Sistem Upgrade](#10-side-quest-memory-echoes--sistem-upgrade)
11. [Arahan Visual, Pencahayaan 2D, & Audio Chapter 1](#11-arahan-visual-pencahayaan-2d--audio-chapter-1)
12. [Koneksi ke Hub (*The First Point*) & Pemicu Chapter 2](#12-koneksi-ke-hub-the-first-point--pemicu-chapter-2)

---

## 1. Identitas, Filosofi & Tone Chapter 1

### 1.1 Terjemahan Komisi 1 (Pengawasan) ke Dalam Game
Dalam *OPDIM VISTARA Identity Book*, **Komisi 1 — Pengawasan** memegang peran menjaga keteraturan, membaca situasi secara objektif, dan memastikan organisasi berjalan di rel yang sehat. Namun, seperti ditegaskan dalam GDD, game ini **bukan simulasi rapat komisi** dan **tidak pernah menjadikan pengurus/guru/siswa sebagai musuh**.

Sebagai gantinya, fungsi pengawasan diterjemahkan menjadi wilayah fantasi bernama **The Watcher's Spire**:
* **Kondisi Ideal (Masa Lalu):** Menara pengamatan bintang dan menara mercusuar ilmu yang membantu seluruh penjuru Vistara melihat jalur aman di tengah kabut malam.
* **Kondisi Terdistorsi (Saat Ini):** Ketika jaringan *First Light* terputus, menara ini kehilangan koneksi dengan wilayah lain. Karena takut ada ancaman yang tidak terpantau, sistemnya berubah menjadi **terlalu curiga (*over-surveillance*)**. Lampu sorot berputar tanpa henti, pintu dikunci berlapis, dan gerakan sekecil apa pun langsung dianggap pelanggaran protokol.
* **Pesan Filosofis:** *Pengawasan tanpa kepercayaan hanya menciptakan ketakutan; pengamatan sejati adalah memahami situasi sebelum bertindak ("Observe Before Acting").*

### 1.2 Tone & Gaya Bahasa ("Gaul, Fun, tapi Tetap VISTARA")
* **Karakterisasi TARA:** Cerdas, penuh rasa ingin tahu, cekatan, santai, suka nyeletuk lucu saat menghadapi sistem menara yang lebay/kaku, namun selalu berempati saat berhadapan dengan penghuni yang terjebak.
* **Gaya Bahasa:** Menggunakan bahasa Indonesia percakapan anak muda masa kini yang ringan (*"santuy", "gas", "parno", "overthinking", "auto nyala", "kocak sih"*), bebas kata kasar/toksik, dan tetap menghormati nilai edukatif serta wibawa pelajar.
* **Aturan Emas Narasi:** Setiap gelembung dialog dijaga tetap singkat (**2–4 kalimat per kotak**) agar ritme platforming dan aksi tetap lincah, sedangkan lore yang lebih dalam disimpan dalam *Memory Echoes* opsional dan *Journal*.

---

## 2. Dunia & Lore Mendalam: Sejarah *The Watcher's Spire*

### 2.1 Kronologi Keretakan Menara
1. **Era Resonansi Penuh:** *First Light* memancarkan lima aliran cahaya ungu dari **The First Point**. Aliran pertama mengarah ke utara, menyalakan **Lensa Agung** di puncak *The Watcher's Spire*. Dari menara ini, para penjaga memantau cuaca badai, jalur tebing (*Broken Horizon*), hingga kestabilan jembatan antarwilayah.
2. **Hari Padamnya Cahaya (*The Dimming*):** Entah karena sebab yang belum terungkap di Chapter 1, aliran energi antarwilayah terputus satu per satu. Laporan dari luar menara berhenti masuk.
3. **Lahirnya "Protokol Tanpa Kedip" (*Unblinking Protocol*):** Sang penjaga utama, **The Unblinking Warden**, mengira keheningan dari luar berarti semua wilayah sedang dalam bahaya. Ia memerintahkan seluruh cermin di *Lens Gallery* dibalik ke tembok, menutup gerbang *Lower Perimeter*, dan menyalakan sensor gerak serta laser pemindai di setiap koridor.
4. **Dampak pada Penghuni:**
   * Pengelana dan petugas pemelihara lentera terjebak di dalam menara (*Kak Kora*).
   * Drone pemantau kecil kehilangan arah dan malah takut keluar dari sarangnya (*Pip*).
   * Konstruksi penjaga menara (*Watchling* & *Facet Sentinel*) terus berpatroli mengulang instruksi lama seperti robot yang lupa tombol matinya.

### 2.2 Atmosfer Lingkungan (*Environmental Storytelling*)
Pemain bisa melihat kisah keretakan ini langsung dari visual ruangan tanpa harus membaca paragraf panjang:
* **Relief Dinding retak** di *Measured Hall* yang awalnya bergambar lima jalur cahaya menyatu, lalu terputus di gerbang utara.
* **Cermin-cermin raksasa yang ditutup kain ungu pudar** di *Lens Gallery*.
* **Lampu sorot amber pucat** yang membelah ruangan ungu gelap, menciptakan kontras tajam antara *zona aman bayangan* dan *zona pengawasan*.

---

## 3. Pemeran Karakter & NPC Chapter 1

| Karakter | Peran & Penampilan | Kepribadian & Gaya Bicara | Lokasi Muncul |
|---|---|---|---|
| **TARA** *(Protagonis)* | Burung hantu muda berbulu lilac, iris ungu, seragam blazer putih-ungu + dasi ungu + aksesori kristal kecil, membawa *The Choice Stone*. | Observatif, ramah, agak jahil saat menyindir aturan kaku, berani tapi nggak nekat. | Sepanjang game |
| **Timo** *(The Mapmaker)* | Roh arsip mungil berbentuk burung hantu kertas/lentera dengan kacamata bulat kebesaran & gulungan peta mengambang. | Panikan tapi peduli banget sama detail, gaya bicaranya cepat dan ekspresif kayak teman panitia yang lagi ngejar deadline. | *The First Point* (Hub) & *Bell Observatory* (Shortcut) |
| **Pip** *(Mini-Lens Drone)* | Drone lensa bundar kecil melayang dengan satu sayap kristal retak dan cahaya ungu redup. | Penakut, tukang protes, cerewet tapi loyal; bertindak sebagai pemandu komedi di menara. | *Lower Perimeter* → mengikuti di beberapa titik aman & pindah ke Hub |
| **Kak Kora** *(The Lantern Keeper)* | Sosok penjaga lentera pengelana berjubah ungu tua dengan tongkat kristal gantung. | Kalem, bijak, agak sarkas melihat sistem pengawasan menara yang kelewatan. | *Lens Gallery* → pindah ke *Quiet Garden* (Hub) |
| **The Unblinking Warden** *(Boss 1)* | Golem menara ramping setinggi 3× TARA, berkepala lensa raksasa berbingkai emas-ungu, dengan 3 perisai *facet* melayang. | Kaku, formal, berbicara seperti sistem protokol yang tertekan; sebenarnya kelelahan dan takut gagal menjaga amanah. | *The Unblinking Chamber* (Puncak Menara) |

---

## 4. Lima Poin Cerita Naratif Utama (Bahasa Indonesia Kasual & Gaul)

Berikut **5 titik balik cerita utama** yang menggerakkan emosi, misi, dan pemahaman TARA sepanjang 3–4 jam petualangan Chapter 1.

---

### Poin Naratif 1 — *"Atrium Mati Lampu & Panggilan Pertama"*
* **Lokasi:** `HUB_01` — *The First Point (Crystal Atrium)*
* **Konteks Cerita:** TARA terbangun di ruang pusat *First Light* yang dingin dan temaram. *The Choice Stone* di tangannya bergetar, mengarahkan kilau tipis ke Gerbang Utara. Di dekat meja peta yang berdebu, **Timo** lagi sibuk menepuk-nepuk kompas kristalnya yang mati.
* **Tujuan Gameplay:** Tutorial gerak dasar, menyalakan *Resting Anchor* pertama, bicara dengan Timo, dan membuka gerbang Chapter 1.
* **Naskah Dialog Utama:**
  > **Timo:** *"Woy, akhirnya melek juga nih pemegang Choice Stone! Dari tadi aku nungguin sampe sarang laba-laba bikin kontrak sewa di kepalaku."*  
  > **TARA:** *"Hehe, maaf Bang Timo, baru nge-charge. Btw ini kenapa Atrium gelap banget sih? Kayak lagi pemadaman bergilir se-Vistara."*  
  > **Timo:** *"Bukan pemadaman biasa, Tar. Jaringan First Light putus total! Nih, lihat Gerbang Utara—dari tadi kedip-kedip sinyal darurat terus. Komisi Pengawasan di Watcher's Spire kayaknya lagi mode parno akut."*  
  > **TARA:** *"Parno gimana maksudnya?"*  
  > **Timo:** *"Semua lampu sorot dinyalain, pintu dikunciin, siapa aja yang gerak dikit langsung dicurigain! Nih bawa sketsa peta kasarku. Coba cek ke sana, beresin masalahnya sebelum seluruh menara ngunci diri selamanya!"*  
  > *(Pilihan Dialog TARA)*:  
  > - `[A]` *"Siap, Bang! Aku langsung meluncur ke utara sekarang!"* *(Timo kasih 15 Facet Shard buat modal awal)*  
  > - `[B]` *"Santuy, aku keliling Atrium bentar dulu deh, siapa tahu ada petunjuk."* *(Timo nunjukin lokasi Memory Wall & batu catatan gerak)*

---

### Poin Naratif 2 — *"Kena Sorot di Pintu Masuk & Ketemu Pip si Drone Parno"*
* **Lokasi:** `W1_R01` — *Lower Perimeter (Gatehouse)*
* **Konteks Cerita:** Baru saja TARA melangkah ke menara, sirene pelan berbunyi dan lampu sorot kuning menyapu lorong. Di balik tiang batu yang rendah, sebuah drone lensa kecil bernama **Pip** sedang sembunyi sambil bergetar. Sayap kristalnya retak sehingga ia tidak bisa terbang tinggi.
* **Tujuan Gameplay:** Mengenalkan mekanika **Stealth / Crouch Walk** di bawah *Scan Beam*, mengambil komponen lensa kecil untuk menolong Pip, dan bertarung melawan *Watchling* pertama.
* **Naskah Dialog Utama:**
  > **Pip:** *"STOOOP! Jangan gerak! Jangan ngepak! ... Eh bentar, kamu burung hantu kan? Bukan pasukan penyabotase?"*  
  > **TARA:** *"Bukan dong, santuy aja. Aku TARA. Ini kenapa lorong depan banyak banget lampu sorotnya? Mau syuting film?"*  
  > **Pip:** *"Syuting apaan! Bosku di puncak lagi overthinking parah! Sejak cahaya utama padam, dia bikin aturan baru: 'Siapa pun yang berdiri tegak di jalur sorot, auto dianggap ancaman!'"*  
  > **TARA:** *"Waduh, masa berdiri aja salah? Terus kamu ngapain ngumpet di pojokan?"*  
  > **Pip:** *"Sayap lensaku kesenggol Watchling gara-gara aku telat nunduk. Tolong ambilin serpihan kristalku di lorong sebelah dong, Tar. Kalau aku sembuh, aku bantu tunjukin celah buta di menara ini!"*
* **Dampak Cerita:** Setelah TARA menunduk melewati *Scan Beam* dan mengambil *Pip's Lens Shard*, Pip kembali melayang dan jadi *companion* suara/pemandu di beberapa ruangan penting.

---

### Poin Naratif 3 — *"Cermin yang Ditutup & Dilema di Lens Gallery"*
* **Lokasi:** `W1_R06` — *Lens Gallery (The Blind Mirrors)*
* **Konteks Cerita:** Setelah menyelesaikan teka-teki urutan lampu di *The Measured Hall* (`W1_R04`) dan mengalahkan *Mini-Boss Grand Watchling*, TARA masuk ke *Lens Gallery*. Semua cermin raksasa di sini ternyata sengaja dibalik menghadap dinding oleh protokol menara agar "tidak ada sinyal luar yang terlihat". Di ruang tengah yang dikelilingi laser pengaman, **Kak Kora** sedang duduk santai di atas peti kristal sambil minum teh dingin karena terkurung.
* **Tujuan Gameplay:** Memakai **Crystal Throw** untuk memutar cermin sudut dan mengaktifkan *Lumen Node*, menemukan **Prototype Focus Lens (Tier 1)**, lalu mengambil **Pilihan Penting Chapter 1**.
* **Naskah Dialog Utama:**
  > **Kak Kora:** *"Wah, akhirnya ada tamu yang nggak cuma bunyi 'bip-bip' doang. Kamu pembawa Choice Stone, ya?"*  
  > **TARA:** *"Iya, Kak! Kok Kak Kora malah santai-santai di tengah ruangan penuh laser begini?"*  
  > **Kak Kora:** *"Habis mau gimana lagi, dek. Semua cermin dibalik sama si Warden. Katanya biar nggak ada celah pengawasan dari luar. Padahal gara-gara itu, cahaya dari dalam juga nggak bisa keluar. Pengawasan yang berlebihan itu bikin orang jadi buta arah."*  
  > **Pip:** *"Eh tapi bener juga sih, Kak. Warden jadi makin curiga justru karena dia nggak bisa lihat kondisi luar lagi!"*  
  > **Kak Kora:** *"Nah, itu poinnya. Eh Tar, panel daya di sini cuma cukup buat nyalain satu sirkuit besar sekarang: mau nyalain **Jalur Pulang** biar aku bisa buka pintu darurat ke Hub sekarang, atau nyalain **Lift Ruang Rahasia Atas** buat kamu ambil perlengkapan dulu?"*
* **Momen Pilihan ("Satu Pilihan Seribu Perubahan"):** Pemain memilih antara menolong Kak Kora keluar duluan vs membuka akses Gudang Lensa Atas dulu (lihat detail dampak di Bagian 5). Di akhir area ini, Kak Kora/Pip membantu merakit **Prototype Focus Lens** (Tier 1) dari sisa cermin galeri—alat ini penting untuk menghadapi teka-teki puncak dan *Boss Fight*.

---

### Poin Naratif 4 — *"Lonceng Badai & Tekanan di Bell Observatory"*
* **Lokasi:** `W1_R10` — *Bell Observatory (High Spire)*
* **Konteks Cerita:** Memasuki menara bagian atas yang terbuka ke langit malam penuh angin. Semakin dekat TARA ke puncak, getaran lonceng pengawasan berbunyi berat, disertai proyeksi suara **The Unblinking Warden** yang menggema kaku ke seluruh menara.
* **Tujuan Gameplay:** Platforming vertikal intensif (*Updrafts + Wing Glide + Bounce Pads + Moving Lifts*), menyelaraskan 3 Lonceng Peringatan dengan serangan sayap/kristal, dan mendengarkan pengakuan tak langsung Warden.
* **Naskah Dialog Utama:**
  > **Suara Warden (Gema Menara):** *"PERINGATAN. PENYUSUP TELAH MELEWATI GALERI. MENGAPA KAMU TERUS NAIK? DI ATAS SINI HANYA ADA BEBAN PENGAWASAN."*  
  > **TARA:** *"Waduh, suaranya berat banget, vibes-nya kayak lagi disidang! Tapi dengerin deh, Pip—dia kedengaran bukan marah, tapi panik."*  
  > **Pip:** *"Iya... aku ingat sebelum jaringan putus, dia nggak pernah tidur berhari-hari demi ngecek setiap titik cahaya. Pas First Light mati, dia merasa itu salah dia."*  
  > **TARA:** *"Berarti dia bukan penjahat. Dia cuma takut gagal sendirian. Yuk kita bunyiin tiga lonceng ini biar badainya tenang, terus kita ajak ngobrol baik-baik di atas—walau kayaknya tetap bakal adu mekanik dulu sih."*

---

### Poin Naratif 5 — *"Duel Tanpa Kedip & Cahaya Baru dari Puncak"*
* **Lokasi:** `W1_R12` — *The Unblinking Chamber (Apex)*
* **Konteks Cerita:** TARA tiba di puncak menara. Di tengah arena melingkar dengan dua pilar pelindung, **The Unblinking Warden** melayang tenang dengan satu lensa besar yang menyala amber menyilaukan.
* **Tujuan Gameplay:** Pertarungan Boss 3 Fase memanfaatkan **Focus Lens** untuk membaca *Sightline*, menembus *False Marks*, dan menghancurkan *Anchor Sigils*, diikuti pemurnian boss dan pengaktifan **True Focus Lens**.
* **Naskah Dialog Pra-Boss:**
  > **Warden:** *"SUBJEK TARA. KAU TIDAK MENGIKUTI PROTOKOL JAGA JARAK. HENTIKAN LANGKAHMU SEBELUM AKU MEMATIKAN SELURUH MENARA."*  
  > **TARA:** *"Pak Warden, dengerin dulu! Menutup semua jalan dan curiga sama semua orang itu nggak bikin Vistara aman. Kalau nggak ada yang berani melangkah, cahaya nggak bakal pernah nyambung lagi!"*  
  > **Warden:** *"SATU KELENGAHAN BERARTI KEHANCURAN. AKU TIDAK BOLEH BERKEDIP. MULAI PROSEDUR PENAHANAN!"*
* **Naskah Dialog Pasca-Boss (Pemurnian):**
  *(Setelah inti lensanya retak bersih oleh Crystal Burst, cahaya merah-amber Warden meredup menjadi ungu lavender yang tenang. Ketiga perisai facetnya turun dan mengorbit pelan.)*
  > **Warden:** *"Sistem... berhenti. Penglihatanku... jernih kembali. Jadi ini rasanya berhenti menahan segalanya sendirian..."*  
  > **TARA:** *"Nggak apa-apa, Pak. Niat Bapak baik kok, cuma cara jaganya aja yang kelewatan kaku. Sekarang istirahat aja, biar aku yang lanjut nyambungin wilayah lain."*  
  > **Warden:** *"Terima kasih, penjaga kecil. Ambillah **Focus Lens** ini secara utuh. Kini mata tidak lagi dipakai untuk mencurigai bayangan—tapi untuk menemukan jalan yang sempat tersembunyi."*  
  > *(TARA mengangkat **The Choice Stone**. Pilar cahaya ungu menjulang dari puncak menara, menyinari langit, dan menembakkan garis koneksi pertama ke arah Atrium Hub!)*

---

## 5. Sistem Pilihan Bermakna (*Satu Pilihan Seribu Perubahan*)

Sesuai Pilar B GDD (*One Choice, Many Consequences*), Chapter 1 memiliki **2 Titik Pilihan Nyata** yang tidak sekadar kosmetik dialog, melainkan mengubah kondisi level dan Hub tanpa membuat pemain *softlock*:

### Pilihan #1 — Sirkuit Daya di *Lens Gallery* (`W1_R06`)
* **Opsi A: "Bebasin Kak Kora Dulu!" (Jalur Sosial & Keamanan)**
  * **Dampak Langsung:** Pintu darurat ke Hub langsung terbuka. Kak Kora segera pindah ke *Quiet Garden* di *The First Point* dan memberimu **Lantern Charm (+10% kecepatan isi Crystal Energy)** lebih awal.
  * **Konsekuensi Level:** Jalur menuju Gudang Atas (`W1_R08`) tetap terkunci untuk sementara—pemain harus memutar lewat *Bell Observatory* setelah dapat kunci cadangan.
* **Opsi B: "Buka Lift Gudang Atas Dulu!" (Jalur Eksplorasi & Gear)**
  * **Dampak Langsung:** Lift menuju *Secret Cache* langsung aktif; TARA mendapat **Lumen Fragment (+1 Max Crystal Energy / Max Heart)** sebelum naik ke *Bell Observatory*.
  * **Konsekuensi Level:** Kak Kora baru bisa keluar setelah Warden dimurnikan (saat keluar menara ia sempat bercanda: *"Wah, beneran ditinggalin ngopi dulu nih aku tadi!"*), namun tetap memberi *Lantern Charm* saat bertemu di Hub.

### Pilihan #2 — Sikap terhadap *Memory Echo* Terakhir di *The Measured Hall* (`W1_R05`)
* Di ruang arsip pengawasan lama, TARA menemukan *Log Kesalahan Pengawas Muda* (catatan lama tentang bagaimana kegagalan kecil dulu berujung aturan ketat). Pemain memilih cara merespons gema tersebut:
  * **Opsi A (*Empati*):** *"Salah sekali bukan berarti semuanya harus dikunci."* → Saat melawan Warden di Fase 3, jeda istirahat (*Exposed Core window*) Warden sedikit lebih panjang (+0,5 detik) karena resonansi empati TARA menenangkan protokolnya.
  * **Opsi B (*Disiplin Tegas*):** *"Aturan tetap perlu, tapi harus jelas batasnya."* → TARA mendapat bonus **+25% Crystal Parry / Sword Critical Damage** selama 1 run di puncak menara, dan dialog penutup Warden menyinggung keseimbangan antara disiplin dan kepercayaan.

---

## 6. Mekanika Permainan Inti: Rintangan Bertema Pengawasan

Semua rintangan di *The Watcher's Spire* dirancang dari satu ide sentral: **"Melihat, Menghindari Sorotan, dan Memanfaatkan Celah Buta (*Blind Spots*)"**.

### 6.1 *Searchlight / Scan Beam* (Lampu Sorot Pengintai)
* **Visual:** Kerucut cahaya amber pucat yang bergerak menyapu lantai secara periodik (memanfaatkan *2D ray-cast lighting* engine agar pilar/tembok benar-benar membentuk **bayangan aman** di belakangnya!).
* **Perilaku:**
  * Jika TARA **berdiri atau berlari** di dalam kerucut cahaya selama > 0,35 detik → memicu **Lockdown Alert**: sirene berbunyi, gerbang ruangan terkunci sementara selama 6 detik, dan muncul 1 *Watchling* / menara menembakkan 2 *Stasis Shard* ke posisi TARA.
  * **Cara Melewati:**
    1. **Crouch / Stealth Walk (`S`):** Menunduk di balik pilar pendek (*Low Cover*) atau berjalan jongkok di bawah sinar yang diarahkan sedikit tinggi.
    2. **Shadow Hiding:** Berdiri di sisi pilar yang terhalang bayangan (*ray-cast shadow zone*).
    3. **V-Dash / Dash (`Shift`):** Meluncur cepat menembus kerucut sinar sebelum bar deteksi penuh!

### 6.2 *Observation Sequence Panels* (Panel Urutan Observasi)
* **Konsep:** Menguji pilar *Observe Before Acting*—pemain tidak boleh asal mukul sakelar!
* **Mekanisme:** Di ruangan puzzle, ada 3 sampai 4 lentera/lensa kristal di latar belakang yang berkedip secara berurutan (misal: `Ungu Kiri → Emas Tengah → Lilac Kanan`) dengan suara *chime* berbeda tiap titik.
* **Aksi Pemain:** Amati polanya sampai selesai, lalu pukul/tembak kristal sakelar di ruangan dengan urutan yang sama. Jika salah urutan, muncul bunyi *buzz* pelan dan pola diulang lagi (tanpa menghukum HP pemain).

### 6.3 *Acoustic / Measured Floor Plates* (Lantai Sensor Gerak)
* **Visual:** Lempeng lantai ungu gelap dengan garis emas tipis yang bergetar saat diinjak.
* **Perilaku:** Jika TARA **mendarat keras** atau **berlari penuh** di atasnya, sensor memicu turunnya gerbang laser atau duri pengaman di ujung lorong.
* **Cara Melewati:** Berjalan dengan **Stealth Walk (Crouch-Walk)** atau melayang perlahan dengan **Wing Glide** melewati lempeng lantai.

### 6.4 *Rotating Prism Mirrors* (Cermin Pembelok Cahaya)
* **Mekanisme:** Cermin kristal berdiri yang bisa diputar 45°/90° ketika dipukul dengan **Crystal Sword**.
* **Fungsi Ganda:**
  1. Memantulkan tembakan **Crystal Throw** TARA ke sudut yang tak terjangkau untuk menyalakan **Lumen Node** tersembunyi.
  2. Membelokkan sinar laser pengawas permanen agar arahnya menjauh dari jalur platforming TARA.

### 6.5 *Focus Lens* (Kemampuan Khas Chapter 1 — Dual Tier)
Agar mekanika Lensa Fokus terasa menyatu dari tengah Chapter 1 hingga Boss Fight dan eksplorasi pasca-boss:
* **Tier 1 — *Prototype Focus Lens* (Didapat di *Lens Gallery* sebelum naik ke puncak):**
  * Diaktifkan dengan menahan/menekan tombol khusus (`E` / tombol Lens di HUD).
  * Menguras sedikit *Crystal Energy* secara perlahan selama aktif.
  * **Efek:** Menampilkan garis bidik (*Sightlines*) musuh, membedakan jebakan asli vs ilusi (*False Marks*), dan menampakkan *Platform Phantom* dalam radius dekat di sekitar TARA.
* **Tier 2 — *True Focus Lens / Clairvoyant Sight* (Didapat setelah memurnikan *The Unblinking Warden*):**
  * **Gratis energi** (toggle bebas tanpa batas waktu) dan jangkauannya mencakup satu layar penuh.
  * **Efek Tambahan:** Membuka **Hidden Facet Doors** (pintu tembok rahasia), menampilkan **Invisible Bridges** di seluruh *Hidden Watch Route* & Hub, dan mengungkap *Secret Symbols* untuk Chapter 2–5.

---

## 7. Katalog Musuh, Mini-Boss & Koleksi (*Collectibles*)

### 7.1 Musuh Reguler Chapter 1

| Nama Musuh | Bentuk & Siluet | Pola Gerak & Serangan | Cara Mengatasi (*Counterplay*) |
|---|---|---|---|
| **Glimmer Moth** | Ngengat kristal kecil berdebu cahaya ungu-amber. | Mengorbit di sekitar lampu gantung; saat TARA mendekat, memberi flash 350ms lalu menukik miring. | Tunggu ia menukik, hindari ke samping lalu balas dengan *Crystal Sword* atau tembak dari jauh. |
| **Watchling** | Konstruksi penjaga bertudung batu dengan satu lensa pemindai di depan. | Patroli bolak-balik, berhenti setiap 2 detik untuk memancarkan kerucut scan pendek ke depan; kebal serangan depan saat perisainya nyala. | Lompati kepalanya (*Double Jump*) dan serang dari **belakang**, atau tunggu fase scan selesai. |
| **Facet Sentinel** | Konstruksi melayang berbentuk berlian batu dengan inti menyala. | Mengisi energi 500ms (garis bidik terlihat jelas) lalu menembakkan 1–3 *Shard* lurus ke arah TARA. | *Dash* menembus celah tembakan, berlindung di balik pilar, atau tangkis balik saat *timing* pas. |
| **Mute Bell** *(Area Atas)* | Lonceng kristal gantung melayang dengan palu orbit. | Bergetar 700ms lalu melepaskan gelombang kejut radial (*shockwave*) berjarak sedang. | Mundur keluar radius lingkaran telegraph, atau lompat/glide di atas gelombang bawahnya. |

### 7.2 Dua Mini-Boss Chapter 1

1. **Mini-Boss 1: *Grand Watchling* (Lokasi: `W1_R05` — *The Measured Hall*)**
   * Versi besar Watchling dengan dua arah *Scan Beam* (depan + sorot ke atas secara bergantian) dan serangan *Shield Charge*.
   * **Strategi:** Gunakan platform atas di kanan-kiri arena untuk melompat ke punggungnya saat ia selesai *charge* dan menabrak dinding.
   * **Hadiah:** *Measured Crest Key* (membuka pintu ke *Lens Gallery*) + 40 *Facet Shards*.

2. **Mini-Boss 2: *Twin Facet Sentinels* (Lokasi: `W1_R08` — *Upper Lens Vault*)**
   * Dua Sentinel berpasangan: satu bertipe penembak cepat horizontal (*Alpha*), satu bertipe penjatuh shard dari atas (*Beta*).
   * **Strategi:** Manfaatkan *Rotating Prism Mirror* di tengah arena untuk memantulkan *Crystal Throw* TARA ke musuh yang terbang tinggi, sambil pakai *Crystal Sword* untuk menghabisi yang rendah.
   * **Hadiah:** *Lumen Fragment #2* + akses *Shortcut* menuju *Bell Observatory*.

---

## 8. Arsitektur Peta Metroidvania & Pacing 3–4 Jam (14 Ruangan)

Chapter 1 dirancang bukan sebagai lorong satu arah, melainkan **menara bercabang dengan loop dan jalan pintas** agar eksplorasinya terasa seperti Metroidvania sejati:

```mermaid
flowchart TD
    HUB[HUB_01: Atrium of First Light] --> R01[W1_R01: Lower Perimeter Entry]
    R01 --> R02[W1_R02: Searchlight Corridor]
    R02 --> R03[W1_R03: Resting Anchor - Guardhouse]
    R03 -->|Sayap Kiri| R04[W1_R04: The Measured Hall]
    R04 --> R05[W1_R05: Grand Watchling Chamber]
    R03 -->|Sayap Kanan - Butuh Crest Key| R06[W1_R06: Lens Gallery]
    R06 -->|Pilihan A: Jalur Aman| HUB
    R06 -->|Pilihan B / Puzzle Cermin| R07[W1_R07: Mirror Atrium]
    R07 --> R08[W1_R08: Twin Sentinels Vault]
    R06 --> R09[W1_R09: Central Lift Shaft]
    R08 -. Shortcut .-> R09
    R09 --> R10[W1_R10: Bell Observatory]
    R10 --> R11[W1_R11: Apex Resting Anchor]
    R11 --> R12[W1_R12: The Unblinking Chamber - BOSS]
    R12 -->|True Focus Lens| R13[W1_R13: Secret Watch Route]
    R13 --> R14[W1_R14: Hidden Sanctuary - Keepsake]
    R13 -. Turun Cepat ke Hub .-> R03
```

### Rincian Pacing Waktu (Total ±3 Jam 20 Menit – 4 Jam)

| Fase | Ruangan | Aktivitas Utama Pemain | Estimasi Waktu |
|---|---|---|---:|
| **Prolog** | `HUB_01` | Bangun, kenalan sama Timo, cek *Memory Wall*, latihan gerak & *Crystal Throw*. | 15–20 mnt |
| **Sub-Area 1: *Lower Perimeter*** | `W1_R01` – `W1_R03` | Stealth di bawah *Scan Beam*, ketemu Pip, ambil *Pip's Lens Shard*, nyalakan *Anchor* pertama. | 30–35 mnt |
| **Sub-Area 2: *The Measured Hall*** | `W1_R04` – `W1_R05` | Puzzle urutan lampu 3 & 4 tahap, lantai sensor gerak, *Memory Echoes*, lawan **Grand Watchling**. | 45–55 mnt |
| **Sub-Area 3: *Lens Gallery*** | `W1_R06` – `W1_R08` | Ketemu Kak Kora, puzzle pantulan cermin, Pilihan #1, rakit *Prototype Focus Lens*, lawan **Twin Sentinels**. | 45–55 mnt |
| **Sub-Area 4: *Bell Observatory*** | `W1_R09` – `W1_R11` | Pendakian vertikal (*Updrafts, Bounce Pads, Swinging Lanterns*), bunyikan 3 lonceng badai, persiapan di Anchor puncak. | 35–45 mnt |
| **Klimaks: *The Unblinking Chamber*** | `W1_R12` | Duel 3 fase lawan **The Unblinking Warden** dengan *Focus Lens*, cutscene pemurnian, dapat **True Focus Lens**. | 25–35 mnt |
| **Epilog & Backtracking Rahasia** | `W1_R13` – `W1_R14` + `R01–R07` | Uji *True Focus Lens* buka pintu gaib, berburu *Memory Echo* tersisa, ambil **TARA Keepsake #1**, balik ke Hub yang berubah terang. | 30–40 mnt |

---

## 9. Boss Utama: *The Unblinking Warden* & Mekanika *Focus Lens*

### 9.1 Desain Arena (`W1_R12: The Unblinking Chamber`)
* **Tata Letak:** Ruang kubah observatorium lebar (`840 × 360` world units, kamera terkunci dengan ruang napas luas).
* **Elemen Arena:**
  * Lantai batu utama dengan **2 Pilar Pelindung Rendah** di sisi kiri-kanan (bisa dipakai buat bersembunyi saat menunduk atau lompat ke atasnya).
  * **3 Platform Melayang di Ketinggian** (platform tengah naik-turun di Fase 2; platform kiri-kanan berubah jadi *Phantom Platforms* yang hanya terlihat jika **Focus Lens** diaktifkan pada Fase 2–3!).
  * **3 Anchor Sigil Tersembunyi** di dinding belakang yang muncul pada Fase 3.

### 9.2 Bagaimana *Focus Lens* Dipakai Selama Pertarungan Boss?
Di pertarungan ini, pemain tidak cukup hanya membabi buta memukul. **Focus Lens** adalah kunci untuk membaca kebenaran di balik sistem pengawasan Warden:
1. **Mengungkap *Sightlines* (Garis Bidik):** Laser dan tembakan Warden meninggalkan garis bidik tipis sebelum menembak—menyalakan *Focus Lens* membuat jalur amannya berkilau jelas.
2. **Membongkar *False Marks* (Ilusi Peringatan):** Warden menyalakan banyak titik jebakan palsu agar TARA panik; *Focus Lens* memudarkan jebakan palsu sehingga hanya **titik ledak asli** yang menyala terang!
3. **Menampakkan *Phantom Platforms*:** Memberi pijakan tambahan di udara saat lantai bawah penuh sapuan laser.
4. **Menemukan *Exposed Facet / Anchor Sigil*:** Menyingkap celah retakan pada perisai Warden dan segel sumber energinya di Fase 3.

---

### 9.3 Pola Serangan 3 Fase (*Fair, Readable, & Skill-Based*)

#### **Fase 1 — *Measure (Protokol Pengukuran)* — HP Boss 100% s/d 66%**
Warden melayang tenang di sisi kanan/kiri secara bergantian, dilindungi **3 Perisai Facet Berputar** di bagian depan.
* **Serangan 1 — *Beam Sweep*:** Lensa Warden mengisi cahaya amber selama `900ms`, lalu menyapu lantai dari satu ujung ke ujung lain.
  * *Counter:* Lompat melewati sinar dengan *Double Jump + Glide*, atau menunduk di belakang pilar rendah.
* **Serangan 2 — *Lens Mark*:** 2 titik di lantai menyala selama `800ms` sebelum pecahan kristal jatuh dari atas.
  * *Counter:* Berpindah ke ruang kosong atau pukul *Crystal Throw* ke arah Warden saat ia diam membidik.
* **Serangan 3 — *Facet Guard & Window*:** Selama perisai facet berputar, serangan depan memantul. Setelah melakukan *Beam Sweep*, perisainya berhenti sejajar selama 2 detik—atau jika pemain menyalakan **Focus Lens**, terlihat **1 facet yang retak ungu** yang bisa dihancurkan langsung dari depan dengan *Crystal Sword* untuk membuat Warden *stagger*!

#### **Fase 2 — *Overlook (Ilusi Pengawasan)* — HP Boss 66% s/d 33%**
*Transisi:* Warden naik ke tengah arena dan menggema: *"DATA TIDAK LENGKAP. AKTIFKAN PEMINDAIAN GANDA!"*
* **Serangan 1 — *Double Cross-Sweep*:** Dua sinar laser menyilang dari atas ke bawah dengan jeda ritmis. Platform pinggir arena menghilang menjadi transparan—pemain **mengaktifkan Focus Lens** untuk melihat **Phantom Platforms** sehingga bisa bertengger aman di udara!
* **Serangan 2 — *False Mark Barrage*:** Warden menandai **5 titik** di lantai secara bersamaan! Tanpa *Focus Lens*, semua terlihat berbahaya; **dengan Focus Lens aktif**, 3 titik palsu berubah redup abu-abu dan hanya **2 titik asli** yang menyala merah-ungu tajam. Pemain berdiri santai di titik palsu lalu balas menembak *Crystal Throw* ke lensa Warden!
* **Serangan 3 — *Mirage Clone*:** Warden membelah jadi 2 proyeksi di kiri dan kanan. *Focus Lens* mengungkap mana yang bayangan (garis tepinya bergetar) dan mana tubuh asli yang menghasilkan *damage* penuh saat diserang.

#### **Fase 3 — *Clear Sight (Kejernihan Pandangan)* — HP Boss 33% s/d 0%**
*Transisi:* Lensa Warden retak sedikit; perisainya berputar lebih cepat membentuk **Overdrive Dome** yang kebal serangan langsung.
* **Serangan 1 — *Ring Pulse*:** Warden melepaskan 2 gelombang cincin radial beruntun dari tengah arena (gelombang bawah dilompati, gelombang tengah di-*dash* atau di-*glide*).
* **Serangan 2 — *Anchor Sigil Lock (Mekanik Pamungkas Focus Lens)*:** Untuk membuka pelindung *Overdrive Dome*, Warden menambatkan energinya ke **3 Anchor Sigil Tak Kasat Mata** yang melayang di sudut arena.
  * Pemain menyalakan **Focus Lens** → ketiga *Anchor Sigil* berkilau terang → TARA melompat/memakai *Phantom Platforms* dan menghancurkan ketiganya dengan *Crystal Sword* atau *Crystal Throw*.
* **Serangan 3 — *Final Pattern & Exposed Lens*:** Begitu ketiga sigil hancur, perisai Warden runtuh! Ia melepaskan satu pola sapuan terakhir yang jelas telegraph-nya (`1100ms`), lalu jatuh ke tengah arena dengan **Exposed Core (Lensa Inti Terbuka)** selama **4 detik**.
* **Momen Kemenangan:** Menghajar inti terbuka dengan kombo 5-hit *Crystal Sword* atau *Crystal Burst* memicu animasi *slow-motion* ringan, ledakan partikel ungu-lilac yang elegan (tanpa gore), dan memurnikan *The Unblinking Warden*!

---

## 10. Side-Quest, *Memory Echoes*, & Sistem Upgrade

Untuk mengisi durasi **3–4 jam** dengan aktivitas yang bermakna (*zero boring grind*):

### 10.1 Daftar Side-Quest Chapter 1
1. **Sketsa Sang Kartografer (*Timo's Map Fragments*):**
   * *Tugas:* Temukan **3 Map Fragment** yang terselip di *Lower Perimeter*, *Measured Hall*, dan *Lens Gallery*.
   * *Hadiah:* Peta Chapter 1 terbuka 100% lengkap dengan penanda ruang rahasia + **60 Facet Shards**.
2. **Kalibrasi Sayap Pip (*Pip's Calibration*):**
   * *Tugas:* Setelah menolong Pip di awal, ajak Pip memindai 3 *Vantage Point* (titik pandang tinggi) di menara.
   * *Hadiah:* Mengungkap posisi *Hidden Lumen Fragment* di peta & dialog komedi ekstra dari Pip.
3. **Lentera Penjaga (*Kak Kora's Lost Wick*):** *(Pasca bertemu Kak Kora)*
   * *Tugas:* Ambil sumbu lentera kristal di ruang bawah *Bell Observatory*.
   * *Hadiah:* Mengaktifkan *Quiet Garden Lamp* di Hub + membuka diskon upgrade di Resting Anchor.

### 10.2 Katalog *Memory Echoes* (6 Fragmen Lore Wajib/Opsional)
1. **Echo #1 — *Hari Pertama Cahaya*:** Suara riang awal peresmian menara; menunjuk bahwa dulu menara selalu terbuka bagi pengelana.
2. **Echo #2 — *Laporan yang Terputus*:** Rekaman terakhir dari *Broken Horizon* sebelum jembatan luar putus—awal mula Warden mulai cemas.
3. **Echo #3 — *Perdebatan di Galeri*:** Kak Kora menasihati Warden agar tidak membalik cermin, tapi Warden bersikeras demi keamanan.
4. **Echo #4 — *Catatan Pengawas Muda*:** *(Lokasi Pilihan #2)* Kisah kecil tentang penjaga yang dimarahi karena salah catat jadwal, memicu aturan ketat tanpa toleransi.
5. **Echo #5 — *Lonceng Kesepian*:** Bisikan kelelahan Warden yang sadar dirinya mulai tidak memercayai siapa pun.
6. **Echo #6 — *Rahasia Dibalik Lensa*:** *(Di `W1_R14` setelah dapat True Focus Lens)* Petunjuk awal tentang **apa yang sebenarnya memutus First Light**—menggoda misteri menuju Chapter 2–5!

### 10.3 Sistem Upgrade di *Resting Anchor* (Berbasis *Lumen Fragment* & *Facet Shard*)
* **Feather Heart +1** *(Butuh 2 Lumen Fragments)*: Menambah kapasitas nyawa TARA dari 5 menjadi 6 hati.
* **Resonance Core I** *(80 Facet Shards)*: Memperbesar kapasitas energi *Crystal Throw* & mempercepat regenerasi.
* **Swift Pinion** *(100 Facet Shards)*: Mengurangi cooldown *V-Dash* sebesar 18% (sangat membantu untuk menembus *Scan Beam*).
* **Observer's Charm** *(Hadiah Pilihan/Quest)*: Saat *Focus Lens* aktif, kecepatan gerak TARA tidak melambat dan jarak pantulan kristal bertambah.

---

## 11. Arahan Visual, Pencahayaan 2D, & Audio Chapter 1

### 11.1 Palet Warna Resmi (Berbasis *Identity Book & GDD*)
* **Bayangan & Struktur Utama:** *Ink Black* (`#0F0A1E`), *Charcoal Violet* (`#1A1230`), *Deep Violet* (`#2D1B69`).
* **Material Menara & Batu:** *Royal Purple* (`#4A2C8A`) dengan aksen *Slate Grey* dan *Dusty Lavender*.
* **Cahaya TARA & Pemurnian:** *Vistara Purple* (`#6B3FA0`), *Amethyst* (`#845CBC`), *Soft Lilac* (`#B99AE1`), *Lavender Mist* (`#EDE6F8`).
* **Cahaya Pengawasan (Antagonis Sementara):** *Amber Pucat* (`#E6C875` / `#C9A84C` terbatas) — dipakai khusus untuk *Scan Beam*, mata lensa Warden sebelum dimurnikan, dan *telegraph* bahaya agar kontras langsung terbaca.

### 11.2 Pemanfaatan *2D Ray-Cast Lighting*
* Cahaya ungu *The Choice Stone* TARA selalu memancar dan terhalang oleh pilar dan lantai batu.
* Lampu sorot pengawas (*Scan Beam*) menghitung jarak pandang nyata terhadap pilar penghalang—jika TARA berjongkok di belakang balok batu, bayangan di belakang batu benar-benar melindungi TARA secara visual maupun mekanik!
* Ketika **True Focus Lens** diaktifkan, seluruh layar mendapat filter kontras ungu dingin tipis (*subtle tint*, bukan neon berlebih) dan objek tersembunyi menyala dengan tepian *pixel-crisp* warna *Soft Lilac*.

### 11.3 Arahan Audio & Musik
* **Eksplorasi Menara:** Detak mekanik lembut seperti jam astronomi, hembusan angin malam di ketinggian, dan nada piano/synth kristalin tipis.
* **Saat Terdeteksi *Scan Beam*:** Efek suara *crystalline ping* berirama cepat (tanpa suara sirine polisi yang merusak atmosfer fantasi).
* **Boss Fight (*The Unblinking Warden*):** Musik orkestra-chiptune 16-bit yang terstruktur bertahap sesuai Fase 1 → Fase 2 → Fase 3; setiap transisi fase menambah lapisan perkusi dan arpeggio cepat tanpa memotong lagu dari awal.
* **Saat Pemurnian:** Denting kristal panjang yang harmonis (*radial shimmering swell*), lalu musik menara berubah menjadi hangat dan damai.

---

## 12. Koneksi ke Hub (*The First Point*) & Pemicu Chapter 2

Begitu TARA kembali ke **The First Point** setelah menyelesaikan *The Watcher's Spire*:
1. **Perubahan Visual Hub:**
   * Lentera observatorium besar di langit-langit *Crystal Atrium* menyala permanen, memancarkan sinar ungu lembut ke lantai.
   * **Memory Wall** menampilkan *Region Seal #1 (Simbol Lensa Mata Ungu)* beserta semua *Memory Echo* Chapter 1 yang bisa diputar ulang kapan saja.
   * **Pip** dan **Kak Kora** menetap di sudut *Quiet Garden* sambil memberi dialog baru yang santai.
   * Satu jembatan cahaya tersembunyi di sisi atas Hub kini terlihat berkat **True Focus Lens**—membawa TARA ke ruang bonus kecil berisi pesan penyemangat dan *Facet Shards* ekstra.
2. **Pemicu Menuju Chapter 2 (*The Broken Horizon*):**
   * **Timo** memanggil TARA karena sinyal cahaya dari menara berhasil memantul ke timur, menampakkan reruntuhan tebing berangin tempat gerbang kedua berada:
   > **Timo:** *"Gokil, Tar! Lampu menara utara udah nyala terang banget dari sini! Eh tapi barusan pas kita sorot ke timur... jembatan menuju Broken Horizon kelihatan putus parah. Siap lanjut ke Komisi Kedua?"*

---

*Dokumen ini menjadi baseline desain resmi untuk implementasi Story Mode Bab 1 (The Watcher's Spire) pada proyek **VISTARA: The Lost Light of VISTARA**.*
