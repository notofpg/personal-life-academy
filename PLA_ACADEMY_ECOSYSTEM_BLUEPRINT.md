# PLA — Academy Ecosystem Blueprint

**Tanggal:** 30 Desember 2026 (Asia/Jakarta) · **Sifat:** audit + rancangan, tanpa perubahan kode/repo/deployment akademi mana pun.
**Cara membaca:** [Fakta] terbukti kode/dokumen/fetch teks · [Asumsi] belum dibuktikan · [Rekomendasi] usulan.

## 1. Peta ekosistem saat ini

| Akademi | Repo (commit diperiksa) | Website diberikan pengguna | Domain lama tercatat | Peran |
|---|---|---|---|---|
| Personal Life Academy | `notofpg/personal-life-academy` `8bd4069` v1.4.0 | personal-life-academy.vercel.app | sama | Pendamping kehidupan personal |
| English Academy | `notofpg/belajar-bahasa-inggris` `aabacf7` r100 | belajar-bahasa-inggris-eight.vercel.app | belajar-bahasa-inggris-app.vercel.app | Bahasa Inggris A1→C1-pengenalan, guru Qori |
| Public Speaking | `notofpg/belajar-public-speaking` `eeec740` v2.0.0 | bicara-wine.vercel.app | belajar-public-speaking-id.vercel.app | Komunikasi warung→panggung, maskot Bibo, guru Bu Laras |
| Psychology | `notofpg/belajar-psikologi` `9657d76` v1.0.0 | belajar-psikologi.vercel.app | sama | Psikologi+stoik 36 MK/144 pertemuan, guru Saka |

[Fakta] Dua domain Inggris dan dua domain Public Speaking sama-sama hidup; fetch teks tidak membuktikan domain baru menyajikan build yang sama dengan repo. [Fakta] Ketiga repo akademi kini publik; dokumen kerja Inggris masih menyebut private dan deskripsi repo masih "English Quest" — keputusan pemilik dibutuhkan, bukan diubah audit ini. [Fakta] Semua progres lokal per browser, tanpa akun/sinkron; PLA tidak bisa membaca progres akademi lain hari ini.

```mermaid
flowchart TD
  PLA[PLA: kondisi hari ini<br/>satu tindakan + praktik + bukti] -->|tugas spesifik + alasan + menit| EN[English Academy<br/>Qori]
  PLA -->|tugas spesifik| PS[Public Speaking<br/>Bibo + Bu Laras]
  PLA -->|bacaan/praktik spesifik| PY[Psychology<br/>Saka]
  EN -->|laporan praktik manual| PLA
  PS -->|ringkasan bukti atas izin| PLA
  PY -->|refleksi manual| PLA
```

## 2. Audit English Academy

**Kekuatan dipertahankan.** [Fakta] Mesin satu langkah berikutnya `nextTeacherStep()` (`src/game.ts`) menyatukan Beranda, peta, dan kunci node. Jalur inti 81 pelajaran 5 tahap + 374 checkpoint; Perpustakaan 119 unit/357 pelajaran opsional. Teach-first nyata: tiap soal membawa ajaran, generator dibatasi kata yang sudah diajarkan, petunjuk anti-bocor. SRS recall tanpa pilihan 8 jam→90 hari, ujian tahap ≥70 tanpa hukuman, gamifikasi tidak menghalangi. Onboarding 2 langkah cocok pemula absolut. Label cakupan CEFR jujur. Guru AI "Di Warung": rubrik lokal otoritas verdict, AI hanya mempersonalisasi, bukti bertingkat — prototipe pedagogi PLA paling nyata, baru 1 unit.

**Perbaiki.** [Fakta] Repo publik vs aturan private; dua domain tanpa kejelasan resmi; README/WORKFLOW basi dan menyebut `.github` yang tidak ada; `/api/ai` publik tanpa autentikasi, rate-limit in-memory 30/menit per IP, GET membocorkan slot key terisi; zoom dimatikan; monolit `App.tsx` 5.970 baris; menu Latihan banyak pintu; tanpa router/deep-link/Back.

**Belum ada.** Akun/sinkron, fonetik sungguhan, bukti tertunda di luar Warung, B2/C1 mendalam (diakui), CI nyata.

**Risiko.** Progres localStorage hilang; kuota AI terkuras; kebingungan domain/versi; angka 3.003 kata/357 pelajaran terbaca penguasaan padahal "diajarkan".

## 3. Audit Public Speaking Academy

**Kekuatan dipertahankan.** [Fakta] Tangga keberanian berurutan warung→asing→telepon→presentasi→jualan→panggung; 8 semester/13 MK/100 pertemuan. Teach-first, contoh siap ucap, kuis skenario nyata. Rekaman sungguhan, jeda rekam per MK, jurnal, banding rekaman pertama vs terakhir. Kejujuran batas dan fallback AI berlapis. Satu pintu `langkahBerikutnya`.

**Perbaiki.** [Fakta] Data grogi/percaya diri hardcoded `-1/0` di `Studio.tsx` sehingga grafik grogi tidak terisi — janji inti tidak terukur. "Coba Ucapkan" bisa dilewati tetapi umpan balik tetap mengklaim sudah mengucapkan; nilai transkrip berbasis penyelesaian = false progress. Ujian mengulang soal kuis yang persis sama. Evaluasi AI hanya transkrip+metrik. README/CHAT_SYSTEM basi ("10 bab", "tidak ada server" padahal ada `api/ai.js`). Sisa arsitektur lama `src/` Gunung membingungkan. Bundle awal berat, tanpa lazy tab. `/api/ai` menerima system prompt dari klien — kuota pemilik bisa dipakai prompt bebas; rate-limit in-memory.

**Belum ada.** Pengukuran grogi per sesi, rubrik performa terikat bukti, percakapan suara dua arah/prosodi, spaced repetition + ujian tertunda soal baru, ekspor/sinkron, tes otomatis.

## 4. Audit Psychology Academy

**Kekuatan dipertahankan.** [Fakta] 36 MK × 4 = 144 pertemuan, 8 semester, jembatan antar-bab `ALUR_BAB`. Label epistemik Fakta/Teori/Filsafat/Keterampilan memisahkan stoik dari sains; anti-mitos kuat (dopamin, MBTI, gaya belajar, korelasi≠sebab). Batas keselamatan kuat: disclaimer, SEJIWA 119 tekan 8 + 112, trauma dibatasi grounding, sertifikat bukan izin praktik. Mode lokal dilabeli bukan AI; prompt server melarang diagnosis/obat/karang riset. Satu tombol LANJUT, pengulangan 1/3/7/14/30/60 hari.

**Perbaiki.** [Fakta] Tidak ada referensi sama sekali padahal berlabel "Fakta ilmiah" — celah terbesar untuk standar PLA. Klaim populer terlalu pasti (gelombang emosi 90 detik). Kedalaman seragam 2 paragraf untuk topik berat maupun ringan; klaim "mahir jurusan" melebihi isi. Ujian bab 4 soal MC yang sama, lulus 3/4, pertemuan selesai walau cek salah = false progress. Onboarding janji 5 menit tetapi default target 30 menit; tanpa diagnostik/tujuan. Pre-filter krisis tidak ada di jalur key pengguna sendiri. Tanpa ekspor/impor. Zoom dimatikan, tanpa code-splitting, bundle monolit. README masih 14 bab/56 pelajaran.

**Belum ada.** Referensi per klaim + peninjau ahli, bukti penguasaan sahih, personalisasi kondisi, cadangan data, aksesibilitas teruji.

## 5. Perbandingan arsitektur

| Aspek | PLA | Inggris | Public Speaking | Psikologi |
|---|---|---|---|---|
| Stack | React19/Vite/TS/Tailwind4 | sama + PWA | sama + PWA | sama + PWA |
| Navigasi | 4 tab state | 5 tab state | 5 tab state | 5 tab state |
| Router/deep-link | tidak | tidak | tidak | tidak |
| Progres | localStorage (web) | localStorage + export/import | localStorage+IndexedDB rekaman | localStorage+IndexedDB |
| AI | endpoint fail-closed, belum aktif produksi | key sendiri + server rotasi | key sendiri + server | key sendiri + server + lokal |
| Rate-limit AI | penyimpanan bersama fail-closed | in-memory | in-memory, system dari klien | in-memory |
| Bukti | berjenjang, antrean ulangan | SRS + ujian tahap | penyelesaian + rekaman | ujian 4 soal + ulangan |
| Tes | belum otomatis | 84 tes regresi | tidak ada script | 1 file tes |

[Fakta] Pola bersama: monolit besar, data materi sebagai kode TS, tanpa router, progres lokal, zoom dimatikan di tiga akademi. [Rekomendasi] Standar ekosistem: satu mesin langkah berikutnya, teach-first, bukti bertingkat, fallback lokal jujur, endpoint AI fail-closed ala PLA 1.3.1, ekspor/impor, zoom diizinkan.

## 6. Rancangan ekosistem terpadu

1. [Rekomendasi] PLA adalah pendamping, bukan wadah: Beranda PLA tidak menampilkan pintu aplikasi. Akademi muncul hanya di dalam jalur relevan sebagai tugas spesifik.
2. [Rekomendasi] Kontrak tugas: PLA memberi satu aktivitas spesifik + alasan personal + ukuran menit + cara membuktikan; pengguna kembali melaporkan praktik di PLA. Contoh: jalur Berani Ngobrol → "KOM102 pertemuan 7–13 + jeda rekam Beli Kuota"; jalur Karier/Belajar → unit Inggris spesifik; jalur Kendali → bab prokrastinasi Psikologi sebagai bacaan lanjutan.
3. [Rekomendasi] Bukti yang dibaca PLA harus keras: rekaman/skor/tren, bukan "selesai 100 pertemuan/IPK/sertifikat". Syarat: Public Speaking memperbaiki pencatatan grogi dan menyediakan ekspor ringkasan atas izin; Psikologi menambah referensi dan ujian soal baru; Inggris memperluas bukti tertunda.
4. [Rekomendasi] Identitas bersama tanpa gabung kode: nama satu, karakter konsisten, bahasa janji waktu jujur, label AI/lokal sama, target menit tanpa hukuman sama, tautan kembali ke PLA berlabel jelas.
5. [Rekomendasi] Urutan integrasi: tautan kontekstual → laporan manual → ekspor ringkasan JSON atas izin → evaluasi sinkron hanya bila ganti perangkat terbukti masalah. Database tidak digabung, SSO tidak dipaksakan, progres tidak dicampur.
6. [Asumsi] Pengguna mau berpindah aplikasi bila tugasnya satu dan alasannya jelas; bila tidak, fondasi native PLA jalur fokus harus cukup.

## 7. Strategi tanpa merusak proyek

- Tidak ada penggabungan repo, pemindahan materi, atau penyalinan kurikulum ke PLA (drift dua sumber).
- Perbaikan tiap akademi tetap di repo-nya, satu per satu, dengan persetujuan terpisah; blueprint ini tidak mengubah apa pun.
- Keputusan pemilik yang menunggu: status publik tiga repo, domain resmi Inggris/Public Speaking, aktivasi env AI PLA.
- Kriteria ekosistem bekerja: pengguna menyelesaikan tugas akademi lain dari rekomendasi PLA dan melaporkannya kembali <1 menit, tanpa merasa memakai empat aplikasi berbeda.
