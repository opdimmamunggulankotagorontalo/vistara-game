# VISTARA: THE LOST LIGHT OF VISTARA
## Game Design Document (GDD) — Master Design Specification

> **Tagline:** *One Choice. One Movement. A Thousand Changes.*    
> **Versi dokumen:** 1.0 FINAL  
> **Status:** FINAL APPROVED — master design baseline untuk prototype 0.1  
> **Brand basis:** OPDIM VISTARA 2026–2027 — Madrasah Aliyah Muhammadiyah Unggulan Kota Gorontalo  
> **Genre:** 2D side-scrolling action-platformer, Metroidvania, atmospheric dark fantasy  
> **Target utama:** Browser desktop dan mobile (landscape)  
> **Rekomendasi engine:** Phaser 4 + TypeScript + Vite, dengan React sebagai shell/UI website  
> **Dokumen ini:** Spesifikasi desain, bukan source code game yang sudah selesai.
> **Persetujuan desain:** Keputusan Final Approval dari pemilik proyek telah diterapkan. Lihat Bab 22 dan Bab 26 untuk decision register dan batas implementasi teknis.

---

# 0. Cara Membaca Dokumen Ini

Dokumen ini sengaja membedakan tiga jenis informasi agar identitas VISTARA tidak tercampur dengan elemen fiksi game.

- **[KANON VISTARA]** — informasi yang berasal dari OPDIM VISTARA Identity Book dan visual TARA yang diberikan. Nama, makna, nilai, serta aturan identitas tidak boleh diubah secara sembarangan.
- **[DESAIN GAME]** — keputusan kreatif yang diusulkan khusus untuk game: cerita, dunia fantasi, lokasi, musuh, boss, mekanik, item, dan nama-nama fiksi.
- **[KEPUTUSAN TEKNIS]** — rekomendasi implementasi yang perlu diuji saat produksi.

**Prinsip kehati-hatian:** nama lima komisi dan filosofi VISTARA adalah inspirasi yang bersumber dari identitas organisasi. Sebaliknya, nama wilayah seperti *The Watcher's Spire*, nama boss, nama relic, peta, konflik, dan karakter pendukung adalah ciptaan untuk game dan bukan keterangan resmi tentang OPDIM.

## 0.1 Sumber dasar

1. **OPDIM VISTARA 2026–2027 Identity Book**, khususnya bagian sistem warna, bahasa visual, prinsip desain, filosofi TARA, sistem karakter, ekspresi, pose, aturan penggunaan TARA, motion identity, profil OPDIM, dan struktur lima komisi.
2. **Ilustrasi TARA yang diberikan dalam percakapan** sebagai referensi visual tambahan: burung hantu antropomorfik, bulu ungu-lilac, kristal ungu, pakaian sekolah bergaya blazer/jaket dan dasi, celana panjang, serta sepatu.
3. **Repositori GitHub kandidat yang berhasil diperiksa:** `Mikhayl-05/game-pendekar`, branch `open-world`, sebuah repositori privat yang berisi game *Hutan Naga*. Nama repositori yang diminta sebelumnya, `Mikhayl-05/pendekar-naga`, tidak berhasil ditemukan persis. Karena itu, analisis teknis repositori dalam dokumen ini secara eksplisit merujuk pada `game-pendekar` sebagai kandidat terdekat yang dapat diakses, bukan menyatakan bahwa kedua nama repo itu identik.
4. **Dokumentasi resmi Phaser 4** untuk rekomendasi engine dan pipeline browser. Pada saat penyusunan dokumen ini, halaman rilis resmi yang diperiksa menampilkan Phaser 4.2.1 sebagai rilis Phaser 4 terbaru yang tercantum.

## 0.2 Keputusan Final Approval yang telah dikunci

Keputusan berikut berasal dari persetujuan pemilik proyek dan berlaku sebagai baseline GDD 1.0 FINAL:

| Area | Keputusan final | Status |
|---|---|---|
| Iris TARA | Ungu seperti ilustrasi TARA yang diberikan | **Disetujui** |
| Kostum TARA | Kostum resmi seperti ilustrasi, ditambah aksesori kristal yang tidak mengubah siluet/identitas sekolah | **Disetujui** |
| Judul game | **VISTARA: The Lost Light of VISTARA** | **Disetujui** |
| Platform | Browser desktop dan mobile; mobile landscape menjadi mode utama yang diuji | **Disetujui** |
| Atmosfer | Perpaduan eksplorasi misterius ala Metroidvania dan komposisi gothic yang dramatis; tanpa gore berlebihan | **Disetujui** |
| Cerita | Kompleks dan kaya lore, sejarah dunia, NPC, misteri, dan environmental storytelling | **Disetujui** |
| Lima komisi | Gabungan representasi wilayah fantasi dengan referensi nilai/fungsi lima komisi; bukan penggambaran literal orang/komisi sebagai musuh | **Disetujui** |
| Skala produksi | Prototype 0.1 terlebih dahulu, lalu ekspansi ke lima wilayah | **Disetujui** |
| Repo GitHub pembanding | Belum dapat dipastikan apakah `game-pendekar` adalah repo yang dimaksud dengan “pendekar-naga” | **Belum terkonfirmasi; tidak menghambat GDD** |
| Pencahayaan | Ingin memakai pendekatan ray-traced lighting untuk meningkatkan kedalaman dan realisme cahaya, dengan fallback yang aman untuk browser/mobile | **Disetujui sebagai sasaran visual; implementasi dibatasi spesifikasi Bab 14.16** |

Persetujuan ini mengunci arah desain, bukan berarti semua aset final, performa, atau implementasi sudah selesai. Semua angka teknis yang disebut sebagai baseline tetap wajib divalidasi melalui prototype pada perangkat nyata.

---

# 1. Ringkasan Eksekutif

## 1.1 High concept

**VISTARA: The Lost Light of VISTARA** adalah game 2D pixel-art side-scrolling tentang TARA, maskot burung hantu muda VISTARA, yang menjelajahi dunia fantasi bernama Vistara. Dunia tersebut terhubung oleh satu sumber cahaya kristal yang melemah. Lima wilayah telah kehilangan keterhubungan dan fungsi masing-masing. TARA harus mengamati, memilih, bergerak, memulihkan hubungan, dan menyebarkan kembali cahaya.

Pemain merasakan perpaduan antara:

- Eksplorasi ruang yang saling terhubung dan jalur rahasia.
- Platforming presisi, lompatan, dash, glide, dan penggunaan kemampuan yang membuka wilayah baru.
- Pertarungan berbasis pola serangan, telegraph, positioning, guard, parry, dan boss multi-fase.
- Narasi lingkungan, arsip, fragmen ingatan, percakapan NPC, dan pilihan yang memengaruhi pemulihan wilayah.
- Visual pixel art 16-bit modern dengan atmosfer dark fantasy yang elegan, bukan cyberpunk neon.

## 1.2 Fantasi pemain

> “Aku adalah TARA. Aku tidak harus menjadi yang paling besar atau paling kuat. Aku harus melihat dengan jernih, memilih dengan sadar, lalu bergerak agar satu cahaya kecil dapat mengubah dunia.”

Pemain tidak mengendalikan prajurit manusia bersenjata pedang. Pemain mengendalikan seekor burung hantu muda yang bertarung dan menjelajah menggunakan sayap, kecerdasan observasi, dan kristal pilihannya.

## 1.3 Tujuan produk

1. Menghadirkan identitas digital OPDIM VISTARA yang interaktif dan mudah diingat.
2. Menjadikan TARA protagonis yang konsisten dengan master character guide.
3. Menerjemahkan filosofi “Satu Pilihan, Seribu Perubahan” ke dalam cerita dan mekanik, bukan hanya teks slogan.
4. Menghasilkan game yang bisa dimainkan dari browser tanpa instalasi wajib.
5. Membuktikan kualitas gerak, combat, dan atmosfer melalui satu wilayah demo sebelum membangun seluruh dunia.
6. Menyediakan basis kode yang dapat dikembangkan tim OSIS atau developer berikutnya.

## 1.4 Non-goals (hal yang bukan tujuan game)

- Bukan simulator struktur kepengurusan OPDIM secara literal.
- Bukan dokumentasi sejarah resmi atau representasi faktual kegiatan lima komisi.
- Bukan game kompetisi esports atau game neon/cyberpunk.
- Bukan game gore atau horor eksplisit.
- Bukan game yang menjadikan guru, siswa, komisi, atau pihak sekolah sebagai musuh.
- Bukan replika Hollow Knight, Blasphemous, atau game komersial lain. Referensi hanya untuk prinsip genre dan kualitas desain.
- Bukan game yang mengharuskan seluruh dunia selesai dalam satu file HTML tunggal. Satu-file boleh dipakai untuk prototipe pembuktian konsep, tetapi bukan struktur produksi yang disarankan.

## 1.5 Target pengalaman

| Aspek | Target |
|---|---|
| Platform | Browser desktop dan browser mobile |
| Orientasi | Landscape 16:9 |
| Mode | Single-player |
| Gaya | 2D pixel art, atmospheric fantasy |
| Durasi demo awal | 15–30 menit |
| Durasi game penuh (target awal) | 5–8 jam, perlu validasi playtest |
| Tingkat kesulitan | Menantang tetapi adil; boss menguji pola, bukan refleks semata |
| Usia sasaran | Remaja dan umum; konten ramah lingkungan sekolah |
| Bahasa awal | Bahasa Indonesia; opsi teks Inggris dapat ditambahkan |
| Aksesibilitas | Remap controls, ukuran teks, opsi motion, kualitas grafis, kontrol sentuh |

---

# 2. Identitas, Filosofi, dan Pilar Desain

## 2.1 Definisi VISTARA sebagai identitas

**[KANON VISTARA]** VISTARA adalah nama/identitas periode kepemimpinan OPDIM 2026–2027. Dalam Identity Book, nama ini dihubungkan dengan gagasan perluasan, pemekaran, dan keluasan cakrawala.

Motto utama yang harus dipertahankan dalam media game:

> **SATU PILIHAN SERIBU PERUBAHAN**

Dalam bahasa gameplay, prinsip tersebut dibaca menjadi:

1. **Satu Titik / Satu Pilihan:** pemain melihat masalah dan menentukan keputusan.
2. **Satu Gerakan:** pemain melakukan tindakan nyata, menyelesaikan tantangan, dan membangun sinergi.
3. **Seribu Dampak / Seribu Perubahan:** satu tindakan memulihkan banyak koneksi di dunia.

## 2.2 Pilar desain game

### Pilar A — Observe Before Acting

TARA adalah burung hantu; pengamatan adalah karakter inti, bukan animasi kosmetik saja.

Implementasi:
- Musuh memiliki pola dan telegraph yang dapat dipelajari.
- Beberapa jalan tersembunyi memerlukan kemampuan observasi.
- Simbol, arsip, dan objek lingkungan memberi petunjuk visual.
- Pemain yang sabar mengamati memperoleh keuntungan.

### Pilar B — One Choice, Many Consequences

Pilihan pemain memiliki konsekuensi yang terlihat dalam lingkungan.

Implementasi:
- Mengaktifkan satu simpul kristal dapat menghidupkan beberapa jembatan, lampu, elevator, atau jalur.
- Quest NPC dapat mengubah keadaan kecil di hub dan area terkait.
- Pilihan dialog mengubah respons NPC dan detail narasi, bukan membuat cabang cerita yang terlalu mahal untuk diproduksi.

### Pilar C — Movement Creates Connection

Gerakan TARA adalah ekspresi visual dari “satu gerakan”.

Implementasi:
- Wing Glide untuk mengontrol jatuh dan menjangkau platform.
- V-Flash Dash untuk menyeberangi celah dan menerobos penghalang tertentu.
- Crystal Pulse untuk menghubungkan simpul energi.
- Kemampuan baru membuka jalur lama sehingga dunia terasa saling terhubung.

### Pilar D — Elegant Dark Fantasy

Dunia terasa misterius, megah, dan kadang sunyi, tetapi tetap punya kehangatan serta nilai edukatif.

Implementasi:
- Siluet arsitektur kuat dan ruang negatif yang cukup.
- Cahaya ungu yang terkontrol.
- Ancaman dibentuk sebagai makhluk fantasi dan fenomena dunia, bukan individu sekolah.
- TARA tetap karakter yang hangat dan ekspresif.

### Pilar E — Brand Integrity

Setiap layar harus terasa sebagai VISTARA.

Implementasi:
- Palet ungu-lilac sebagai warna dominan.
- Kristal, V-Form, facet, light, particles, orbit, radial expansion, negative space, dan network menjadi bahasa visual.
- TARA tidak menggantikan logo resmi VISTARA atau identitas induk madrasah.

## 2.3 Batas identitas organisasi

**[KANON VISTARA]** Identity Book menegaskan TARA adalah wajah karakter ramah VISTARA, bukan pengganti nama OPDIM dan bukan pengganti logo VISTARA. Dalam media resmi/legal, identitas madrasah dan logo institusi tetap memiliki hierarki yang benar.

Penerapan untuk game:
- Title screen boleh menampilkan logo/wordmark VISTARA bersama nama game.
- TARA tampil sebagai protagonis dan maskot, bukan logo institusi.
- Credits mencantumkan konteks proyek OPDIM VISTARA 2026–2027 dengan hierarki visual yang pantas.
- Jangan mengubah lambang madrasah atau Muhammadiyah menjadi item, senjata, musuh, atau efek sihir.
- Jangan memakai nama atau rupa anggota organisasi nyata sebagai boss tanpa persetujuan eksplisit.

---

# 3. Referensi Genre dan Arah Kreatif

## 3.1 Referensi desain

| Referensi | Yang dipelajari | Yang tidak ditiru |
|---|---|---|
| Hollow Knight | Peta saling terhubung, keterbukaan eksplorasi, kemampuan membuka jalur, atmosfer, boss yang punya pola jelas | Karakter, desain dunia, peta, lore, musik, animasi, sprite, nama, atau asetnya |
| Blasphemous | Komposisi gothic, kontras cahaya-gelap, environmental storytelling, bobot animasi dan suasana | Gore, ikonografi, desain tokoh, senjata, animasi, visual khas, atau asetnya |
| Hutan Naga (repo kandidat) | Sprite berbasis grid karakter, render pixel manual, state combat, particle system, efek kamera, kualitas grafis adaptif, kontrol mobile | Mengganti pendekar menjadi burung hantu tanpa merancang ulang hitbox, animasi, senjata, dan movement |

## 3.2 Arah campuran

Game tidak boleh menjadi “Hollow Knight berwarna ungu” atau “Blasphemous dengan maskot sekolah”. Arah orisinalnya:

- Siluet TARA yang ringan, bulat, dan ramah menjadi kontras dengan bangunan yang tinggi dan berat.
- Kristal menjadi pusat mekanik, bentuk antarmuka, objek puzzle, dan struktur level.
- Pertarungan terasa presisi, tetapi serangan utama berasal dari sayap dan kristal.
- Narasi lebih berorientasi pada pemulihan hubungan, amanah, ilmu, suara, dan kolaborasi daripada kekerasan.

## 3.3 Nada emosi

| Situasi | Nada |
|---|---|
| Hub utama | Hangat, tenang, penuh harapan |
| Eksplorasi area | Misterius, ingin tahu, waspada |
| Ruang rahasia | Hening, kontemplatif, penuh penemuan |
| Pertarungan biasa | Tegang tetapi tidak brutal |
| Boss | Megah, ritualistik, menantang |
| Kemenangan | Lega, bercahaya, memberi dampak |
| Kekalahan | Reflektif, tidak mempermalukan pemain |

---

# 4. Cerita, Dunia, dan Lore

## 4.1 Logline

Di dunia Vistara, satu kristal pernah menyatukan lima wilayah dan menjaga cahaya pengetahuan tetap menyebar. Saat jaringan kristal terputus, wilayah-wilayah kehilangan fungsi dan ingatannya. TARA, penjaga muda yang memegang *The Choice Stone*, memulai perjalanan untuk menemukan sebab keretakan dan memulihkan hubungan antarlima wilayah.

## 4.2 Sinopsis panjang

Dahulu, Vistara dibangun di sekitar **First Light**, sebuah sumber cahaya kristalin. Cahaya itu bukan sekadar energi; ia menjadi penghubung yang memungkinkan setiap wilayah menjalankan tugasnya dan saling mendukung.

First Light memancarkan lima jalur resonansi. Setiap jalur memiliki karakter dan tugas yang berbeda: mengamati keadaan, membuka hubungan dengan dunia luar, menjaga keselarasan di dalam, mendengarkan suara yang tidak terdengar, serta menyimpan dan menyebarkan informasi.

Seiring waktu, jaringan itu retak. Cahaya tidak lagi mengalir dengan seimbang. Menara pengamatan kehilangan fokus. Jembatan menuju dunia luar patah. Aula yang dahulu saling terhubung menjadi lorong buntu. Suara-suara tertahan di ruang gema. Arsip kehilangan urutan dan cahaya.

TARA terbangun di **The First Point**, sebuah atrium kecil di dekat simpul kristal yang tersisa. Ia membawa **The Choice Stone**, kristal ungu yang menyimpan satu keputusan awal: memulai perubahan, meskipun belum mengetahui seluruh jawabannya.

TARA tidak ditugaskan untuk menaklukkan lima wilayah. Ia harus memahami mengapa masing-masing wilayah terputus, menghadapi penjaga yang berubah karena ketidakseimbangan, dan memilih cara memulihkan hubungan. Setiap boss yang dikalahkan bukan “musuh yang harus dihancurkan”, melainkan penjaga yang perlu dilepaskan dari distorsi dan dikembalikan ke perannya.

Pada akhir perjalanan, TARA menemukan bahwa First Light tidak dapat dipulihkan hanya dengan mengumpulkan lima pecahan. Ia harus menghubungkan semuanya. Satu pilihan menjadi satu gerakan; satu gerakan menjadi perubahan yang menyebar.

## 4.3 Tema naratif

1. **Amanah:** kekuatan adalah tanggung jawab, bukan hak untuk menguasai.
2. **Pengamatan:** memahami keadaan sebelum mengambil tindakan.
3. **Musyawarah dan keterhubungan:** dunia berjalan baik ketika bagian-bagiannya mau saling mendengar.
4. **Ilmu dan ingatan:** arsip bukan sekadar benda; ia menjaga pelajaran dan pengalaman.
5. **Perubahan bertahap:** kemajuan bukan hanya kemenangan besar; juga rangkaian pilihan kecil yang konsisten.

## 4.4 Dunia fiksi: lapisan utama

- **The First Point:** hub pusat, tempat awal dan tempat pulih.
- **Five Resonance Regions:** lima wilayah dengan identitas, puzzle, traversal, musuh, dan boss masing-masing.
- **The Lumen Network:** jalur cahaya yang terlihat dalam bentuk garis, kristal, atau orbit.
- **The Quiet Between:** ruang transisi/ruang mimpi yang dipakai untuk fragmen narasi, bukan area utama yang luas.

## 4.5 Istilah dunia

| Istilah | Definisi dalam game |
|---|---|
| The Choice Stone | Kristal ungu yang dibawa TARA; simbol satu pilihan sadar |
| First Light | Sumber cahaya utama yang menghubungkan dunia |
| Resonance | Energi yang muncul ketika simpul atau makhluk selaras |
| Facet | Bidang kristalin yang menyimpan potongan cahaya atau memori |
| Echo | Jejak suara, peristiwa, atau ingatan yang tertinggal |
| Lumen Node | Titik yang dapat diaktifkan untuk menghubungkan bagian lingkungan |
| Resting Anchor | Titik aman untuk memulihkan TARA dan menyimpan progres |
| Region Seal | Bukti pemulihan satu wilayah, bukan benda administratif literal |

## 4.6 Narasi melalui lingkungan

Jangan menjelaskan semua lore melalui dialog panjang. Gunakan:
- relief dinding yang menunjukkan keadaan wilayah sebelum dan sesudah retak;
- pintu, jembatan, lampu, dan mesin yang berubah setelah simpul diaktifkan;
- jejak cahaya yang mengarahkan pemain tanpa waypoint modern;
- fragmen arsip yang bisa dibaca singkat;
- NPC yang menyampaikan perspektif berbeda;
- perubahan ambience dan musik ketika daerah dipulihkan.

## 4.7 Narasi dan nilai sekolah

Game boleh memuat pesan tentang disiplin, kolaborasi, literasi, tanggung jawab, dan kepedulian. Hindari mengubah kegiatan resmi sekolah menjadi konflik fiksi yang berpotensi disalahpahami sebagai kejadian sungguhan. Semua peristiwa fantasi harus jelas merupakan dunia rekaan.

---

# 5. Karakter Utama: TARA

## 5.1 Spesifikasi kanon

**[KANON VISTARA — Identity Book, bagian TARA]**

| Atribut | Ketentuan sumber |
|---|---|
| Nama | TARA — Maskot OPDIM VISTARA |
| Representasi spesies | Burung hantu muda antropomorfik |
| Proporsi | Head-to-body ratio sekitar 1:2, gaya maskot modern |
| Atribut utama | Kristal ungu berpendar, disebut *The Choice Stone* |
| Warna bulu dominan | Lilac lembut dengan gradasi Amethyst dan Deep Violet |
| Iris pada master visual yang disetujui untuk game | Ungu seperti ilustrasi TARA yang diberikan (keputusan Final Approval) |
| Iris dalam Identity Book | Amber Gold (dicatat sebagai perbedaan sumber, bukan pilihan produksi game) |
| Makna mata | Observasi, membaca situasi, dan berpikir sebelum bertindak |
| Makna kristal | Komitmen pada satu pilihan sadar |
| Makna bulu ungu | Keterhubungan dengan DNA VISTARA |
| Makna sayap | Kesiapan bergerak dan mengeksekusi perubahan |

**Referensi visual tambahan dari ilustrasi yang diberikan:** TARA terlihat mengenakan pakaian sekolah bergaya jaket/blazer putih-ungu, dasi ungu, celana panjang gelap, dan sepatu ungu-putih; memiliki wajah terang, crest/bulu kepala ungu, mata besar, paruh oranye, serta memegang kristal faceted ungu. Ini menjadi acuan visual praktis. Keputusan Final Approval menetapkan iris ungu seperti ilustrasi yang diberikan.

## 5.2 Kepribadian TARA

- Cerdas dan penuh rasa ingin tahu.
- Hangat, santun, optimis, dan tidak menggurui.
- Berani tetapi tidak sembrono.
- Reflektif: melihat dan mempertimbangkan sebelum bertindak.
- Punya empati terhadap karakter lain.
- Tidak sombong ketika menang dan tidak menjadi agresif ketika gagal.

## 5.3 Prinsip siluet

Ketika sprite hanya terlihat hitam tanpa warna, pemain masih harus mengenali TARA melalui:

1. Kepala burung hantu besar dengan dua ear tufts/ujung bulu yang khas.
2. Wajah berbentuk disk terang dengan dua mata besar.
3. Paruh kecil yang terlihat jelas dari samping.
4. Sayap lebar yang menggantikan bentuk lengan manusia.
5. Crest/bulu kepala berlapis.
6. Kristal bersudut tajam yang menjadi titik cahaya utama.

Siluet tidak boleh menjadi karakter manusia berkostum burung hantu.

## 5.4 Rekomendasi ukuran sprite

**[KEPUTUSAN TEKNIS — perlu uji visual]**

- Kanvas sprite dasar: **40 × 48 px** untuk karakter penuh.
- Area tubuh yang terlihat: sekitar 30–34 × 42 px, dengan margin transparan.
- Ukuran hitbox berdiri awal: sekitar 18 × 26 unit world; hitbox tidak mengikuti seluruh bulu/sayap.
- Tile dunia: 16 × 16 px.
- Resolusi virtual awal: 480 × 270 px.
- Sprite boleh ditampilkan pada ukuran integer scale (misalnya 2×) agar pixel tetap tajam.

Alasan memilih kanvas sedikit lebih besar daripada sprite pendekar pada repo Hutan Naga: TARA membutuhkan kepala besar, sayap lebar, dan ruang untuk kristal. Jangan dipaksa masuk ke grid 48 × 24 yang dipakai pendekar repo tersebut.

## 5.5 Bagian anatomi sprite

### Kepala
- Proporsi besar; sekitar 35–42% tinggi visual karakter.
- Ear tufts/crest dibuat terbaca dalam 2–4 langkah piksel, bukan helai bulu individual yang terlalu rumit.
- Disk wajah berwarna lavender sangat terang/putih hangat.
- Mata harus tetap menjadi focal point; highlight 1–2 pixel cukup.
- Paruh oranye dibuat sederhana, tidak perlu detail anatomi berlebihan.

### Tubuh
- Bentuk mungil dan kompak.
- Pakaian sekolah dapat disederhanakan menjadi jaket/vest putih-lilac, dasi violet, celana gelap, dan sepatu khas.
- Logo/motif kecil di pakaian hanya dipakai jika master asset mengizinkan; jangan menggambar ulang logo organisasi secara bebas.

### Sayap
- Dua fungsi: identitas anatomi dan alat gerak.
- Bulu utama dibuat dalam 3–5 kelompok besar untuk menjaga keterbacaan pixel art.
- Sayap bukan tangan manusia berbulu; bentuknya harus tetap seperti sayap burung hantu.
- Saat menyerang, bentuk sayap boleh memanjang sebagai swipe; saat glide, kedua sayap membuka lebar.

### Kristal
- Bentuk utama: prisma/diamond dengan facet yang terlihat.
- Warna dasar: Vistara Purple dan Amethyst; highlight Soft Lilac/putih.
- Kristal selalu memiliki satu pusat terang yang menjadi penanda interaksi.
- Jangan mengganti kristal dengan pedang konvensional; serangan TARA berpusat pada kristal dan sayap.

### Kaki dan sepatu
- Kaki pendek sesuai siluet maskot.
- Sepatu tetap terbaca sebagai sepatu sekolah/sneaker dari gambar acuan, tetapi detail tali dan panel disederhanakan.
- Animasi lari menggunakan gerakan kaki kecil dan ayunan tubuh/sayap agar tetap terasa seperti burung.

## 5.6 Palet sprite TARA

Warna identitas yang dipakai sebagai sumber resmi:

| Nama | HEX | Peran |
|---|---|---|
| Deep Violet | `#2D1B69` | Outline gelap, shadow utama, aksen kedalaman |
| Royal Purple | `#4A2C8A` | Mid-shadow ungu |
| Vistara Purple | `#6B3FA0` | Warna identitas utama |
| Amethyst | `#845CBC` | Bulu dan kristal |
| Soft Lilac | `#B99AE1` | Highlight bulu dan cahaya lembut |
| Lavender Mist | `#EDE6F8` | Wajah, highlight, UI terang |
| Ghost Purple | `#F5F0FC` | UI/panel terang; jarang dipakai sebagai pixel sprite |
| Warm White | `#FAF8FF` | Highlight/area wajah |
| Gold Accent | `#C9A84C` | Aksen sekunder; jangan dominan |
| Ink Black | `#0F0A1E` | Outline terdalam/lingkungan gelap |
| Charcoal Violet | `#1A1230` | Bayangan lingkungan |

Tambahan warna karakter (usulan, bukan palet logo resmi):
- Beak Orange: `#E99A46`
- Face Cream: `#F6F0FA`
- Uniform Shadow: `#37285D`
- Shoe Sole: `#D8D1E4`

**Aturan:** warna tambahan hanya untuk kebutuhan anatomi agar TARA terbaca. Jangan mengubah warna brand utama.

## 5.7 Warna iris final dan penyelesaian perbedaan sumber

**Keputusan Final Approval:** iris TARA untuk game berwarna **ungu seperti ilustrasi TARA yang diberikan**.

Catatan sumber: Identity Book menyebut Amber Gold, sedangkan ilustrasi yang disampaikan pemilik proyek menampilkan iris ungu. Untuk produksi game ini, keputusan eksplisit pemilik proyek menetapkan ilustrasi sebagai acuan warna iris. Catatan perbedaan tetap disimpan agar tim tidak keliru menganggap kedua sumber identik.

Spesifikasi sprite:
- Iris utama: ungu/amethyst, mengikuti palet karakter dan tetap kontras dengan pupil.
- Highlight: lavender sangat terang atau warm white, maksimal 1–2 pixel pada sprite kecil.
- Refleksi kristal boleh menambahkan kilau lilac, tetapi tidak mengubah warna dasar iris.
- Jangan mengubah iris menjadi merah atau warna seram.
- Jika aset ini dipakai sebagai maskot resmi di luar game, persetujuan pemilik brand/organisasi tetap diperlukan; keputusan GDD ini khusus mengunci interpretasi untuk game.

## 5.7.1 Kostum final dan aksesori kristal

**Keputusan Final Approval:** pertahankan kostum resmi yang tampak pada ilustrasi (jaket/blazer putih-ungu, dasi ungu, celana panjang gelap, dan sepatu ungu-putih), lalu tambahkan aksesori kristal secara terbatas.

Aksesori yang diizinkan untuk desain game:
- Kristal kecil/faceted pada clasp dasi atau pin dada, tanpa mengganti emblem/identitas resmi yang sudah ada.
- Satu pengikat/ornamen kristal pada strap atau sisi sabuk bila diperlukan untuk animasi.
- Partikel atau orbit cahaya saat kemampuan aktif; efek ini bersifat VFX, bukan perubahan permanen kostum.

Batasan:
- Jangan menambahkan armor berat, helm, jubah besar, pedang, atau perlengkapan yang mengubah TARA menjadi ksatria manusia.
- Aksesori harus terbaca pada resolusi sprite dan tidak mengganggu siluet kepala, wajah, sayap, atau kristal utama.
- Kristal utama (*The Choice Stone*) tetap menjadi fokus kekuatan; aksesori hanyalah pengikat visual.

## 5.8 Pose dan ekspresi kanon yang diterjemahkan ke gameplay

Identity Book menyediakan sistem karakter modular: Master, Expression, Pose, Action, Education, dan Social. Ia juga menetapkan delapan ekspresi dan enam pose.

### Delapan ekspresi

| No. | Ekspresi sumber | Penerapan di game |
|---|---|---|
| 01 | Neutral / Official — Khidmat dan tertib | Idle saat dialog resmi, intro, atau membaca arsip |
| 02 | Friendly — Ramah dan hangat | Sapaan NPC, checkpoint, interaksi hub |
| 03 | Happy — Riang gembira | Penemuan rahasia atau quest selesai |
| 04 | Curious — Ingin tahu | Melihat objek tersembunyi/petunjuk |
| 05 | Thinking — Analitis dan reflektif | Puzzle, membaca prasasti, memilih jalur |
| 06 | Focused — Fokus dan sigap | Lock-on perhatian saat boss telegraph |
| 07 | Confident — Percaya diri | Setelah kemampuan baru atau menjelang boss |
| 08 | Excited / Celebrating — Selebrasi | Pulihnya wilayah atau pencapaian besar |

Etika visual: hindari ekspresi marah agresif, menangis berlebihan, sombong, atau konyol yang merendahkan martabat karakter pelajar Islami.

### Enam pose

| No. | Pose kanon | Adaptasi animasi |
|---|---|---|
| 01 | Stand Pose — berdiri tegap khidmat | Idle/portrait pose |
| 02 | Thinking Pose — sayap di dagu, mengamati | Inspect/interact pose |
| 03 | Choice Pose — memegang kristal cahaya | Crystal activation / save point |
| 04 | Action Pose — melangkah siap bergerak | Run start / dash start |
| 05 | Collaboration Pose — membuka sayap merangkul | NPC group event / quest completion |
| 06 | Celebration Pose — kedua sayap terangkat | Region restoration / ending |

## 5.9 Sprite sheet dan animasi

**Spesifikasi awal:** satu sprite sheet per arah dan state besar, atau texture atlas yang dipisah per kategori. Hindari satu sprite sheet raksasa yang sulit dikelola.

| Animasi | Frame awal | Durasi target | Catatan |
|---|---:|---:|---|
| Idle | 6 | 0.8–1.2 dtk/loop | Napas/bulu berayun sangat halus; kristal berdenyut |
| Idle Inspect | 4 | 0.5–0.7 dtk | Kepala miring, fokus ke objek |
| Walk | 6 | 0.45–0.6 dtk | Langkah pendek, badan sedikit memantul |
| Run | 8 | 0.35–0.45 dtk | Sayap menjaga keseimbangan |
| Run Start | 3 | 0.12–0.18 dtk | Antisipasi gerak |
| Jump Takeoff | 3 | 0.12–0.16 dtk | Tekuk badan lalu dorong kaki |
| Jump Rise | 2–3 | situasional | Sayap mengepak |
| Fall | 2 | situasional | Sayap mulai terbuka |
| Glide | 4 | 0.5 dtk | Pose terbuka dengan bulu ekor stabil |
| Land | 3 | 0.15–0.25 dtk | Kompresi badan dan partikel kecil |
| V-Flash Dash | 4–6 | 0.12–0.20 dtk | Afterimage berbentuk facet V |
| Feather Arc 1 | 4 | 0.22 dtk | Swipe sayap pertama |
| Feather Arc 2 | 4 | 0.22 dtk | Swipe arah berlawanan |
| Crystal Pulse | 6 | 0.35 dtk | Charge, release, radial wave |
| Crystal Guard | 3 | loop/hold | Kristal di depan tubuh |
| Parry Success | 3 | 0.18 dtk | Kilatan tajam dan recoil ringan |
| Hurt | 3 | 0.22 dtk | Knockback, bukan gore |
| Defeat | 5 | 0.8 dtk | TARA berlutut/terduduk; layar fade lembut |
| Interact | 3 | 0.30 dtk | Menyentuh atau mengangkat kristal |
| Victory | 6 | 0.7 dtk | Pose celebration, partikel terkendali |

Total minimal untuk prototype: Idle, Run, Jump, Fall, Glide, Dash, Feather Arc, Crystal Pulse, Guard, Hurt, Interact. Animasi lanjutan menyusul.

## 5.10 Aturan animasi TARA

- Kepala dan kristal tidak boleh mengalami jitter antar-frame.
- Mata harus memiliki bentuk dan jarak yang konsisten.
- Arah kiri/kanan boleh memakai flip horizontal hanya bila detail asimetris pada kristal/seragam tidak rusak; jika ada detail penting, siapkan sprite arah terpisah.
- Gerak sayap harus terasa ringan, bukan seperti lengan ksatria.
- Kristal memiliki timing glow yang sama dengan aksi terkait.
- Hindari smear blur yang membuat pixel art kehilangan tepi tegas; gunakan afterimage berbentuk kotak/facet.

---

# 6. Art Direction dan Bahasa Visual

## 6.1 Gaya visual utama

**Modern 16-bit pixel art dengan komposisi cinematic dan dark fantasy elegan.**

Karakter utama memiliki pixel cluster yang bersih dan mudah dibaca. Lingkungan dapat lebih kompleks pada layer jauh, tetapi siluet platform, bahaya, pintu, musuh, dan objek interaksi harus selalu terbaca.

## 6.2 Aturan palet lingkungan

- Dominasi warna ungu VISTARA, tetapi tiap region memiliki secondary environmental hue yang terkendali.
- Deep Violet dan Charcoal Violet menjadi dasar bayangan.
- Vistara Purple dan Amethyst menjadi warna material/identitas.
- Soft Lilac dan Lavender Mist menjadi highlight.
- Gold Accent digunakan maksimal sekitar 10% bidang visual sebagai aksen sekunder, bukan warna latar dominan.
- Jangan menumpuk semua warna terang di layar ketika ada informasi gameplay penting.

### Palet turunan per wilayah (usulan)

| Wilayah | Warna utama | Warna lingkungan sekunder | Cahaya |
|---|---|---|---|
| The Watcher's Spire | Deep Violet, Royal Purple | Slate, dusty lavender | Amber pucat sangat terbatas |
| The Broken Horizon | Vistara Purple, Amethyst | Mist blue-grey, stone grey | Lilac wind glow |
| The Hall of Unity | Royal Purple, Soft Lilac | Muted mauve, old stone | Warm white |
| The Silent Assembly | Deep Violet, Charcoal Violet | Muted plum, ash-lilac | Lavender echo |
| The Archive of Light | Amethyst, Vistara Purple | Pale lilac, charcoal | White-lilac crystal bloom |

## 6.3 Sepuluh motif identitas yang diterjemahkan ke pixel art

| Motif Identity Book | Makna sumber | Penerapan game |
|---|---|---|
| Point | Satu pilihan, fokus awal | Lumen Node, titik save, titik awal puzzle |
| Crystal | Kejernihan visi dan keteguhan | The Choice Stone, relic, crystal locks |
| V-Form | Inisial VISTARA, victory, keterbukaan aspirasi | Bentuk gerbang, platform, trail dash, crest level |
| Facet | Ragam potensi dalam satu kesatuan | Batu, kaca, armor monster, shard pickup |
| Light | Ilmu pengetahuan dan nilai keagamaan | Sumber cahaya, lampu, beacon restorasi |
| Particles | Seribu perubahan yang memencar | Debu cahaya mikro, shard sparks yang terkendali |
| Orbit | Kontinuitas dan regenerasi | Ring puzzle, orbiting crystal, UI gauge |
| Radial Expansion | Dampak yang menyebar | Efek Crystal Pulse, aktivasi simpul |
| Negative Space | Ruang dialog dan kejernihan | Ruang kosong di komposisi, jeda visual, silhouette readability |
| Network | Kolaborasi lima komisi | Garis koneksi antarsimpul dan peta hub |

## 6.4 Visual do and don't

### Do
- Hierarki visual bersih.
- Glow lembut dan terarah.
- Geometri memiliki fungsi.
- Sisakan ruang negatif.
- Jaga harmoni gradasi ungu.
- Jaga kesan ramah pelajar, sopan, dan institusional.
- Gunakan partikel kecil sebagai aksen, bukan hujan efek sepanjang waktu.
- Gunakan transisi geometric cut dan subtle dissolve.

### Don't
- Neon/cyberpunk overload.
- Glassmorphism tebal yang mengganggu pembacaan UI.
- Partikel berlebihan hingga menutup karakter/platform.
- Font graffiti/brush liar pada UI resmi.
- Desain TARA yang terlalu childish atau kehilangan wibawa.
- Drop shadow hitam pekat yang membuat visual kotor.
- Glitch RGB berlebihan atau camera shake ekstrem.

## 6.5 Prinsip komposisi per layer

1. **Far background:** langit, siluet bangunan, menara dan struktur jauh; kontras rendah.
2. **Mid background:** arsitektur yang menunjukkan identitas wilayah; sedikit gerak parallax.
3. **Gameplay plane:** platform, pintu, musuh, objek interaksi; kontras tertinggi setelah TARA.
4. **Foreground:** daun, pilar, ranting, kain, atau debu; jangan menutupi hitbox dan telegraph.
5. **FX layer:** partikel, cahaya, radial wave, screen flash; intensitas dibatasi saat combat ramai.

## 6.6 Tile dan asset standards

| Asset | Ukuran kerja awal | Ketentuan |
|---|---:|---|
| Tile dasar | 16×16 px | Modular; edge dan corner variants |
| Platform utama | kelipatan 16 | Top edge harus jelas |
| Pintu/gerbang | 32×48 atau 48×64 | V-form/facet, mudah dikenali |
| Small prop | 8×8 sampai 32×32 | Siluet jelas, collision terpisah |
| TARA | 40×48 | Kanvas konsisten, origin di kaki |
| Musuh kecil | 24×24 sampai 32×32 | Siluet terbaca pada ukuran gameplay |
| Boss | 96×96 sampai 160×160 | Multi-part sprite atau animasi modular bila perlu |
| UI icon | 16×16 / 24×24 | Grid pixel konsisten |

Angka ini adalah standar awal; beberapa boss mungkin perlu ukuran lebih besar setelah uji kamera.

## 6.7 Camera dan pixel integrity

- Virtual resolution: 480×270.
- Aspect target: 16:9.
- Kamera horizontal mengikuti TARA dengan dead zone; tidak menempel persis pada posisi pemain setiap frame.
- Camera position, sprite position, dan collision visual dibulatkan ke pixel grid.
- Camera shake hanya saat impact tertentu dan dengan opsi reduced motion.
- Zoom harus memakai integer/pixel-safe scaling; hindari fractional scaling yang menyebabkan blur.
- Gunakan nearest-neighbor sampling untuk sprite dan tile art.

---


## 6.8 Pencahayaan ray-traced-style: sasaran visual

Pemilik proyek menginginkan pencahayaan yang terasa lebih realistis melalui pendekatan ray tracing. Untuk game 2D pixel-art browser, istilah produksi yang dipakai di dokumen ini adalah **2D ray-traced-style lighting / ray-cast visibility lighting**, bukan janji hardware-accelerated 3D ray tracing.

Tujuan visual:
- Cahaya kristal TARA memancar dan memberi kontribusi warna pada lingkungan sekitar.
- Pilar, dinding, platform, dan ornamen menghalangi cahaya secara masuk akal.
- Sinar cahaya, bayangan lembut, ambient occlusion palsu, dan partikel debu menambah kedalaman.
- Efek tetap mempertahankan pixel integrity; jangan membuat sprite utama blur atau mengaburkan tepi platform.

Aturan artistik:
- Cahaya ungu/amethyst adalah sumber identitas utama; warna api/emas hanya untuk objek dunia tertentu.
- Bayangan tidak boleh menenggelamkan siluet TARA atau telegraph musuh.
- Efek lighting harus dapat dimatikan/diturunkan tanpa menghilangkan informasi gameplay.
- Efek sinematik boleh lebih lembut daripada sprite dan tile dasar, yang tetap tajam.

# 7. Dunia dan Peta Metroidvania

## 7.1 Struktur dunia tingkat tinggi

Lima komisi aktual dalam Identity Book menjadi inspirasi fungsi lima wilayah fiksi. Nama wilayah dan cerita masing-masing adalah usulan game.

| Komisi sumber | Wilayah fiksi | Tema gameplay |
|---|---|---|
| Komisi 1 — Pengawasan | The Watcher's Spire | Observasi, pola, mekanisme, jalur tersembunyi |
| Komisi 2 — Hubungan Eksternal | The Broken Horizon | Perjalanan, koneksi, jembatan, NPC luar |
| Komisi 3 — Hubungan Internal | The Hall of Unity | Keselarasan, mekanisme berpasangan, ruang yang terhubung |
| Komisi 4 — Aspirasi Siswa | The Silent Assembly | Mendengarkan, gema, pilihan, dialog dan memori |
| Komisi 5 — Humas | The Archive of Light | Arsip, dokumentasi, jaringan, distribusi informasi |

## 7.2 Peta dunia konseptual

```mermaid
flowchart TD
    A[Prologue: The First Point] --> H[Central Hub: Atrium of First Light]
    H --> W1[01 The Watcher's Spire]
    W1 -->|Focus Lens| H
    H --> W2[02 The Broken Horizon]
    W2 -->|V-Flash| H
    H --> W3[03 The Hall of Unity]
    W3 -->|Deep Glide| H
    H --> W4[04 The Silent Assembly]
    W4 -->|Echo Listening| H
    H -->|Four Resonance Seals| W5[05 The Archive of Light]
    W5 --> B[Finale: First Light Nexus]
    W1 -. shortcut after Glide .-> W3
    W2 -. hidden bridge after Echo .-> W4
    W3 -. vertical shaft after Glide .-> W1
    W4 -. archive memory gate .-> W5
```

Peta final harus memiliki loop dan shortcut, bukan sekadar lima lorong yang terpisah dari hub. Jalur rahasia harus memberi alasan bagi pemain untuk kembali ke area lama setelah memperoleh kemampuan baru.

## 7.3 Central Hub — The First Point / Atrium of First Light

**Fungsi:** ruang aman, titik orientasi, tutorial ringan, tempat NPC menetap, dan pusat jaringan wilayah.

### Ruang utama
1. **Crystal Atrium:** ruangan awal dengan First Light yang redup.
2. **Resting Gallery:** beberapa Resting Anchor; lokasi simpan dan pemulihan.
3. **Five Gate Walk:** lima gerbang wilayah; gerbang terkunci menampilkan simbol fungsi wilayah masing-masing.
4. **Memory Wall:** memajang fragmen/ingatan yang telah ditemukan.
5. **Upper V-Bridge:** jalur pintas yang terbuka ketika progres bertambah.
6. **Quiet Garden:** area NPC dan ambience; berubah setelah region dipulihkan.

### Evolusi hub
- Awal: cahaya redup, beberapa platform/jalur belum aktif.
- Setelah boss 1: lampu observasi aktif dan peta mulai menampilkan simpul tersembunyi.
- Setelah boss 2: jembatan melayang tersambung.
- Setelah boss 3: jalur vertikal dan taman terbuka.
- Setelah boss 4: arsip pusat dan gerbang final menyala.
- Setelah final: partikel tersebar teratur; semua jalur memiliki cahaya.

## 7.4 Topologi eksplorasi

- Setiap wilayah memiliki 8–12 ruangan pada versi penuh sebagai target awal.
- Tiap wilayah harus memuat setidaknya satu loop pendek, satu shortcut, satu optional secret, satu Resting Anchor, dan satu area boss.
- Setiap kemampuan baru harus membuat minimal dua jalur lama atau rahasia menjadi terbuka.
- Map menyimpan ruangan yang sudah dikunjungi, bukan seluruh isi ruangan yang belum ditemukan.
- Peta harus menampilkan: posisi pemain, gate belum terbuka, Resting Anchor, boss yang belum dikalahkan, dan area yang belum dieksplorasi (jika map fragment ditemukan).

## 7.5 Region 01 — The Watcher's Spire

**Inspirasi sumber:** Komisi 1 — Pengawasan.  
**Identitas:** observasi, kepekaan, pengukuran, membaca pola.  
**Biome:** observatorium tinggi, balkon menara, lorong pengawasan, ruang mekanisme jam/kristal.  
**Warna:** Deep Violet, Royal Purple, muted lilac, stone grey.  
**Mood:** hening, tinggi, sejuk, penuh garis pandang.

### Sub-area
1. **Lower Perimeter:** pintu masuk, tutorial gerak, musuh sederhana.
2. **The Measured Hall:** platform bergeser, lampu pemindai, puzzle ritme.
3. **Lens Gallery:** kaca kristal dan pantulan; mengenalkan objek yang tampak berbeda dari sudut tertentu.
4. **Bell Observatory:** menara terbuka, angin, platform vertikal.
5. **The Unblinking Chamber:** arena boss.
6. **Hidden Watch Route:** jalur rahasia yang baru tampak ketika Focus Lens diperoleh.

### Mekanik wilayah
- Sinar pengamat yang bergerak periodik.
- Lantai/pintu dengan pola simbol.
- Platform yang bergerak mengikuti rotasi mekanisme.
- Objek tersembunyi yang terlihat melalui Clairvoyant Sight setelah boss.

### Musuh umum
- **Glimmer Moth:** kecil, terbang mengikuti pola lampu.
- **Watchling:** penjaga kristal yang bergerak bolak-balik dan berhenti untuk memindai.
- **Facet Sentinel:** konstruksi batu kecil yang menembakkan shard setelah telegraph.

### Puzzle khas
Pemain harus mengamati urutan tiga sampai empat sinar, mengaktifkan panel dalam urutan yang sama, lalu menggunakan pantulan kristal untuk membuka pintu.

### Boss 1 — The Unblinking Warden
**Peran naratif:** penjaga observasi yang kehilangan kemampuan membedakan ancaman dan perubahan yang wajar.  
**Siluet:** golem menara ramping dengan satu lensa besar, tiga facet melayang, dan inti ungu.  
**Arena:** platform melingkar, dua pilar pelindung, satu lantai yang berubah saat fase.

**Fase 1 — Measure**
- Beam Sweep: sinar memindai lantai; pemain lompat atau pindah ke ruang aman.
- Lens Mark: satu titik lantai menyala; shard jatuh setelah jeda.
- Facet Guard: tiga facet berputar menghalangi serangan dari depan.

**Fase 2 — Overlook**
- Double Sweep: dua sinar silang dengan jeda.
- Moving Platform: platform turun/naik perlahan.
- False Mark: beberapa titik menyala, hanya satu yang benar-benar meledak; petunjuk muncul lewat ritme cahaya.

**Fase 3 — Clear Sight**
- Ring Pulse: gelombang radial yang harus dilompati.
- Exposed Lens: setelah serangan besar, inti terbuka selama jendela singkat.
- Final Pattern: tiga telegraph berurutan, pemain harus membaca urutan.

**Cara menang:** hindari beam, serang facet saat terbuka, lalu gunakan Crystal Pulse untuk mengganggu lensa inti. Boss tidak dikalahkan dengan spam.

**Reward:** **Focus Lens / Clairvoyant Sight** — menampilkan objek tersembunyi, simbol gema, dan jalur facet yang tidak tampak.

**Dampak wilayah:** cahaya kembali ke menara; peta menampilkan simpul tersembunyi.

## 7.6 Region 02 — The Broken Horizon

**Inspirasi sumber:** Komisi 2 — Hubungan Eksternal, Diplomasi & Kemitraan.  
**Identitas:** membuka jalan keluar, bertemu pihak lain, membangun jembatan, dan menyambungkan wilayah.  
**Biome:** tebing, jembatan gantung, gerbang perbatasan, reruntuhan pos penghubung.  
**Warna:** Vistara Purple, Amethyst, blue-grey mist, batu pucat.  
**Mood:** luas, berangin, berbahaya namun penuh horizon.

### Sub-area
1. **Outer Causeway:** jembatan panjang yang rusak.
2. **Windcut Cliffs:** platform bergerak karena hembusan angin.
3. **The Exchange Gate:** ruang dengan NPC pengelana dan pintu berpasangan.
4. **Broken Span:** celah besar untuk menguji dash.
5. **The Courier's Reach:** jalur vertikal dan platform jatuh.
6. **Rift Arena:** arena boss.

### Mekanik wilayah
- Angin mendorong karakter dan projectile.
- Jembatan kristal aktif hanya saat beberapa Lumen Node tersambung.
- Platform dapat runtuh setelah diinjak beberapa saat.
- NPC memberi pilihan rute: jalur aman yang panjang atau jalur berbahaya yang memberi shortcut.

### Musuh umum
- **Rift Skitter:** makhluk kecil yang melompat antarplatform.
- **Gale Wisp:** musuh terbang yang menembakkan angin dorong.
- **Bridge Mimic:** platform semu yang memberi tanda retak sebelum jatuh.

### Boss 2 — The Riftbound Courier
**Peran naratif:** penjaga rute yang terjebak mengulang perjalanan, tidak mampu menyeberangkan cahaya.  
**Siluet:** makhluk facet ramping seperti burung/wyvern kristal dengan dua sayap asimetris dan inti pada dada.  
**Arena:** dua sisi tebing, jembatan tengah yang dapat pecah, platform vertikal.

**Fase 1 — Crossing**
- Rush Line: boss menandai garis lurus sebelum dash.
- Shard Toss: pecahan kristal melengkung ke pemain.
- Wind Push: hembusan mendorong TARA ke tepi.

**Fase 2 — Fracture**
- Split Route: boss berpindah ke sisi arena lain.
- Broken Bridge: satu segmen jembatan hilang sementara.
- Crosswind: angin berubah arah setelah telegraph.

**Fase 3 — Reconnect**
- Triple Dash: tiga dash dengan pola jeda yang bisa dipelajari.
- Exposed Core: inti terbuka setelah boss menghantam penghalang.
- Final Gust: gelombang angin melintasi arena; pemain harus memakai platform dan timing.

**Cara menang:** pancing boss menghantam pilar pengikat, hindari rush, lalu serang inti ketika terbuka.

**Reward:** **V-Flash Dash** — dash pendek dengan afterimage V; menyeberangi celah, melewati gate tertentu, dan memutus proyektil ringan.

**Dampak wilayah:** jembatan-jembatan utama tersambung kembali; shortcut baru tersedia menuju hub.

## 7.7 Region 03 — The Hall of Unity

**Inspirasi sumber:** Komisi 3 — Hubungan Internal Sekolah.  
**Identitas:** keselarasan, komunikasi di dalam, koordinasi, dan mekanisme yang hanya bekerja jika bagian-bagiannya terhubung.  
**Biome:** aula bertingkat, koridor sekolah fantasi, halaman dalam, ruang simetri, bengkel mekanisme.  
**Warna:** Royal Purple, Soft Lilac, muted mauve, warm white.  
**Mood:** arsitektur teratur yang perlahan menjadi hidup.

### Sub-area
1. **Cloister Entry:** koridor berulang dengan pintu simetris.
2. **Twin Courtyard:** dua halaman yang saling memengaruhi.
3. **The Resonant Workshop:** mesin yang memerlukan dua sakelar.
4. **Mirror Corridor:** puzzle pantulan dan posisi.
5. **Upper Hall:** area glide dan jalur udara.
6. **Concord Chamber:** arena boss.

### Mekanik wilayah
- Dua sakelar harus diaktifkan melalui jalur berbeda.
- Platform bergerak serempak atau berlawanan.
- Cermin facet memantulkan Crystal Pulse.
- Pintu terhubung melalui satu jaringan; mengaktifkan node mengubah beberapa ruangan.

### Musuh umum
- **Twin Wisp:** dua wisp yang saling memperkuat; satu harus dipisahkan atau diserang dalam jendela tertentu.
- **Hall Keeper:** penjaga mekanik dengan shield yang berganti arah.
- **Mirror Sprite:** meniru gerakan dasar TARA dengan jeda singkat.

### Boss 3 — The Split Concord
**Peran naratif:** dua penjaga yang terpisah dan bergerak tanpa mendengarkan satu sama lain.  
**Siluet:** dua konstruksi facet, satu berat dan satu ringan, dihubungkan orbit kristal.  
**Arena:** dua lantai/dua sisi; jalur atas dapat dicapai melalui glide.

**Fase 1 — Apart**
- Paired Strike: satu menyerang dari depan, satu menjatuhkan shard dari atas.
- Orbit Guard: dua tubuh membentuk perisai berputar.
- Split Beam: garis energi antar-konstruksi.

**Fase 2 — Misaligned**
- Mirror Movement: gerakan keduanya menjadi terbalik.
- Platform Sync: platform hanya stabil saat salah satu boss terkena hit.
- Falling Facets: potongan arena runtuh dengan telegraph.

**Fase 3 — Concord**
- Linked Pulse: satu gelombang merambat dari satu sisi ke sisi lain.
- Open Link: hubungan orbit melemah; keduanya terbuka sebentar.
- Final Harmony: pola serangan menjadi satu ritme; pemain dapat menghindar dengan glide.

**Cara menang:** pemain harus memanfaatkan dua sisi arena, memisahkan posisi boss, dan menyerang link orbit ketika terbuka.

**Reward:** **Deep Glide / Wing Resonance** — memperpanjang glide, memberi kontrol jatuh yang lebih baik, dan memungkinkan TARA mencapai platform tinggi.

**Dampak wilayah:** dua halaman dan koridor kembali terhubung; akses ke lapisan vertikal dan Silent Assembly terbuka.

## 7.8 Region 04 — The Silent Assembly

**Inspirasi sumber:** Komisi 4 — Aspirasi Siswa.  
**Identitas:** mendengar suara yang terabaikan, memberi ruang dialog, dan mengubah masukan menjadi keputusan.  
**Biome:** aula gema, ruang pertemuan yang tenggelam dalam kabut, tribun kosong, lorong resonansi, ruang memori.  
**Warna:** Deep Violet, Charcoal Violet, dusty plum, lavender ash.  
**Mood:** paling sunyi dan emosional; misteri lebih banyak datang dari suara dan ruang.

### Sub-area
1. **Quiet Stair:** tangga menuju aula bawah.
2. **Empty Forum:** aula besar dengan echo objects.
3. **Whisper Tunnels:** lorong suara yang berubah saat frekuensi tertentu dimainkan.
4. **Memory Seats:** kursi-kursi kosong dengan fragmen percakapan.
5. **Echo Basin:** ruang puzzle gema.
6. **The Choir Vault:** arena boss.

### Mekanik wilayah
- Dengarkan pola bunyi untuk mengetahui pintu yang benar.
- Echo platforms hanya muncul saat gelombang suara cocok.
- Beberapa NPC hanya bisa ditemui setelah TARA mendengarkan memori lingkungan.
- Pilihan dialog tidak menghakimi pemain; pilihan memberi perspektif dan respons yang berbeda.

### Musuh umum
- **Echo Drifter:** muncul dan menghilang mengikuti gelombang suara.
- **Mute Bell:** konstruksi yang mengirim shockwave setelah telegraph.
- **Resonance Leech:** melemahkan Resonance meter dan kabur jika pemain terlalu lama diam.

### Boss 4 — The Choir of Unheard Echoes
**Peran naratif:** kumpulan gema yang tidak pernah didengarkan, lalu berubah menjadi satu entitas yang kacau.  
**Siluet:** kumpulan topeng facet dan cincin gelombang; tidak berbentuk manusia nyata.  
**Arena:** tribun melingkar dan tiga kolom gema.

**Fase 1 — Listen**
- Pulse Note: gelombang suara dengan ritme lambat-cepat.
- Echo Ring: cincin yang bergerak menyamping; harus dilompati atau dilewati dengan dash.
- Lost Voice: fragmen cahaya muncul sebagai petunjuk pola berikut.

**Fase 2 — Overlap**
- Double Frequency: dua gelombang dengan warna berbeda; satu rendah, satu tinggi.
- Silence Zone: area tanpa suara yang menonaktifkan telegraph audio; pemain harus memperhatikan visual cue.
- Echo Copy: gelombang mengulang serangan sebelumnya dengan offset waktu.

**Fase 3 — Answer**
- Three-Note Pattern: tiga bunyi berurutan; pemain mengaktifkan tiga node pada urutan yang benar.
- Open Resonance: inti boss terbuka sesudah pola berhasil.
- Final Chorus: pola visual dan audio berpadu; opsi visual-only cue tetap tersedia.

**Cara menang:** pemain tidak cukup menyerang. Mereka harus mendengarkan/membaca pola, menyalakan node, lalu menyerang inti ketika resonansi selaras.

**Reward:** **Echo Listening** — TARA mendengar jejak suara/memori, membuka ruang rahasia, dan mengaktifkan mekanisme berbasis gema.

**Dampak wilayah:** gema kembali teratur; memori NPC menjadi dapat dipahami; jalur menuju Archive terbuka.

## 7.9 Region 05 — The Archive of Light

**Inspirasi sumber:** Komisi 5 — Humas.  
**Identitas:** arsip, dokumentasi, keterbacaan, penyebaran informasi, dan penghubung jaringan.  
**Biome:** perpustakaan kristal, arsip bertingkat, ruang proyeksi, menara komunikasi, lorong faset.  
**Warna:** Amethyst, Vistara Purple, pale lilac, Ink Black.  
**Mood:** megah, padat informasi, tetapi visual tetap rapi dan terbaca.

### Sub-area
1. **Index Hall:** ruang peta dan index.
2. **Crystal Stacks:** rak arsip tinggi dan platform bergerak.
3. **Projection Gallery:** gambar/ingatan yang diproyeksikan.
4. **Network Spindle:** pusat garis koneksi antarsimpul.
5. **The Last Ledger:** ruangan yang berisi rekaman sebelum retakan.
6. **First Light Chamber:** arena boss final.

### Mekanik wilayah
- Pemain menghubungkan beberapa Lumen Node sesuai urutan.
- Arsip menunjukkan versi ruangan sebelum dan sesudah pemulihan.
- Projection puzzle menggunakan bayangan/facet.
- Beberapa gate memerlukan kombinasi Focus Lens, V-Flash, Deep Glide, dan Echo Listening.

### Musuh umum
- **Index Mote:** terbang di antara rak dan menandai posisi TARA.
- **Archive Sentinel:** konstruksi dengan perisai berbentuk halaman/facet.
- **Script Wraith:** bayangan tulisan yang bergerak di dinding dan turun ke platform.

### Boss 5 — The Last Curator
**Peran naratif:** penjaga terakhir yang menganggap semua informasi harus disimpan dan dikendalikan di satu tempat. Ia tidak memahami bahwa pengetahuan perlu dibagikan agar bermanfaat.  
**Siluet:** konstruksi besar berlapis facet dengan cincin orbit, inti cahaya redup, dan panel seperti arsip melayang.  
**Arena:** ruang besar dengan beberapa Lumen Node, platform vertikal, dan satu pusat kristal.

**Fase 1 — Preserve**
- Archive Wall: panel energi bergerak menjadi dinding.
- Index Beam: laser memindai jalur platform.
- Page Shard: pecahan facet bergerak membentuk pola kipas.

**Fase 2 — Restrict**
- Lock Node: boss mematikan satu simpul; pemain harus mengaktifkan simpul lain.
- False Archive: beberapa proyeksi boss; Focus Lens mengungkap tubuh asli.
- Spiral Archive: cincin bergerak menyempit.

**Fase 3 — Share**
- Network Pulse: gelombang menyebar dari satu titik ke seluruh arena.
- Open Core: inti terbuka hanya setelah empat node aktif.
- Final Choice: pemain memilih urutan menghubungkan node; selama urutan valid, semua jalur menyala.

**Cara menang:** menggabungkan semua kemampuan yang diperoleh sepanjang game; menyelesaikan puzzle jaringan di tengah boss fight; menyerang inti ketika jaringan terhubung.

**Reward:** pemulihan First Light dan kemampuan akhir **Prism Weave** untuk menghubungkan simpul dunia dalam satu gelombang.

**Dampak dunia:** lima wilayah kembali saling terhubung. Ending menampilkan perubahan visual dari hub ke seluruh region.

## 7.10 Struktur boss dan konsistensi fairness

Setiap boss harus:
- Memiliki 3 fase yang jelas dan telegraph yang dapat dibaca.
- Memiliki minimal dua pola serangan yang dapat dipelajari.
- Memberikan jendela serangan setelah pola berbahaya selesai.
- Memiliki respons audio dan visual, tetapi jangan hanya mengandalkan audio.
- Memiliki arena yang mendukung kemampuan TARA.
- Tidak menggunakan random attack tanpa batas atau serangan yang tidak dapat dihindari.
- Tidak memaksa pemain menghafal kombinasi tombol rumit.
- Memiliki checkpoint cukup dekat agar percobaan ulang tidak melelahkan.

## 7.11 Side quests dan NPC

NPC harus fiksi dan tidak menggunakan nama personal siswa/guru tanpa persetujuan. Contoh peran NPC:

- **The Mapmaker:** memberi potongan peta dan petunjuk shortcut.
- **The Wind Courier:** meminta TARA menyambung tiga beacon untuk membuka rute.
- **The Quiet Listener:** mengumpulkan fragmen suara yang hilang.
- **The Archive Keeper:** menyusun kembali fragmen arsip.
- **The Garden Tender:** merawat hub setelah tiap wilayah pulih.

Quest dirancang singkat (3–5 langkah) dan memberi reward berupa shortcut, lore, kosmetik kecil, atau peningkatan kenyamanan; bukan grind wajib.

---

# 8. Sistem Gameplay Utama

## 8.1 Core gameplay loop

```mermaid
flowchart TD
    A[Explore a Room] --> B[Observe Clues and Hazards]
    B --> C[Move, Jump, Glide, Dash]
    C --> D{Encounter?}
    D -->|Enemy| E[Combat / Parry / Crystal Skill]
    D -->|Puzzle| F[Inspect / Connect / Listen]
    D -->|Secret| G[Collect Facet / Memory]
    E --> H[Continue Exploring]
    F --> H
    G --> H
    H --> I{Resting Anchor or Boss?}
    I -->|Anchor| J[Heal and Save]
    I -->|Boss| K[Boss Trial]
    K --> L[New Ability / Region Restored]
    L --> M[Return to Hub and Unlock Shortcuts]
    M --> A
```

## 8.2 Gerakan dasar

Nilai di bawah adalah **baseline prototipe**, bukan angka final. Semua harus diuji dengan sprite nyata dan frame rate browser.

| Parameter | Nilai awal | Fungsi |
|---|---:|---|
| Run speed | 118 px/s | Kecepatan lari normal |
| Ground acceleration | 1,400 px/s² | Membuat akselerasi terasa responsif |
| Ground deceleration | 1,800 px/s² | Berhenti dengan kontrol |
| Gravity | 1,250 px/s² | Jatuh dengan bobot platformer |
| Jump velocity | -420 px/s | Lompatan dasar |
| Coyote time | 100 ms | Toleransi setelah meninggalkan tepi |
| Jump buffer | 120 ms | Input lompat yang ditekan sedikit sebelum mendarat |
| Air control | 65% ground control | Koreksi arah di udara |
| Glide fall cap | 72 px/s | Memperlambat jatuh ketika glide aktif |
| Dash speed | 260 px/s | Burst gerak pendek |
| Dash duration | 160 ms | Durasi awal dash |
| Dash cooldown | 600 ms | Jeda sebelum dash berikut |

### Prinsip movement
- Gerakan harus responsif dan bisa diprediksi.
- Landing harus terasa jelas melalui squash kecil dan sound cue.
- Glide mengurangi kecepatan jatuh, bukan membuat TARA terbang tanpa batas.
- Dash punya awal dan akhir yang terbaca; pemain tidak boleh kehilangan kendali terlalu lama.
- Collision menggunakan hitbox yang lebih kecil daripada sayap/bulu visual.

## 8.3 Input dan kontrol

### Keyboard

| Aksi | Tombol default |
|---|---|
| Bergerak kiri/kanan | A / D atau ← / → |
| Lompat / flap | Space atau W |
| Glide | Tahan Space saat di udara setelah upgrade |
| Feather Arc | J atau Z |
| Crystal Pulse / charge | K atau X |
| Guard | L atau C |
| V-Flash Dash | Shift atau tombol kanan pada layout kontrol |
| Interaksi | E |
| Peta | M atau Tab |
| Pause | Esc |

Semua input harus dapat di-remap pada menu Settings.

### Mobile landscape

- Sisi kiri: virtual pad kiri/kanan, opsi tombol lompat.
- Sisi kanan: tombol Attack, Crystal, Guard, Dash, Interact.
- Glide menggunakan tombol jump yang ditahan saat di udara.
- Tombol tidak boleh menutup karakter atau boss HP bar.
- Touch controls harus mendukung multi-touch: pemain dapat bergerak sambil melompat/menyerang.
- Sediakan opsi opacity dan ukuran kontrol.
- Minta pemain memutar perangkat ke landscape jika game dibuka dalam portrait; jangan memaksa fullscreen otomatis.

## 8.4 Sistem combat

TARA bertarung dengan **sayap dan kristal**. Tidak ada pedang manusia sebagai senjata utama.

### Serangan dasar

1. **Feather Arc:** serangan jarak dekat dengan sapuan sayap.
2. **Feather Arc Follow-up:** serangan kedua dari arah berlawanan.
3. **Facet Burst:** finisher combo yang menembakkan shard kecil.

Combo dasar berisi tiga input serangan, bukan enam tebasan pedang. Animasi dan hitbox disusun ulang untuk anatomi burung hantu.

### Crystal Pulse

- Serangan jarak menengah.
- Bisa mengaktifkan Lumen Node.
- Dapat memantul pada crystal mirror.
- Bisa di-charge untuk radius atau damage lebih besar.
- Biaya energi harus cukup terasa, tetapi jangan memaksa pemain selalu menunggu meter penuh.

### Guard dan parry

- Guard menahan serangan dari arah depan.
- Parry memiliki timing window pendek.
- Parry yang berhasil memantulkan projectile ringan atau membuat musuh stagger.
- Telegraph boss harus konsisten agar parry menjadi keputusan berbasis pengamatan.
- Serangan overhead harus memiliki indikator visual yang berbeda dan dapat dijawab dengan posisi/jump/guard sesuai pola.

## 8.5 Resource dan status

| Resource | Nilai prototype | Kegunaan |
|---|---:|---|
| HP | 5 Feather Hearts | Menunjukkan daya tahan TARA |
| Resonance | 0–100 | Crystal Pulse dan skill tertentu |
| Dash cooldown | Timer | Mengatur V-Flash; tidak memerlukan meter tambahan |
| Resting charges | 2 per Anchor | Pemulihan terbatas sebelum kembali ke Anchor |

### Aturan awal
- Feather Arc tidak menghabiskan Resonance.
- Crystal Pulse normal: biaya awal 20 Resonance.
- Charged Pulse: biaya 35 Resonance.
- Parry sukses: memulihkan 12 Resonance.
- Mengalahkan musuh elite: memulihkan sedikit Resonance.
- Resonance pulih sangat lambat di luar combat, atau pulih melalui parry/objek; pilih satu sistem setelah playtest.
- HP dipulihkan penuh pada Resting Anchor.
- Resting Anchor juga menyimpan progres.

Angka ini adalah placeholder balancing. Jangan menganggap angka sebagai ketentuan kanon VISTARA.

## 8.6 Damage model

| Serangan musuh | Damage awal |
|---|---:|
| Enemy contact ringan | 1 heart |
| Projectile kecil | 1 heart |
| Elite telegraphed attack | 1 heart |
| Boss heavy attack | 1 heart, atau knockback besar |
| Environmental hazard | 1 heart |
| Fall pit | Respawn di Anchor terakhir; damage hanya jika jatuh pada hazard yang jelas |

Jangan membuat serangan normal menghabiskan dua atau tiga heart secara mendadak. Serangan besar harus diberi telegraph yang cukup panjang.

## 8.7 Status dan feedback combat

- **Hit:** flash singkat, recoil, audio impact, invulnerability window.
- **Parry:** crystal flash, spark berbentuk facet, bunyi crystalline chime, sedikit hit-stop.
- **Stagger enemy:** bentuk tubuh berubah dan inti terlihat.
- **Low HP:** UI berkedip pelan, bukan layar penuh merah.
- **Boss phase change:** transisi singkat dan jelas, jangan mengunci kontrol terlalu lama.
- **Death:** animasi singkat; hindari gore atau visual yang terlalu keras.

## 8.8 Kemampuan yang dibuka

| Urutan | Kemampuan | Sumber | Fungsi utama | Gate yang dibuka |
|---:|---|---|---|---|
| Awal | Basic Feather Arc | Prologue | Serangan jarak dekat | Musuh dasar |
| Awal | Short Flutter | Prologue | Koreksi jatuh/lompatan kecil | Platform rendah |
| 1 | Focus Lens / Clairvoyant Sight | Boss Watcher's Spire | Mengungkap objek dan jalan tersembunyi | Ruang facet tersembunyi |
| 2 | V-Flash Dash | Boss Broken Horizon | Menyeberangi gap dan dash through gate tertentu | Jalur dash, shortcut |
| 3 | Deep Glide / Wing Resonance | Boss Hall of Unity | Glide lebih jauh dan mencapai platform tinggi | Jalur vertikal dan jurang lebar |
| 4 | Echo Listening | Boss Silent Assembly | Mendengar gema, mengaktifkan platform suara | Pintu memori dan Archive |
| 5 | Prism Weave | Boss final / ending | Menghubungkan banyak Lumen Node sekaligus | Free exploration pasca-game |

### Aturan unlock
- Kemampuan baru harus langsung dipakai dalam ruang demo setelah diperoleh.
- Kemampuan baru harus membuka setidaknya satu shortcut di area sebelumnya.
- Tutorial kemampuan harus berupa satu ruang praktik singkat yang aman.
- Kemampuan tidak boleh hanya menjadi key untuk satu pintu; ia harus punya fungsi eksplorasi dan combat.

## 8.9 Collectibles

| Collectible | Fungsi | Rekomendasi jumlah |
|---|---|---:|
| Facet Shard | Mata uang kecil untuk upgrade/aksesori | 100–150 total |
| Memory Echo | Potongan lore dan cerita wilayah | 5–8 per region |
| Lumen Fragment | Upgrade kapasitas Resonance atau Resting charge | 2–3 per region |
| Map Fragment | Mengungkap bagian peta | 1 per region |
| TARA Keepsake | Kosmetik ringan/pose menu | 1 per region |

Jumlah adalah sasaran produksi awal. Hindari collectible yang hanya menambah jam bermain tanpa makna.

## 8.10 Upgrade

Upgrade awal dibatasi agar sistem mudah diseimbangkan:
- **Crystal Capacity I/II:** meningkatkan maksimum Resonance.
- **Feather Guard:** mengurangi sedikit recoil ketika guard berhasil.
- **Glide Control:** memperlambat kecepatan jatuh lebih baik.
- **Dash Recovery:** memendekkan cooldown dash sedikit.
- **Resting Charge:** menambah satu penggunaan pemulihan per Anchor.

Upgrade harus memiliki trade-off yang jelas atau biaya yang terukur. Jangan membuat pemain harus grinding.

## 8.11 Resting Anchor, save dan checkpoint

- Resting Anchor adalah titik aman dengan bentuk kristal/point motif VISTARA.
- Menyentuh Anchor memulihkan HP, mengisi sebagian Resonance, dan menyimpan game.
- Mengalahkan boss mengaktifkan Anchor permanen dekat arena.
- Saat TARA kalah, pemain kembali ke Anchor terakhir.
- Facet Shard yang belum disimpan boleh dijatuhkan sebagai cache kecil jika ingin menghadirkan risiko, tetapi fitur ini tidak wajib untuk MVP.

## 8.12 Kematian dan penalti

- Jangan menghapus kemampuan atau Region Seal setelah mati.
- Boss tetap dalam keadaan belum dikalahkan, tetapi seluruh item quest permanen tetap aman.
- Opsi cache shard yang tertinggal harus bersifat ringan dan bisa diambil kembali tanpa pertarungan wajib.
- Tidak ada permadeath.

---

# 9. Enemy Design dan Combat Readability

## 9.1 Prinsip desain musuh

Setiap musuh harus mengajarkan satu pelajaran gameplay:
- Musuh yang bergerak bolak-balik mengajarkan timing.
- Musuh terbang mengajarkan vertical aiming dan glide.
- Musuh ber-shield mengajarkan positioning.
- Musuh projectile mengajarkan guard/parry.
- Musuh gema mengajarkan observasi pola suara.

## 9.2 Katalog musuh awal

| Musuh | Wilayah | Pola | Counter |
|---|---|---|---|
| Glimmer Moth | Watcher's Spire | Terbang mengitari lampu, dive ringan | Tunggu dive, lalu Feather Arc |
| Watchling | Watcher's Spire | Patrol dan scan beam | Lompat saat scan, serang dari belakang |
| Facet Sentinel | Watcher's Spire | Charge projectile setelah telegraph | Guard/parry atau dash |
| Rift Skitter | Broken Horizon | Melompat antarplatform | Serang ketika mendarat |
| Gale Wisp | Broken Horizon | Mendorong TARA dengan gust | Dash menembus zona setelah gust |
| Bridge Mimic | Broken Horizon | Berpura-pura menjadi platform | Amati retakan sebelum menginjak |
| Twin Wisp | Hall of Unity | Dua musuh saling memperkuat | Pisahkan posisi atau serang secara berurutan |
| Hall Keeper | Hall of Unity | Shield berputar | Tunggu celah sisi terbuka |
| Mirror Sprite | Hall of Unity | Meniru gerakan TARA dengan delay | Ubah timing dan arah |
| Echo Drifter | Silent Assembly | Muncul di area gema | Gunakan Echo Listening untuk menebak titik muncul |
| Mute Bell | Silent Assembly | Shockwave setelah bunyi/flash | Lompat atau dash dengan timing |
| Resonance Leech | Silent Assembly | Menguras Resonance lalu kabur | Tutup jarak dengan dash |
| Index Mote | Archive of Light | Menandai area dan terbang di rak | Crystal Pulse atau serangan udara |
| Archive Sentinel | Archive of Light | Perisai panel | Pecahkan panel lewat node/positioning |
| Script Wraith | Archive of Light | Meluncur di dinding lalu menyerang | Baca arah jatuh dan reposition |

## 9.3 Telegraph standar

| Jenis serangan | Telegraph minimum awal |
|---|---:|
| Serangan cepat musuh biasa | 250–400 ms |
| Projectile musuh biasa | 350–550 ms |
| Serangan berat elite | 500–800 ms |
| Serangan boss besar | 700–1,100 ms |
| Serangan area boss | 900–1,300 ms |

Telegraph visual minimal berupa satu atau lebih dari: perubahan pose, flash warna, garis arah, retakan lantai, ring target, atau simbol facet. Audio boleh memperkuat tetapi tidak boleh menjadi satu-satunya petunjuk.

---

# 10. Puzzle dan Interaksi Lingkungan

## 10.1 Jenis puzzle

1. **Observation Puzzle:** membaca pola sinar, rotasi, dan simbol.
2. **Connection Puzzle:** menghubungkan beberapa Lumen Node.
3. **Echo Puzzle:** mendengar urutan bunyi dan mengulangnya.
4. **Movement Puzzle:** mencapai sakelar dengan kombinasi jump, glide, dan dash.
5. **Mirror/Facet Puzzle:** mengarahkan Crystal Pulse melalui cermin.
6. **Choice Puzzle:** memilih satu dari beberapa jalur, lalu melihat dampak visualnya.

## 10.2 Prinsip puzzle

- Satu puzzle mengajarkan satu konsep utama.
- Petunjuk pertama harus terlihat di ruangan yang sama.
- Puzzle tidak boleh membutuhkan pixel hunting yang tidak adil.
- Puzzle besar boleh memerlukan beberapa ruangan, tetapi status progress-nya jelas.
- Semua puzzle berbasis suara harus mempunyai alternatif visual.
- Puzzle tidak boleh membuat pemain softlock karena salah memilih.

## 10.3 Interaction prompt

- Objek penting mempunyai animasi idle atau pulse yang halus.
- Saat TARA berada dalam radius, tampilkan prompt “E / Interact”.
- Dialog maksimal 2–4 kalimat per bubble sebelum pemain menekan lanjut.
- Arsip panjang dapat dibuka sebagai panel terpisah.
- NPC tidak boleh memblokir platform penting.

---

# 11. UI/UX dan HUD

## 11.1 Prinsip UI

UI harus menggabungkan kesan game pixel-art dan identitas VISTARA tanpa membuat seluruh layar terasa seperti poster promosi.

- Panel: bentuk facet, garis V, dan sudut terpotong ringan.
- Border: Deep Violet/Amethyst; glow lembut.
- Font: pixel font yang terbaca untuk HUD; font body modern untuk menu panjang.
- Gold: hanya untuk status khusus/achievement, bukan warna utama seluruh UI.
- Negative space penting; jangan memenuhi HUD dengan dekorasi.

## 11.2 HUD in-game

| Posisi | Elemen |
|---|---|
| Kiri atas | 5 Feather Hearts (HP) |
| Kiri bawah HP | Resonance gauge |
| Kanan atas | Region name dan progress simbolik |
| Kanan bawah | Slot ability / cooldown dash |
| Tengah bawah (kontekstual) | Interaction prompt |
| Boss encounter | Boss name, boss HP, phase indicator |

## 11.3 Menu utama

Menu:
1. Continue
2. New Journey
3. Settings
4. Controls
5. Credits

Elemen hero: TARA memegang kristal, latar First Point, partikel sangat terkendali. Logo VISTARA tetap mendapat tempat dan tidak digantikan oleh ilustrasi maskot.

## 11.4 Menu pause

- Resume
- Map
- Inventory / Abilities
- Journal / Echoes
- Settings
- Return to Title

## 11.5 Map UI

- Tampilan node/ruangan yang sudah dieksplorasi.
- Ruangan belum dieksplorasi tampil sebagai siluet.
- Gate yang membutuhkan ability diberi ikon ability.
- Resting Anchor dan boss room diberi ikon konsisten.
- Peta tidak menunjukkan semua rahasia sebelum ditemukan.

## 11.6 Journal

Tab:
- Echoes: fragmen suara/memori.
- Regions: ringkasan keadaan wilayah.
- Characters: NPC yang ditemui.
- Abilities: kemampuan yang diperoleh.
- Lore: istilah dunia.

## 11.7 Accessibility

- Key remapping.
- Toggle/hold options untuk glide dan guard.
- Reduced camera shake.
- Reduced flashes.
- Visual cue alternatif bagi audio puzzle.
- Ukuran teks: small/normal/large.
- High contrast mode untuk telegraph boss.
- Volume musik, ambience, dan SFX terpisah.
- Tombol mobile dapat dipindah/diubah ukuran dan opacity.

---

# 12. Audio Direction

## 12.1 Musik per wilayah

| Lokasi | Gaya audio |
|---|---|
| First Point | Piano/pad lembut, crystalline chime, ambience hangat |
| Watcher's Spire | Nada tinggi tipis, detak mekanik lambat, wind ambience |
| Broken Horizon | Strings luas, wind textures, rhythmic pulse |
| Hall of Unity | Motif harmonis berlapis, pola dua nada yang bertemu |
| Silent Assembly | Drone lembut, motif gema, ruang hening yang disengaja |
| Archive of Light | Arpeggio kristal dan lapisan tema dari wilayah sebelumnya |
| Boss | Motif wilayah dipadatkan; ritme jelas mengikuti fase |
| Ending | Tema utama disusun ulang dengan harmoni penuh |

## 12.2 Sound effects

- Kristal: chime jernih, tidak terlalu tajam.
- Feather Arc: whoosh pendek dan light impact.
- V-Flash: whoosh + sparkle pendek.
- Parry: crystalline clang dengan transient jelas.
- Lumen Node: nada naik ketika koneksi aktif.
- Resting Anchor: bunyi lembut dan aman.
- Region restoration: radial shimmering swell.

## 12.3 Audio implementation

- Musik dapat crossfade saat berpindah region.
- Setiap boss punya layer fase yang dapat ditambahkan tanpa restart lagu total.
- Audio tidak boleh satu-satunya petunjuk telegraph.
- Unlock audio/browser harus mengikuti gesture pengguna agar tidak gagal diputar otomatis.
- Sediakan mute all dan pengaturan volume terpisah.

---

# 13. Struktur Level dan Pedoman Level Design

## 13.1 Template ruangan

Setiap ruangan dideskripsikan menggunakan template:

```text
ROOM ID:
REGION:
ROOM NAME:
PURPOSE:
ENTRY CONNECTIONS:
EXIT CONNECTIONS:
PLAYER ABILITY REQUIRED:
ENEMIES:
HAZARDS:
PUZZLE:
COLLECTIBLES:
CHECKPOINT DISTANCE:
CAMERA NOTES:
LIGHTING NOTES:
AUDIO NOTES:
SECRET / OPTIONAL ROUTE:
TEST CASES:
```

## 13.2 Ritme eksplorasi

Pola umum satu rangkaian level:
1. Ruang pengenalan (aman, memperlihatkan ide baru).
2. Ruang latihan (meminta pemain menggunakan ide itu).
3. Ruang kombinasi (menggabungkan dua kemampuan).
4. Ruang reward (shortcut, secret, atau lore).
5. Ruang tekanan (musuh/hazard lebih padat).
6. Checkpoint.
7. Boss gate atau puzzle besar.

## 13.3 Ruang rahasia

- Rahasia harus memiliki petunjuk visual yang konsisten.
- Focus Lens dapat memperlihatkan tepi jalan yang samar.
- Echo Listening dapat mengungkap pintu dari suara.
- Dash dapat menembus dinding retak yang punya simbol V.
- Glide dapat menjangkau platform tinggi.
- Tidak semua rahasia berisi mata uang; sebagian berisi cerita atau shortcut.

## 13.4 Checkpoint pacing

- Ruangan pertama setiap region harus memiliki Anchor dalam jarak wajar.
- Satu Anchor per 3–5 ruangan adalah baseline awal; disesuaikan dengan kesulitan.
- Boss selalu memiliki Anchor cukup dekat sebelum arena.
- Setelah boss, Anchor baru aktif otomatis.

---

# 14. Blueprint Arsitektur Program

## 14.1 Rekomendasi teknologi

**Stack yang direkomendasikan:**

- **React 19:** shell website, title screen, settings, overlay menu, credits, dan integrasi halaman OPDIM.
- **TypeScript:** seluruh logika gameplay dan data contract.
- **Vite:** development server dan bundling.
- **Phaser 4.2.1:** rendering game, scene system, camera, input, animation, physics integration, dan tile-based world.
- **Tiled atau editor tilemap setara:** menyusun ruangan berbasis tile dan object layer.
- **JSON/TS data files:** region metadata, enemy stats, boss patterns, dialogue, room links.
- **localStorage/IndexedDB:** local save; mulai sederhana dengan localStorage lalu naik ke IndexedDB bila ukuran data meningkat.

Phaser dipilih karena mendukung rendering WebGL dan Canvas untuk browser desktop/mobile, JavaScript/TypeScript, scene, input, camera, dan integrasi dengan React. Versi Phaser yang dijadikan baseline dokumen: **4.2.1** berdasarkan halaman rilis resmi yang diperiksa saat penulisan. API harus tetap dicek ulang ketika instalasi dilakukan.

**Catatan pixel-art Phaser:** panduan resmi Phaser 4 membedakan mode `pixelArt` (pixel tajam tanpa smoothing; sebaiknya menghindari scaling/rotating/zoom non-integer) dan `smoothPixelArt` (mendukung transformasi dengan batasan scaling). Karena game ini membutuhkan kamera follow dan kemungkinan zoom, pilih satu mode rendering setelah prototype kamera diuji; jangan mencampur fractional scaling dengan pixel art tanpa validasi.

## 14.2 Pembagian tanggung jawab runtime

```mermaid
flowchart TB
    R[React Website Shell] --> G[Game Mount / Phaser Instance]
    R --> O[React Overlay UI]
    G --> S[Phaser Scenes]
    S --> P[Player Controller]
    S --> W[World / Room Manager]
    S --> E[Enemy & Boss Systems]
    S --> I[Interaction & Puzzle Systems]
    S --> H[HUD Event Bridge]
    P --> C[Combat Resolver]
    E --> C
    I --> W
    W --> D[Region / Room Data]
    P --> A[Animation & Sprite Assets]
    E --> A
    S --> V[Visual FX / Audio]
    S --> SV[Save Adapter]
    H --> O
    SV --> LS[Local Save Storage]
```

React tidak menjalankan physics atau loop gameplay. Phaser mengurus permainan. React menerima event yang jarang berubah seperti pause, inventory, map, settings, dan boss status.

## 14.3 Prinsip arsitektur

1. Pisahkan **game logic**, **rendering**, **content data**, **UI**, dan **persistence**.
2. Hindari satu file `CinematicScene.tsx` yang mengurus seluruh permainan.
3. Scene hanya mengatur lifecycle dan transisi; detail karakter berada di controller/system sendiri.
4. Data musuh dan boss didefinisikan secara data-driven sejauh masuk akal.
5. Gunakan event bus untuk komunikasi antar-sistem; jangan membuat circular imports.
6. Save model diberi version supaya migrasi data tidak merusak save lama.
7. Semua timer gameplay menggunakan delta time atau clock engine; jangan bergantung pada `setTimeout` untuk logic frame-critical.
8. Hindari alokasi objek masif setiap frame; gunakan pooling untuk projectile/particle jika dibutuhkan.
9. Hitbox, hurtbox, dan sprite visual dipisahkan.
10. Sistem kualitas grafis harus menyesuaikan particle count dan post-processing tanpa mengubah gameplay.

## 14.4 Struktur folder yang direkomendasikan

```text
vistara-game/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   ├── favicon.svg
│   ├── og-cover.png
│   └── assets/
│       ├── audio/
│       │   ├── music/
│       │   └── sfx/
│       ├── fonts/
│       ├── sprites/
│       │   ├── tara/
│       │   ├── enemies/
│       │   ├── bosses/
│       │   └── effects/
│       ├── tilesets/
│       ├── backgrounds/
│       ├── ui/
│       └── maps/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── app/
│   │   ├── GameHost.tsx
│   │   ├── GameOverlay.tsx
│   │   ├── SettingsPanel.tsx
│   │   ├── MainMenu.tsx
│   │   └── Credits.tsx
│   ├── game/
│   │   ├── createGame.ts
│   │   ├── config/
│   │   │   ├── gameConfig.ts
│   │   │   └── constants.ts
│   │   ├── scenes/
│   │   │   ├── BootScene.ts
│   │   │   ├── PreloadScene.ts
│   │   │   ├── MainMenuScene.ts
│   │   │   ├── PrologueScene.ts
│   │   │   ├── ExplorationScene.ts
│   │   │   ├── BossScene.ts
│   │   │   └── EndingScene.ts
│   │   ├── entities/
│   │   │   ├── player/
│   │   │   │   ├── Tara.ts
│   │   │   │   ├── TaraController.ts
│   │   │   │   ├── TaraStateMachine.ts
│   │   │   │   ├── TaraCombat.ts
│   │   │   │   └── TaraAnimations.ts
│   │   │   ├── enemies/
│   │   │   └── bosses/
│   │   ├── systems/
│   │   │   ├── CombatSystem.ts
│   │   │   ├── DamageSystem.ts
│   │   │   ├── AbilitySystem.ts
│   │   │   ├── InteractionSystem.ts
│   │   │   ├── PuzzleSystem.ts
│   │   │   ├── RegionManager.ts
│   │   │   ├── RoomManager.ts
│   │   │   ├── CameraSystem.ts
│   │   │   ├── AudioSystem.ts
│   │   │   ├── EffectsSystem.ts
│   │   │   ├── CheckpointSystem.ts
│   │   │   ├── MapSystem.ts
│   │   │   └── EventBus.ts
│   │   ├── data/
│   │   │   ├── regions/
│   │   │   ├── rooms/
│   │   │   ├── enemies/
│   │   │   ├── bosses/
│   │   │   ├── abilities/
│   │   │   ├── dialogue/
│   │   │   └── quests/
│   │   ├── ui/
│   │   │   ├── HUD.ts
│   │   │   ├── BossHealthBar.ts
│   │   │   ├── InteractionPrompt.ts
│   │   │   └── MapOverlay.ts
│   │   ├── save/
│   │   │   ├── SaveSchema.ts
│   │   │   ├── SaveManager.ts
│   │   │   └── SaveMigration.ts
│   │   ├── input/
│   │   │   ├── InputManager.ts
│   │   │   ├── KeyboardInput.ts
│   │   │   └── TouchInput.ts
│   │   └── utils/
│   ├── styles/
│   └── types/
└── docs/
    ├── GDD.md
    ├── ART_BIBLE.md
    ├── TECHNICAL_DESIGN.md
    └── QA_CHECKLIST.md
```

## 14.5 Scenes

| Scene | Tanggung jawab |
|---|---|
| BootScene | Inisialisasi config, registry, dan sistem dasar |
| PreloadScene | Load asset, font, tileset, map, audio |
| MainMenuScene | Menu utama dan intro visual |
| PrologueScene | Tutorial naratif di First Point |
| ExplorationScene | Room loading, player, enemies, puzzle, camera |
| BossScene | State khusus arena boss; bisa menjadi mode di dalam ExplorationScene bila transisi ruangan mulus |
| EndingScene | Finale dan epilog |

Saran: boss tidak harus menjadi Phaser Scene terpisah jika arena berada di dalam dunia yang sama dan pemain harus bisa kembali ke ruangan. Gunakan BossEncounterController yang diaktifkan oleh trigger area. Scene terpisah lebih cocok jika ada transisi sinematik/arena instanced.

## 14.6 Player state machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Run: move input
    Run --> Idle: no movement
    Idle --> Jump: jump pressed
    Run --> Jump: jump pressed
    Jump --> Fall: vertical velocity positive
    Fall --> Glide: glide held + ability
    Glide --> Fall: release glide
    Fall --> Land: ground collision
    Land --> Idle
    Idle --> Attack: attack pressed
    Run --> Attack: attack pressed
    Attack --> Idle: animation complete
    Idle --> Guard: guard held
    Guard --> Parry: hit in parry window
    Guard --> Idle: release
    Idle --> Dash: dash pressed + ready
    Run --> Dash: dash pressed + ready
    Dash --> Fall: dash ends airborne
    Dash --> Idle: dash ends grounded
    Jump --> Hurt: damage
    Fall --> Hurt: damage
    Idle --> Hurt: damage
    Hurt --> Idle: hurt timer complete
```

State machine wajib mencegah konflik state. Contohnya, TARA tidak boleh memulai Crystal Pulse saat masih dalam lockout hurt, kecuali desain tertentu memang mengizinkan cancel.

## 14.7 Combat state and boss state

Enemy/boss state disimpan sebagai state machine terpisah:
- Idle/Patrol
- Detect
- Telegraph
- Attack
- Recover
- Stagger
- Defeated

Boss menambahkan:
- Phase transition
- Arena pattern
- Vulnerability window
- Multi-part/linked mechanics

## 14.8 World and room data

Room harus data-driven. Contoh skema konseptual:

```ts
export interface RoomDefinition {
  id: string;
  regionId: string;
  mapKey: string;
  spawnPoints: Record<string, { x: number; y: number }>;
  exits: Array<{
    id: string;
    targetRoomId: string;
    targetSpawnId: string;
    requiresAbility?: string;
  }>;
  enemies: Array<{ id: string; x: number; y: number; variant?: string }>;
  objects: Array<{ id: string; type: string; x: number; y: number }>;
  checkpointId?: string;
  musicKey: string;
}
```

Aturan:
- Jangan hard-code semua room ke satu file.
- Gate conditions harus memakai ability ID, bukan teks UI.
- Posisi spawn/exit diatur di map editor atau data room.
- Setiap room memiliki unique ID yang stabil untuk save.

## 14.9 Event bus

Nama event contoh:
- `player:health-changed`
- `player:resonance-changed`
- `player:ability-unlocked`
- `enemy:defeated`
- `boss:phase-changed`
- `boss:defeated`
- `checkpoint:activated`
- `region:restored`
- `map:room-discovered`
- `ui:pause-opened`

Event bus digunakan untuk mengirim notifikasi antar-sistem, bukan menyimpan state utama.

## 14.10 Camera system

- Follow TARA dengan dead zone horizontal sekitar 35–40% lebar viewport.
- Vertical follow hanya aktif jika TARA melewati batas vertikal tertentu; hindari kamera mengejar lompatan kecil.
- Lock camera pada boss arena dengan batas area yang jelas.
- Kamera tidak boleh bergerak melewati world bounds.
- Gunakan smoothing yang cukup lambat agar eksplorasi terasa sinematik, tetapi bukan lamban.
- Boss intro boleh melakukan camera pan pendek.
- Camera shake punya intensity cap dan reduced-motion mode.

## 14.11 Tilemap dan collision

Layer map yang direkomendasikan:
1. `BG_FAR`
2. `BG_MID`
3. `BG_DETAIL`
4. `GROUND_COLLISION`
5. `PLATFORM_COLLISION`
6. `HAZARD_COLLISION`
7. `INTERACTION_OBJECTS`
8. `ENEMY_SPAWNS`
9. `PLAYER_SPAWNS`
10. `EXITS_AND_GATES`
11. `FOREGROUND`

Collision jangan dibuat dari sprite visual secara otomatis jika bentuknya kompleks. Gunakan object layer atau collision tile khusus.

## 14.12 Sprite dan animasi runtime

- Sprite sheet atlas diberi naming konsisten.
- Anchor TARA berada pada kaki/titik ground.
- Hitbox berdiri dan hitbox saat glide/attack dapat berbeda, tetapi perubahan harus terasa adil.
- Jangan mengubah hitbox hanya karena sayap melebar secara visual.
- Animasi attack memiliki active frames yang eksplisit untuk hit registration.
- Animasi parry dibagi menjadi startup, active window, dan recovery.

## 14.13 Particle and VFX system

Adaptasi yang berguna dari repo Hutan Naga:
- Dust motes berlapis jauh/tengah/dekat.
- Sparks dari hit dan parry.
- Shockwave radial berbentuk stepped pixels.
- Afterimage dash.
- Debris kecil dari platform pecah.
- Ambient motes/serangga cahaya.

Jangan port langsung partikel api, ash, magma, atau sword sparks jika tidak cocok dengan identitas TARA. Buat palette dan VFX khusus kristal.

Quality settings:
- **High:** partikel penuh, bloom/lighting tambahan, parallax lengkap.
- **Balanced:** jumlah partikel dikurangi, bloom sederhana.
- **Low:** tanpa efek mahal; gameplay dan telegraph tetap sama.

Quality tidak boleh mengubah damage, timer parry, kecepatan boss, atau physics.

## 14.14 Save system

Contoh schema awal:

```ts
export interface VistaraSaveV1 {
  schemaVersion: 1;
  slotId: string;
  createdAt: number;
  updatedAt: number;
  player: {
    hpMax: number;
    resonanceMax: number;
    unlockedAbilities: string[];
    upgrades: string[];
  };
  world: {
    currentRegionId: string;
    currentRoomId: string;
    checkpointId: string;
    discoveredRooms: string[];
    restoredRegions: string[];
    defeatedBosses: string[];
    activatedNodes: string[];
    collectedItems: string[];
  };
  quests: {
    activeQuestIds: string[];
    completedQuestIds: string[];
    flags: Record<string, boolean | number | string>;
  };
  settings: {
    masterVolume: number;
    musicVolume: number;
    sfxVolume: number;
    graphicsQuality: 'high' | 'balanced' | 'low';
    reducedMotion: boolean;
    textScale: 'small' | 'normal' | 'large';
    controlPreset: 'keyboard' | 'touch' | 'custom';
  };
}
```

Aturan save:
- Save hanya pada checkpoint, perubahan progress penting, atau auto-save aman.
- Save write harus tahan terhadap quota error/storage disabled.
- Validasi data sebelum load; jika corrupt, tampilkan recovery message.
- Sediakan tombol export/import save untuk kebutuhan backup bila game menjadi proyek komunitas.
- Jangan simpan data pribadi pengguna atau kredensial.

## 14.16 Pipeline pencahayaan ray-traced-style untuk browser

### 14.16.1 Definisi teknis dan batas klaim

Keputusan visual pemilik proyek untuk “ray tracing” diterjemahkan menjadi pencahayaan 2D berbasis ray casting/visibility dan light occlusion yang kompatibel dengan browser. Ini **bukan** full 3D path tracing dan tidak boleh dipasarkan sebagai hardware ray tracing kelas desktop.

Alasan:
- Target platform adalah browser desktop dan mobile dengan variasi GPU, driver, browser, dan kemampuan perangkat.
- WebGL tidak menyediakan hardware ray tracing universal yang dapat diasumsikan tersedia di semua perangkat target.
- Pixel-art membutuhkan kontrol resolusi, ketajaman tepi, dan biaya render yang ketat.
- Karena itu, game harus tetap berjalan dengan lighting fallback berbasis radial gradient, light mask, dan shadow sederhana.

### 14.16.2 Referensi dari repo kandidat Hutan Naga

File `src/pixel/rayTracingLighting.ts` pada repo kandidat `Mikhayl-05/game-pendekar` branch `open-world` memperlihatkan pendekatan **2D software ray/visibility sampling**:
- buffer offscreen beresolusi rendah (mode high 240×135 dan balanced 120×68 pada source yang diperiksa);
- pemeriksaan segmen terhadap occluder berbentuk axis-aligned rectangle;
- sampling transmisi cahaya canopy;
- Bayer 4×4 ordered dithering untuk falloff pixel-art;
- compositing buffer memakai `screen` blend mode;
- mode low memakai radial gradients sebagai fallback yang lebih ringan.

Ini merupakan inspirasi teknis yang relevan untuk VISTARA, tetapi repo kandidat belum dikonfirmasi sebagai repo “pendekar-naga” yang dimaksud pemilik proyek. Implementasi juga harus diuji dan ditulis ulang/diadaptasi sesuai struktur dunia VISTARA, bukan disalin mentah.

### 14.16.3 Arsitektur lighting yang direkomendasikan

```mermaid
flowchart TD
    A[World Geometry / Tile Collision] --> B[Occluder Extraction]
    C[Dynamic Lights: TARA Crystal, Lamps, Boss] --> D[Light Sources]
    B --> E[2D Visibility / Ray-Cast Pass]
    D --> E
    E --> F[Low-Resolution Light Buffer]
    F --> G[Dither / Soft Falloff]
    H[Ambient Color + Region Tint] --> I[Lighting Composite]
    G --> I
    I --> J[Final Pixel Scene]
    K[Quality & Device Capability] --> E
    K --> G
    K --> I
    L[Fallback Radial Lights + Simple Shadows] --> I
```

Komponen:
1. **Occluder extraction:** ambil garis/segmen penghalang dari collision geometry atau layer khusus `lighting_occluders`; jangan menurunkan occluder dari setiap tile dekoratif.
2. **Light source registry:** daftar sumber cahaya statis dan dinamis, misalnya Choice Stone, kristal ruangan, lampu, proyektil, dan boss.
3. **Visibility pass:** ray-cast 2D atau visibility polygon dari sumber cahaya ke batas/vertex occluder. Untuk prototype, mulai dari sejumlah ray yang dibatasi dan diuji; jangan melakukan ray per pixel full resolution.
4. **Low-resolution light buffer:** render pada resolusi internal lebih rendah, lalu upscale tanpa smoothing atau dengan filter yang dipilih secara eksplisit.
5. **Falloff and dithering:** gunakan kurva falloff dan ordered dithering untuk menjaga tekstur pixel-art.
6. **Composite:** gabungkan ambient, direct light, emissive objects, dan shadow mask dengan blend mode yang diuji pada semua browser target.
7. **Fallback:** radial gradient lights + shadow shapes sederhana jika WebGL shader atau budget performa tidak memadai.

### 14.16.4 Tingkat kualitas

| Mode | Teknik | Target penggunaan |
|---|---|---|
| Low | Radial gradient sederhana, ambient tint, sedikit shadow blob; tanpa visibility ray pass | Ponsel lama/perangkat hemat daya |
| Balanced | Ray-cast visibility resolusi rendah, update sebagian frame, jumlah sumber cahaya terbatas | Default mobile yang lulus uji |
| High | Visibility lebih rapat, lebih banyak sumber cahaya, soft penumbra/dither, beberapa efek post-process | Desktop dan ponsel kuat |
| Ultra (opsional) | Tambahan shader/WebGL eksperimental dan resolusi buffer lebih tinggi | Hanya jika benchmark membuktikan aman; bukan syarat rilis |

Jangan menjanjikan Ultra atau hardware ray tracing sebagai fitur wajib. Jika perangkat tidak mendukung jalur shader yang dipakai, game otomatis turun ke Balanced/Low.

### 14.16.5 Batas performa dan aturan implementasi

- Target awal: 60 FPS pada perangkat desktop menengah; 30–60 FPS stabil pada mobile target setelah pengujian. Angka ini adalah target QA, bukan jaminan sebelum benchmark.
- Visibility pass tidak boleh berjalan tanpa batas. Batasi jumlah light source aktif per room, ray count, update frequency, dan ukuran buffer.
- Static occluder geometry harus dipra-hitung saat room load; hanya dynamic occluder yang diperbarui ketika bergerak.
- Cache hasil static lighting bila memungkinkan.
- Hindari alokasi array, canvas, ImageData, atau objek besar setiap frame.
- Gunakan quality scaler: turunkan resolusi buffer, ray count, shadow softness, particle count, dan update rate secara bertahap.
- Pause atau kurangi update lighting saat tab tidak aktif.
- Uji di Android Chrome dan Safari iOS (bila didukung target), serta browser desktop utama.
- Uji kontras platform dan telegraph boss pada setiap preset; pencahayaan tidak boleh mengurangi fairness.

### 14.16.6 Kriteria penerimaan lighting prototype

Prototype lighting dinyatakan layak jika:
1. Cahaya Choice Stone terlihat memancar dan terhalang oleh geometri utama.
2. Bayangan bergerak/berubah ketika sumber cahaya bergerak, setidaknya pada mode Balanced/High.
3. Pixel-art tetap tajam dan tidak mengalami shimmer yang mengganggu saat kamera bergerak.
4. Pemain tetap dapat membedakan platform, hazard, enemy telegraph, dan pintu.
5. Mode Low tetap memiliki tampilan yang konsisten dan gameplay yang setara.
6. Tidak ada crash bila WebGL context hilang atau jalur shader tidak tersedia; fallback harus mengambil alih.
7. Benchmark dicatat untuk setidaknya satu desktop dan dua kelas perangkat mobile.

### 14.16.7 Catatan istilah untuk tim

Dalam UI opsi grafis, gunakan label **Lighting Quality** atau **Dynamic Lighting**, bukan klaim “RTX” atau “Hardware Ray Tracing”. Dalam materi promosi, istilah yang aman adalah “2D dynamic lighting with ray-cast shadows” hanya setelah fitur tersebut benar-benar terimplementasi dan diuji.

## 14.15 Integrasi React dan Phaser

- `GameHost.tsx` membuat Phaser instance setelah DOM mount.
- Phaser instance dihancurkan ketika halaman game di-unmount.
- React menerima event UI melalui adapter/event bridge.
- React boleh mengatur menu pause/settings; Phaser menyimpan state gameplay.
- Hindari React state update setiap frame. HUD yang bergerak terus sebaiknya dirender di Phaser.
- Jangan mengubah data Phaser langsung dari komponen React tanpa API bridge yang jelas.

## 14.16 Boot and preload sequence

```mermaid
sequenceDiagram
    participant Browser
    participant React
    participant Phaser
    participant Preload
    participant Save
    Browser->>React: Load OPDIM game page
    React->>Phaser: Mount GameHost
    Phaser->>Preload: Start Boot / Preload
    Preload->>Preload: Load sprites, maps, audio, fonts
    Preload->>Save: Read save slots
    Save-->>Preload: Save state or empty state
    Preload-->>Phaser: Assets ready
    Phaser->>Phaser: Open title screen
    Browser->>React: User selects Continue/New Game
    React->>Phaser: Forward menu action
    Phaser->>Phaser: Start game / load room
```

---

# 15. Analisis Repo Hutan Naga dan Adaptasi untuk VISTARA

## 15.1 Catatan akses dan identifikasi repo

Repositori yang diminta dengan nama persis `Mikhayl-05/pendekar-naga` tidak berhasil di-resolve melalui koneksi GitHub yang tersedia. Repo kandidat yang dapat dibaca adalah:

- `Mikhayl-05/game-pendekar`
- Branch `open-world`
- Repo privat pada koneksi akun GitHub
- HTML title: **Hutan Naga — Game Aksi Pixel 2D Pendekar vs Naga Neraka**

Analisis berikut hanya mengklaim hal yang benar-benar terlihat dari file repo kandidat tersebut.

## 15.2 Stack dan entrypoint yang terlihat

| Bagian | Implementasi repo kandidat | Pelajaran untuk VISTARA |
|---|---|---|
| App shell | React 19 | Bisa dipertahankan sebagai shell website |
| Build | Vite | Praktis untuk development dan deployment web |
| Language | TypeScript | Pertahankan typed gameplay data |
| Main UI | `CinematicScene.tsx` | Pisahkan logic besar menjadi subsistem |
| Canvas | 480×270 virtual scene canvas | Cocok dijadikan baseline resolusi awal |
| Pixel render | `drawSpriteMap` dari grid karakter | Ide bagus untuk prototype; produksi sebaiknya memakai sprite atlas/asset pipeline |
| Player | `playerRenderer.ts` dan `pixelSprites.ts` | Animasi TARA harus dibuat ulang sesuai anatomi owl |
| Boss | `bossRenderer.ts` dan boss state di `battleEngine.ts` | Pola state/telegraph bisa menjadi referensi |
| FX | `particleSystem.ts` | Gunakan kembali konsep depth layers, sparks, shockwave, debris |
| Lighting | `rayTracingLighting.ts`, `webglCinematicPipeline.ts` | Pelajari sebagai eksperimen pencahayaan 2D berbasis sampling/occlusion dan pipeline efek; bukan bukti hardware ray tracing universal |
| Input | Keyboard + touch controls | Pertahankan multi-input dan kontrol mobile |
| Save | localStorage untuk record/quality preferences | Perlu dikembangkan menjadi save schema dunia Metroidvania |

## 15.3 Hal terbaik dari repo untuk dipelajari

### A. Virtual resolution dan pixel grid

Repo menggunakan `CANVAS_W = 480` dan `CANVAS_H = 270`. Scene dirender ke canvas virtual, lalu dikompositkan ke display. Ini cocok sebagai dasar pengujian VISTARA karena memberikan pixel grid yang konsisten.

### B. Sprite map berbasis grid

`palette.ts` menyediakan fungsi gambar sprite dari character map. Setiap karakter ASCII mewakili warna. Pendekar menggunakan frame 48×24 dan skala 2×. Teknik ini bagus untuk eksperimen cepat, tetapi karakter TARA sebaiknya memakai ukuran/proporsi baru karena kepala dan sayapnya jauh lebih lebar.

### C. Pemisahan render dan state

Repo memiliki `types.ts`, `playerRenderer.ts`, `bossRenderer.ts`, `arenaRenderer.ts`, dan `battleEngine.ts`. Pemisahan tersebut patut dipertahankan, lalu diperluas menjadi sistem world/room, quest, map, checkpoint, dan ability.

### D. Boss telegraph dan respons

`battleEngine.ts` menunjukkan penggunaan state seperti telegraph, attack, stagger, projectiles, hitstop, dan parry result. Prinsip ini berguna bagi boss VISTARA.

### E. Kualitas grafis adaptif

Ada pilihan high/balanced/low dan penurunan beban FX ketika frame rate melambat. VISTARA perlu mempertahankan prinsip ini, tetapi mengurangi efek secara bertahap agar tidak mengubah gameplay.

### F. Kontrol sentuh

Repo menyediakan pointer controls, movement gesture, action buttons, pause, zoom, dan fullscreen. Untuk VISTARA, kontrol sentuh wajib dites pada perangkat Android sungguhan dan mendukung multi-touch.

## 15.4 Yang tidak boleh dipindahkan mentah-mentah

- Sprite pendekar dan armor.
- Sword combo enam serangan.
- Dragon boss, naga neraka, magma, fireball, atau forest theme.
- Warna cyan/gold sebagai bahasa utama serangan.
- Arena boss tunggal sebagai struktur seluruh game.
- State khusus boss yang terlalu terikat pada satu naga.
- Monolithic scene component yang mengurus render, state, audio, input, HUD, dan menu sekaligus.

## 15.5 Strategi adaptasi

1. Simpan repo Hutan Naga sebagai referensi dan backup; jangan merusak proyek lama.
2. Buat repo atau branch khusus VISTARA.
3. Pertahankan React/Vite/TypeScript jika memudahkan website OPDIM.
4. Implementasikan Phaser 4 untuk eksplorasi dan world architecture; gunakan komponen React untuk website/menu/overlay.
5. Port hanya konsep teknis yang relevan: virtual resolution, state-driven animation, deterministic-ish FX update, quality tier, mobile input, and boss telegraph.
6. Bangun TARA dari sprite sheet baru, bukan recolor pendekar.
7. Bangun satu room vertical slice sebelum memigrasikan sistem combat kompleks.

---

# 16. Asset Production Pipeline

## 16.1 Kategori asset

- Character: TARA master, expression sheet, gameplay sprites.
- Enemy: 15 enemy archetypes.
- Boss: 5 boss sprites/parts/FX.
- Tileset: 5 regional tilesets + hub.
- Background: parallax layers per region.
- Props: doors, switches, crystal mirrors, lamps, bridges, books, mechanisms.
- VFX: crystal sparks, radial pulse, dash afterimages, echo waves, node links.
- UI: hearts, resonance, icons, map markers, borders, menus.
- Audio: music, ambience, combat SFX, UI SFX, NPC voices optional.

## 16.2 Naming convention

Contoh:

```text
char_tara_idle_00.png
char_tara_run_00.png
char_tara_glide_00.png
char_tara_crystal_pulse_00.png
enemy_watchling_idle_00.png
boss_unblinking_warden_phase1_00.png
tile_watchtower_stone_A.png
bg_watchtower_far_01.png
vfx_crystal_parry_00.png
ui_ability_focus_lens.png
sfx_crystal_pulse_01.ogg
mus_region_broken_horizon.ogg
```

Gunakan huruf kecil, underscore, region/character key yang konsisten, dan nomor frame dua digit.

## 16.3 Asset checklist TARA prototype

- [ ] TARA front/three-quarter/side reference approved.
- [ ] Iris ungu disetujui melalui Final Approval.
- [ ] Base pixel sprite approved.
- [ ] Idle loop.
- [ ] Run loop.
- [ ] Jump, fall, glide.
- [ ] Feather Arc.
- [ ] Crystal Pulse.
- [ ] Guard/parry.
- [ ] Hurt and defeat.
- [ ] Interact/choice pose.
- [ ] Small portrait for dialog.

## 16.4 Art approval process

1. Silhouette thumbnail.
2. 1-bit silhouette test.
3. Flat color pass.
4. Palette pass.
5. Animation blockout.
6. In-game scale test at 480×270.
7. Background contrast test.
8. Brand review against Identity Book.
9. Final atlas export.

---

# 17. Performance, Compatibility, and QA

## 17.1 Target performa

| Target | Goal awal |
|---|---|
| Desktop modern | 60 FPS target |
| Android mid-range | 45–60 FPS target; 30 FPS acceptable fallback jika kualitas rendah |
| Load initial | Asset awal ringan; ideal di bawah 10 MB sebelum audio/region tambahan |
| Frame pacing | Tidak ada spike panjang ketika masuk ruang baru |
| Memory | Room assets dibersihkan atau dikelola agar tidak terus bertambah |
| Touch latency | Input terasa langsung dan tidak menunggu React rerender |

Angka ini adalah target internal, bukan jaminan performa pada semua perangkat.

## 17.2 Quality tiers

| Setting | High | Balanced | Low |
|---|---|---|---|
| Particles | Penuh | 60–70% | 30–40% |
| Background layers | Semua | Semua, gerak dikurangi | Layer paling penting |
| Bloom | Halus | Rendah | Mati |
| Screen shake | Normal | Dikurangi | Minimal |
| FX afterimage | 3–4 | 2 | 1 |
| Gameplay simulation | Sama | Sama | Sama |

## 17.3 Test matrix

- Desktop Chrome/Edge/Firefox terbaru yang didukung.
- Android Chrome pada perangkat spesifikasi rendah, menengah, dan tinggi.
- iOS Safari jika masuk target publikasi.
- Mouse, keyboard, gamepad jika didukung, dan touchscreen.
- Aspect ratio 16:9, 16:10, dan layar mobile dengan letterboxing.
- Audio muted/autoplay blocked.
- Fullscreen ditolak browser.
- localStorage disabled atau quota penuh.
- Browser tab background lalu kembali.
- Orientasi portrait/lanskap berubah ketika permainan berjalan.

## 17.4 Acceptance criteria prototype

Prototype dinyatakan lulus bila:

1. TARA dapat berjalan, melompat, jatuh, glide, dan dash tanpa softlock.
2. Hitbox tidak berubah liar saat animasi sayap.
3. Serangan dasar, Crystal Pulse, guard, dan parry berfungsi.
4. Minimal satu musuh dapat dikalahkan dengan pola yang terbaca.
5. Minimal tiga ruangan saling terhubung.
6. Satu gate ability dapat dibuka setelah kemampuan didapat.
7. Satu Resting Anchor menyimpan progres dan memulihkan pemain.
8. Satu boss dengan tiga fase dapat dikalahkan.
9. Game bisa dimainkan melalui keyboard dan touch controls.
10. Tidak ada logo/karakter resmi yang terdistorsi atau diganti secara tidak sah.

## 17.5 QA gameplay

- Apakah pemain mengerti tujuan tanpa membaca instruksi panjang?
- Apakah setiap telegraph bisa dilihat dan dibaca?
- Apakah setiap death terasa bisa dipelajari?
- Apakah pemain tahu ke mana harus pergi setelah boss?
- Apakah map cukup membantu tetapi tidak menghilangkan eksplorasi?
- Apakah kemampuan baru membuat area lama menarik kembali?
- Apakah semua puzzle memiliki petunjuk yang adil?
- Apakah TARA tetap terbaca pada layar HP?

---

# 18. Roadmap Produksi

## Phase 0 — Pre-production

Deliverables:
- GDD disetujui.
- Art Bible disepakati.
- TARA iris dan master sprite direction dikunci.
- Technical spike Phaser 4 + Vite berhasil.
- Virtual resolution dan pixel sampling diuji.

Exit criteria: satu scene kosong dapat dijalankan di desktop dan mobile.

## Phase 1 — Character Prototype

Deliverables:
- TARA idle/run/jump/fall.
- Collision dan hitbox.
- Camera follow.
- Keyboard dan touch controls.

Exit criteria: movement terasa baik dan pixel sprite tidak blur.

## Phase 2 — Combat Prototype

Deliverables:
- Feather Arc.
- Crystal Pulse.
- Guard/parry.
- Satu enemy.
- HP/Resonance HUD.

Exit criteria: satu encounter sederhana dapat diselesaikan dengan skill dan timing.

## Phase 3 — Vertical Slice: Watcher's Spire

Deliverables:
- 3–5 ruangan yang terhubung.
- Tileset dan parallax.
- Satu puzzle observasi.
- Satu Resting Anchor.
- Boss 1 dengan tiga fase.
- Focus Lens reward.

Exit criteria: demo 15–30 menit yang dapat dimainkan awal hingga akhir.

## Phase 4 — World Architecture

Deliverables:
- Room manager.
- Region manager.
- Map UI.
- Ability gates.
- Save/load dan checkpoint.
- NPC/dialogue/quest system dasar.

Exit criteria: satu kemampuan membuka kembali jalur lama tanpa bug.

## Phase 5 — Regions 2–4

Deliverables:
- Broken Horizon.
- Hall of Unity.
- Silent Assembly.
- Boss 2–4.
- Ability progression lengkap.

Exit criteria: peta memiliki loop, shortcut, dan urutan akses yang stabil.

## Phase 6 — Archive and Finale

Deliverables:
- Archive of Light.
- Boss final.
- Region restoration states.
- Ending dan credits.

Exit criteria: seluruh main quest dapat diselesaikan.

## Phase 7 — Polish and Release

Deliverables:
- Audio mastering.
- UI polish.
- Accessibility settings.
- Performance optimization.
- QA cross-device.
- Website integration and launch assets.

Exit criteria: game stabil, identitas resmi terjaga, dan build dapat dipublikasikan.

---

# 19. Risiko Produksi dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Scope terlalu besar | Proyek tidak selesai | Vertical slice satu wilayah wajib lulus sebelum region lain |
| TARA tidak terbaca sebagai burung hantu | Identitas maskot hilang | Silhouette test, master reference, review brand |
| Art style terlalu gelap/neon | Keluar dari identitas VISTARA | Gunakan palet dan do/don't Identity Book |
| Boss terlalu sulit | Pemain frustrasi | Telegraph konsisten, checkpoint dekat, playtest berulang |
| Kamera merusak pixel grid | Sprite blur/shimmer | Integer scaling, round pixel positions, uji mode pixel art Phaser |
| Touch controls buruk | Pengalaman mobile gagal | Multi-touch test di perangkat nyata |
| File satu komponen terlalu besar | Sulit debug dan kolaborasi | Pisahkan scenes, systems, entities, data, UI |
| Asset tidak konsisten | TARA berubah-ubah | Asset naming, master sheet, approval checklist |
| Perbedaan source repo | Analisis teknis meleset | Konfirmasi repo `pendekar-naga` yang dimaksud sebelum port kode |
| Penggunaan logo/asset tanpa izin | Risiko institusional | Minta persetujuan pemilik brand dan cek lisensi aset |

---

# 20. Tim dan Pembagian Peran

Untuk tim kecil, satu orang boleh memegang beberapa peran. Namun tanggung jawab tetap perlu dibedakan.

| Peran | Tanggung jawab |
|---|---|
| Project Owner / OPDIM liaison | Persetujuan identitas, scope, publikasi, dan komunikasi sekolah |
| Game Designer | GDD, level flow, combat balance, quest, boss pattern |
| Technical Lead | Arsitektur, engine, build, performance, code review |
| Gameplay Programmer | Player, enemies, combat, movement, puzzle |
| Level Designer | Room topology, tilemap, gates, checkpoints |
| Pixel Artist | TARA, enemy, boss, tileset, VFX, UI art |
| Audio Designer | Musik, ambience, SFX |
| QA / Playtester | Uji kontrol, bug, difficulty, compatibility |

Proyek dapat dimulai dengan 2–4 orang: satu programmer, satu artist, satu designer/producer, dan satu tester/brand reviewer. Jika hanya satu developer, scope prototype harus tetap kecil.

---

# 21. Indikator Keberhasilan

## 21.1 Produk
- Demo dapat diselesaikan dari title screen hingga boss pertama.
- Pemain memahami fungsi kristal tanpa penjelasan panjang.
- TARA mudah dikenali sebagai maskot VISTARA.
- Pemain dapat menjelaskan hubungan satu pilihan, satu gerakan, dan dampak.
- Game dapat berjalan pada browser desktop dan Android target.

## 21.2 Pengalaman
- Pemain merasa penasaran untuk kembali ke ruang lama.
- Boss terasa menantang tetapi adil.
- Puzzle dapat diselesaikan lewat pengamatan.
- Perubahan wilayah terlihat jelas setelah quest/boss.
- TARA terasa memiliki kepribadian, bukan sekadar avatar.

## 21.3 Brand
- Palet utama VISTARA konsisten.
- TARA tidak menyimpang dari master character guide.
- Logo resmi tidak digantikan atau diubah.
- Tidak ada visual yang bertentangan dengan pedoman “no neon/cyberpunk overload” dan “clarity over decoration”.

---

# 22. Keputusan Desain Final dan Prototype 0.1

Bagian ini menggantikan status “menunggu persetujuan” pada versi draft. Keputusan Final Approval telah diterapkan dan menjadi pedoman seluruh tim.

| ID | Keputusan | Status |
|---|---|---|
| D-001 | Judul final: **VISTARA: The Lost Light of VISTARA** | Final approved |
| D-002 | Protagonis: TARA, burung hantu muda antropomorfik | Final approved |
| D-003 | Iris TARA ungu seperti ilustrasi yang diberikan | Final approved |
| D-004 | Kostum resmi + aksesori kristal terbatas | Final approved |
| D-005 | Senjata/kemampuan berpusat pada The Choice Stone dan sayap; bukan pedang konvensional | Final approved |
| D-006 | Genre: 2D side-scrolling Metroidvania | Final approved |
| D-007 | Target virtual resolution 480×270 | Baseline teknis; wajib diuji |
| D-008 | Tile base 16×16 | Baseline teknis; wajib diuji |
| D-009 | Browser desktop dan mobile; mobile landscape didukung | Final approved |
| D-010 | React + TypeScript + Vite shell; Phaser 4 gameplay | Baseline teknis; versi/API diverifikasi saat setup |
| D-011 | Lima komisi menjadi inspirasi lima wilayah fantasi sekaligus nilai/fungsi yang dikenali, bukan representasi literal sebagai musuh | Final approved |
| D-012 | Atmosfer perpaduan misteri Metroidvania dan gothic dramatis, tanpa gore berlebihan | Final approved |
| D-013 | Cerita kompleks dan kaya lore, sejarah, NPC, misteri, environmental storytelling | Final approved |
| D-014 | Prototype dahulu; perluasan lima wilayah setelah vertical slice lulus | Final approved |
| D-015 | Pencahayaan 2D ray-traced-style dengan occlusion/ray casting dan fallback browser | Final visual target; implementasi wajib benchmark |
| D-016 | `Mikhayl-05/game-pendekar` belum dikonfirmasi sebagai repo “pendekar-naga” yang dimaksud | Unknown; tidak menghambat produksi |

## 22.1 Isi minimum Prototype 0.1

- Title screen **VISTARA: The Lost Light of VISTARA**.
- TARA pixel sprite dengan iris ungu, kostum resmi, dan aksesori kristal.
- Idle, run, jump, fall, glide, dash, attack, pulse, guard, hurt.
- Satu region kecil: The Watcher's Spire.
- Tiga sampai lima ruangan.
- Satu musuh dasar dan satu musuh jarak jauh.
- Satu puzzle observasi.
- Satu checkpoint.
- Satu boss dengan tiga fase.
- Reward Focus Lens.
- Map sederhana dan save/load.
- Keyboard dan touch controls.
- Lighting prototype: Low fallback + Balanced ray-cast visibility; High menyusul jika performa cukup.

## 22.2 Kriteria keluar dari prototype

Prototype dapat dianggap siap diperluas bila:
- TARA terbaca konsisten dalam siluet, gerak, dan ekspresi.
- Movement dan combat terasa responsif pada keyboard dan layar sentuh.
- Satu ruangan dapat dimuat, disimpan, dan dibuka kembali tanpa kehilangan progres penting.
- Boss dapat dikalahkan dengan pola yang dapat dipelajari dan telegraph yang jelas.
- Lighting tidak merusak keterbacaan level atau menyebabkan penurunan performa yang tidak dapat diterima.
- Tim mampu menambah ruangan baru melalui data/scene workflow tanpa menulis ulang core systems.

# 23. Referensi dan Link Teknis

## 23.1 VISTARA

- OPDIM VISTARA 2026–2027 Identity Book — sumber utama identitas warna, motif, filosofi TARA, ekspresi, pose, motion identity, dan batas penggunaan maskot.
- Ilustrasi TARA yang diberikan pengguna — referensi visual tambahan untuk pakaian, bentuk wajah, bulu, kristal, dan siluet.

## 23.2 GitHub — repo kandidat yang berhasil diakses

> Repo yang diminta dengan slug `Mikhayl-05/pendekar-naga` belum terverifikasi. Link berikut merujuk pada kandidat privat `Mikhayl-05/game-pendekar`, branch `open-world`.

- [Repository root](https://github.com/Mikhayl-05/game-pendekar/tree/open-world)
- [index.html](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/index.html)
- [package.json](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/package.json)
- [CinematicScene.tsx](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/components/CinematicScene.tsx)
- [battleEngine.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/game/battleEngine.ts)
- [types.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/game/types.ts)
- [playerRenderer.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/game/playerRenderer.ts)
- [bossRenderer.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/game/bossRenderer.ts)
- [arenaRenderer.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/game/arenaRenderer.ts)
- [pixelSprites.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/pixel/pixelSprites.ts)
- [palette.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/pixel/palette.ts)
- [particleSystem.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/pixel/particleSystem.ts)
- [rayTracingLighting.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/pixel/rayTracingLighting.ts)
- [webglCinematicPipeline.ts](https://github.com/Mikhayl-05/game-pendekar/blob/open-world/src/pixel/webglCinematicPipeline.ts)

## 23.3 Phaser

- [Phaser official documentation](https://phaser.io/oss/docs/)
- [Phaser 4 downloads and release list](https://phaser.io/download/phaser4)
- [Phaser 4.2.1 release](https://phaser.io/download/release/v4.2.1)
- [Phaser 4 Pixel Art Guide](https://github.com/phaserjs/phaser/blob/master/docs/Phaser%204%20Pixel%20Art%20Guide/Phaser%204%20Pixel%20Art%20Guide.md)

## 23.4 Game design references (inspiration only)

- [Hollow Knight — Team Cherry](https://www.teamcherry.com.au/hollowknight)
- [Blasphemous — The Game Kitchen](https://thegamekitchen.com/blasphemous/)

Do not copy their assets, animations, music, level layout, UI, names, characters, or protected visual elements.

---

# 24. Glossary

| Istilah | Arti |
|---|---|
| GDD | Game Design Document; dokumen desain utama game |
| Metroidvania | Game eksplorasi dengan dunia saling terhubung dan jalur yang dibuka oleh kemampuan baru |
| Side-scroller | Kamera melihat karakter dari samping dan permainan bergerak horizontal/vertikal |
| Sprite | Gambar karakter/objek 2D |
| Sprite sheet | Kumpulan frame animasi dalam satu gambar |
| Tileset | Kumpulan potongan tile untuk membangun level |
| Tilemap | Susunan tile yang membentuk ruangan/level |
| Hitbox | Area yang digunakan untuk mendeteksi kontak/serangan |
| Hurtbox | Area karakter yang dapat menerima damage |
| Telegraph | Tanda sebelum musuh melakukan serangan |
| Parry | Menangkis pada timing yang tepat untuk menghasilkan keuntungan |
| Stagger | Kondisi musuh/boss kehilangan keseimbangan dan rentan |
| Checkpoint | Titik simpan dan respawn |
| Parallax | Gerakan layer latar berbeda kecepatan untuk memberi kesan kedalaman |
| FX/VFX | Efek visual, misalnya partikel dan gelombang cahaya |
| Virtual resolution | Resolusi internal game sebelum diperbesar ke layar pemain |
| State machine | Sistem yang mengatur state karakter/musuh dan transisi antar-state |
| Vertical slice | Potongan kecil game yang sudah mewakili kualitas akhir dan bisa dimainkan end-to-end |

---

# 25. Penutup

**VISTARA: The Lost Light of VISTARA** harus terasa seperti dunia yang memiliki jiwa sendiri, tetapi tetap berakar pada filosofi dan identitas organisasi yang melahirkannya.

TARA bukan sekadar maskot yang ditempelkan pada game. Bentuk tubuh, sayap, mata, kristal, ekspresi, dan cara bergeraknya harus menjadi sumber desain gameplay. Lima wilayah bukan sekadar lima level bertema; mereka adalah interpretasi fiksi tentang fungsi pengawasan, hubungan eksternal, hubungan internal, aspirasi, serta humas yang saling melengkapi.

Satu pilihan TARA mengaktifkan satu gerakan. Satu gerakan memulihkan satu hubungan. Hubungan yang pulih menyebarkan cahaya ke seluruh dunia.

> **Satu Pilihan. Satu Gerakan. Seribu Perubahan.**

**Prioritas produksi paling penting:** jangan mulai dengan membuat lima wilayah sekaligus. Buat TARA pixel yang benar, movement yang menyenangkan, satu ruang yang terasa hidup, dan satu boss yang adil. Jika satu vertical slice itu berhasil, fondasi VISTARA sudah benar untuk diperluas menjadi game penuh.


# 26. Final Approval Record

**Status dokumen:** FINAL APPROVED — GDD 1.0

**Keputusan pemilik proyek yang diterapkan:**
1. Iris TARA ungu seperti ilustrasi.
2. Kostum resmi dengan aksesori kristal.
3. Judul **VISTARA: The Lost Light of VISTARA**.
4. Platform browser desktop dan mobile.
5. Atmosfer perpaduan misteri Metroidvania dan gothic fantasy.
6. Cerita kompleks dan kaya lore.
7. Lima komisi menjadi inspirasi gabungan wilayah fantasi dan nilai/fungsi organisasi.
8. Prototype dahulu, lalu lima wilayah.
9. Repo pembanding masih belum dapat dipastikan.
10. Pencahayaan ray-traced-style menjadi sasaran visual, dengan batas teknis dan fallback yang dijelaskan pada Bab 6.8 dan 14.16.

**Makna persetujuan:** persetujuan ini mengesahkan arah desain dan baseline produksi. Persetujuan ini tidak menyatakan bahwa game, sprite final, seluruh level, efek pencahayaan, atau performa telah selesai. Perubahan terhadap keputusan final harus dicatat pada changelog versi berikutnya.

## 26.1 Change log

| Versi | Perubahan | Status |
|---|---|---|
| 0.1–1.0 draft | Rancangan konsep, world design, gameplay, boss, UI, dan blueprint awal | Superseded |
| 1.0 FINAL | Menerapkan Final Approval: judul, iris, kostum, platform, tone, lore, lima komisi, skala produksi, dan spesifikasi ray-traced-style lighting | Current master |

## 26.2 Istilah tambahan

| Istilah | Arti dalam proyek VISTARA |
|---|---|
| Ray casting (2D) | Menembakkan garis/ray dalam ruang 2D untuk menghitung visibilitas dan penghalang cahaya |
| Occluder | Geometri yang menghalangi cahaya |
| Light buffer | Buffer gambar terpisah untuk menyimpan hasil pencahayaan sebelum dikompositkan |
| Ray-traced-style lighting | Istilah sasaran visual untuk pencahayaan dinamis 2D berbasis visibility/ray casting; bukan klaim hardware ray tracing 3D |
| Vertical slice | Bagian kecil game yang mewakili kualitas akhir dan dapat dimainkan dari awal sampai akhir |
