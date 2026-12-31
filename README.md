# Personal Life Academy

Pendamping perubahan pribadi — sekolah kehidupan untuk satu murid:
cek kondisi hari ini, satu langkah terkecil, ajaran pendek dari guru
pendamping (Saka, Bibo, Qori), praktik nyata, refleksi, rencana
jika–maka, ulangan berjeda, dan bukti perubahan berjenjang tanpa
progres palsu (tanpa XP, tanpa streak yang menghukum).

**Versi 1.9.4** (label versi juga tampil di tab Bukti dalam aplikasi).
Live di https://personal-life-academy.vercel.app

Versi 1.9.4: sinkron dari Space hasil laporan pengguna di HP (instruksi TTS tidak lagi ikut terbaca — yang dikirim ke model hanya teks materi; pilihan suara AI enam karakter yang benar-benar bekerja); Space, repo, dan website satu versi.

Versi 1.9.3: sinkron dari Space hasil masukan pengguna di HP (tabrakan warna teks diperbaiki, alur satu jalan berurutan Bab 1 sampai akhir tanpa lompat, onboarding bisa memilih lebih dari satu masalah/hambatan dan dipakai untuk personalisasi); Space, repo, dan website satu versi.

Versi 1.9.2: sinkron dari Space hasil audit pemula di HP lemah atas 1.9.1 (tampilan, alur pelajaran, tata letak, dan suara dirapikan); Space, repo, dan website satu versi.

Versi 1.9.1: tombol MULAI SEKARANG tidak lagi terlihat mati (warna jalur tidur indigo, energi opsional), status suara satu baris jujur (detail di lipatan), tombol lanjut menyebut tujuan berikutnya.

Versi 1.9.0: suara guru AI (Gemini TTS) lewat endpoint server
`api/suara.js` membacakan teks materi (Saka/Bibo/Qori bersuara
berbeda); key hanya di environment server `GEMINI_API_KEY_1`, tidak
pernah di frontend/repo. Rekaman di-cache di penyimpanan bersama
server (30 hari) dan IndexedDB perangkat, jadi dengar ulang tidak
membakar kuota. Baris personal (nama, kondisi, hambatan, tujuan)
tidak pernah dikirim ke TTS — selalu suara perangkat. Bila key belum
terpasang, kuota habis, atau batas tercapai, suara perangkat
otomatis jadi cadangan dengan label jujur menyebut alasannya.
Endpoint fail-closed seperti Guru AI: tanpa `GEMINI_API_KEY_1` dan
penyimpanan pembatas Upstash, Gemini tidak dipanggil.

Versi 1.8.0: tata letak dirapikan total mengikuti pola aplikasi
belajar/pendamping mobile-first yang terbukti (satu tombol utama pendek
per layar, satu indikator progres, navigasi bawah hilang saat sesi).
Beranda kini berpusat pada inti PLA: satu kebiasaan buruk yang sedang
diubah (lama dicoret → baru), langkah kecil hari ini, praktik nyata,
refleksi, dan bukti — tanpa malu, tanpa hukuman, bukan katalog
pelajaran. Batang Tanya Guru/Mode baca jadi footer tetap yang tidak
menutupi teks; teks penjelasan berulang dibuang dari semua layar.

Versi 1.7.0: tampilan menjadi satu alur yang jelas — Beranda satu
kartu alur hari ini 4 langkah berurutan (cek kondisi → belajar satu
pelajaran/ulangan → praktik nyata → ulangan besok) dengan satu tombol
utama, dan sesi pelajaran diberi rel 4 fase (Pahami → Latihan →
Praktik → Selesai). Peta 0→100 yang sama di Beranda/Akademi/Bukti
(0 Fondasi, 40 Terampil, 70 Mandiri, 100 Menerapkan); persen per jalur
dihitung dari tingkat bukti pelajaran fondasinya, jadi naik hanya dari
cek, penjelasan, ulangan berjeda, dan praktik nyata — bukan klik.
Suara guru memilih suara Indonesia paling manusiawi yang terpasang di
perangkat (natural/neural/Microsoft/Apple/Samsung didahulukan; suara
Google hanya dipakai bila satu-satunya pilihan, dengan label jujur),
bisa diganti pengguna dan diingat di perangkat, dengan jeda napas
antarfrasa dan nada khas per guru. Tanpa langganan berbayar; suara
akhir tetap bergantung suara yang terpasang di HP pengguna.

Versi 1.6.0: Beranda menampilkan peta "Menata hidup dari awal"
sesuai urutan fondasi dari profil pengguna, dengan satu langkah
terkecil hari ini tetap tunggal dan jelas. Materi uang diganti
menjadi latihan rem anti-penipuan Berhenti–Periksa–Tanya (tekanan
waktu, OTP/PIN/CVV, tautan/APK palsu, setor-dulu untuk
hadiah/kerja/investasi, jalur resmi yang dicari sendiri, tanya orang
tepercaya, dan langkah pertama bila sudah terlanjur), lengkap dengan
kartu aman personal sebagai praktik. Onboarding mengenal hambatan
"takut tertipu / kurang paham uang & HP" dan rencana menaikkan jalur
Uang tepat setelah fokus. Hitungan jumlah pelajaran/fakultas dibuang
dari Beranda.

Versi 1.5.0: tampilan HP lebih ringkas dengan target sentuh minimum
44px dan teks input 16px, layar Tujuan dan materi lebih bertahap,
mode baca mengingat langkah asal dan bisa kembali ke sana, Tanya
Guru menjadi percakapan tutor berlanjut (petunjuk dulu, tidak
membocorkan jawaban soal), dan tab Bukti kosong memberi langkah
pertama yang jelas.

Versi 1.4.0 (PROMPT 04): durasi sesi jujur — alur dipilih dari
anggaran waktu dan kondisi hari ini (ringkas 5 langkah ±4–5 menit
untuk hari berat/anggaran 5, standar 8 langkah ±9–10, standar-plus
±12–13, lengkap ±17–18, ulangan ±3–4), langkah opsional berlabel
tambahan menit di luar janji sesi, dan praktik nyata dilabeli
terpisah dari sesi aplikasi. Langkah yang dilewati tidak memberi
bukti pemahaman.

## Versi web mandiri ini

Repo ini adalah versi web mandiri dari Space Personal Life Academy,
dibangun dari sumber yang sama:

- Materi, kurikulum, sesi Guru, jalur fokus 4 minggu, dan UI disalin
  apa adanya dari sumber Space lewat `npm run sync`
  (`scripts/sync-from-space.mjs`). Gambar yang sama disimpan sebagai
  teks base64 di `assets-src/*.webp.b64` dan ditulis kembali menjadi
  `public/img/*.webp` oleh `scripts/materialize-images.mjs` sebelum
  dev/build (hasilnya tidak di-commit).
- Tidak ada akun. Profil, bukti pelajaran, praktik, dan cek kondisi
  tersimpan di `localStorage` browser pengguna sendiri. Ekspor JSON
  dan hapus semua data tersedia di tab Bukti.
- Guru AI berjalan lewat endpoint server `api/guru.js` dan suara AI
  guru lewat `api/suara.js` (Vercel Function). Pemilik memasang
  `GEMINI_API_KEY_1` dan penyimpanan
  pembatas bersama `UPSTASH_REDIS_REST_URL` +
  `UPSTASH_REDIS_REST_TOKEN` di Environment Variables Vercel; key dan
  token tidak pernah masuk kode, repo, atau browser. Endpoint
  membatasi permintaan per IP dan secara global lewat penyimpanan
  bersama itu, dan FAIL-CLOSED: bila kunci atau penyimpanan pembatas
  belum dipasang/gagal, Gemini tidak dipanggil sama sekali. Penilaian
  "jelaskan kembali", tanya guru, dan tanggapan hambatan lalu memakai
  rubrik/jawaban lokal dari materi pelajaran, berlabel jujur di layar
  dengan alasan sebenarnya — bukan pura-pura AI.
- Tidak ada API key, token, atau data pribadi siapa pun di repo ini.

## Menjalankan

```bash
npm install
npm run dev      # pengembangan
npm run build    # gambar + tsc --noEmit + vite build -> dist/
```

Deploy: Vercel (framework Vite, lihat `vercel.json`).

## Batas jujur

- Materi fondasi 8 fakultas (44 pelajaran penuh) + satu jalur fokus
  4 minggu; tahap lanjutan yang belum bermateri ditandai apa adanya
  di dalam aplikasi, tidak dipalsukan.
- Bukan diagnosis medis/psikologis, bukan nasihat keuangan pribadi,
  bukan fatwa. Batas aman itu ditulis di dalam aplikasi.
- Data hanya ada di browser yang dipakai; ganti browser/HP berarti
  mulai dari profil baru kecuali mengekspor dan menyimpan JSON-nya.
