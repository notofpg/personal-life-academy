# PLA — Master Product & Learning Blueprint (PROMPT 06, refined 06A)

**Tanggal:** 30 Desember 2026 · **Mode:** read-only audit + dokumentasi. Tidak ada kode, UI, database, API, env, domain, deployment, atau data yang diubah.
**Basis audit:** PLA `main` `22f4f9c` (kode aplikasi 1.4.0 `8bd4069`), blueprint 05/05A/05B, Inggris `269bed7` (r101), Public Speaking `eeec740`, Psikologi `9657d76`.
**Status label:** [Fakta] terbukti kode/dokumen · [Masalah] terbukti berdampak · [Asumsi] belum diuji · [Rekomendasi] usulan · [Final] keputusan pemilik · [Menunggu] perlu persetujuan pemilik. Contoh kalimat/ilustrasi bukan data pemilik.

> Tujuan PLA bukan membuat pengguna sibuk menggunakan aplikasi, melainkan membantu pengguna berkembang dalam kehidupan nyata.

## 1. Executive Summary

PLA adalah pendamping pengembangan kehidupan pribadi untuk satu pemilik, bukan kursus berkatalog, wadah aplikasi, chatbot, atau permainan XP. Fondasi 1.4.0 sudah punya aset langka: satu langkah hari ini, sesi jujur per anggaran, hari berat 5 langkah ±4–5 menit, antrean ulangan berjeda, bukti berjenjang, fallback lokal jujur, endpoint Guru AI fail-closed. Namun PLA belum pantas disebut akademi dalam: 44 pelajaran fondasi pola seragam untuk 8 fakultas, personalisasi isi masih template, belum baseline/tren hidup, belum PWA, progres satu JSON localStorage rapuh, dan minggu fokus masih bisa maju walau ujian gagal.

Keputusan master: **jangan perluas fakultas dulu.** Urutan: (1) kepercayaan/data/bukti jujur, (2) satu hari mobile-first yang sanggup dijalani, (3) perubahan hidup terlihat, (4) satu jalur pilot dalam sampai transfer+kemandirian, (5) baru perluasan satu per satu. Kandidat pilot: **Public Speaking** — tangganya warung→panggung terkuat, tetapi mesin buktinya harus dibangun ulang ala PLA karena wisuda kini bisa diraih tanpa bicara.

## 2. Kondisi PLA Saat Ini Berdasarkan Audit

### 2.1 Fakta PLA
- [Fakta] SPA Vite/React 19/TypeScript/Tailwind 4, lazy chunk sesi/fokus/modul; monolit `lesson.tsx` 2.090 baris, `deep.ts` 2.251, `module.tsx` 1.680, `App.tsx` 1.596, `focus.tsx` 1.294, `curriculum.ts` 1.288. Tanpa router/deep-link, tanpa script test/lint, `src/paths.ts` kode mati.
- [Fakta] 44 pelajaran, 9 jalur (Tidur 6, Kendali 6, Tubuh 6, Komunikasi 5, Uang 5, Islam 5, Belajar 5, Umum 3, Karier 3), 8 fakultas, tahap lanjutan jujur “belum bermateri”. Pola seragam: tujuan, 2 paragraf, contoh, miskonsepsi, cek, jelaskan kembali, praktik, hari berat, refleksi, referensi; lapisan `deep.ts`, 44 soal pilih-banyak `multi.ts`.
- [Fakta] Fokus 4 minggu untuk 7 jalur profil (28 minggu); modul penundaan 4 konsep terpisah tumpang tindih Kendali. Referensi 44 tidak seragam; 6 Umum/Karier mengakui belum terverifikasi, banyak hanya “literatur …”.
- [Fakta] Onboarding 7 langkah; 4 tab Beranda/Hari Ini/Akademi/Bukti tumpang tindih; 3 pelacak praktik. Sesi: ringkas 5 langkah ±4–5 mnt, standar 8 ±9–10, standar-plus 10 ±12–13, lengkap 12–13 ±17–18, ulangan ±3–4 (`src/session.ts`).
- [Fakta] Media: hero + avatar Saka/Bibo/Qori; “video guru” avatar animasi+TTS perangkat+takarir berlabel jujur; mode baca 0,75–1,15×, soal pilihan tidak dibacakan; 44 pelajaran terpetakan 35 video YouTube unik, sebagian panjang 44:05/54:05, 2 berbahasa Inggris.
- [Fakta] Bukti: Belum paham→bantuan→mandiri→ingat setelah jeda→menerapkan (`src/evidence.ts`); ulangan 1/3/7/14/30 hari; skip/tunda/gagal tidak menaikkan bukti. Rubrik jelaskan-kembali lokal menghitung kata kunci (`lesson.tsx:67`), rentan negasi/sinonim.
- [Fakta] Belum PWA: tanpa manifest/service worker/ikon instalasi/cache offline/status koneksi. Data satu JSON localStorage `personal-life-academy-v1` (`src/api.ts:120-143`) tanpa schemaVersion/validator/migrasi/karantina/impor; parse rusak menjadi kosong dan dapat tertimpa; ekspor plaintext tidak bisa diimpor.
- [Fakta] `api/guru.js` 4 tugas tetap, validasi, anti-injection, rate-limit bersama, fail-closed. Konteks dari `src/plan.ts:168` masih luas (fokus, tidur/bangun, menit, hambatan+teks bebas, tujuan, penanda kebiasaan netral) tanpa persetujuan per tugas. Status env produksi tidak dibuktikan audit ini.
- [Fakta] `scripts/sync-from-space.mjs` jalur divergensi Space↔website; progres terpisah.

### 2.2 Fakta akademi pendukung
- **Inggris** `269bed7`: 119 unit/357 pelajaran perpustakaan, jalur inti 81, kursus 455 node; bank 2.824 kata, 320 cerita, 81 rumus, 21 reading, 36 tugas Translator; 11 tipe soal, SRS 8 jam–90 hari, ujian ≥70, Guru AI satu unit Warung bukti terpisah XP. Cast Qori/Nara/Bu Sari/Bu Ratna/Emma; 28 video resmi lazy. Anti-farm XP r101, streak hanya target menit aktif. Lemah: `vocabMastered` bukan ingatan tertunda, `cefrEstimate` bisa meloncat, manifest “sampai mahir” overclaim, README basi, rate-limit AI in-memory, zoom dikunci, `exercises.ts` byte NUL.
- **Public Speaking** `eeec740`: 100 pertemuan/13 mata kuliah/8 semester, tangga sendiri→warung kuota→bertanya→ngobrol→telepon→presentasi→wawancara→negosiasi→jualan→panggung→master; 88 materi, 120 topik, 12 misi nyata, rubrik. Cast Bibo/Bu Laras/Raka/Sinta/Tini/Nadia/Pak Dedi; 16 video + 16 rangkuman Bibo; Studio rekaman audio/video+transkrip id-ID+IndexedDB. Lemah P0 di §3.
- **Psikologi** `9657d76`: 36 bab/144 pelajaran, label Fakta/Teori/Filsafat/Keterampilan, 9 alat latihan variasi, praktikum, 8 studi kasus, ujian bab ≥70, pengulangan 1–60 hari, proyek akhir; Saka+Nara, jalur krisis SEJIWA 119/112 di server, 56 video. Lemah: kuis 3 pilihan coba-ulang skor terbaik, `statusMahir` hanya proyek ada, `isianBenar` includes kata kunci, tanpa sitasi per klaim, precache semua chunk, zoom dikunci, README basi.
- [Fakta] Ketiganya PWA, progres localStorage per origin, CSP ketat, kunci jawaban di bundle klien — sertifikat/transkrip bukan kredensial. PLA tidak boleh membaca penyelesaian/IPK/sertifikat/XP sebagai mahir.

## 3. Masalah Utama dan Akar Penyebab

| # | Masalah terbukti | Bukti | Akar |
|---|---|---|---|
| M1 | Risiko kehilangan progres | `api.ts` parse rusak→kosong, tanpa validator/migrasi/restore | Data dianggap sepele karena lokal |
| M2 | Minggu fokus maju walau ujian gagal | `focus.tsx:676-687 currentWeek()` | Gerbang bukti tidak satu mesin |
| M3 | Wisuda Public Speaking tanpa bicara | `Level.tsx:702,710,852` lewati setara; ujian soal sama `ujian.ts:63`; 3 bintang+20 XP `game.ts:166-169`; transkrip kosong skor ≈78 `api.ts:226-254` | Penyelesaian disamakan kemampuan |
| M4 | Navigasi/praktik duplikat PLA | 4 tab, 3 pelacak, modul penundaan duplikat | Fitur ditambah tanpa melebur pekerjaan |
| M5 | Klaim akademi > kedalaman | 44 template/8 fakultas; Inggris manifest mahir; Psikologi “ilmu ini punyamu” | Jumlah dipamerkan, kedalaman belum |
| M6 | Perubahan hidup tak terukur | Tanpa baseline/tren 7/30 hari PLA; grogi PS tersimpan -1/0 `Studio.tsx:358-359` | Bukti pelajaran menggantikan bukti hidup |
| M7 | Privasi AI belum minimum | `plan.ts:168` konteks luas tanpa persetujuan; PS `api/ai.js` system bebas+in-memory | AI ditambah sebelum kontrak data |
| M8 | Sesi rapuh HP/jaringan | Tanpa draft/resume/Back/PWA/status simpan; PS bundle 1.959 kB/917 gzip | Desktop/preview jadi patokan |
| M9 | Referensi/soal belum setara klaim | Sitasi generik; 1 varian ulangan; rubrik kata kunci negasi | Materi dibuat cepat, verifikasi belakangan |
| M10 | Karakter dekorasi sebagian | PLA 3 wajah 1 mesin; Bu Laras/Nara absen di PLA | Cast visual mendahului pedagogi |
| M11 | Tanpa gerbang regresi PLA/PS | Tanpa test; Inggris/Psikologi tes statis banyak | Kecepatan tanpa pagar |

## 4. Visi Produk Final

[Final] PLA personal satu pemilik; bukan publik/monetisasi/multi-user/marketplace/langganan/komunitas. Website harian utama target PWA Android mobile-first; GitHub sumber kebenaran; Muse pengembang, ChatGPT arsitek/auditor, Space prototipe bukan progres harian; data lokal default; AI konteks minimum atas persetujuan; fondasi 1.4.0 dipertahankan; Flauncher tidak wajib; tidak menggantikan dokter/psikolog/guru agama/mentor/manusia.

[Rekomendasi] Identitas: sekolah kehidupan yang mengenal kondisi murid, mengajarkan satu konsep yang dibutuhkan hari ini, mengubahnya jadi praktik nyata kecil, mengevaluasi bukti bersama, sampai murid mandiri tanpa aplikasi. Setiap jalur punya tanda lulus mandiri: menjelaskan, mempraktikkan, mengevaluasi sendiri 2 minggu tanpa pengingat.

Prinsip: satu murid-satu hari-satu tindakan; kondisi dulu kurikulum kemudian; janji waktu jujur; paham sebelum lanjut, praktik sebelum klaim; gagal adalah data; guru mengajar bukan menjawab; sederhana di permukaan dalam di belakang; bukti hidup > bukti klik; privasi/minimisasi; HP lemah perangkat target; jujur status; kemandirian bukan ketergantungan.

## 5. Arsitektur Produk dan Ekosistem Akademi

```mermaid
flowchart TD
  H[Hari Ini: kondisi + satu tindakan] --> S[Sesi: konsep→cek→praktik]
  H --> G[Tanya Guru berlabel]
  P[Perjalanan: peta jalur] --> S
  P --> A[Akademi pendukung: satu tugas spesifik]
  S --> R[Praktik nyata jika-maka]
  R --> L[Laporan + refleksi]
  L --> B[Bukti: baseline tren ulangan]
  B --> H
  H --> D[Pengaturan/Data/Privasi]
```

- [Rekomendasi] Navigasi 3 tab Hari Ini/Perjalanan/Bukti; Tanya Guru + Pengaturan tombol berlabel teks ≥48px di kepala Hari Ini dan sesi, bukan tab/ikon saja. Modul penundaan lebur ke Kendali; satu model praktik, satu antrean ulangan; draft/resume; Back internal.
- Struktur jalur: Fondasi (jujur) → Mendalam (satu jalur pilot) → Mandiri. Kata fakultas hanya bila isi membuktikan. Prasyarat eksplisit; bab sama tidak tampil dua status.
- Ekosistem: PLA pengarah, bukan wadah. Inggris untuk tujuan bahasa nyata lewat jalur inti/checkpoint; Public Speaking pendalaman Berani Ngobrol; Psikologi pendalaman Kendali/Pemahaman Diri dengan jalur krisis utuh. Kontrak: PLA merekomendasikan satu aktivitas spesifik+alasan+menit+cara bukti; pengguna kembali lapor praktik manual <1 menit. Tanpa gabung repo/database, SSO paksa, berbagi localStorage, impor XP/streak/koin/bintang. Deep-link pelajaran ID stabil + `from=pla` adalah prasyarat teknis di repo masing-masing, belum ada [Fakta: tautan kini halaman depan].
- Batas: aplikasi mengajar/merencanakan/mengevaluasi laporan; AI bertanya/mengoreksi terbatas; manusia menjalankan, mendukung, menangani bahaya/krisis/ahli.

## 6. User Journey Lengkap

```mermaid
flowchart TD
  A[Masuk] --> B[Kenalan singkat + privasi sebelum sensitif]
  B --> C[Cermin pemahaman + koreksi]
  C --> D[Baseline jalur fokus maks 3 indikator]
  D --> E[Cek kondisi hari ini]
  E --> F[Satu tindakan + alasan personal + menit jujur]
  F --> G[Sesi per anggaran/hari berat]
  G --> H[Praktik jika-maka]
  H --> I[Laporan terjadi/sebagian/belum + hambatan]
  I --> J[Refleksi singkat tersimpan]
  J --> K[Bukti + ulangan berjeda]
  K --> L{Tinjauan 7/30 hari}
  L -->|bekerja| M[Naik tahap]
  L -->|terhambat| N[Target kecil/strategi berubah/bantuan manusia]
  M --> E
  N --> E
  M --> O[Lulus mandiri]
```

Setiap layar menjawab: di mana (judul+langkah), apa dilakukan (satu tindakan tanpa gulir HP kecil), kenapa (alasan personal), bagaimana (contoh/langkah), berikutnya (tombol menyebut langkah). Journey hari buruk dan kembali setelah lama hilang adalah journey utama: sambutan tanpa hukuman, ringkasan terakhir, baseline cepat, langkah terkecil, bukan tumpukan jatuh tempo. Onboarding tidak membebankan diagnosis semua topik; diagnosis per jalur di sesi pertama. Jadwal shift/libur/perjalanan/persiapan masuk profil [Rekomendasi; kini absen Fakta].

## 7. Blueprint UI/UX

- **Hari Ini:** kepala ringkas, chip kondisi satu ketuk, satu kartu tindakan (judul ≤2 baris, alasan ≤2 baris, menit+praktik terpisah), MULAI ≥56px terlihat tanpa gulir 320×640 di atas tab bar; praktik/ulangan hanya bila relevan; satu kalimat bukti terakhir. Tanpa hero besar setelah onboarding, katalog, statistik.
- **Perjalanan:** peta jalur fokus+tahap+prasyarat+status bukti; jalur lain fondasi jujur; akademi lain alat bantu kontekstual.
- **Bukti:** baseline vs sekarang, tren 7/30, praktik rencana-vs-terjadi, tingkat bukti, antrean hari ini/mendatang, tinjauan. Kosong memberi langkah pertama, bukan nol.
- **Sesi:** layar penuh, posisi langkah, draft tiap langkah, keluar tanpa hukuman/bukti, opsional berlabel tambahan menit.
- **Tanya Guru:** konteks langkah, tangga petunjuk, label AI/lokal, persetujuan konteks, kembali tanpa hapus draft.
- **Pengaturan/Data:** profil/jadwal, target menit, privasi/persetujuan AI/mode lokal, ekspor/impor/hapus, versi; berbahaya terpisah berkonfirmasi.
- Viewport wajib 320×640, 360×800, 390×844, 430×932; satu tangan, zona ibu jari, tanpa scroll horizontal/tabel lebar/sidebar.

## 8. Design Experience dan Prinsip Visual

[Rekomendasi] Pertahankan gambar/tema disukai; jangan redesign visual final sebelum blueprint disetujui. Target sentuh ≥48px, utama ≥56px, teks/isi/input ≥16px tanpa zoom, label tidak 10px, chip bukan ±40px [Fakta kini]. Font sistem 130%/200% kriteria, zoom tidak dikunci (akademi pendukung kini mengunci [Fakta]), kontras, fokus terlihat, TalkBack, dialog/grafik berlabel, keyboard tidak menutup tombol/jawaban, hierarki satu tindakan. Kartu hanya untuk keputusan; ikon selalu berlabel teks untuk fungsi penting; ilustrasi guru tidak menutup soal/tombol. Performa HP lemah: lazy-load per jalur/media, precache shell saja, gambar terkompresi, tanpa animasi berat, cold start terukur di Realme C35, koneksi lambat fallback teks. Setiap komponen harus membantu tugas; cantik tanpa fungsi ditolak.

## 9. Learning Experience Architecture

Alur wajib: **Konsep → pemahaman → contoh → latihan terbimbing → latihan mandiri → penerapan nyata → evaluasi → pengulangan berjeda → transfer.**
- Membaca/mendengar untuk konsep baru; menjawab untuk cek; berbicara untuk komunikasi/bahasa; menulis untuk refleksi/rencana; mengamati untuk demonstrasi; mencoba untuk praktik; refleksi untuk hambatan/transfer.
- Teach-first terpisah dari soal; soal pilihan tidak dibacakan otomatis; materi dibacakan opsional.
- Diagnosis awal per topik, miskonsepsi mengubah metode, tangga petunjuk tidak membocorkan jawaban, jelaskan kembali dinilai rubrik makna bukan kata kunci saja.
- Beban menyesuaikan kemampuan/waktu/energi: hari berat memotong langkah nyata tetapi mempertahankan konsep inti+1 cek+praktik terkecil+penutup; materi tak masuk tetap tersedia kemudian, skip tanpa bukti.
- Guru bertanya, menunggu, mengoreksi, mengingat kelemahan; AI mati = lokal jujur. Satu guru penanggung jawab per sesi.

## 10. Curriculum & Learning Materials Standard

Struktur: Jalur → Tahap → Modul → Bab → Pelajaran → Praktik → Ujian tahap → Transfer. Setiap pelajaran wajib: tujuan teramati, prasyarat, konsep benar, definisi, penjelasan bertahap, contoh hidup nyata, kasus gagal, miskonsepsi, latihan terbimbing+mandiri bertingkat, tugas penerapan, refleksi, ringkasan, evaluasi, referensi terverifikasi (penulis/tahun/tautan/DOI bila ada), label epistemik Fakta/Teori/Filsafat/Keterampilan/Interpretasi.
- Dilarang mengarang sitasi/dalil/penelitian; belum terverifikasi dilabeli dan tidak jadi klaim. Islam: sumber Qur'an/hadith tertelusur, bedakan fakta/interpretasi/perbedaan, tanpa fatwa; fiqh reviewer sebelum pendalaman. Kesehatan/psikologi: tanpa diagnosis, kapan ke ahli, jalur krisis. Keuangan: realistis penghasilan terbatas, tanpa kaya cepat.
- Kedalaman dinilai prasyarat, kasus, transfer, varian soal — bukan panjang/jumlah. Bank soal: skenario baru untuk ujian, varian ulangan, posisi jawaban seimbang, distraktor setara, rubrik negasi/sinonim, ambiguitas diaudit satu per satu.
- Personalisasi isi: contoh/praktik dari kondisi/jadwal/hambatan/bukti sebelumnya, bukan template sisip nama. Privasi: bahasa netral opt-in untuk kebiasaan pribadi, dapat dihapus.

## 11. Video, Audio & Multimedia Standard

Video hanya bila gerak/demonstrasi/suara menambah paham; teks/diagram bila lebih cepat. Standar: relevan satu konsep, durasi sesuai tujuan (inti pendek; panjang dilabeli tonton sebagian di luar janji sesi), judul/kanal/durasi tampil, thumbnail ketuk dulu, iframe nocookie lazy, subtitle/transkrip/rangkuman Indonesia, alternatif teks offline, menonton bukan bukti. Audio: narasi materi opsional, kecepatan atur, suara Indonesia perangkat jujur bila absen, soal pilihan senyap. Ilustrasi/diagram menjelaskan hubungan, bukan dekorasi; animasi ringan, hormati reduced-motion/baterai. Rekaman pengguna lokal, izin jelas, hapus mudah, tidak diunggah default. [Fakta] PLA 35 video unik/44 pelajaran perlu audit relevansi/durasi/transkrip; PS rangkuman Bibo dan Inggris rangkuman Qori pola baik dipertahankan.

## 12. Character & Teacher Architecture

| Karakter | Peran | Gaya | Batas |
|---|---|---|---|
| Saka | Guru utama PLA: kendali, refleksi, tidur/disiplin, pemahaman diri | Tenang, bertanya, tangga petunjuk, mengingat hambatan | Bukan psikolog/terapi; krisis→SEJIWA 119/112/manusia |
| Bu Laras | Guru komunikasi/Public Speaking | Contoh siap ucap, simulasi, koreksi spesifik | Nilai transkrip dilabeli batasnya |
| Bibo | Penyemangat + rangkuman video PS | Hangat, merayakan bukti nyata | Bukan penilai utama, bukan XP |
| Qori | Guru Inggris | Teach-first, contoh kalimat, koreksi lembut | Hanya wilayah bahasa |
| Nara/Raka/Sinta dll | Teman/contoh/penonton sesuai akademi | Konsisten nama+peran tertulis | Bukan guru pengganti |

[Rekomendasi] Satu guru per sesi; hero tiga karakter bukan janji tiga guru semua layar. Koreksi: tunjuk bukti, satu fokus perbaikan, coba lagi. Motivasi: rayakan praktik/transfer, bukan klik. Anti-dependensi: guru mengurangi petunjuk seiring bukti, mengajarkan cara menilai diri, merujuk manusia/sumber profesional tepat waktu. Jangan ubah aset visual pada tahap blueprint.

## 13. Assessment & Real-World Evidence Framework

Enam tingkat: **1 Diajarkan · 2 Bisa dengan bantuan · 3 Bisa mandiri soal baru · 4 Ingat setelah jeda · 5 Diterapkan nyata dilaporkan besoknya · 6 Transfer konteks baru.** PLA kini 5 tingkat tanpa transfer eksplisit [Fakta]; tambah tingkat 6.
- Skip/tunda/tebak cepat/hint bocor/menonton/klik/XP/streak/bintang penyelesaian tidak menaikkan tingkat. Ujian gagal tidak menaikkan minggu/tahap. Soal ujian ≠ soal latihan. Coba ulang memakai varian baru; skor terbaik soal sama bukan bukti.
- Bukti hidup: baseline maks 3 indikator/jalur, praktik rencana-vs-terjadi, tren 7/30, tinjauan tersimpan, tujuan 30 hari terukur. Aktivitas menit/sesi konteks saja.
- Rubrik jelaskan-kembali: makna, negasi, contoh sendiri; AI menilai hanya atas persetujuan, lokal fallback berlabel, ketidakpastian dikatakan.
- Anti-palsu regresi wajib: skip-bicara tanpa bintang, transkrip kosong tanpa skor, ujian gagal tanpa naik tahap, data rusak tanpa reset diam-diam.

## 14. Technical Architecture Integration

Integrasikan 05B tanpa mengulang implementasi: GitHub canonical; website/PWA satu origin; IndexedDB progres lokal setelah validator/schemaVersion/karantina/ekspor-impor dan migrasi reversibel; localStorage preferensi kecil; backup file milik pengguna plaintext berperingatan + terenkripsi passphrase opsional; server hanya proxy Guru AI fail-closed + rate-limit tanpa isi personal; Space prototipe.
- PWA: manifest/ikon/SW precache atomik berversi, navigasi network-first fallback shell, asset hash cache-first, `/api/*` network-only, update menunggu persetujuan setelah draft tersimpan, status online/tersimpan/backup jujur. Promosi instalasi hanya lulus Android nyata+mode pesawat+update progres lama+restore.
- Guru AI: minimisasi per tugas, persetujuan UI dapat dicabut, mode lokal selalu, anti-injection, validasi output, rate-limit bersama produksi teruji sebelum aktivasi; pemilik memasang env, kunci tidak di chat/frontend/repo.
- Performa/aksesibilitas/test: pecah monolit berdasarkan pengukuran, lazy media, test domain bukti/antrean/sesi/migrasi/storage, secret scan, viewport/font/keyboard/HP lemah, data lama/rusak, offline, rollback. Workflow branch→test→preview→audit→persetujuan→merge/deploy→verifikasi→HP nyata. Fondasi 1.4.0 dipertahankan kecuali bukti kuat.

## 15. Public Speaking Pilot Learning Journey

[Fakta] Layak bahan pilot, tidak layak pindah apa adanya. Ambil tangga+cast, buang mesin bukti. Pilot 3 mata kuliah awal dipadatkan, bukan 100/sales mobil.
1. **Hari 0 diagnosis+baseline:** grogi 0–10, situasi ditakuti, rekaman 60 detik “ceritakan harimu” pembanding tak dinilai.
2. **Sendiri (KOM101):** napas→bicara 1 menit→rekam→dengar sekali→satu fokus→ulangi. Gerbang rekaman ≥45 detik suara terdeteksi+refleksi 1 baris.
3. **Transaksi nyata (KOM102):** kalimat warung keras→simulasi Bu Laras/Raka bergantian→misi nyata beli barang/kuota→refleksi apa terjadi/grogi/berikutnya. Boleh tunda misi dan lanjut membaca, gerbang lulus menunggu misi+refleksi.
4. **Bertanya/telepon ringkas:** contoh→ucapkan→simulasi→misi kecil→refleksi.
5. **Ngobrol/tampil kecil:** perkenalan 20 detik, obrolan 5 menit, bicara 3 menit depan 1 orang terpercaya/video; penonton bertanya 3.
6. **Uji tertunda +3/+7 hari:** skenario baru + rekam ulang baseline berdampingan. Ini bukti mastery.
Aturan: jalur Pengetahuan/Bukti Bicara/XP kosmetik terpisah; bintang hanya bukti bicara; lewati=“belum ada bukti” tanpa hukuman; transkrip kosong tak dinilai; AI label “dari transkrip saja”; hari berat 1 konsep+ucapan 30 detik+refleksi; grogi sebelum/sesudah benar-benar tersimpan; pengulangan terjadwal nyata. Teknis: code-split/lazy media, ekspor/hapus, endpoint pola PLA, test 3 lubang P0. Pilot kandidat, bukan persetujuan implementasi dan bukan otomatis jalur fokus pertama pemilik [Menunggu].

## 16. Roadmap Implementasi Bertahap

| Tahap | Isi | Gerbang naik |
|---|---|---|
| 0 Persetujuan | Audit pemilik+ChatGPT blueprint ini, kunci keputusan §19 | Persetujuan eksplisit tertulis |
| 1 P0 Kepercayaan | Validator/skema/karantina/ekspor-impor/status simpan; perbaiki minggu gagal; minimisasi+persetujuan AI; krisis; test domain | Data rusak/lama/restore + anti-palsu lulus |
| 2 P1 Satu hari | 3 tab, satu praktik/antrean, draft/Back, mobile target/teks, jadwal shift | 4 viewport+font+keyboard+HP asli |
| 3 Data/PWA | Migrasi IndexedDB reversibel → manifest/SW/offline/update | Android nyata, pesawat, update, restore |
| 4 P2 Perubahan terlihat | Baseline/tren/tinjauan/tujuan terukur | Catat <1 menit, tren dari data aktual |
| 5 Pilot dalam | Satu jalur (kandidat PS) sampai transfer | Bukti tingkat 6 + uji tertunda + HP asli |
| 6 Ekosistem | Deep-link tugas + laporan manual akademi lain | Tugas selesai dilaporkan <1 menit |
| 7 Perluasan | Satu fakultas/jalur per rilis | Pilot lulus; label sesuai isi |

Jangan kerjakan sekaligus; jangan perluas fakultas sebelum pilot membuktikan standar.

## 17. Acceptance Criteria untuk Setiap Tahap

- **0:** keputusan §19 dijawab/ditunda eksplisit; tidak ada implementasi sebelum itu.
- **1:** fixture 1.4.0/rusak/sebagian/quota/restore bersih lulus; ujian gagal tidak naik; konteks AI minimum+persetujuan; secret scan bersih.
- **2:** MULAI terlihat 320×640; sentuh ≥48/utama ≥56; teks/input ≥16; font 130/200%; keyboard aman; refresh resume; satu praktik/antrean.
- **3:** pasang/buka ikon/pesawat/update lama→baru tanpa putih/reset; backup restore browser bersih; status jujur.
- **4:** baseline/tren hanya data aktual; contoh ilustratif tidak tampil sebagai data; tinjauan tersimpan.
- **5:** gerbang bicara/misi/refleksi/tertunda/transfer; skip tanpa bintang; transkrip kosong tanpa skor; soal ujian baru; grogi terisi.
- **6:** tautan spesifik kanonis, alasan/menit/bukti, laporan manual, tanpa XP impor.
- **7:** materi sitasi terverifikasi, soal diaudit, pemula HP lemah lulus, pemilik menyetujui sebelum label naik.

## 18. Risiko, Dependensi, dan Hal Belum Diputuskan

Risiko: judul besar isi tipis, personalisasi template, praktik ganda, AI luar batas/biaya, data hilang, dependensi AI, drift Space/repo/website/domain, lag HP lemah, rekaman privasi, klaim kesehatan/agama/keuangan. Dependensi: persetujuan blueprint → data aman → PWA; bukti jujur → pilot; deep-link repo pendukung → ekosistem; env+rate-limit produksi → aktivasi AI. Asumsi belum terbukti: 3 tab lebih jelas, satu tindakan lebih dipakai, catat <1 menit sanggup, TTS Indonesia layak, pengguna mau pindah akademi lalu lapor, IndexedDB/PWA terasa andal, live=repo, performa Realme C35.

## 19. Daftar Keputusan Membutuhkan Persetujuan Pemilik

1. Setujui blueprint master + navigasi 3 tab untuk implementasi bertahap?
2. Jalur fokus/pilot pertama: Public Speaking atau jalur kebutuhan lain?
3. Baseline/indikator maks 3 dan frekuensi tinjauan?
4. Domain kanonis PLA + Inggris/Public Speaking/Psikologi setelah cek progres HP per alias?
5. Aktivasi Guru AI setelah minimisasi/persetujuan/env/uji rate-limit, atau tunda?
6. Backup plaintext, terenkripsi, atau keduanya?
7. Urutan data→IndexedDB→PWA disetujui?
8. Tanda lulus mandiri 2 minggu resmi?
9. Rekaman pilot disimpan lokal berapa lama dan kapan dihapus?
10. Label fakultas turun fondasi sampai isi membuktikan?

**Berhenti.** Implementasi menunggu audit pemilik+ChatGPT dan persetujuan eksplisit.

## 20. Refinement 06A — Design System Siap Prototype

[Rekomendasi] Pertahankan gambar/tema yang disukai pemilik; token berikut spesifikasi prototype, bukan redesign produksi dan bukan keputusan final visual.

### 20.1 Identitas dan token
- Karakter visual: sekolah kehidupan hangat, tenang, tidak kekanak-kanakan, tidak korporat dingin. Ilustrasi guru flat konsisten, latar sederhana, wajah tidak tertutup properti/teks.
- Warna dasar terang: latar `#FFF8EC`, permukaan `#FFFFFF`, teks `#24312B`, teks sekunder `#5C6B62`, garis `#E4DCCB`. Aksen utama hijau daun `#2F7D5B`, aksen hangat `#E8A33D`, informasi `#356B9A`, bahaya `#B42318`, sukses `#287A4B`. Mode gelap setara kontras, bukan inversi asal. Warna tidak pernah satu-satunya penanda status; selalu label teks/ikon.
- Tipografi: font sistem Android agar ringan; judul 24/30 semibold, subjudul 18/24 semibold, isi/input 16/24, label 14/20, keterangan minimum 13/18. Tidak ada teks fungsional 10–12px. Skala font sistem 130%/200% tidak memotong tombol.
- Ruang 4/8/12/16/24/32; radius kartu 16, tombol 14, chip 999; bayangan sangat ringan; satu kolom maks 560px di desktop.
- Ikon garis konsisten 24px dalam target 48px, selalu label teks untuk Hari Ini/Perjalanan/Bukti/Tanya Guru/Pengaturan/Data. Emoji bukan ikon fungsi.
- Referensi visual prototype: kartu keputusan tunggal ala aplikasi belajar mobile, peta perjalanan vertikal bawah-ke-atas, lembar bawah untuk kondisi/refleksi, guru kecil di samping gelembung teks. Referensi perilaku, bukan menyalin merek/aset aplikasi lain.

### 20.2 Komponen dan state
| Komponen | Spesifikasi | State wajib |
|---|---|---|
| Tombol utama | Tinggi ≥56px, lebar penuh zona ibu jari, label kata kerja+langkah | normal, ditekan, loading tanpa geser, nonaktif beralasan |
| Tombol sekunder/ghost | ≥48px, label jelas | fokus terlihat, tidak bersaing dengan utama |
| Chip kondisi | ≥48px, maks 4 terlihat, pilihan teks | terpilih label+centang, bukan warna saja |
| Kartu tindakan | Judul ≤2 baris, alasan ≤2, menit sesi/praktik terpisah | kosong, selesai, hari berat |
| Langkah sesi | Judul, posisi, satu tugas, draft tersimpan | loading, error simpan, offline, resume |
| Pilihan jawaban | ≥56px, label Pilih 1/Pilih semua yang benar + hitungan | terpilih, benar/salah berpenjelasan, terkunci setelah nilai |
| Input teks/angka | ≥16px, label tetap, bantuan contoh | keyboard tidak menutup tombol, error dekat field |
| Guru | Avatar ≤72px, nama+peran, gelembung maks 3–4 baris awal | AI/lokal, berpikir, gagal→fallback, berhenti suara |
| Audio/video | Ketuk-dulu, durasi, transkrip, kecepatan | belum dimuat, memutar, jeda, gagal, offline |
| Bukti/tren | Angka+definisi+periode, grafik berlabel teks | kosong memberi langkah pertama, data kurang jujur |
| Dialog/lembar bawah | Judul, satu keputusan, batal jelas | Back menutup, fokus kembali |
| Toast/status | Singkat, tidak menutup tombol | tersimpan, offline, backup perlu, gagal+jalan keluar |

Micro-interaction: umpan balik sentuh <100ms, transisi 150–220ms, perayaan hanya bukti nyata, tanpa animasi berulang/berat, hormati reduced-motion. Loading memakai skeleton ukuran tetap; empty state menjelaskan sebab+langkah; error bahasa manusia+retry+data tidak hilang.

### 20.3 Layar dan alur satu tangan
- **Buka→praktik:** ikon PWA → Hari Ini langsung (tanpa splash lama) → cek kondisi 1 ketuk → satu tindakan+alasan → MULAI → konsep → cek → praktik jika-maka → laporan → refleksi → bukti/ulangan. Setiap layar satu tombol utama di bawah, Back internal, draft pulih.
- **Hari Ini:** kepala ringkas + Tanya Guru/Pengaturan berlabel; kondisi; kartu tindakan; praktik/ulangan relevan; satu kalimat bukti. Pada 320×640 MULAI terlihat tanpa gulir.
- **Perjalanan:** peta vertikal jalur fokus, status kata, prasyarat, fondasi jujur; akademi pendukung sebagai tugas kontekstual.
- **Belajar/sesi:** layar penuh, guru tidak menutup soal, opsional berlabel tambahan menit, keluar tanpa hukuman.
- **Bukti:** baseline/tren/praktik/tingkat/ulangan; bukan dinding statistik.
- **Profil/Pengaturan/Data:** jadwal/target/suara/privasi/persetujuan AI/ekspor-impor-hapus/versi; tindakan berbahaya terpisah.
- Keyboard: field+label+error+tombol terlihat, halaman menggulir terkendali, tab bar tidak menimpa tombol.

## 21. Refinement 06A — Guru AI, Suara, Multimedia

Detail TTS: `PLA_TTS_MULTIMEDIA_RESEARCH.md`. Ringkas keputusan rancangan:
- Default suara perangkat lokal + teks; cloud TTS hanya setelah uji sampel buta dan persetujuan pemilik. Saka tenang berjeda, Bu Laras artikulasi contoh, Bibo cerah penyemangat, Qori instruksi Indonesia + model Inggris terpisah.
- Guru AI state machine: diagnosis → ajar satu konsep → contoh → tanya → tunggu → petunjuk bertingkat tanpa bocor → koreksi miskonsepsi → latihan mandiri → praktik → ringkasan bukti. Bantuan memudar seiring bukti; kepribadian/bidang konsisten; konteks minimum per tugas; persetujuan dapat dicabut; fallback lokal berlabel; krisis dirujuk manusia.
- Video/subtitle/transkrip/audio/diagram/demo/offline mengikuti standar §11 + dokumen TTS. Menonton/mendengar bukan bukti.

## 22. Refinement 06A — Bukti Public Speaking dan Teknis

- Bukti bicara hanya dari rekaman suara terdeteksi + refleksi, misi nyata + refleksi, uji tertunda skenario baru, transfer. Transkrip kosong, skip, pilihan ganda, menonton, XP/bintang penyelesaian = bukan bukti bicara.
- Pemulihan: schemaVersion, validator, karantina data rusak, migrasi reversibel, ekspor-impor, backup milik pengguna, status simpan jujur.
- PWA setelah data aman: manifest/ikon/SW berversi, update setelah draft tersimpan+persetujuan, offline shell/teks/audio terpilih, status koneksi jujur.
- Aksesibilitas/performa: target §8/§20, lazy media, HP rendah/Realme C35, koneksi lambat, font besar, TalkBack, keyboard, reduced-motion.

## 23. Refinement 06A — Rencana Eksekusi Paralel Aman

| Gelombang | Paralel aman | Dependensi/gerbang |
|---|---|---|
| A Keamanan/data | Validator/skema/karantina/ekspor-impor; minimisasi+persetujuan AI; test anti-palsu | Selesai sebelum PWA/aktivasi AI |
| B Prototype UI | Token/komponen 3 tab/sesi/bukti di preview; uji viewport/font/keyboard | Tidak mengubah data; persetujuan visual pemilik |
| C Kualitas belajar | Standar materi/soal, pilot Public Speaking naskah+gerbang bukti | Bukti jujur dari A |
| D Audio/multimedia | Uji sampel TTS, audit video/transkrip, cache audio tetap | Persetujuan biaya/privasi sebelum cloud |
| E Pilot lengkap | Satu perjalanan sampai transfer di HP asli | A+B+C, D seperlunya |
| F PWA/uji menyeluruh | IndexedDB→PWA/offline/update/restore, regresi | Data aman A; Android nyata |

Target versi layak pakai tercepat: A+B+C minimum untuk satu hari dan satu pilot, bukan menunggu semua fakultas. Keamanan tidak dikorbankan demi paralelisme.

**Berhenti 06A:** rekomendasi di atas belum keputusan pemilik. Implementasi menunggu persetujuan eksplisit.
