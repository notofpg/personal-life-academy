# PLA — Technical Architecture (PROMPT 05B)

**Tanggal audit:** 30 Desember 2026 · **Basis kode:** repo `notofpg/personal-life-academy` `main` `c9a5bb5`; kode aplikasi terakhir `8bd4069` versi 1.4.0. **Status:** audit read-only + rancangan; tidak ada implementasi.

**Keputusan final:** PLA personal satu pengguna; website harian utama dan target PWA Android mobile-first; GitHub sumber kebenaran kode/dokumen/riwayat; Muse agen pengembang; ChatGPT arsitek/auditor; Muse Space bukan penggunaan harian/sumber progres; data lokal default; Guru AI konteks minimum atas persetujuan; fondasi 1.4.0 dipertahankan.

## 1. Kondisi aktual [Fakta]

- SPA Vite + React 19 + TypeScript + Tailwind 4; dependensi runtime React Query, Lucide, `tailwindcss-safe-area` (`package.json`). Build `materialize-images → tsc --noEmit → vite build`; tanpa script test/lint.
- Rute tidak memakai router/deep-link; navigasi state di `src/App.tsx`; sesi/fokus/modul lazy-loaded. Bundle lokal terakhir: index JS ±432 KB, lesson 84 KB, focus 76 KB, teacher 108 KB, CSS 32 KB (belum gzip); gambar WebP total ±100 KB.
- Website menyimpan satu JSON `localStorage` kunci `personal-life-academy-v1` (`src/api.ts:120-143`): reports, progress modul, companion, profile, lessons, focus. Tidak ada IndexedDB, schemaVersion, validator, migrasi, impor/restore, status simpan, atau draft sesi terpisah. Parse gagal diam-diam menjadi store kosong; kegagalan `setItem` tidak ditangani.
- Ekspor JSON dan hapus semua data ada (`src/api.ts:298-314`, UI Bukti). Ekspor tidak berformat versi/checksum/terenkripsi dan tidak dapat diimpor kembali oleh aplikasi.
- Belum PWA: tidak ada manifest, service worker, ikon instalasi, registrasi SW, prompt instalasi, status online/offline, atau cache aplikasi. `index.html` hanya viewport/theme-color/favicon SVG data-URI. `vercel.json` memberi CSP/HSTS-equivalent headers, `Cache-Control: no-cache` umum, immutable 1 tahun untuk `/assets/*` dan `/img/*`, rewrite SPA.
- Satu-satunya backend adalah `api/guru.js`: empat tugas tetap, validasi input/output, anti-injection, rate limit bersama Upstash per-IP/global, fail-closed. Laporan 1.3.1 membuktikan live `configured:false, protected:false` saat env kosong; status env hari ini tidak diperiksa ulang dalam audit dokumen ini dan tidak boleh diasumsikan berubah.
- Video YouTube nocookie + thumbnail `i.ytimg.com` memerlukan internet; materi/teks lokal dalam bundle; TTS memakai `speechSynthesis` perangkat dan ketersediaan suara Indonesia bergantung perangkat.
- `scripts/sync-from-space.mjs` menyalin 15 file UI/materi Space ke website dengan transformasi platform. Ini jalur divergensi nyata: Space database/server actions vs website localStorage/`api/guru.js`; progres tidak terbawa.

## 2. Arsitektur target [Rekomendasi]

```mermaid
flowchart LR
  GH[GitHub main: sumber kebenaran] --> CI[Build + test + secret scan]
  CI --> V[Vercel website/PWA]
  V --> SW[Service worker: shell + materi berversi]
  V --> IDB[(IndexedDB lokal: progres)]
  V --> LS[localStorage: preferensi kecil + penanda migrasi]
  V -->|hanya atas persetujuan, konteks minimum| API[/api/guru fail-closed/]
  IDB --> BK[Ekspor terenkripsi opsional milik pengguna]
  SP[Muse Space: prototipe/audit saja] -. tidak menulis progres .-> GH
```

Prinsip: satu aplikasi web, satu origin kanonis, data personal tidak masuk database server. Server hanya proxy tugas Guru AI dan penghitung rate limit tanpa isi personal. Materi adalah aset berversi; progres adalah data pengguna berversi—keduanya tidak dicampur dalam cache yang sama.

## 3. Batas tanggung jawab

| Komponen | Tanggung jawab | Bukan tanggung jawab |
|---|---|---|
| GitHub | kode, dokumen, riwayat, branch/PR, rollback | menyimpan progres/backup personal |
| Vercel | hosting statis + `api/guru.js`, header/cache | database progres, akun pengguna |
| PWA/IndexedDB | pengalaman harian, offline, progres lokal | sinkronisasi diam-diam |
| Muse | implementasi teruji di branch | keputusan produk pribadi |
| ChatGPT | arsitek/auditor independen | mengubah produksi tanpa persetujuan |
| Muse Space | prototipe/audit terpisah | sumber progres atau sumber kode final |

## 4. Workflow yang direkomendasikan

Perencanaan/blueprint disetujui → branch kecil → perubahan + test regresi → build/preview → audit ChatGPT/pemilik → persetujuan eksplisit → merge `main` → deploy → verifikasi versi/bundle/endpoint di produksi → uji HP asli. Sinkronisasi Space→website otomatis dilarang; bila prototipe Space dipakai, port manual per file dengan diff dan test, lalu GitHub menjadi satu-satunya hasil final.

Gerbang rilis minimum: typecheck/build, test domain (bukti, antrean, sesi, migrasi/storage), secret scan, viewport 320×640–430×932 + font 130/200%, cold start HP lemah, data lama dan data rusak, offline setelah kunjungan pertama, update dari versi sebelumnya tanpa kehilangan progres.

## 5. Risiko utama

1. Kehilangan progres karena satu JSON localStorage tanpa validator/migrasi/restore dan origin/domain berubah.
2. Mengklaim PWA sebelum manifest/SW/update/offline terbukti di Android nyata.
3. Aktivasi AI sebelum persetujuan konteks dan uji rate-limit produksi.
4. Divergensi Space/website dan alias domain memecah progres.
5. Monolit `App/lesson/focus` dan bundle awal membebani HP lemah; pecah hanya berdasarkan pengukuran, bukan refactor besar sekaligus.

Detail PWA: `PLA_PWA_OFFLINE_BLUEPRINT.md`. Detail data: `PLA_DATA_PRIVACY_BACKUP_BLUEPRINT.md`. Keputusan: `PLA_TECHNICAL_DECISION_LOG.md`.
