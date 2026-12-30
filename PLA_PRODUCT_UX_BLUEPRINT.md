# PLA — Product & UX Blueprint

**Produk:** Personal Life Academy (PLA)
**Repository:** https://github.com/notofpg/personal-life-academy (`main`, commit terakhir diperiksa `8bd4069`, versi 1.4.0)
**Website:** https://personal-life-academy.vercel.app
**Ruang Muse:** Space `personal-life-academy` (versi live v23 saat blueprint ditulis)
**Tanggal:** 30 Desember 2026 (Asia/Jakarta) · **Finalisasi PROMPT 05A:** 30 Desember 2026
**Sifat tugas:** perancangan saja. Kode, database, penyimpanan, kurikulum, dan deployment **tidak diubah**. Berhenti setelah dokumen ini; implementasi menunggu audit dan persetujuan pemilik serta ChatGPT.

> **Cara membaca dokumen ini.** Setiap pernyataan penting ditandai **[Fakta]** (terbukti dari kode/perilaku/laporan pengujian), **[Asumsi]** (dugaan yang belum dibuktikan), atau **[Rekomendasi]** (usulan rancangan). Bukti dirujuk ke berkas repo, laporan sebelumnya di `~/workspace/personal-life-academy/`, atau perilaku website live yang diperiksa 30 Desember 2026.

---

## 0. Catatan Keputusan Final (PROMPT 05A)

| Keputusan | Status | Isi dan konsekuensi |
|---|---|---|
| PLA personal satu pengguna | **Keputusan final pemilik** | PLA khusus pemilik proyek; bukan produk publik, bukan platform kursus umum, tidak dirancang untuk dijual/dimonetisasi. Tidak dibangun kompleksitas multi-user, marketplace, langganan, atau komunitas publik tanpa kebutuhan nyata yang dibuktikan. Personalisasi boleh dalam untuk satu murid; keamanan, privasi, backup, dan pemulihan data tetap wajib. |
| Data dan AI | **Keputusan final pemilik** | Data pribadi lokal secara default. AI hanya menerima konteks minimum yang diperlukan tugas dan telah mendapat persetujuan pemilik; mode lokal selalu pilihan. Tujuan akhir kemandirian, bukan ketergantungan pada aplikasi/AI. |
| Navigasi | **Rekomendasi final blueprint, implementasi menunggu persetujuan** | Tiga tab Hari Ini / Perjalanan / Bukti dipertahankan karena memisahkan tiga pekerjaan yang tidak tumpang tindih: bertindak hari ini, melihat peta, melihat perubahan. Tanya Guru dan Pengaturan bukan tab keempat/kelima (lihat §4.2). |
| Fondasi teknis | **Keputusan final** | Fondasi 1.4.0 dipertahankan selama belum ada alasan kuat: sesi per anggaran/hari berat, antrean ulangan, endpoint Guru AI fail-closed, bukti berjenjang, localStorage website. Blueprint ini tidak mengubahnya. |
| Flauncher | **Keputusan final** | Bukan bagian wajib ekosistem PLA dan bukan syarat memakai PLA. Relevansinya harus dibuktikan pemakaian nyata dulu; bila terbukti, ia alat perilaku opsional di luar PLA. |
| Batas manusia | **Keputusan final** | PLA tidak menggantikan tenaga kesehatan, psikolog, guru agama, mentor, keluarga, atau dukungan manusia. Tanda bahaya diarahkan ke manusia/ahli. |

**Pemisahan status di seluruh dokumen:** [Fakta] = terbukti kode/perilaku/pemeriksaan; [Asumsi] = belum dibuktikan; [Rekomendasi] = usulan blueprint; [Keputusan final] = diputuskan pemilik; [Menunggu pemilik] = belum diputuskan dan tidak boleh dianggap selesai. Contoh pembelajaran yang belum punya dasar jelas ditandai sebagai contoh ilustratif, bukan bukti dan bukan materi final.

## 1. Audit UX Saat Ini

### 1.1 Yang diperiksa

- **[Fakta]** Repo `main` di commit `8bd4069` (“PLA 1.4.0 — PROMPT 04: durasi sesi jujur”). Struktur `src/`: `App.tsx` (~72 KB), `lesson.tsx` (~104 KB), `focus.tsx` (~95 KB), `curriculum.ts`, `deep.ts`, `evidence.ts`, `plan.ts`, `session.ts`, `teacher.tsx`, `module.tsx`, `multi.ts`, `videos.ts`, `api.ts`, `ui.tsx`, `theme.css`.
- **[Fakta]** Website live membuka onboarding “Kenalan dulu · langkah 1 dari 7” dengan hero Qori/Bibo/Saka, sapaan Saka, kolom panggilan opsional, dan keterangan “Satu pertanyaan tiap layar · bisa kembali kapan pun”.
- **[Fakta]** Laporan sebelumnya: `PLA_COMPREHENSIVE_AUDIT.md` (audit 1.3.0), `PLA_SECURITY_FIX_REPORT.md` (1.3.1), `PLA_PROMPT_03B_SYNC_REPORT.md` (1.3.2), `PLA_PROMPT_04_REPORT.md` + `PLA_PROMPT_04B_SYNC_REPORT.md` (1.4.0).
- **[Fakta]** Perbaikan yang sudah terbukti sejak audit 1.3.0: endpoint Guru AI fail-closed dengan pembatas bersama (belum aktif di produksi karena env Vercel kosong), pelajaran dilewati tetap masuk antrean ulangan, dan durasi sesi jujur per anggaran dengan mode hari berat 5 langkah ±4–5 menit.

### 1.2 Peta pengalaman saat ini

```text
Onboarding 7 langkah (masalah, tidur/bangun/kerja, energi, kemampuan, menit, hambatan, tujuan)
  → 4 tab state lokal: Beranda | Hari Ini | Akademi/Jalur | Bukti
      Beranda: guru + satu langkah hari ini + cek kondisi + tombol besar
      Hari Ini: langkah + praktik + laporan
      Akademi: 8 fakultas, bab berprasyarat, jalur fokus 4 minggu, modul penundaan
      Bukti: tingkat bukti, antrean ulangan, ekspor/hapus
  → Sesi pelajaran (lesson.tsx): alur per anggaran 5–13 langkah
      video guru Saka → tujuan/cek awal → video topik → materi → cek → pilih-banyak
      → jelaskan kembali + dialog → praktik jika–maka → simulasi (Komunikasi)
      → hambatan → refleksi → ringkasan bukti + jadwal ulangan
```

- **[Fakta]** Navigasi adalah state tab lokal, bukan URL routing (`src/App.tsx`); refresh kehilangan posisi sesi/draft dan tombol Back browser tidak dikelola internal (audit 1.3.0 §3, belum ada bukti perbaikan).
- **[Fakta]** Isi aktual: 44 pelajaran fondasi pola seragam di 9 jalur, satu jalur fokus 4 minggu untuk 7 jalur profil, satu modul penundaan 4 konsep (audit §6). Tahap lanjutan fakultas ditandai jujur belum bermateri.
- **[Fakta]** Penyimpanan berbeda antarplatform: Space memakai database ruangan; website memakai `localStorage` satu JSON (`src/api.ts`). Progres tidak terbawa antara Space dan website.
- **[Fakta]** Guru AI website belum aktif: env `GEMINI_API_KEY_1` dan penyimpanan rate-limit belum dipasang di Vercel, endpoint fail-closed dan jawaban lokal berlabel jujur (`PLA_SECURITY_FIX_REPORT.md`).

### 1.3 Yang sudah kuat — pertahankan

1. **[Fakta]** Satu langkah hari ini + tombol besar di Beranda; pengguna tidak disambut katalog.
2. **[Fakta]** Bahasa tidak menghukum: hari berat mengecilkan target, gagal adalah data, tanpa XP/streak palsu, bukti berjenjang, skip tidak memberi bukti.
3. **[Fakta]** Janji waktu kini jujur per anggaran dan praktik nyata dipisah dari janji sesi (1.4.0).
4. **[Fakta]** Kejujuran status: “belum bermateri”, fallback lokal berlabel, versi tampil.
5. **[Fakta]** Gambar/tema dan karakter Saka/Bibo/Qori disukai pengguna; video tertanam, mode baca, pilih-banyak sudah ada.
6. **[Fakta]** Antrean ulangan berjeda bekerja termasuk pelajaran dilewati (1.3.2, teruji).

### 1.4 Yang membingungkan / berulang / tidak jelas tujuannya

| # | Temuan | Status | Bukti | Dampak |
|---|---|---|---|---|
| UX-1 | Beranda dan Hari Ini tumpang tindih: keduanya menampilkan langkah/praktik hari ini | Terbukti | audit §4, §10; `src/App.tsx` | Pengguna tidak tahu tab mana yang “rumah”; dua tempat untuk satu tindakan |
| UX-2 | Akademi mengulang bab jalur fokus yang sama dengan peta fokus | Terbukti | audit §4 | Katalog terasa lebih besar dari isi; duplikasi status |
| UX-3 | Tiga pelacak praktik terpisah: pelajaran, fokus, modul penundaan | Terbukti | audit §9 | Target ganda, laporan tidak konsisten, beban harian tidak terlihat utuh |
| UX-4 | Modul penundaan duplikat pelajaran kendali + fokus kendali, standar bukti lebih longgar | Terbukti | audit §4, §6.3 | Tiga pintu untuk masalah sama; bukti tidak sebanding |
| UX-5 | Klaim “8 fakultas/akademi” melebihi isi fondasi 44 pelajaran template | Terbukti | audit §6.2 | Ekspektasi kecewa; judul terasa tidak pantas |
| UX-6 | Personalisasi isi masih template: contoh “untuk hidupmu” kerangka sama per jalur | Terbukti | audit §8 | Terasa generik setelah beberapa sesi |
| UX-7 | Onboarding 7 langkah menanyakan banyak hal sebelum pengguna merasakan manfaat; tujuan 30 hari teks bebas tanpa tonggak | Terbukti | live onboarding; audit §8 | Beban awal tinggi untuk pemula lelah; tujuan tidak bisa dievaluasi |
| UX-8 | Tidak ada baseline/tren perubahan hidup; Bukti menghitung pelajaran | Terbukti | audit §9, P0-4 | Pengguna tidak melihat hidupnya berubah |
| UX-9 | Refleksi mingguan fokus tampil tetapi tidak tersimpan; refleksi harian tercampur hambatan | Terbukti | audit §9 | Refleksi terasa formalitas |
| UX-10 | Jadwal shift/libur/perjalanan/persiapan tidak ada; hanya jam mulai kerja | Terbukti | audit §8 | Rencana tidak mengikuti hidup pekerja shift |
| UX-11 | Refresh kehilangan posisi sesi; tanpa draft/resume dan tanpa PWA/offline | Terbukti | audit §3, §10 | Sesi putus = mulai ulang; jaringan buruk menghukum |
| UX-12 | Target sentuh/teks kecil, aksesibilitas dialog/grafik/fokus belum kokoh | Terbukti dari kode | audit §10 | Sulit di HP kecil, font besar, TalkBack |
| UX-13 | Privasi tidak dijelaskan sebelum pertanyaan sensitif; konteks AI lebih luas dari kebutuhan | Terbukti | audit §11 | Kepercayaan rapuh |
| UX-14 | Tiga karakter tampil, tetapi hanya Saka guru yang benar-benar mengajar | Terbukti | audit §7 | Ekspektasi “tiga guru” tidak terpenuhi |
| UX-15 | Minggu fokus bisa maju walau ujian gagal | Terbukti | audit P1-10 | Progres palsu di satu-satunya jalur dalam |
| UX-16 | Ekspor ada, impor/restore belum; data lokal tanpa validator/migrasi | Terbukti | audit §11 | Ganti HP/browser = progres hilang |
| UX-17 | Soal berpola, satu varian ulangan, beberapa ambigu | Terbukti | audit §6.4 | Yang diuji hafalan bunyi, bukan paham |

### 1.5 Informasi yang seharusnya ditampilkan / disembunyikan

- **[Rekomendasi] Tampilkan di depan:** kondisi hari ini, satu tindakan terpenting, alasan personalnya, ukuran menit jujur, praktik nyata berikutnya, dan satu bukti perubahan terakhir.
- **[Rekomendasi] Sembunyikan dari depan:** statistik fakultas, katalog bab, hitungan pelajaran, daftar nol di Bukti, dan pilihan jalur lain sebelum tindakan hari ini selesai. Semua itu milik halaman Jelajah/Bukti, bukan Beranda.
- **[Rekomendasi] Tampilkan saat relevan saja:** video panjang, dialog lanjutan, tantangan tambahan — berlabel tambahan menit di luar janji sesi (sudah dimulai di 1.4.0, pertahankan).

---

## 2. Definisi Ulang Produk PLA

### 2.1 Identitas

**[Rekomendasi] Personal Life Academy adalah pendamping pengembangan kehidupan pribadi untuk satu murid pemula:** sekolah kehidupan yang mengenal kondisi muridnya, mengajarkan satu konsep yang dibutuhkan hidupnya hari ini, mengubahnya menjadi satu praktik nyata kecil, lalu mengevaluasi buktinya bersama murid — sampai murid mampu mengatur hidupnya sendiri tanpa aplikasi.

Bukan: kursus online berkatalog, wadah aplikasi lain, chatbot generik, permainan XP/streak, pengganti dokter/psikolog/guru agama/manusia lain, atau sistem yang membuat murid bergantung pada AI.

### 2.2 Pengguna utama

- **[Fakta dari konteks produk]** Pemula dewasa dengan pengetahuan terbatas, waktu dan uang terbatas, HP Android kelas bawah, yang masalahnya saling mengunci: tidur/disiplin, penundaan/kebiasaan, badan, komunikasi, uang, spiritualitas, dan belajar dari dasar.
- **[Asumsi]** Pengguna membuka PLA dalam keadaan lelah dan waktu sempit; keputusan desain harus lulus uji “pengguna lelah jam 23.00 dengan HP lemah”.
- **[Keputusan final]** Satu pengguna: pemilik PLA sendiri. Multi-pengguna, publik luas, marketplace, langganan, dan komunitas tidak dibangun tanpa kebutuhan nyata; kedalaman untuk satu murid tidak dikorbankan untuk kompleksitas itu. Keamanan/privasi/backup tetap tidak dikurangi.

### 2.3 Masalah utama yang diselesaikan

Bukan “kurang materi”. Masalahnya: **tahu saja tidak mengubah hidup.** PLA menyelesaikan rantai yang putus:

```text
Kondisi nyata → prioritas yang benar → konsep yang dipahami → praktik kecil yang terjadi
→ bukti yang jujur → refleksi → rencana disesuaikan → kemandirian
```

### 2.4 Hubungan belajar dan kehidupan nyata

- **[Rekomendasi]** Setiap pelajaran wajib punya pasangan praktik hidup dan cara membuktikannya besoknya. Pelajaran tanpa praktik adalah bacaan, bukan sesi PLA.
- **[Rekomendasi]** Kemajuan diukur dari perubahan hidup (tidur aktual, praktik terjadi, percakapan dilakukan, pengeluaran tercatat, ibadah terjaga) dan kemampuan transfer, bukan jumlah bab selesai.
- **[Rekomendasi]** Lingkungan, relasi, kesempatan, dan bantuan manusia diakui sebagai bagian sistem: PLA menyarankan dan menyiapkan, manusia di luar aplikasi yang menjalankan dan mendukung.

### 2.5 Batas kemampuan aplikasi dan peran manusia

| PLA boleh | PLA tidak boleh |
|---|---|
| Mengajar konsep dasar berbasis bukti, memberi contoh, bertanya, mengoreksi | Mendiagnosis medis/psikologis, memberi fatwa, nasihat keuangan personal berisiko |
| Membantu merencanakan praktik kecil dan mengevaluasi laporan | Mengklaim praktik benar-benar terjadi tanpa bukti; menghukum kegagalan |
| Menandai tanda bahaya dan menyarankan tenaga kesehatan/ahli | Menggantikan dokter, psikolog, guru agama, keluarga, teman |
| Mengingat kelemahan dan menyesuaikan langkah | Membuat murid bergantung: target akhir adalah murid bisa tanpa PLA |
| Menyimpan data lokal dengan persetujuan dan minimisasi | Mengirim konteks sensitif ke AI melebihi kebutuhan tugas |

- **[Rekomendasi] Kemandirian sebagai fitur:** setiap jalur punya “tanda lulus mandiri” — murid dapat menjelaskan, mempraktikkan, dan mengevaluasi sendiri selama 2 minggu tanpa pengingat aplikasi. PLA merayakan kelulusan itu, bukan menahan murid.

---

## 3. Prinsip Desain Produk

1. **Satu murid, satu hari, satu tindakan.** Beranda menjawab satu pertanyaan: apa langkah terpenting hari ini dan kenapa.
2. **Kondisi dulu, kurikulum kemudian.** Energi, tidur, jadwal, dan hambatan hari ini menentukan ukuran langkah; katalog tidak pernah mendahului kondisi.
3. **Janji waktu jujur.** Angka menit adalah jumlah langkah yang benar-benar dilewati; praktik nyata dilabeli terpisah. (Sudah berlaku 1.4.0 — jangan regresi.)
4. **Paham sebelum lanjut, praktik sebelum klaim.** Bukti berjenjang; skip/tunda/gagal tidak memberi bukti; ujian gagal tidak menaikkan minggu.
5. **Gagal adalah data, bukan hukuman.** Target mengecil, strategi berubah, tidak ada streak yang putus menyakitkan.
6. **Guru mengajar, bukan menjawab.** Bertanya, menunggu, tangga petunjuk, mengubah metode, mengingat kelemahan. AI mati = mode lokal jujur, bukan pura-pura.
7. **Sederhana di permukaan, dalam di belakang.** Satu tombol utama; kedalaman kurikulum dibuka bertahap, tidak dipamerkan sebagai katalog.
8. **Bukti hidup di atas bukti klik.** Baseline, tren, dan tinjauan 7/30 hari mengalahkan hitungan pelajaran.
9. **Privasi dan minimisasi.** Data sensitif opt-in, bahasa netral, konteks AI per tugas, ekspor/impor/hapus selalu tersedia.
10. **HP lemah adalah perangkat target.** Ringan, lazy-load, target sentuh besar, teks terbaca, tahan refresh/jaringan buruk.
11. **Jujur soal status.** Belum bermateri, belum terverifikasi, dan fallback dilabeli apa adanya. Judul besar tidak boleh ditopang klaim kosong.
12. **Kemandirian, bukan ketergantungan.** Setiap fitur dinilai: apakah ini membuat murid lebih mampu tanpa PLA?

---

## 4. Arsitektur Informasi dan Navigasi Baru

### 4.1 Masalah navigasi saat ini

- **[Fakta]** Empat tab (Beranda, Hari Ini, Akademi/Jalur, Bukti) dengan Beranda/Hari Ini tumpang tindih dan Akademi menduplikasi fokus (UX-1, UX-2).
- **[Fakta]** Sesi, fokus, dan modul adalah tiga alur terpisah dengan praktik masing-masing (UX-3, UX-4).

### 4.2 Rancangan navigasi: 3 tab + sesi

**[Rekomendasi]** Tiga tab bawah, masing-masing satu pekerjaan:

```text
┌─────────────┬─────────────┬─────────────┐
│   HARI INI  │   PERJALANAN │    BUKTI    │
│ satu tindakan│ peta & jalur │ perubahan   │
└─────────────┴─────────────┴─────────────┘
        Sesi belajar = layar penuh dari Hari Ini / Perjalanan
        Tanya Guru = tombol berlabel jelas di kepala Hari Ini + menempel di sesi
        Pengaturan/Data = tombol berlabel "Pengaturan" di kepala Hari Ini (bukan tab, bukan ikon saja)
```

| Tab | Pekerjaan tunggal | Yang tidak boleh ada di sini |
|---|---|---|
| **Hari Ini** (Beranda) | Kondisi hari ini → satu tindakan terpenting → praktik → laporan/refleksi singkat | Katalog, statistik fakultas, daftar bab |
| **Perjalanan** | Peta hidup personal: jalur fokus, tahap, prasyarat, akademi lain sebagai alat bantu | Misi harian kedua, praktik terpisah |
| **Bukti** | Baseline, tren 7/30 hari, tingkat bukti, antrean ulangan, tinjauan | Deretan angka nol, XP/streak |

- **[Rekomendasi]** Tab “Hari Ini” lama dilebur ke Beranda; nama tab pertama **Hari Ini** agar pekerjaan tunggalnya jelas.
- **[Rekomendasi]** Modul penundaan dilebur menjadi bab dalam jalur Mengendalikan Diri dengan standar bukti yang sama; tidak ada pintu ketiga.
- **[Rekomendasi]** Satu model praktik dan satu antrean ulangan untuk seluruh aplikasi (pelajaran, fokus, ulangan berbagi antrean yang sama).
- **[Rekomendasi]** Posisi sesi tersimpan (draft/resume); Back browser kembali ke langkah sebelumnya, bukan keluar aplikasi.
- **[Rekomendasi] Akses Tanya Guru:** tombol berlabel teks "Tanya Guru" (≥48px) selalu terlihat di kepala Hari Ini dan menempel di sesi; membuka dialog dengan konteks langkah saat ini, kembali ke langkah yang sama tanpa menghapus draft. Bukan tab karena bertanya adalah bantuan di dalam pekerjaan, bukan pekerjaan harian tersendiri; label teks wajib agar tidak ditebak dari ikon.
- **[Rekomendasi] Akses Pengaturan:** tombol berlabel teks "Pengaturan" (≥48px) di kepala Hari Ini, membuka Profil & Jadwal, Privasi & AI, serta Data (ekspor/impor/hapus). Bukan tab karena jarang dibuka; tetap satu ketuk dari rumah dan tidak disembunyikan di menu berlapis. Tindakan berbahaya terpisah dan berkonfirmasi.

### 4.3 Diagram arsitektur informasi

```mermaid
flowchart TD
  A[Hari Ini<br/>kondisi + satu tindakan] --> S[Sesi Belajar<br/>konsep → cek → praktik]
  A --> G[Tanya Guru]
  P[Perjalanan<br/>peta jalur + tahap] --> S
  P --> E[Akademi lain<br/>alat bantu opsional]
  S --> R[Praktik Nyata<br/>rencana jika–maka]
  R --> L[Laporan + Refleksi]
  L --> B[Bukti<br/>baseline, tren, ulangan]
  B --> A
  A --> D[Pengaturan & Data<br/>ekspor/impor/hapus/privasi]
```

---

## 5. Struktur Halaman dan Tanggung Jawabnya

### 5.1 Onboarding — kenalan yang menghasilkan rencana, bukan formulir

- **Tujuan:** memahami kondisi awal secukupnya untuk langkah pertama yang benar.
- **Isi utama:** sapaan guru, masalah terberat, pola tidur/bangun/kerja termasuk shift/libur, energi, waktu sanggup, hambatan, tujuan 30 hari terukur (pilihan terbimbing + teks bebas opsional).
- **Tindakan utama:** satu pertanyaan per layar, bisa kembali, boleh lewati yang sensitif dengan penjelasan privasi sebelum ditanya.
- **[Rekomendasi]** Tampilkan hasil kenalan sebagai cermin: “Ini yang kupahami tentang hidupmu; ini langkah pertamamu dan alasannya” — pengguna dapat mengoreksi sebelum mulai.
- **[Rekomendasi]** Diagnosis kemampuan per topik dilakukan di sesi pertama tiap jalur, bukan dibebankan di onboarding.

### 5.2 Hari Ini (dashboard) — lihat Bagian 7

### 5.3 Sesi Belajar

- **Tujuan:** satu konsep dipahami dan diubah menjadi praktik.
- **Alur per anggaran (pertahankan 1.4.0):** ringkas 5 langkah hari berat; standar 8; standar-plus 10; lengkap 12–13; opsional berlabel tambahan menit.
- **Wajib selalu ada:** konsep inti diajarkan, satu cek pemahaman, praktik kecil, penutup/refleksi singkat, ringkasan bukti jujur, jadwal ulangan.
- **[Rekomendasi]** Draft tersimpan tiap langkah; keluar di tengah tidak menghukum dan tidak memberi bukti.
- **[Rekomendasi]** Video guru Saka membuka, video topik mendukung, mode baca membacakan materi (soal pilihan tidak dibacakan otomatis).

### 5.4 Perjalanan

- **Tujuan:** pengguna melihat di mana ia berada dalam peta hidupnya dan apa prasyarat berikutnya.
- **Isi utama:** jalur fokus dengan tahap/minggu dan status bukti, jalur lain sebagai fondasi jujur, akademi lain sebagai alat bantu di dalam jalur terkait.
- **[Rekomendasi]** Satu peta, bukan katalog + peta fokus terpisah. Bab yang sama tidak tampil dua kali dengan status berbeda.
- **[Rekomendasi]** Label kedalaman jujur: Fondasi / Mendalam / Belum bermateri. Kata “fakultas” hanya untuk yang isinya membuktikan.

### 5.5 Bukti

- **[Keputusan final] Sistem bukti mengukur kemampuan dan penerapan nyata**, bukan XP, streak, klik, atau penyelesaian materi. Tingkat bukti: (1) diajarkan, (2) bisa dengan bantuan/petunjuk, (3) bisa mandiri pada soal baru, (4) ingat setelah jeda (ulangan tertunda), (5) diterapkan dalam hidup nyata dan dilaporkan besoknya, (6) transfer ke konteks baru. Skip, menunda, menebak, dan hint yang membocorkan jawaban tidak menaikkan tingkat. Aktivitas (menit, sesi selesai) boleh dicatat sebagai konteks, tidak pernah ditampilkan sebagai kemajuan.

- **Tujuan:** pengguna melihat perubahan hidupnya, bukan aktivitas aplikasinya.
- **Isi utama:** baseline vs sekarang per jalur fokus, tren 7/30 hari, praktik terjadi vs rencana, tingkat bukti per konsep, antrean ulangan hari ini/mendatang, tinjauan mingguan/bulanan.
- **[Rekomendasi]** Keadaan kosong memberi langkah pertama, bukan deretan nol.

### 5.6 Tanya Guru

- **Tujuan:** murid bisa bertanya kapan pun dengan konteks pelajarannya.
- **[Rekomendasi]** Guru menjawab dengan bertanya balik dan tangga petunjuk; batas aman kesehatan/keuangan/agama; label jujur AI vs lokal; konteks sensitif hanya yang relevan dengan tugas dan atas persetujuan.

### 5.7 Pengaturan & Data

- **Isi:** profil dan pola jadwal, target menit, privasi dan persetujuan AI, mode selalu lokal, ekspor/impor/hapus, versi aplikasi.
- **[Rekomendasi]** Impor/restore dan pemulihan data rusak adalah bagian kepercayaan, bukan fitur tambahan.

---

## 6. User Journey Lengkap

```mermaid
flowchart TD
  A[Masuk pertama kali] --> B[Kenalan: kondisi, jadwal, hambatan, tujuan terukur]
  B --> C[Cermin pemahaman + koreksi pengguna]
  C --> D[Baseline jalur fokus]
  D --> E[Hari Ini: cek kondisi singkat]
  E --> F[Satu tindakan terpenting + alasan personal]
  F --> G[Sesi belajar sesuai anggaran/hari berat]
  G --> H[Praktik nyata jika–maka]
  H --> I[Laporan terjadi/sebagian/belum + hambatan]
  I --> J[Refleksi singkat]
  J --> K[Bukti: tren + ulangan berjeda]
  K --> L{Tinjauan 7/30 hari}
  L -->|strategi bekerja| M[Naik tahap / target berikutnya]
  L -->|terhambat| N[Target mengecil / strategi berubah / bantuan manusia]
  M --> E
  N --> E
  M --> O[Tanda lulus mandiri per jalur]
```

Pada setiap layar pengguna harus bisa menjawab:

1. **Saya di mana?** Judul layar + posisi langkah (mis. “Sesi · langkah 3 dari 8”).
2. **Apa yang kulakukan?** Satu tindakan utama yang terlihat tanpa gulir di HP kecil.
3. **Kenapa?** Satu kalimat alasan personal (“karena tidurmu kemarin 4 jam, langkah hari ini versi terkecil”).
4. **Berikutnya apa?** Tombol utama menyebut langkah berikutnya, bukan sekadar “Lanjut”.

**[Rekomendasi] Journey hari buruk adalah journey utama, bukan pengecualian:** pengguna lelah, gagal praktik, dan melewatkan hari harus tetap menemukan langkah terkecil berikutnya tanpa rasa bersalah dan tanpa kehilangan antrean.

**[Rekomendasi] Journey kembali setelah lama hilang:** sambutan tanpa hukuman, ringkasan terakhir, baseline cepat ulang, satu langkah terkecil — bukan tumpukan ulangan jatuh tempo.

---

## 7. Rancangan Dashboard (Hari Ini)

Dashboard adalah **satu layar keputusan**, bukan etalase. Urutan dari atas:

```text
┌──────────────────────────────────┐
│ Saka + sapaan personal singkat   │
│ Kondisi hari ini: [chip ubah]    │  ← energi/tidur/perasaan, satu ketuk
├──────────────────────────────────┤
│ SATU TINDAKAN HARI INI           │
│ Judul langkah + kenapa untukmu   │
│ ±menit sesi · praktik terpisah   │
│ [ MULAI ]  (tombol besar)        │
├──────────────────────────────────┤
│ Praktik nyata berikutnya        │  ← rencana jika–maka + status
│ Ulangan jatuh tempo (bila ada)   │  ← hanya bila ada, tidak memenuhi layar
├──────────────────────────────────┤
│ Bukti perubahan terakhir         │  ← satu kalimat tren, bukan statistik
└──────────────────────────────────┘
```

Aturan dashboard:

1. **[Rekomendasi]** Tombol utama terlihat tanpa gulir pada 320×640 (bukan hanya 360×800). Anggaran kepadatan 320×640: kepala ringkas ≤56px, chip kondisi satu baris ≤48px, kartu tindakan (judul ≤2 baris, alasan ≤2 baris, menit 1 baris), tombol MULAI ≥56px menempel di atas tab bar. Praktik berikutnya dan bukti terakhir berada di bawah lipatan pada layar ini — bukan dipadatkan dengan mengecilkan teks. Hero besar tidak tampil di dashboard setelah onboarding.
2. **[Rekomendasi]** Hanya satu tindakan terpenting; pilihan lain (jalur lain, video tambahan, akademi lain) berada di bawah lipatan atau di Perjalanan.
3. **[Rekomendasi]** Cek kondisi mengubah ukuran langkah secara terlihat dan dijelaskan (“hari berat → 5 langkah ±4–5 menit”).
4. **[Rekomendasi]** Praktik dan ulangan hanya tampil bila relevan hari ini; tidak ada kartu kosong.
5. **[Rekomendasi]** Satu kalimat bukti perubahan mengalahkan sepuluh angka. Contoh kalimat seperti “tidur bergeser lebih awal minggu ini” adalah **contoh ilustratif format**, bukan data pemilik dan bukan klaim; angka hanya tampil bila dihitung dari catatan aktual pemilik.
6. **[Fakta]** Fondasi ini sebagian sudah ada di Beranda 1.4.0; blueprint ini melebur Hari Ini ke dalamnya dan membuang duplikasi, bukan merombak visual.

---

## 8. Hubungan Antar-Akademi

Prinsip pengguna yang sudah ditegaskan berulang kali: **PLA bukan wadah aplikasi lain.** Akademi lain adalah alat bantu di dalam jalur yang relevan, bukan isi Beranda dan bukan alasan PLA ada.

| Akademi | Peran dalam ekosistem PLA | Titik hubung | Yang tidak dilakukan |
|---|---|---|---|
| Belajar Bahasa Inggris | Keterampilan bahasa dalam jalur Belajar/Karier; praktik speaking/writing sebagai praktik hidup | Rekomendasi unit spesifik dari langkah PLA; hasil praktik dilaporkan kembali manual | Gabung kode, pindah materi, SSO paksa, progres dicampur |
| Belajar Public Speaking | Pendalaman jalur Berani Ngobrol setelah fondasi komunikasi PLA | Simulasi/ruang latihan sebagai praktik lanjutan | Mengganti fondasi komunikasi PLA |
| Belajar Psikologi | Pendalaman jalur Kendali/Pemahaman Diri setelah fondasi | Bab spesifik sebagai bacaan lanjutan berlabel | Diagnosis atau label psikologis ke pengguna |
| Flauncher (Android) | **[Keputusan final] Bukan bagian wajib ekosistem**; calon alat perilaku opsional hanya bila relevansi terbukti dari pemakaian nyata | Belum ada titik hubung yang disepakati | Menjadi syarat memakai PLA, sumber data PLA, atau alasan menunda perbaikan PLA |

- **[Rekomendasi] Kontrak ekosistem sederhana:** PLA merekomendasikan *satu* aktivitas spesifik di akademi lain dengan alasan dan ukuran menit; pengguna kembali dan melaporkan praktiknya di PLA. Tanpa integrasi data dulu.
- **[Rekomendasi] Urutan integrasi:** tautan kontekstual → laporan praktik manual → ringkasan ekspor/impor → baru evaluasi sinkronisasi bila masalah ganti perangkat terbukti. Database tidak digabung.
- **[Rekomendasi]** Setiap akademi mempertahankan identitas, progres, dan domainnya; PLA tidak menampilkan pintu aplikasi di Beranda.
- **[Asumsi]** Pengguna bersedia berpindah aplikasi bila alasannya jelas dan langkahnya satu; bila tidak, fondasi native PLA harus cukup untuk jalur fokusnya.

---

## 9. Prioritas Perbaikan Berdasarkan Dampak

Urutan ini mengikuti audit komprehensif dan perbaikan yang sudah selesai (keamanan endpoint, antrean ulangan, durasi sesi). **Jangan tambah pelajaran/fakultas sebelum Prioritas 1–3 terbukti.**

### Prioritas 1 — Kepercayaan dan keselamatan (dampak: fondasi)

1. Aktifkan dan uji Guru AI produksi dengan env yang benar, atau tetap fail-closed jujur; minimisasi konteks sensitif per tugas + pemberitahuan privasi sebelum AI pertama.
2. Protokol krisis dan batas aman deterministik untuk kesehatan/keuangan/agama; peninjau fikih untuk framing Islam.
3. Validator/migrasi/karantina data, impor/restore, status simpan yang jelas.
4. Test otomatis domain inti (bukti, antrean, sesi, penyimpanan) sebagai gerbang rilis.

### Prioritas 2 — Satu hari yang sanggup dijalani (dampak: penggunaan nyata)

5. Lebur Beranda + Hari Ini menjadi dashboard Hari Ini satu tindakan; satu praktik terpadu; modul penundaan dilebur ke jalur kendali.
6. Draft/resume sesi, Back browser benar, tahan refresh dan jaringan buruk.
7. Pola jadwal shift/libur/perjalanan/persiapan masuk rekomendasi; target tidur belajar dari aktual.
8. Aksesibilitas dan target sentuh/teks untuk HP kecil dan font besar.

### Prioritas 3 — Perubahan yang terlihat (dampak: alasan bertahan)

9. Baseline per jalur fokus, tujuan 30 hari terukur, tren 7/30 hari, tinjauan mingguan/bulanan yang tersimpan.
10. Praktik dinilai besoknya (rencana vs terjadi), bukan laporan diri di sesi yang sama.
11. Minggu fokus hanya maju bila ujian lulus atau berlabel jujur; remedial terarah.

### Prioritas 4 — Satu jalur benar-benar dalam (dampak: pantas disebut akademi)

12. Dalami jalur fokus pengguna: prasyarat, level, kasus gagal, latihan bertingkat, soal transfer konteks baru, referensi terverifikasi.
13. Perbaiki bank soal: pola posisi, varian ulangan, ambiguitas, rubrik negasi.
14. Diagnosis per topik dan guru yang mengubah metode dari miskonsepsi spesifik.

### Prioritas 5 — Perluasan bertahap (dampak: kelengkapan)

15. Fakultas lain satu per satu mengikuti ketergantungan; Inggris native bertingkat sebelum Mandarin; literasi digital dan keterampilan hidup mandiri.
16. PWA/offline dan pengingat lembut setelah inti terbukti dipakai.
17. Evaluasi sinkronisasi antar-akademi/perangkat hanya bila kebutuhan terbukti.

**Kriteria berhenti/naik tahap:** setiap prioritas lulus uji pemula di HP lemah dan penilaian pengguna di HP asli sebelum prioritas berikutnya disebut selesai. Label “mendalam/fakultas” hanya dipakai bila isi membuktikannya.

---

## 10. Risiko, Asumsi, dan Keputusan yang Membutuhkan Validasi

### 10.1 Risiko

| Risiko | Dampak | Mitigasi dalam blueprint |
|---|---|---|
| Judul besar, isi fondasi tipis | Kecewa, berhenti memakai | Label kedalaman jujur; dalami satu jalur dulu |
| Personalisasi template terasa palsu | Kepercayaan turun | Contoh dari data aktual; alasan rekomendasi dapat dikoreksi |
| Beban harian dari tiga praktik | Gagal di tengah, rasa bersalah | Satu praktik terpadu; hari berat memotong nyata |
| AI memberi nasihat di luar batas | Bahaya kesehatan/keuangan/agama | Batas deterministik, protokol krisis, peninjau bidang |
| Data lokal hilang/rusak | Progres dan kepercayaan hilang | Validator, karantina, ekspor/impor |
| Ketergantungan pada AI/aplikasi | Berlawanan dengan tujuan | Tanda lulus mandiri; mode lokal; praktik manusia |
| Privasi konteks sensitif | Kepercayaan dan keselamatan | Minimisasi, opt-in, bahasa netral, mode selalu lokal |
| Performa HP lemah | Lag, sesi putus | Budget bundle, lazy-load, draft/resume, uji perangkat bawah |
| Sinkronisasi Space/repo/website drift | Pengguna bingung versi mana yang benar | Satu sumber kebenaran, diff/hash, label versi+commit |

### 10.2 Asumsi yang belum dibuktikan

1. **[Asumsi]** Satu tindakan hari ini lebih dipakai daripada pilihan banyak — perlu uji pemakaian nyata 7 hari.
2. **[Asumsi]** Pengguna bersedia mencatat baseline dan laporan praktik besoknya bila bebannya <1 menit.
3. **[Asumsi]** Video guru animasi + takarir cukup terasa sebagai “guru” dibanding video rekaman.
4. **[Asumsi]** Tiga tab lebih jelas daripada empat tab saat ini untuk pengguna utama.
5. **[Asumsi]** Tautan kontekstual ke akademi lain dipakai; bila tidak, fondasi native harus diperdalam.
6. **[Asumsi]** Suara Bahasa Indonesia tersedia dan layak di HP pengguna untuk mode baca.

### 10.3 Keputusan: selesai dan menunggu pemilik

**Sudah diputuskan pemilik (PROMPT 05A):** PLA personal satu pengguna dan bukan produk publik/monetisasi; tanpa kompleksitas multi-user/marketplace/langganan/komunitas; data lokal default dan AI konteks minimum atas persetujuan; fondasi 1.4.0 dipertahankan; Flauncher bukan bagian wajib ekosistem; bukti = kemampuan + penerapan nyata, bukan XP/streak/penyelesaian; PLA tidak menggantikan manusia/ahli.

**Masih menunggu pemilik (implementasi tidak mulai sebelum diputuskan):**

1. **Persetujuan implementasi navigasi 3 tab** (Hari Ini, Perjalanan, Bukti) dan peleburan Beranda+Hari Ini serta modul penundaan ke jalur kendali. Rekomendasi blueprint sudah final; yang menunggu adalah izin membangunnya.
2. **Sumber kebenaran tunggal:** Space atau website/repo yang canonical, dan nasib progres yang terpisah antarplatform.
3. **Aktivasi Guru AI produksi:** pemasangan env Vercel oleh pemilik dan persetujuan konteks data yang dikirim ke AI.
4. **Jalur fokus pertama yang didalami** dan label “fakultas” diturunkan menjadi “fondasi” sampai isi membuktikan.
5. **Baseline dan tren apa yang dicatat** serta frekuensi tinjauan.
6. **Domain kanonis tiap akademi pendukung** (lihat ekosistem: alias terverifikasi satu proyek, tetapi progres localStorage terpisah per domain sehingga pilihan domain menentukan progres mana yang hidup).
7. **Tanda lulus mandiri** per jalur sebagai tujuan resmi produk.
8. **Audit ChatGPT atas blueprint final ini** sebelum Design System/redesign dimulai.

---

## 11. Mobile-First: Rancangan HP Dulu, Desktop Adaptasi

Bagian ini adalah prioritas khusus blueprint. PLA dirancang untuk HP Android menengah-bawah, satu tangan, koneksi lambat, dan baterai terbatas. Desktop adalah adaptasi dari rancangan HP — bukan sebaliknya. Tidak ada sidebar desktop, tabel lebar, atau scroll horizontal dalam rancangan ini.

### 11.1 Aturan keras mobile-first

1. **Navigasi jangkau ibu jari:** tab bawah 3 tab (Hari Ini, Perjalanan, Bukti), tinggi area sentuh minimal 56px, label teks selalu tampil (bukan ikon saja), tab aktif dibedakan warna + label tebal + penanda bentuk, bukan warna saja.
2. **Tindakan utama di zona ibu jari:** tombol utama sesi/formulir menempel di kaki layar di atas tab bar, tinggi minimal 56px, lebar penuh dengan margin 16px. Tindakan sekunder di atasnya sebagai teks/tombol kecil, tidak bersaing.
3. **Teks tanpa zoom:** isi materi minimal 16px, label pendukung minimal 12px, input minimal 16px (mencegah zoom otomatis Android), tinggi baris 1.5, lebar baris mengikuti layar dengan padding 16–20px.
4. **Sentuh besar:** semua target sentuh minimal 48×48px, jarak antar target minimal 8px; chip pilihan tinggi minimal 48px, bukan ±40px seperti saat ini (audit §10).
5. **Satu kolom, tanpa tabel lebar:** perbandingan/tren ditampilkan sebagai daftar kartu ringkas atau grafik sederhana berlabel teks; tidak ada scroll horizontal di halaman mana pun.
6. **Dashboard tidak padat:** maksimal satu kartu tindakan + dua baris pendukung di layar pertama; tidak ada dinding kartu/statistik.
7. **Scroll hanya bila perlu:** layar keputusan (dashboard, langkah sesi, formulir satu pertanyaan) muat satu layar; materi panjang boleh scroll dengan tombol utama tetap menempel.
8. **Keyboard tidak menutup pekerjaan:** saat keyboard terbuka, tombol utama naik mengikuti keyboard atau tetap terlihat; kolom aktif digulir ke area terlihat; tidak ada input yang tertutup tab bar.
9. **Koneksi lambat/baterai:** teks dan tombol tampil dulu, gambar/video malas-muat, thumbnail tidak memuat dari jaringan sebelum ketuk bila memungkinkan, animasi ringan dan menghormati `prefers-reduced-motion`, tanpa autoplay video/suara.
10. **Teks sistem diperbesar:** rancangan harus tetap berfungsi pada font sistem 130% dan 200%: tidak ada tinggi tetap yang memotong teks, kartu tumbuh vertikal, chip membungkus ke baris berikut, tombol utama tetap terlihat/menempel, dan tidak muncul scroll horizontal. Pada 320×640 + font 200%, dashboard boleh menggulir isi pendukung tetapi judul tindakan dan tombol MULAI tetap terjangkau tanpa berburu; label tab tidak boleh hilang. Zoom peramban diizinkan (tidak ada `user-scalable=no`).
11. **Desktop adaptasi:** konten dibatasi lebar baca ±720px di tengah, tab bawah menjadi navigasi atas/samping sederhana dengan struktur sama; tidak ada fitur desktop-only.

### 11.2 Evaluasi viewport

| Viewport | Kelas perangkat | Aturan rancangan |
|---|---|---|
| **320×640** | HP kecil/lama, layar pendek | Uji terberat. Dashboard: sapaan ringkas 1 baris, kartu tindakan, tombol MULAI terlihat tanpa scroll; hero diperkecil/disembunyikan setelah onboarding. Sesi: satu langkah per layar, materi dipecah halaman pendek. Chip pilihan bertumpuk vertikal bila perlu. |
| **360×800** | HP menengah umum | Target utama. Dashboard satu layar penuh dengan praktik + bukti terakhir. Sesi standar muat per langkah tanpa scroll kecuali materi. |
| **390×844** | HP modern | Ruang napas lebih; tetap satu kolom, jangan tambah kartu hanya karena ruang ada. |
| **430×932** | HP besar | Lebar konten dibatasi agar baris teks tidak terlalu panjang; tombol tetap zona ibu jari, bukan melebar tanpa batas. |

**[Rekomendasi]** Setiap rilis diuji pada keempat viewport ini ditambah font sistem 130% dan 200%, mode gelap, dan TalkBack untuk alur utama; kegagalan di 320×640 adalah kegagalan rilis, bukan catatan kecil. [Fakta] Pengujian font besar ini belum dilakukan pada 1.4.0; ini kriteria rancangan, bukan klaim hasil.

### 11.3 Susunan elemen HP per halaman

#### Onboarding
- **Susunan:** hero kecil di atas (maks ±28% tinggi layar), sapaan guru 2–3 baris, satu pertanyaan, pilihan bertumpuk vertikal, progres langkah, tombol LANJUT menempel di kaki, Kembali sebagai teks di atas tombol.
- **Navigasi/tindakan:** tanpa tab bar selama onboarding; LANJUT selalu terlihat, termasuk saat keyboard terbuka untuk kolom panggilan/teks bebas.
- **Scroll:** tidak scroll pada 360×800; pada 320×640 hero menyusut lebih dulu sebelum pertanyaan terdorong.
- **Baca/sentuh:** pertanyaan 20px, pilihan 16px tinggi ≥52px, satu ketuk memilih dan menyorot.
- **Keyboard:** hanya untuk panggilan/tujuan bebas; pilihan chip tidak memicu keyboard; tombol LANJUT naik di atas keyboard.

#### Hari Ini (dashboard)
- **Susunan:** kepala ringkas (Saka kecil + sapaan + ikon pengaturan), chip kondisi satu baris, kartu satu tindakan (judul, alasan personal 2 baris, menit), tombol MULAI menempel, lalu praktik berikutnya dan satu kalimat bukti.
- **Navigasi/tindakan:** tab bawah; MULAI di zona ibu jari di atas tab bar, terlihat tanpa scroll di semua viewport uji.
- **Scroll:** layar pertama adalah keputusan lengkap; scroll hanya untuk ulangan/pilihan tambahan di bawah lipatan.
- **Baca/sentuh:** judul tindakan 20–22px, alasan 16px, chip kondisi ≥48px.
- **Keyboard:** tidak ada input teks di dashboard; cek kondisi cukup ketuk.

#### Sesi Belajar
- **Susunan:** kepala ringkas (posisi langkah + keluar), isi satu langkah, guru/avatar kecil tidak menutupi soal/tombol, tombol utama menempel di kaki.
- **Navigasi/tindakan:** tanpa tab bar selama sesi agar fokus; Keluar selalu terlihat dan tidak menghukum; draft tersimpan.
- **Scroll:** materi boleh scroll dengan tombol menempel; soal dan pilihan muat satu layar pada 360×800; pada 320×640 pilihan bertumpuk dan tombol tetap terlihat.
- **Baca/sentuh:** materi 16–17px, pilihan jawaban ≥52px, label “Pilih 1”/“Pilih semua yang benar” jelas, hasil benar/salah tidak hanya warna.
- **Keyboard:** jelaskan-kembali dan Tanya Guru: kolom teks tumbuh terbatas, tombol Kirim/Lanjut di atas keyboard, materi yang dirujuk dapat dilihat dengan menggulir tanpa kehilangan draft.

#### Dialog Guru / Tanya Guru
- **Susunan:** gelembung guru kiri dengan avatar kecil, jawaban murid kanan, tangga petunjuk sebagai tombol chip, kolom tulis + kirim menempel di kaki.
- **Navigasi/tindakan:** kembali ke langkah sesi yang sama; dialog tidak menghapus draft jawaban.
- **Scroll:** percakapan scroll vertikal; pesan terbaru selalu terlihat setelah kirim/jawaban.
- **Baca/sentuh:** teks 16px, chip petunjuk ≥48px, label jujur AI/lokal terlihat tanpa membuka pengaturan.
- **Keyboard:** kolom dan tombol kirim di atas keyboard; riwayat menyusut, bukan tertutup seluruhnya.

#### Evaluasi / Ujian Tahap
- **Susunan:** satu soal per layar, progres soal, pilihan bertumpuk, tombol Berikutnya menempel; hasil per soal setelah jawab atau di akhir sesuai jenis ujian, konsisten.
- **Navigasi/tindakan:** tanpa tab bar; keluar menyimpan draft ujian tanpa memberi nilai.
- **Scroll:** soal + pilihan muat satu layar target; soal skenario panjang boleh scroll dengan pilihan dan tombol tetap terjangkau.
- **Baca/sentuh:** soal 17px, pilihan ≥52px, penanda terpilih jelas bentuk+warna.
- **Keyboard:** hanya soal jelaskan-kembali; sama seperti sesi.

#### Perjalanan
- **Susunan:** peta vertikal berkelok satu kolom dari bawah ke atas atau daftar tahap bertumpuk; simpul bab besar dengan status teks; jalur lain terlipat.
- **Navigasi/tindakan:** tab bawah; bab berikutnya yang direkomendasikan ditandai dan dapat diketuk; tidak ada peta yang butuh pinch/geser horizontal.
- **Scroll:** vertikal saja; posisi bab saat ini otomatis terlihat saat halaman dibuka.
- **Baca/sentuh:** simpul ≥56px, label bab 16px, status (belum/sedang/perlu ulang/bukti) sebagai teks.
- **Keyboard:** tidak ada input; pencarian bila ada memakai kolom 16px dengan hasil di bawah keyboard secara aman.

#### Bukti
- **Susunan:** ringkasan perubahan satu kalimat, tren sederhana berlabel teks, antrean ulangan hari ini, jadwal mendatang terlipat, tingkat bukti per konsep sebagai daftar.
- **Navigasi/tindakan:** tab bawah; ulangan jatuh tempo punya tombol kerjakan besar; ekspor/impor/hapus di Pengaturan & Data, bukan memenuhi Bukti.
- **Scroll:** vertikal; grafik tidak butuh geser horizontal dan punya ringkasan teks untuk pembaca layar.
- **Baca/sentuh:** angka besar secukupnya, label 12px minimum, baris daftar ≥52px bila dapat diketuk.
- **Keyboard:** tidak ada input rutin.

#### Pengaturan & Data
- **Susunan:** daftar baris besar berkelompok (Profil & Jadwal, Privasi & AI, Data), sakelar dan pilihan jelas, tombol berbahaya (hapus) terpisah dan berkonfirmasi.
- **Navigasi/tindakan:** kembali ke Hari Ini; perubahan tersimpan dengan status terlihat.
- **Scroll:** vertikal; kelompok terlipat bila panjang.
- **Baca/sentuh:** baris ≥56px, teks 16px, sakelar tidak hanya warna.
- **Keyboard:** jam/target memakai pemilih ketuk bila memungkinkan; input angka 16px dengan tombol simpan di atas keyboard.

### 11.4 Perbaikan nyata dari kondisi saat ini

Bukan sekadar “responsif”. Perbaikan yang dirancang terhadap temuan audit:

1. Chip ±40px dan minimum global 36px → semua target ≥48px, tindakan utama ≥56px.
2. Label 10px dan input <16px → label ≥12px, isi/input ≥16px, tanpa zoom paksa.
3. Beranda/Hari Ini panjang dan duplikatif → satu dashboard keputusan, tombol terlihat tanpa scroll di 320×640.
4. Refresh kehilangan sesi → draft/resume dan Back yang benar.
5. Thumbnail video memuat sebelum ketuk → sampul lokal/placeholder, jaringan hanya setelah ketuk, label durasi dan data.
6. Dialog tanpa focus trap/Escape dan grafik hanya `title` → fokus terkelola, ringkasan teks grafik, status tidak hanya warna.
7. Tanpa PWA/offline → cache inti berversi dan status simpan/antrean offline yang jelas, setelah inti terbukti.
8. Kurikulum penuh di jalur awal → metadata ringan dulu, isi pelajaran malas-muat per jalur agar HP lemah dan koneksi lambat tetap membuka Hari Ini cepat.

---

## Penutup

PLA sudah punya jiwa yang benar: satu murid, satu langkah kecil, guru hangat, praktik nyata, bukti tanpa progres palsu, dan sejak 1.4.0 janji waktu yang jujur. Yang belum ada adalah kesederhanaan navigasi tanpa duplikasi, satu praktik terpadu, pengukuran perubahan hidup, personalisasi jadwal/isi yang sesungguhnya, dan kedalaman satu jalur yang pantas menyandang nama akademi.

Blueprint ini berhenti di rancangan. **Tidak ada implementasi Design System/redesign sebelum pemilik dan ChatGPT mengaudit blueprint final ini dan menyetujui keputusan yang menunggu di Bagian 10.3.**

---

## 12. Tambahan Overnight 30 Desember 2026 — Audit Empat Repository

Audit read-only empat repo dan empat website yang diberikan pengguna. Detail ekosistem di `PLA_ACADEMY_ECOSYSTEM_BLUEPRINT.md`, karakter di `PLA_CHARACTER_SYSTEM_BLUEPRINT.md`, urutan kerja di `PLA_REDESIGN_ROADMAP.md`, bukti pemeriksaan di `PLA_OVERNIGHT_WORK_REPORT.md`.

- [Fakta] PLA `8bd4069` v1.4.0; Inggris `aabacf7` r100; Public Speaking `eeec740` v2.0.0; Psikologi `9657d76` v1.0.0. Website PLA live membuka onboarding 7 langkah; tiga website akademi lain ter-fetch 200 tetapi SPA tanpa teks cukup untuk membuktikan build live sama dengan repo.
- [Fakta] Domain yang diberikan pengguna berbeda dari catatan lama untuk Inggris (`belajar-bahasa-inggris-eight` vs `-app`) dan Public Speaking (`bicara-wine` vs `belajar-public-speaking-id`); keduanya hidup dan terverifikasi alias satu proyek Vercel yang sama (05A); yang menunggu pemilik adalah pilihan domain kanonis karena progres localStorage terpisah per domain.
- [Fakta] Pola bersama ekosistem: navigasi tab state tanpa router/deep-link, progres lokal per browser, monolit file besar, zoom dimatikan di tiga akademi, endpoint AI akademi rate-limit in-memory (PLA sudah fail-closed penyimpanan bersama, belum aktif produksi).
- [Fakta] False progress masih ada di akademi: Public Speaking bisa selesai tanpa bicara dan data grogi hardcoded; Psikologi ujian 4 soal sama dan pertemuan selesai walau salah. PLA tidak boleh membaca penyelesaian/IPK/sertifikat sebagai bukti mahir.
- [Rekomendasi] Jawaban delapan pertanyaan audit produk: (1) fungsi PLA belum langsung dipahami dari katalog fakultas — dashboard satu tindakan memperbaikinya; (2) mulai dari mana sudah jelas di Beranda, kabur di tab lain; (3) halaman belum semua satu tujuan (Beranda/Hari Ini tumpang tindih); (4) fitur tumpang tindih ada (tiga praktik, modul duplikat); (5) navigasi 4 tab terlalu rumit untuk satu pekerjaan harian → 3 tab; (6) belajar masih terasa formulir di onboarding/sesi panjang — sesi per anggaran 1.4.0 adalah perbaikan nyata; (7) perubahan hidup belum terukur (tanpa baseline/tren); (8) pengalaman belum konsisten antarplatform (Space vs website, progres terpisah).
- [Rekomendasi] Prioritas tidak berubah: kepercayaan/keselamatan → satu hari sanggup dijalani mobile-first → perubahan terlihat → satu jalur dalam → perluasan. Berhenti di dokumen; implementasi menunggu persetujuan.
