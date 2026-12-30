# PLA — Technical Decision Log (PROMPT 05B)

## Keputusan final

| Keputusan | Isi |
|---|---|
| Pengguna | PLA personal satu pemilik; bukan publik/monetisasi/multi-user |
| Platform | Website harian utama, target PWA Android mobile-first |
| Sumber kebenaran | GitHub untuk kode/dokumen/riwayat |
| Peran | Muse pengembang; ChatGPT arsitek/auditor; Space bukan progres harian |
| Data/AI | Lokal default; AI konteks minimum atas persetujuan; tanpa database progres server |
| Fondasi | 1.4.0 dipertahankan; bukti kemampuan/penerapan, bukan XP/streak |
| Ekosistem | Akademi lain alat kontekstual; Flauncher tidak wajib |

## Keputusan tertunda pemilik

### 1. Domain kanonis PLA
- **Fakta:** proyek Vercel PLA terverifikasi satu domain utama `personal-life-academy.vercel.app`; progres terikat origin.
- **Pilihan:** pertahankan domain itu; domain khusus kemudian dengan migrasi ekspor/impor dan redirect.
- **Rekomendasi Muse:** pertahankan domain sekarang sampai PWA/backup terbukti; jangan pindah origin tanpa migrasi progres.
- **Risiko/persetujuan:** pindah domain tanpa restore membuat progres tampak hilang. Perlu keputusan pemilik.

### 2. Domain kanonis tiga akademi
- **Fakta:** Inggris `-app`/`-eight` satu proyek; Public Speaking `bicara-wine`/`-id` satu proyek; Psikologi satu domain. localStorage tiap alias terpisah.
- **Pilihan:** pilih alias tempat progres nyata hidup; alias lain redirect setelah ekspor/migrasi.
- **Rekomendasi:** audit progres di HP pemilik per alias, pilih satu, tautkan PLA hanya ke kanonis.
- **Risiko/persetujuan:** memilih dari nama saja dapat mengunci progres di alias lain. Perlu pemeriksaan + keputusan pemilik.

### 3. Jalur pertama diperdalam
- **Fakta:** blueprint menuntut satu jalur dalam; profil pemilik menentukan fokus, dokumen tidak boleh mengarangnya.
- **Pilihan:** jalur fokus hasil onboarding/keputusan pemilik; kandidat fondasi tidur/kendali hanya bila sesuai kebutuhan nyata.
- **Rekomendasi:** putuskan dari masalah yang paling mengganggu dan baseline yang dapat diamati 30 hari.
- **Risiko/persetujuan:** memperdalam jalur salah membuang waktu. Perlu keputusan pemilik + audit ChatGPT.

### 4. Baseline dan indikator
- **Fakta:** bukti pelajaran ada; baseline/tren hidup belum ada.
- **Pilihan:** indikator sedikit per jalur: perilaku teramati, frekuensi/durasi, penerapan, tinjauan 7/30 hari.
- **Rekomendasi:** maksimal 3 indikator, dicatat <1 menit, tanpa skor kesehatan/jiwa palsu.
- **Risiko/persetujuan:** pencatatan berat/privasi. Perlu persetujuan isi dan frekuensi.

### 5. Aktivasi Guru AI
- **Fakta:** endpoint fail-closed dan teruji lokal; produksi terakhir tercatat env kosong, perlindungan global belum terbukti di Redis/produksi.
- **Pilihan:** aktifkan sekarang setelah env+uji; atau setelah privasi/persetujuan konteks dan fondasi data/PWA.
- **Rekomendasi Muse:** setelah minimisasi konteks + persetujuan UI + uji rate-limit produksi; fondasi lokal tetap jalan. Aktivasi tidak menunggu seluruh redesign, tetapi tidak mendahului privasi.
- **Risiko/persetujuan:** biaya/kuota, konteks personal ke penyedia AI, kualitas jawaban. Pemilik memasang env sendiri; jangan kirim key di chat.

### 6. Backup/pemulihan
- **Fakta:** ekspor plaintext ada, impor belum; data origin-bound.
- **Pilihan:** ekspor manual plaintext; ekspor terenkripsi passphrase; keduanya.
- **Rekomendasi:** keduanya, terenkripsi dianjurkan, pengingat lembut, restore teruji.
- **Risiko/persetujuan:** lupa passphrase, file hilang. Perlu pilihan pemilik.

### 7. Urutan PWA
- **Fakta:** belum manifest/SW/offline; data belum punya migrasi/restore.
- **Pilihan:** PWA shell dulu; data dulu; paralel terbatas.
- **Rekomendasi:** validator/migrasi/ekspor-impor → IndexedDB → manifest/SW/offline → update terkendali → uji Android → promosi instalasi.
- **Risiko/persetujuan:** PWA dulu dapat mengunci pengguna pada origin/data rapuh. Perlu persetujuan roadmap.

## Roadmap teknis dan gerbang

1. **Keamanan/data:** validator, schemaVersion, karantina, ekspor/impor, status simpan. Gerbang data rusak/lama/restore.
2. **Penyimpanan:** migrasi IndexedDB reversibel. Gerbang hitungan/checksum dan rollback.
3. **PWA/offline:** manifest, SW berversi, fallback, update prompt. Gerbang Android nyata + mode pesawat + update.
4. **Design System mobile-first:** hanya setelah blueprint disetujui. Gerbang viewport/font/keyboard/HP lemah.
5. **Prototype satu perjalanan:** Hari Ini→sesi→praktik→refleksi→bukti. Gerbang pemula dan data lama.
6. **Uji perangkat nyata:** pemilik Realme C35 dan browser bersih. Gerbang tidak ada regresi progres.
7. **Pengembangan bertahap:** satu jalur/fitur per rilis dengan audit dan rollback.

Tidak ada Prompt 06 atau implementasi dari dokumen ini.
