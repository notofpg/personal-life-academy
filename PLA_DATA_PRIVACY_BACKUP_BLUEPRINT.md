# PLA — Data, Privacy & Backup Blueprint (PROMPT 05B)

## 1. Kondisi aktual [Fakta]

- Satu kunci localStorage `personal-life-academy-v1`, satu JSON berisi profile, companion days, lesson progress/evidence/reflection/obstacle, focus, module progress, reports (`src/api.ts`).
- Tidak ada IndexedDB, `schemaVersion`, validator runtime, migrasi, checksum, karantina data rusak, impor/restore, enkripsi backup, status simpan, atau peringatan quota/persistensi.
- `load()` menelan parse error dan mengembalikan store kosong; data rusak dapat tertimpa simpan berikutnya. `save()` tidak menangani quota/private mode. Ini risiko kehilangan progres tertinggi.
- Ekspor JSON plaintext ada; hapus semua data ada. Ekspor belum dapat dipulihkan di aplikasi dan tidak memperingatkan isi personal.
- Progres terikat origin: domain alias, browser, profil browser, uninstall/clear site data, atau ganti HP berarti data tidak terbawa. Deploy/update kode sendiri tidak menghapus localStorage, tetapi perubahan bentuk data tanpa migrasi dapat membuatnya tidak terbaca.
- Konteks Guru AI saat ini dibangun dari fokus, jam tidur/bangun, menit sesi, hambatan + teks bebas hambatan, tujuan 30 hari, penanda kebiasaan pribadi netral, kondisi hari ini, rencana jika–maka, hambatan tercatat, dan jawaban/pertanyaan pengguna (`src/plan.ts:168`, `src/lesson.tsx`). Server membatasi panjang dan memvalidasi, tetapi UI belum meminta persetujuan konteks per tugas.

## 2. Keputusan arsitektur data [Rekomendasi]

IndexedDB layak menjadi penyimpanan utama progres karena transaksi, record per domain, migrasi versi, dan kapasitas lebih baik daripada satu JSON localStorage. localStorage hanya preferensi kecil, penanda migrasi, dan mungkin salinan pemulihan terakhir yang sangat terbatas. Migrasi harus bertahap dan reversibel:

1. Tambah schemaVersion + validator + ekspor/impor untuk format sekarang.
2. Baca localStorage lama, validasi, salin ke IndexedDB, verifikasi hitungan/checksum, baru tandai migrasi selesai; jangan hapus sumber lama sampai beberapa rilis terbukti dan backup dibuat.
3. Simpan per domain: profile, days, lessons/evidence, focus, module, settings, backupMeta. Setiap tulis transaksional dengan status tersimpan/gagal terlihat.
4. Data tidak valid dikarantina sebagai salinan mentah lokal dan UI menawarkan ekspor/restore/reset terpisah; tidak diam-diam menjadi kosong.

## 3. Klasifikasi data

| Kelas | Contoh | Tujuan |
|---|---|---|
| Lokal saja | profil lengkap, refleksi, hambatan bebas, riwayat hari, bukti, backup | IndexedDB HP pengguna |
| Server tanpa isi personal | penghitung rate limit hash IP, status configured/protected | Upstash/Vercel |
| Guru AI atas persetujuan | jawaban yang dinilai atau pertanyaan, judul/konsep pelajaran, konteks minimum tugas | endpoint → Gemini |
| Tidak pernah | API key di frontend, backup ke GitHub, progres ke database server demi sinkronisasi | — |

Persetujuan AI: sebelum pemakaian pertama dan saat jenis konteks berubah, tampilkan ringkas apa yang dikirim, untuk tugas apa, pilihan “pakai Guru AI” / “tetap lokal”. Persetujuan dapat dicabut di Pengaturan. Teks bebas hambatan/tujuan/kebiasaan pribadi tidak dikirim kecuali benar-benar diperlukan tugas dan dipilih pengguna; default konteks dipersempit per tugas.

## 4. Backup dan pemulihan [Rancangan]

- Ekspor manual satu file berversi berisi metadata aplikasi/skema/tanggal/checksum dan payload. Pilihan plaintext dengan peringatan atau terenkripsi passphrase memakai WebCrypto AES-GCM + KDF kuat; passphrase tidak disimpan/dikirim dan lupa passphrase berarti backup tidak dapat dibuka.
- Impor: pilih file → validasi versi/checksum/dekripsi → pratinjau ringkas (tanggal, jumlah hari/pelajaran) → konfirmasi timpa/gabung yang aman → snapshot data sekarang → restore transaksional → verifikasi.
- Pengingat backup lembut berdasarkan waktu/perubahan penting, bukan streak/hukuman. Pengguna memilih lokasi file; PLA tidak mengunggah otomatis.
- Pemulihan ganti HP/uninstall hanya dari backup pengguna. Tanpa backup, data lokal yang terhapus tidak dapat dipulihkan—harus dikatakan sebelum instalasi PWA dipromosikan.

## 5. Kendali pengguna

Lihat lokasi data, ekspor, impor, hapus per domain/semua, cabut persetujuan AI, mode lokal selalu tersedia. Hapus data tidak menghapus backup file pengguna; jelaskan bedanya. Tidak ada akun, analytics personal, atau database server untuk progres.

Gerbang: fixture data 1.4.0, data rusak/sebagian, quota gagal, migrasi berulang, restore ke browser bersih, backup salah passphrase, dan update aplikasi dengan data lama semuanya lulus sebelum IndexedDB menjadi utama.
