# PLA — Redesign Roadmap

**Tanggal:** 30 Desember 2026 · **Finalisasi PROMPT 05A:** PLA personal satu pengguna (pemilik), bukan produk publik/monetisasi; tanpa kompleksitas multi-user/marketplace/langganan/komunitas. Fondasi 1.4.0 dipertahankan. Berhenti di rancangan; implementasi Design System/redesign menunggu audit + persetujuan pemilik dan ChatGPT. Urutan mengikuti dampak, bukan kemudahan. Jangan tambah pelajaran/fakultas sebelum P0–P1 terbukti.

## P0 — Kepercayaan & keselamatan

| # | Pekerjaan | Dependensi | Kriteria penerimaan |
|---|---|---|---|
| P0-1 | Keputusan pemilik: status publik 3 repo akademi, domain **kanonis** Inggris/Public Speaking (alias terverifikasi satu proyek Vercel 05A; progres localStorage terpisah per domain), nama repo Inggris | — | Satu domain kanonis per akademi tertulis dan ditautkan PLA; docs disamakan; progres pemilik tidak terbelah |
| P0-2 | Aktivasi Guru AI PLA produksi (env Vercel oleh pengguna) + uji perlindungan global nyata, atau tetap fail-closed jujur | P0-1 | Uji batas per-IP/global di produksi membuktikan Gemini tidak dipanggil saat batas tercapai |
| P0-3 | Minimisasi konteks AI per tugas + pemberitahuan privasi sebelum AI pertama; protokol krisis deterministik semua jalur AI ekosistem | P0-2 | Konteks terkirim terdaftar per tugas; teks krisis tampil tanpa model |
| P0-4 | Validator/migrasi/karantina data + impor/restore PLA; status simpan jelas | — | Data rusak tidak menghapus progres; restore terbukti |
| P0-5 | Hentikan false progress ekosistem yang dibaca PLA: grogi Public Speaking tercatat nyata, ujian soal baru Psikologi/Public Speaking, minggu fokus PLA tidak maju saat gagal | — | Bukti yang tampil = bukti yang terjadi, teruji skenario skip/salah |

## P1 — Satu hari yang sanggup dijalani (mobile-first)

| # | Pekerjaan | Dependensi | Kriteria penerimaan |
|---|---|---|---|
| P1-1 | Navigasi 3 tab Hari Ini/Perjalanan/Bukti; lebur Beranda+Hari Ini dan modul penundaan; satu praktik + satu antrean | Persetujuan blueprint | Dashboard satu keputusan, MULAI tanpa scroll 320×640 |
| P1-2 | Draft/resume sesi, Back benar, tahan refresh/jaringan buruk | P1-1 | Keluar di tengah → lanjut langkah sama, tanpa bukti palsu |
| P1-3 | Target sentuh ≥48px, utama ≥56px, teks/input ≥16px, zoom diizinkan, keyboard tidak menutup tombol, Tanya Guru + Pengaturan berlabel teks satu ketuk dari Hari Ini | P1-1 | Lulus 320×640/360×800/390×844/430×932 + font sistem 130% dan 200% tanpa teks terpotong/scroll horizontal |
| P1-4 | Jadwal shift/libur/perjalanan/persiapan masuk rekomendasi; target tidur belajar dari aktual | P1-1 | Rencana berubah nyata mengikuti pola jadwal |
| P1-5 | Test otomatis domain inti (bukti, antrean, sesi, simpan) sebagai gerbang rilis | — | Regresi P0/P1 tertangkap sebelum deploy |

## P2 — Perubahan terlihat & satu jalur dalam

| # | Pekerjaan | Dependensi | Kriteria penerimaan |
|---|---|---|---|
| P2-1 | Baseline jalur fokus, tujuan 30 hari terukur, tren 7/30 hari, tinjauan tersimpan | P1 | Pengguna melihat perubahan hidup, bukan hitungan bab |
| P2-2 | Praktik dinilai besoknya (rencana vs terjadi) | P2-1 | Laporan <1 menit, target menyesuaikan hambatan |
| P2-3 | Dalami satu jalur fokus: prasyarat, kasus gagal, latihan bertingkat, soal transfer, referensi terverifikasi | P1, P2-1 | Label "mendalam" terbukti isi + uji pemula HP lemah |
| P2-4 | Bank soal: varian ulangan, ambiguitas, pola posisi, rubrik negasi | P2-3 | Soal menguji paham, bukan hafal bunyi |
| P2-5 | Kontrak tugas ekosistem: tautan kontekstual + laporan manual; ekspor ringkasan atas izin | P0-5 | Tugas akademi lain selesai dan dilaporkan <1 menit |
| P2-6 | Perluasan bertahap fakultas lain satu per satu; PWA/offline; pengingat lembut | P2-3 terbukti dipakai | Fakultas baru hanya bila jalur sebelumnya lulus kriteria |

## Risiko & validasi

- Risiko terbesar: judul besar isi tipis, personalisasi template, beban praktik ganda, AI di luar batas, data lokal hilang, ketergantungan AI, drift Space/repo/website, lag HP lemah.
- Validasi tiap tahap: uji pemula HP lemah, empat viewport, font besar, mode AI mati, jaringan buruk, dan penilaian pengguna di HP asli. Desktop/preview bukan bukti.
- Kriteria naik tahap: tahap sebelumnya lulus kriteria penerimaan dan pengguna menyetujui; label fakultas/mendalam hanya bila isi membuktikan.
- Yang tidak dikerjakan: gabung repo/database, SSO paksa, liga/XP/streak sebagai bukti, Mandarin sebelum Inggris native bertingkat, multi-pengguna/marketplace/langganan/komunitas (keputusan final 05A), Flauncher sebagai bagian wajib ekosistem sebelum relevansi terbukti.

## Catatan keputusan final (PROMPT 05A)

- **Selesai diputuskan:** satu pengguna pemilik; bukan publik/monetisasi; data lokal default; AI konteks minimum atas persetujuan; fondasi 1.4.0 dipertahankan; Flauncher bukan wajib; bukti = kemampuan + penerapan nyata.
- **Menunggu pemilik + ChatGPT:** persetujuan implementasi navigasi 3 tab, sumber kebenaran Space vs website, aktivasi Guru AI produksi, jalur fokus pertama, baseline/tren, domain kanonis akademi, tanda lulus mandiri.
- **Tahap redesign berikutnya (setelah persetujuan):** P0 kepercayaan/keselamatan → P1 satu hari mobile-first → P2 perubahan terlihat + satu jalur dalam. Setiap tahap lulus kriteria penerimaan dan uji HP asli pemilik sebelum tahap berikutnya.
