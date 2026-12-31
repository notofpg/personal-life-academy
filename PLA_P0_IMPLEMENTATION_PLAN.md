# PLA — Rencana Implementasi P0: Keamanan & Keselamatan Data

Status: rencana saja. Dokumen ini tidak mengubah kode, storage, format data, API, environment, domain, atau deployment. Implementasi dimulai hanya setelah pemilik menyetujui PR blueprint dan rencana ini.

Dasar: blueprint PROMPT 05/05A/05B/06/06A di branch `docs/pla-prompt-06-master-blueprint` (disetujui ChatGPT sebagai dasar implementasi menurut pemilik), kode website PLA 1.4.0 di `main` commit `8bd4069`, dokumen di `main` sampai `22f4f9c`.

## 1. Verifikasi branch blueprint

- `main` head: `22f4f9c307195e150a3f846b1bae750242e1b76d`.
- Kondisi PR #1 yang diaudit ChatGPT sebelum koreksi PROMPT 07B: branch `docs/pla-prompt-06-master-blueprint` head `86abe63bccb30d5efe091e55187007c8c9717dc8`, tepat **3 commit** di depan `main` (`217e06f` PROMPT 06, `1b8f0e7` PROMPT 06A, `86abe63` rencana P0 ini), tanpa divergensi dari `main`. Commit koreksi PROMPT 07B yang mengubah dokumen ini adalah commit berikutnya pada branch yang sama; jumlah dokumen baru terhadap `main` tidak berubah.
- Perbandingan pohon root branch vs `main` pada kondisi PR tersebut: hanya **4 dokumen baru** — `PLA_MASTER_PRODUCT_LEARNING_BLUEPRINT.md`, `PLA_MASTER_BLUEPRINT_DECISION_MATRIX.md`, `PLA_TTS_MULTIMEDIA_RESEARCH.md`, dan `PLA_P0_IMPLEMENTATION_PLAN.md`. Semua berkas lain, termasuk pohon `src/`, `api/`, `package.json`, `vercel.json`, identik SHA-nya dengan `main`.
- Secret scan 4 dokumen: bersih. Satu-satunya kecocokan pola adalah kata "secret scan" dan "token" design system; tidak ada kunci, token kredensial, atau password.
- Konflik: PR #1 `mergeable_state: clean` pada head `86abe63` yang diaudit; branch berbasis langsung pada head `main` saat itu. Status mergeable harus diverifikasi ulang setelah commit koreksi PROMPT 07B.

## 2. Temuan aktual P0 (bukti file/baris, kode 1.4.0)

### 2.1 Satu kunci, satu JSON, tanpa versi skema

- `src/api.ts:120` — satu-satunya kunci: `personal-life-academy-v1`. Pencarian `localStorage`/`sessionStorage`/`indexedDB` di `App.tsx`, `api.ts`, `evidence.ts`, `focus.tsx`, `lesson.tsx`, `main.tsx`, `module.tsx`, `plan.ts`, `session.ts`, `teacher.tsx`, `ui.tsx`: hanya `api.ts` yang menyentuh storage.
- `src/api.ts:111-118` — `Store` berisi `reports`, `progress` (modul penundaan), `companion` (hari/kondisi/praktik/refleksi), `profile`, `lessons` (bukti/ulangan), `focus`. Tidak ada `schemaVersion`, checksum, atau metadata migrasi.
- Akibat: perubahan bentuk data di rilis berikutnya tidak punya penanda versi untuk migrasi; data lama bisa terbaca sebagian atau salah tafsir diam-diam.

### 2.2 Baca: empat keadaan storage dicampur menjadi kosong, lalu dapat tertimpa

Pembacaan wajib membedakan empat keadaan berikut. Keempatnya tidak boleh disamakan:

| Keadaan | Arti | Perlakuan wajib |
|---|---|---|
| **Empty** | `getItem` berhasil dan mengembalikan `null`: benar-benar belum ada data pada key utama. | Satu-satunya keadaan yang boleh diperlakukan sebagai pengguna baru/store kosong awal. |
| **Valid** | `getItem` berhasil, JSON dapat di-parse, dan struktur lolos validator. | Data dipakai; field lama yang hilang ditangani migrasi/kompatibilitas teruji tanpa menghapus domain lain. |
| **Corrupt** | `getItem` berhasil mengembalikan string, tetapi JSON rusak atau struktur tidak valid. | Data mentah dipertahankan persis seperti semula, dikarantina dengan key unik, dan key utama tidak ditimpa sebelum jalur pemulihan aman tersedia. |
| **Unavailable** | `localStorage` tidak dapat diakses atau `getItem` melempar error, misalnya `SecurityError`. | Bukan Empty dan bukan Corrupt. Jangan dikarantina sebagai JSON rusak, jangan membuat/menyimpan store kosong, dan jangan menimpa key utama. Tampilkan status storage tidak tersedia dan hentikan penulisan yang bergantung pada pembacaan itu. |

- `src/api.ts:130-139` — `load()` saat ini mencampur keadaan tersebut: `JSON.parse` gagal **atau** `getItem` melempar → `catch` yang sama mengembalikan store kosong tanpa peringatan, tanpa karantina salinan mentah. Akibatnya Corrupt dan Unavailable sama-sama tampak seperti Empty.
- `src/api.ts:134-135` — hasil parse hanya di-cast `as Partial<Store>` lalu disebar di atas `EMPTY`; tidak ada validator runtime. Bentuk salah (mis. `lessons` bukan objek, `reports` array, field bertipe lain) lolos ke UI dan dapat menimbulkan error atau perilaku aneh di hilir. Struktur tidak valid termasuk Corrupt, bukan Valid dan bukan Empty.
- Risiko tertinggi: Corrupt atau Unavailable → aplikasi tampil seperti pengguna baru → simpan berikutnya (`save*` di `src/api.ts:217-250`, masing-masing `load()` lalu timpa satu domain lalu `save(store)`) dapat menimpa key utama permanen. Pada Corrupt, data mentah yang mungkin masih dapat dipulihkan hilang; pada Unavailable, aplikasi menulis store kosong padahal isi key utama sebenarnya tidak diketahui.

### 2.3 Tulis: kegagalan tidak ditangani di lapisan storage

- `src/api.ts:141-143` — `save()` memanggil `localStorage.setItem` tanpa try/catch. Quota penuh, mode privat, atau storage diblokir melempar `QuotaExceededError`/SecurityError ke pemanggil.
- Sisi UI sebagian menangkap: mutasi di `src/App.tsx:185-228` punya `onError` yang menampilkan notice dan mempertahankan state lokal di layar. Tetapi notice menyebut "gagal disimpan ke server" padahal penyimpanan lokal — menyesatkan, dan tidak ada status simpan persisten, antrean coba lagi, atau peringatan bahwa menutup tab menghilangkan perubahan.
- Setiap simpan menulis ulang seluruh JSON (semua domain), jadi satu kegagalan quota menggagalkan semua domain sekaligus, dan ukuran tumbuh tanpa batas seiring riwayat hari/bukti.

### 2.4 Ekspor ada, impor/restore tidak ada

- `src/api.ts:298-309` — `exportData()` mengembalikan plaintext JSON: `exportedAt`, `missions`, `progress`, `companion`, `profile`, `lessons`, `focus`. Tanpa versi skema, checksum, atau enkripsi.
- `src/App.tsx:229-242` — unduh sebagai `personal-life-academy-data.json`; `src/App.tsx:1574` tombol "Ekspor data (JSON)".
- Tidak ada impor/restore di mana pun: berkas ekspor saat ini tidak bisa dimasukkan kembali. Ekspor juga membaca lewat `load()`, jadi bila data Corrupt atau storage Unavailable, yang diekspor dapat berupa store kosong — backup ikut kosong tanpa peringatan. Ekspor normal hanya boleh berjalan dari Valid (atau Empty yang benar-benar terkonfirmasi); Corrupt harus menawarkan unduhan data mentah terpisah, dan Unavailable harus gagal secara jujur tanpa menghasilkan backup kosong yang tampak sah.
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
3. Empty, Valid, Corrupt, dan Unavailable adalah empat keadaan berbeda dengan jalur berbeda. Hanya Empty yang boleh memulai store kosong.
4. Pada Unavailable, aplikasi tidak tahu isi key utama; karena itu aplikasi tidak boleh mengarang isi kosong, mengarantina sesuatu yang tidak berhasil dibaca, atau menulis ke key utama.
5. Pada Corrupt, data mentah adalah bukti pemulihan terakhir; karantina harus berhasil dan terverifikasi sebelum key utama boleh diubah melalui jalur pemulihan eksplisit.
6. Bertahap dan reversibel: setiap tahap bisa dirilis dan di-rollback sendiri.
7. Tetap lokal: tidak ada database server, akun, atau sinkronisasi diam-diam demi kemudahan.
8. Tanpa dependency baru kecuali terbukti perlu dan disetujui pemilik.

## 4. Urutan perbaikan paling aman

### Tahap P0-0 — Jaring pengaman sebelum menyentuh storage

- Tambah test runner ringan dan fixture untuk empat keadaan storage: Empty (`getItem` mengembalikan `null`), Valid (data 1.4.0 valid dan data sebagian/field hilang yang kompatibel), Corrupt (JSON rusak dan bentuk salah tipe), serta Unavailable (`getItem` melempar `SecurityError`).
- Tambah fixture/simulasi kegagalan tulis: `setItem` karantina gagal, storage penuh/quota terlampaui, dan key utama yang harus tetap utuh byte-per-byte setelah kegagalan.
- Test unit untuk `load`/`save`/`exportData` apa adanya sebagai baseline perilaku, termasuk membuktikan perilaku lama yang salah: JSON rusak dan `getItem` gagal saat ini sama-sama menjadi store kosong.
- Gerbang: baseline hijau; tidak ada perubahan perilaku pengguna.

### Tahap P0-1 — Berhenti menghilangkan data (tanpa ganti format)

- `load()` mengembalikan hasil bertipe yang membedakan empat keadaan: **Empty**, **Valid**, **Corrupt**, dan **Unavailable**. Pemanggil tidak boleh menerima store kosong untuk Corrupt atau Unavailable.
- **Empty:** hanya bila `getItem` berhasil dan mengembalikan `null`. Inisialisasi store kosong hanya boleh dimulai dari keadaan ini.
- **Valid:** JSON dan struktur lolos validator. Data lama yang kompatibel tetap terbaca; field hilang ditangani tanpa menghapus domain yang sehat.
- **Corrupt:** pertahankan string mentah persis seperti yang dibaca. Simpan salinannya ke key karantina unik (mis. `personal-life-academy-v1-corrupt-<timestamp>-<penanda unik>`), lalu baca kembali dan verifikasi salinan karantina sama dengan data mentah. Jangan hapus atau timpa key utama otomatis. Tampilkan layar pemulihan: unduh data mentah, coba pulihkan, atau mulai baru hanya dengan konfirmasi eksplisit setelah karantina terverifikasi.
- **Karantina Corrupt gagal:** bila `setItem` karantina gagal karena quota, `SecurityError`, atau sebab lain, berhenti. Jangan menulis store kosong, jangan menimpa/menghapus key utama, dan jangan mengklaim data sudah diamankan. Tampilkan kegagalan serta pilihan aman yang masih tersedia, misalnya mengunduh data mentah dari memori bila string berhasil dibaca.
- **Unavailable:** bila akses `localStorage` atau `getItem` melempar error, jangan anggap Empty, jangan buat key karantina Corrupt, jangan membuat/menyimpan store kosong, dan jangan menimpa key utama. Tampilkan status "storage tidak tersedia", cegah mutasi yang membutuhkan baca-tulis storage, dan beri jalan coba lagi setelah akses pulih. Isi key utama dianggap tidak diketahui, bukan kosong.
- Validator runtime per domain: struktur yang tidak valid masuk Corrupt; field tidak valid diisolasi per domain hanya bila pemulihan sebagian dapat dibuktikan aman dan data mentah utuh sudah terkarantina. Domain lain yang sehat tidak boleh ikut terhapus; tidak ada cast buta.
- `save()` menangkap quota/security error dan mengembalikan status; UI menampilkan status simpan jujur ("tersimpan di HP ini" / "gagal menyimpan — jangan tutup dulu, ekspor sekarang" / "storage tidak tersedia") dan mengganti kata "server". Kegagalan `setItem` tidak boleh dilaporkan sebagai tersimpan dan tidak boleh memicu penulisan store kosong pengganti.
- Gerbang: fixture Corrupt tidak pernah menjadi store kosong; `getItem` `SecurityError` masuk Unavailable tanpa karantina dan tanpa tulisan ke key utama; kegagalan `setItem` karantina serta storage penuh menampilkan peringatan dan key utama tetap utuh.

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

- Unit empat keadaan storage: Empty hanya dari `getItem` yang berhasil mengembalikan `null`; Valid dari data 1.4.0 dan data sebagian yang kompatibel; Corrupt dari JSON rusak dan struktur salah tipe; Unavailable dari akses storage/`getItem` yang melempar error.
- **Tes eksplisit `getItem` melempar `SecurityError`:** hasil harus Unavailable, bukan Empty; tidak ada key karantina Corrupt yang dibuat; tidak ada store kosong yang dibuat/disimpan; key utama tidak ditimpa.
- **Tes eksplisit JSON rusak:** hasil harus Corrupt, bukan store kosong; string mentah pada key utama tetap utuh; salinan karantina memakai key unik dan isinya sama persis dengan data mentah.
- **Tes eksplisit `setItem` karantina gagal:** simulasikan kegagalan khusus pada penulisan key karantina; aplikasi harus berhenti tanpa menulis store kosong, tanpa menimpa/menghapus key utama, dan menampilkan kegagalan karantina secara jujur.
- **Tes eksplisit key utama tetap utuh:** setelah Corrupt, Unavailable, kegagalan karantina, dan kegagalan simpan, nilai awal key utama dibandingkan byte-per-byte dan harus tidak berubah kecuali melalui jalur pemulihan eksplisit yang disetujui pengguna setelah karantina terverifikasi.
- **Tes eksplisit storage penuh:** `setItem` melempar quota error pada simpan normal dan pada karantina; status harus gagal/tidak tersedia secara jujur, tidak ada klaim tersimpan, tidak ada store kosong pengganti, dan key utama tetap utuh.
- Unit lain: validator per domain; ekspor hanya dari Valid/Empty terkonfirmasi dan penolakan jujur pada Corrupt/Unavailable; ekspor-impor round-trip; checksum salah; passphrase salah; migrasi idempoten dan terputus.
- Fixture data 1.4.0 nyata bentuknya (tanpa data pribadi pemilik) sebagai kontrak kompatibilitas.

Manual (HP nyata pemilik, Realme C35):

- Buka aplikasi dengan data lama setelah update: progres utuh.
- Ekspor → clear site data → impor: progres kembali sama.
- Data dirusak sengaja di salinan uji: keadaan Corrupt dikenali, layar pemulihan muncul, data mentah bisa diunduh, key utama tidak tertimpa, dan karantina unik terverifikasi.
- Akses storage diblokir/`getItem` gagal di lingkungan uji: keadaan Unavailable muncul, bukan pengguna baru; tidak ada karantina Corrupt, store kosong, atau tulisan ke key utama.
- Karantina dibuat gagal di lingkungan uji dan storage dipenuhi: peringatan jujur, tidak ada klaim tersimpan/teramankan, key utama tetap utuh.
- Ganti domain alias: pesan bahwa data terikat domain dan cara memindahkannya lewat backup.

## 7. Kriteria keberhasilan terverifikasi

1. Empty, Valid, Corrupt, dan Unavailable dibedakan di seluruh jalur baca, ekspor, mutasi, dan UI; hanya Empty yang boleh memulai store kosong.
2. Tidak ada jalur kode yang mengubah Corrupt menjadi store kosong. Data mentah dipertahankan, dikarantina dengan key unik dan terverifikasi, dan key utama tidak ditimpa sebelum pemulihan eksplisit yang aman.
3. Unavailable tidak dianggap Empty, tidak dikarantina sebagai Corrupt, tidak membuat/menyimpan store kosong, dan tidak menimpa key utama.
4. Bila `setItem` karantina gagal atau storage penuh, aplikasi berhenti secara jujur, tidak mengklaim data tersimpan/teramankan, dan key utama terbukti tetap utuh byte-per-byte.
5. Kegagalan simpan selalu terlihat pengguna dengan tindakan yang bisa dilakukan.
6. Backup ekspor dapat diimpor ke browser/HP bersih dan menghasilkan progres yang sama (dibuktikan hitungan hari/pelajaran/bukti sebelum-sesudah).
7. Data 1.4.0 lama terbaca utuh setelah setiap tahap, termasuk setelah migrasi IndexedDB dan rollback satu rilis.
8. Semua tes otomatis hijau dan uji manual HP nyata dicatat hasilnya; tidak ada klaim tanpa bukti.
9. Tidak ada data pribadi yang dikirim ke server/Guru AI oleh perubahan P0; secret scan bersih.

## 8. Risiko tersisa dan keputusan pemilik

- Backup tetap tanggung jawab pengguna: tanpa berkas backup, clear site data/ganti HP tetap menghilangkan data. Aplikasi hanya bisa mengingatkan dengan jujur.
- Enkripsi backup menambah risiko lupa passphrase; plaintext menambah risiko berkas dibaca orang lain. Pilihan pemilik.
- Domain kanonis PLA dan akademi pendukung menentukan origin data; pindah domain tanpa impor berarti data tertinggal. Keputusan pemilik sebelum PWA dipromosikan.
- Retensi riwayat jangka panjang vs quota: belum diputuskan; tidak ada pemangkasan sebelum keputusan.
- Aktivasi Guru AI, jalur pilot pertama, dan baseline tetap menunggu keputusan terpisah; P0 tidak mengaktifkannya.

Berhenti di rencana. Implementasi kode P0 dimulai setelah pemilik menyetujui PR blueprint dan urutan tahap di atas.
