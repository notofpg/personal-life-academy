# PLA — Rencana Implementasi P0: Keamanan & Keselamatan Data

Status: rencana saja. Dokumen ini tidak mengubah kode, storage, format data, API, environment, domain, atau deployment. Implementasi dimulai hanya setelah pemilik menyetujui PR blueprint dan rencana ini.

Dasar: blueprint PROMPT 05/05A/05B/06/06A di branch `docs/pla-prompt-06-master-blueprint` (disetujui ChatGPT sebagai dasar implementasi menurut pemilik), kode website PLA 1.4.0 di `main` commit `8bd4069`, dokumen di `main` sampai `22f4f9c`.

## 1. Verifikasi branch blueprint

- `main` head: `22f4f9c307195e150a3f846b1bae750242e1b76d`.
- Branch `docs/pla-prompt-06-master-blueprint` head sebelum dokumen ini: `1b8f0e77d299a6b1c659c11aee6468ebcc11e480`, tepat 2 commit di depan `main` (`217e06f` PROMPT 06, `1b8f0e7` PROMPT 06A), tanpa divergensi dari `main`.
- Perbandingan pohon root branch vs `main`: hanya 3 berkas baru — `PLA_MASTER_PRODUCT_LEARNING_BLUEPRINT.md`, `PLA_MASTER_BLUEPRINT_DECISION_MATRIX.md`, `PLA_TTS_MULTIMEDIA_RESEARCH.md`. Semua berkas lain, termasuk pohon `src/`, `api/`, `package.json`, `vercel.json`, identik SHA-nya dengan `main`.
- Secret scan 3 dokumen: bersih. Satu-satunya kecocokan pola adalah kata "secret scan" dan "token" design system; tidak ada kunci, token kredensial, atau password.
- Konflik: tidak ada yang terindikasi; branch berbasis langsung pada head `main` saat ini. Status mergeable final dibuktikan GitHub pada PR.

## 2. Temuan aktual P0 (bukti file/baris, kode 1.4.0)

### 2.1 Satu kunci, satu JSON, tanpa versi skema

- `src/api.ts:120` — satu-satunya kunci: `personal-life-academy-v1`. Pencarian `localStorage`/`sessionStorage`/`indexedDB` di `App.tsx`, `api.ts`, `evidence.ts`, `focus.tsx`, `lesson.tsx`, `main.tsx`, `module.tsx`, `plan.ts`, `session.ts`, `teacher.tsx`, `ui.tsx`: hanya `api.ts` yang menyentuh storage.
- `src/api.ts:111-118` — `Store` berisi `reports`, `progress` (modul penundaan), `companion` (hari/kondisi/praktik/refleksi), `profile`, `lessons` (bukti/ulangan), `focus`. Tidak ada `schemaVersion`, checksum, atau metadata migrasi.
- Akibat: perubahan bentuk data di rilis berikutnya tidak punya penanda versi untuk migrasi; data lama bisa terbaca sebagian atau salah tafsir diam-diam.

### 2.2 Baca: JSON rusak menjadi kosong, lalu dapat tertimpa

- `src/api.ts:130-139` — `load()`: `JSON.parse` gagal atau `getItem` melempar → `catch` mengembalikan store kosong tanpa peringatan, tanpa karantina salinan mentah.
- `src/api.ts:134-135` — hasil parse hanya di-cast `as Partial<Store>` lalu disebar di atas `EMPTY`; tidak ada validator runtime. Bentuk salah (mis. `lessons` bukan objek, `reports` array, field bertipe lain) lolos ke UI dan dapat menimbulkan error atau perilaku aneh di hilir.
- Risiko tertinggi: data rusak → aplikasi tampil seperti pengguna baru → simpan berikutnya (`save*` di `src/api.ts:217-250`, masing-masing `load()` lalu timpa satu domain lalu `save(store)`) menimpa JSON rusak itu permanen. Tidak ada jalan pulih sesudahnya.

### 2.3 Tulis: kegagalan tidak ditangani di lapisan storage

- `src/api.ts:141-143` — `save()` memanggil `localStorage.setItem` tanpa try/catch. Quota penuh, mode privat, atau storage diblokir melempar `QuotaExceededError`/SecurityError ke pemanggil.
- Sisi UI sebagian menangkap: mutasi di `src/App.tsx:185-228` punya `onError` yang menampilkan notice dan mempertahankan state lokal di layar. Tetapi notice menyebut "gagal disimpan ke server" padahal penyimpanan lokal — menyesatkan, dan tidak ada status simpan persisten, antrean coba lagi, atau peringatan bahwa menutup tab menghilangkan perubahan.
- Setiap simpan menulis ulang seluruh JSON (semua domain), jadi satu kegagalan quota menggagalkan semua domain sekaligus, dan ukuran tumbuh tanpa batas seiring riwayat hari/bukti.

### 2.4 Ekspor ada, impor/restore tidak ada

- `src/api.ts:298-309` — `exportData()` mengembalikan plaintext JSON: `exportedAt`, `missions`, `progress`, `companion`, `profile`, `lessons`, `focus`. Tanpa versi skema, checksum, atau enkripsi.
- `src/App.tsx:229-242` — unduh sebagai `personal-life-academy-data.json`; `src/App.tsx:1574` tombol "Ekspor data (JSON)".
- Tidak ada impor/restore di mana pun: berkas ekspor saat ini tidak bisa dimasukkan kembali. Ekspor juga membaca lewat `load()`, jadi bila data rusak, yang diekspor adalah store kosong — backup ikut kosong tanpa peringatan.
- `src/api.ts:311-314` — `deleteAllData` menghapus kunci; konfirmasi UI ada (`src/App.tsx:243-259`, dialog di sekitar baris 459). Hapus tidak menyentuh berkas ekspor pengguna — benar, tetapi perlu dijelaskan di UI.

### 2.5 Terikat origin, tanpa pemulihan

- localStorage terikat origin: ganti domain/alias, browser, profil browser, clear site data, uninstall PWA, atau ganti HP berarti progres tidak terbawa. Tanpa backup yang bisa diimpor, kehilangan itu permanen.
- Deploy/update kode sendiri tidak menghapus localStorage; risikonya adalah perubahan bentuk data tanpa migrasi (2.1) dan cache lama (di luar cakupan P0 data, dibahas blueprint PWA).
- Progres Space dan website terpisah (database Space vs localStorage website); P0 tidak menyatukannya.

### 2.6 Fondasi pengujian belum ada

- `package.json` (versi 1.4.0): script hanya `build`, `dev`, `preview`, `sync`, `typecheck`. Tidak ada test runner, tidak ada fixture data lama. Setiap perubahan storage saat ini tidak punya jaring pengaman otomatis.

## 3. Prinsip perbaikan

1. Data lama tidak pernah dihapus atau ditimpa sebelum salinan terverifikasi ada.
2. Kegagalan harus terlihat dan jujur; tidak ada lagi kosong diam-diam.
3. Bertahap dan reversibel: setiap tahap bisa dirilis dan di-rollback sendiri.
4. Tetap lokal: tidak ada database server, akun, atau sinkronisasi diam-diam demi kemudahan.
5. Tanpa dependency baru kecuali terbukti perlu dan disetujui pemilik.

## 4. Urutan perbaikan paling aman

### Tahap P0-0 — Jaring pengaman sebelum menyentuh storage

- Tambah test runner ringan dan fixture: data 1.4.0 valid, data sebagian (field hilang), JSON rusak, bentuk salah tipe, store sangat besar.
- Test unit untuk `load`/`save`/`exportData` apa adanya sebagai baseline perilaku.
- Gerbang: baseline hijau; tidak ada perubahan perilaku pengguna.

### Tahap P0-1 — Berhenti menghilangkan data (tanpa ganti format)

- `load()` membedakan tiga keadaan: kosong sah, valid, rusak/tidak valid.
- Data rusak: simpan salinan mentah ke kunci karantina terpisah (mis. `personal-life-academy-v1-corrupt-<tanggal>`), jangan timpa kunci utama, tampilkan layar pemulihan: unduh data mentah, coba pulihkan, atau mulai baru dengan konfirmasi eksplisit.
- Validator runtime per domain: field tidak valid diisolasi per domain, domain lain yang sehat tetap terbaca; tidak ada cast buta.
- `save()` menangkap quota/security error dan mengembalikan status; UI menampilkan status simpan jujur ("tersimpan di HP ini" / "gagal menyimpan — jangan tutup dulu, ekspor sekarang") dan mengganti kata "server".
- Gerbang: fixture rusak tidak pernah menjadi kosong diam-diam; simulasi quota menampilkan peringatan dan data lama utuh.

### Tahap P0-2 — Backup yang benar-benar bisa dipulihkan

- Ekspor berversi: metadata aplikasi, `schemaVersion`, tanggal, checksum, payload; pilihan plaintext dengan peringatan atau terenkripsi passphrase (WebCrypto AES-GCM + KDF kuat) bila pemilik menyetujui kompleksitasnya. Passphrase tidak disimpan/dikirim; lupa berarti tidak bisa dibuka — dikatakan sebelum ekspor.
- Impor/restore: pilih berkas → validasi versi/checksum/dekripsi → pratinjau ringkas (tanggal, jumlah hari/pelajaran) → snapshot data sekarang → restore → verifikasi hitungan → laporan hasil. Restore gagal tidak mengubah data yang berjalan.
- Pengingat backup lembut berbasis waktu/perubahan penting; pengguna memilih lokasi berkas; tidak ada unggah otomatis.
- Gerbang: ekspor dari 1.4.0 lama dan format baru sama-sama bisa diimpor ke browser bersih; berkas rusak/salah passphrase ditolak tanpa mengubah data.

### Tahap P0-3 — Migrasi penyimpanan (IndexedDB) bertahap

- IndexedDB menjadi penyimpanan utama progres (transaksi, record per domain, migrasi versi, kapasitas); localStorage hanya preferensi kecil dan penanda migrasi.
- Urutan: baca kunci lama → validasi → salin per domain → verifikasi hitungan/checksum → tandai migrasi selesai → aplikasi membaca IndexedDB. Kunci lama tidak dihapus sampai beberapa rilis terbukti dan backup pengguna dibuat; jalur rollback membaca kembali kunci lama.
- Migrasi idempoten: menjalankan ulang tidak menggandakan atau merusak; terputus di tengah dapat dilanjutkan.
- Gerbang: fixture 1.4.0, migrasi berulang, migrasi terputus, dan update aplikasi dengan data lama semuanya lulus di browser bersih dan HP nyata pemilik.

### Tahap P0-4 — Ketahanan lanjutan

- Minta persistent storage (`navigator.storage.persist()`) dengan penjelasan jujur bahwa browser tetap bisa menghapus.
- Indikator ukuran data dan peringatan mendekati quota; kebijakan retensi riwayat disepakati pemilik sebelum ada pemangkasan apa pun.
- Hapus per domain selain hapus semua; penjelasan beda hapus data vs berkas backup.
- Gerbang: uji clear site data/uninstall dengan dan tanpa backup; pesan pemulihan sesuai kenyataan.

Di luar P0: PWA/offline, Design System, pilot Public Speaking, aktivasi Guru AI — mengikuti roadmap blueprint setelah gerbang P0 lulus.

## 5. Strategi menjaga data lama

- Kunci `personal-life-academy-v1` diperlakukan read-only selama migrasi; tidak ada rilis yang menghapusnya sebelum P0-3 terbukti dan pemilik menyetujui penghapusan.
- Setiap perubahan bentuk data wajib punya `schemaVersion`, migrasi maju teruji dari fixture versi sebelumnya, dan penolakan aman untuk versi lebih baru dari yang dikenal aplikasi (jangan menimpa data dari versi lebih baru).
- Snapshot sebelum operasi berisiko (restore, migrasi, reset): salinan lokal bertanggal yang bisa diunduh.
- Rollback rilis tidak boleh membuat data tidak terbaca: format baru harus tetap bisa dibaca versi sebelumnya atau menyisakan salinan format lama yang utuh.

## 6. Tes

Otomatis (baru di P0-0, wajib hijau tiap tahap):

- Unit: load valid/kosong/rusak/sebagian/salah tipe; save quota/security error; validator per domain; ekspor-impor round-trip; checksum salah; passphrase salah; migrasi idempoten dan terputus.
- Fixture data 1.4.0 nyata bentuknya (tanpa data pribadi pemilik) sebagai kontrak kompatibilitas.

Manual (HP nyata pemilik, Realme C35):

- Buka aplikasi dengan data lama setelah update: progres utuh.
- Ekspor → clear site data → impor: progres kembali sama.
- Data dirusak sengaja di salinan uji: layar pemulihan muncul, data mentah bisa diunduh, tidak tertimpa.
- Mode privat/storage penuh: peringatan jujur, tidak ada klaim tersimpan.
- Ganti domain alias: pesan bahwa data terikat domain dan cara memindahkannya lewat backup.

## 7. Kriteria keberhasilan terverifikasi

1. Tidak ada jalur kode yang mengubah data rusak menjadi kosong tanpa peringatan dan karantina.
2. Kegagalan simpan selalu terlihat pengguna dengan tindakan yang bisa dilakukan.
3. Backup ekspor dapat diimpor ke browser/HP bersih dan menghasilkan progres yang sama (dibuktikan hitungan hari/pelajaran/bukti sebelum-sesudah).
4. Data 1.4.0 lama terbaca utuh setelah setiap tahap, termasuk setelah migrasi IndexedDB dan rollback satu rilis.
5. Semua tes otomatis hijau dan uji manual HP nyata dicatat hasilnya; tidak ada klaim tanpa bukti.
6. Tidak ada data pribadi yang dikirim ke server/Guru AI oleh perubahan P0; secret scan bersih.

## 8. Risiko tersisa dan keputusan pemilik

- Backup tetap tanggung jawab pengguna: tanpa berkas backup, clear site data/ganti HP tetap menghilangkan data. Aplikasi hanya bisa mengingatkan dengan jujur.
- Enkripsi backup menambah risiko lupa passphrase; plaintext menambah risiko berkas dibaca orang lain. Pilihan pemilik.
- Domain kanonis PLA dan akademi pendukung menentukan origin data; pindah domain tanpa impor berarti data tertinggal. Keputusan pemilik sebelum PWA dipromosikan.
- Retensi riwayat jangka panjang vs quota: belum diputuskan; tidak ada pemangkasan sebelum keputusan.
- Aktivasi Guru AI, jalur pilot pertama, dan baseline tetap menunggu keputusan terpisah; P0 tidak mengaktifkannya.

Berhenti di rencana. Implementasi kode P0 dimulai setelah pemilik menyetujui PR blueprint dan urutan tahap di atas.
