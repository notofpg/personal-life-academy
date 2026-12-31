# PLA — Master Blueprint Decision Matrix (PROMPT 06, refined 06A)

**Tanggal:** 30 Desember 2026 · Dokumen saja. Status: Final=pemilik, Rekomendasi=blueprint menunggu persetujuan implementasi, Menunggu=keputusan pemilik.

| ID | Keputusan | Alasan/bukti | Dampak | Dependensi | Status |
|---|---|---|---|---|---|
| D01 | PLA personal satu pemilik, bukan publik/monetisasi | 05A final | Tanpa multi-user/marketplace/langganan/komunitas | — | Final |
| D02 | Website harian + PWA Android, GitHub canonical, Space prototipe | 05B; progres Space/website terpisah | Satu origin, branch workflow | Domain kanonis | Final |
| D03 | Data lokal, AI konteks minimum atas persetujuan | `plan.ts:168` kini luas | Minimisasi+UI persetujuan+mode lokal | Aktivasi AI | Final prinsip |
| D04 | Fondasi 1.4.0 dipertahankan | Sesi/antrean/bukti/fail-closed terbukti | Evolusi, bukan rebuild | Bukti regresi | Final |
| D05 | Bukti kemampuan+penerapan, bukan XP/streak/selesai | False progress PLA/PS | 6 tingkat bukti | Test anti-palsu | Final |
| D06 | Flauncher tidak wajib | 05A | Bukan syarat/data PLA | Bukti relevansi | Final |
| D07 | Tidak ganti ahli/manusia, krisis dirujuk | Batas aman; Saka SEJIWA | Protokol krisis semua jalur berat | Review isi | Final |
| D08 | Navigasi Hari Ini/Perjalanan/Bukti; Guru/Pengaturan berlabel | 4 tab duplikat | Lebur Beranda/Hari Ini/modul | Persetujuan implementasi | Rekomendasi |
| D09 | Satu praktik + satu antrean ulangan | 3 pelacak kini | Beban utuh terlihat | Model data | Rekomendasi |
| D10 | Label Fondasi/Mendalam, fakultas hanya terbukti | 44 template/8 fakultas | Ekspektasi jujur | Pilot dalam | Rekomendasi |
| D11 | P0 data/bukti/privasi sebelum fitur | localStorage rapuh, minggu gagal | Validator/restore/test | Fixture data | Rekomendasi |
| D12 | IndexedDB utama setelah migrasi reversibel | Satu JSON rapuh | Transaksi/migrasi | D11 | Rekomendasi |
| D13 | PWA setelah data aman | Belum manifest/SW | Offline/update teruji | D11-D12, domain | Rekomendasi |
| D14 | Backup plaintext+terenkripsi opsional | Ekspor kini tak bisa impor | Restore milik pengguna | Pilihan pemilik | Menunggu |
| D15 | Aktivasi AI setelah privasi+env+rate-limit produksi | Fail-closed, env belum terbukti | Biaya/privasi terkendali | Pemilik pasang env | Menunggu |
| D16 | Public Speaking kandidat pilot, mesin bukti dibangun ulang | Tangga kuat, wisuda tanpa bicara | Pilot 3 mata kuliah+gerbang nyata | Jalur pertama pemilik | Menunggu |
| D17 | Jalur fokus pertama | Kebutuhan pemilik menentukan | Kedalaman tepat sasaran | Baseline | Menunggu |
| D18 | Baseline maks 3 indikator + tren 7/30 | Bukti hidup absen | Perubahan terlihat | Persetujuan isi/frekuensi | Menunggu |
| D19 | Domain kanonis PLA+3 akademi | Alias progres terpisah | Satu origin/tautan | Cek HP per alias | Menunggu |
| D20 | Ekosistem tugas spesifik+laporan manual, tanpa gabung | PLA bukan wadah | Deep-link ID stabil | Repo pendukung | Rekomendasi |
| D21 | Satu guru/sesi: Saka/Bu Laras+Bibo/Qori | 3 wajah 1 mesin kini | Pedagogi berbeda | Isi pilot | Rekomendasi |
| D22 | Standar materi sitasi terverifikasi+label epistemik | Referensi generik | Akurasi dapat diperiksa | Reviewer bidang | Rekomendasi |
| D23 | Video ketuk-dulu+transkrip+alternatif teks | 35 unik/44, panjang | Ringan/offline jujur | Audit media | Rekomendasi |
| D24 | Mobile sentuh≥48 utama≥56 teks≥16 font130/200 | Chip±40 label10 zoom kunci | Satu tangan HP lemah | Uji perangkat | Rekomendasi |
| D25 | Lulus mandiri 2 minggu tanpa pengingat | Anti-dependensi | Kelulusan dirayakan | Indikator jalur | Menunggu |
| D26 | Rekaman pilot lokal, retensi/hapus jelas | Studio PS IndexedDB | Privasi bukti bicara | Pilihan pemilik | Menunggu |
| D27 | Perluasan fakultas setelah pilot tingkat transfer | Judul>isi kini | Kualitas sebelum jumlah | D16-D18 | Rekomendasi |

**Berhenti:** tidak ada implementasi sebelum audit pemilik+ChatGPT dan persetujuan eksplisit.

## Refinement 06A

| ID | Keputusan | Alasan/bukti | Dampak | Dependensi | Status |
|---|---|---|---|---|---|
| D28 | Design system token/komponen §20 untuk prototype | Chip±40/label10 kini; perlu siap prototype | UI konsisten satu tangan | Persetujuan visual | Rekomendasi |
| D29 | TTS default perangkat lokal+teks | Privasi/biaya/offline; suara remote berlabel | Tanpa akun/biaya awal | Uji Realme C35 | Rekomendasi |
| D30 | Cloud TTS hanya setelah uji sampel buta | Naturalitas Indonesia belum terbukti telinga pemilik | Hindari langganan asal | Naskah uji+persetujuan | Menunggu |
| D31 | Kandidat cloud Azure F0/Google, ElevenLabs narasi terpilih | Kuota/biaya riset 06A | Biaya terkendali | Verifikasi harga resmi hari keputusan | Rekomendasi |
| D32 | Identitas suara per karakter dari tempo/jeda/peran | Gender saja tidak konsisten | Guru terasa berbeda | Uji sampel | Rekomendasi |
| D33 | Audio tetap dicache, teks pribadi tidak ke cloud default | Biaya/privasi/latensi | Offline lebih jujur | Persetujuan kategori | Rekomendasi |
| D34 | Eksekusi gelombang A–F paralel aman | Dependensi data→PWA, bukti→pilot | Cepat layak pakai | Persetujuan implementasi | Rekomendasi |

**Berhenti 06A:** D28–D34 belum disetujui pemilik; tidak ada implementasi.
