# PLA — PWA & Offline Blueprint (PROMPT 05B)

**Kesimpulan jujur:** PLA 1.4.0 **belum PWA**. Tidak ada manifest, service worker, ikon instalasi, atau cache offline di repo. Theme-color dan favicon saja tidak membuktikan instalasi Android.

## 1. Audit saat ini [Fakta]

| Aspek | Kondisi | Bukti |
|---|---|---|
| Manifest | Belum ada | tidak ada file/link manifest; `index.html` |
| Service worker | Belum ada | tidak ada registrasi/file SW |
| Cache | HTTP saja: HTML no-cache, assets/img immutable 1 tahun | `vercel.json` |
| Instalasi Android | Belum didukung terbukti | tanpa manifest+ikon+SW |
| Offline | Tidak dijamin; browser mungkin memakai HTTP cache, bukan kontrak aplikasi | tanpa SW |
| Update | Asset ber-hash aman; HTML no-cache membantu; tanpa strategi SW/version prompt | `vercel.json`, Vite |
| Data saat update | localStorage tidak disentuh deploy, tetapi tanpa migrasi/validator | `src/api.ts` |
| Status koneksi/storage | Tidak ditampilkan | tidak ada handler online/offline/quota |
| Video/TTS | YouTube internet; TTS perangkat | `src/lesson.tsx`, `src/teacher.tsx` |

Risiko halaman putih saat ini terutama bundle/JS gagal atau jaringan putus sebelum aset lengkap; belum ada fallback offline. Setelah SW ditambahkan, risiko berpindah ke cache lama menunjuk asset yang sudah hilang—harus dicegah dengan precache atomik berversi dan aktivasi terkendali.

## 2. Matriks kemampuan

| Kemampuan | Sekarang | Target setelah PWA terbukti |
|---|---|---|
| Buka aplikasi/materi teks lokal | Terbatas: perlu jaringan pertama, cache browser tidak dijamin | Penuh offline setelah kunjungan pertama |
| Sesi, cek lokal, bukti, antrean, refleksi | Terbatas oleh terbukanya aplikasi | Penuh offline |
| Read-aloud | Terbatas suara perangkat | Terbatas offline, label jujur |
| Video YouTube/thumbnail | Internet | Internet; offline tampil kartu teks + lewati tanpa bukti palsu |
| Guru AI | Internet + env/rate-limit; kini fail-closed | Internet; offline fallback lokal berlabel |
| Ekspor/impor backup | Ekspor ada, impor belum | Penuh offline |
| Instalasi Android | Belum | Setelah manifest/ikon/SW/HTTPS lulus uji perangkat |
| Pengingat/notifikasi | Belum | Belum sampai kebutuhan dan izin jelas |

## 3. Rancangan implementasi [Rekomendasi, belum dikerjakan]

1. Manifest: nama/short_name PLA, `id` dan `start_url` origin kanonis, `scope:/`, display standalone, bahasa `id`, theme/background konsisten, ikon 192/512 termasuk maskable dari maskot resmi. Jangan ganti ikon/aset tanpa persetujuan visual.
2. Service worker ditulis eksplisit atau plugin teruji; hindari dependensi baru bila SW kecil cukup. Precache shell, CSS/JS ber-hash, materi inti, avatar/hero yang benar-benar dipakai. Cache name memuat versi build; install gagal = versi lama tetap jalan.
3. Strategi: navigasi network-first dengan fallback shell cache; asset ber-hash cache-first immutable; gambar stale-while-revalidate terbatas; `/api/*` network-only/no-store, tidak pernah cache respons AI; YouTube tidak di-cache.
4. Update: SW baru menunggu; UI memberi tahu “versi baru siap” dan tombol muat ulang setelah sesi/draft tersimpan. Jangan `skipWaiting` paksa di tengah sesi. Hapus cache lama hanya setelah aktivasi sukses; progres IndexedDB/localStorage tidak disentuh cache cleanup.
5. Status jujur: indikator kecil online/offline, “tersimpan di HP ini”, waktu backup terakhir, dan peringatan bila storage tidak persisten/quota hampir penuh. Minta `navigator.storage.persist()` hanya setelah penjelasan, tanpa janji browser mengabulkan.
6. Instalasi: tampilkan petunjuk Android hanya bila `beforeinstallprompt` tersedia atau langkah manual terverifikasi; jangan tampilkan tombol pasang palsu.

## 4. Gerbang pengujian wajib

- Chrome Android nyata: kunjungan pertama, pasang, buka dari ikon, mode pesawat, tutup/buka lagi.
- Update versi lama→baru dengan progres lama, draft sesi, dan cache lama; tidak putih, tidak reset.
- Putus jaringan di tengah sesi/video/AI; fallback dan bukti tetap jujur.
- Storage dibersihkan/uninstall: aplikasi menjelaskan data lokal hilang dan menawarkan restore backup, tidak berpura-pura sinkron.
- HP lemah/koneksi lambat: cold start, ukuran precache, baterai/data; viewport dan font besar blueprint UX.
- Satu origin kanonis sebelum instalasi dipromosikan; alias lain diarahkan setelah keputusan pemilik dan migrasi progres.

Urutan: perlindungan data/migrasi dulu, lalu manifest/SW shell, offline sesi, update terkendali, baru promosi instalasi. PWA tidak boleh mendahului backup/restore.
