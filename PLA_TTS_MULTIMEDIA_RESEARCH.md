# PLA — TTS & Multimedia Research (PROMPT 06A)

**Tanggal riset:** 30 Desember 2026 · Dokumentasi/riset saja. Tidak ada akun dibuat, layanan dilanggan, TTS produksi diubah, atau sampel suara digenerate dalam tahap ini.
**Label:** [Fakta resmi] dari dokumentasi/harga resmi penyedia · [Sekunder] ringkasan pihak ketiga yang menyebut pengecekan halaman resmi, wajib verifikasi ulang sebelum beli · [Rekomendasi] usulan blueprint · [Menunggu] keputusan pemilik.

## 1. Kesimpulan

[Rekomendasi] Jangan pilih layanan berbayar sekarang. Urutan aman PLA satu pengguna:
1. **Default produksi tetap suara perangkat (Web Speech API) + teks selalu tampil**, hanya suara `localService=true` untuk teks pribadi; suara remote perangkat dilabeli dan butuh persetujuan.
2. **Uji sampel buta** Google Cloud TTS, Azure Speech, ElevenLabs, dan perangkat dengan naskah Indonesia sama sebelum keputusan.
3. Bila kualitas perangkat gagal uji dan pemilik menyetujui biaya/akun: kandidat utama **Azure F0** (kuota gratis neural jelas, suara id-ID laki-laki/perempuan) atau **Google WaveNet/Chirp 3 HD** (kuota gratis lebih besar, perlu billing). ElevenLabs hanya untuk narasi tetap terpilih bila ekspresi terbukti jauh lebih baik, karena biaya per karakter jauh lebih tinggi dan kuota gratis kecil.
4. Audio materi tetap yang sering dipakai sebaiknya **digenerate sekali, disimpan lokal/cache**, bukan disintesis ulang tiap buka. Teks pribadi/refleksi tidak dikirim ke TTS cloud tanpa persetujuan eksplisit per kategori.

## 2. Perbandingan

| Aspek | Google Cloud TTS | Microsoft Azure Speech | ElevenLabs | Web Speech perangkat | Amazon Polly (ditolak) |
|---|---|---|---|---|---|
| Indonesia | [Fakta resmi] Chirp 3 HD mendukung banyak bahasa, SSML/kontrol suara, streaming teks, endpoint regional; daftar suara via API. [Sekunder] id-ID tersedia WaveNet/Chirp; Neural2 tidak termasuk id-ID pada daftar sekunder. | [Fakta resmi] Neural HD id-ID perempuan Larasati muncul rilis Nov 2026; [Sekunder] id-ID-GadisNeural (P) dan id-ID-ArdiNeural (L) lama tersedia. | [Sekunder] halaman Indonesia resmi disebut punya suara native Andi/Putri Maharani dll; Multilingual v2 memuat Indonesian. Fetch resmi terblokir saat riset. | Tergantung paket suara Android/browser; id-ID mungkin ada, tidak konsisten antar-HP. | [Fakta resmi] tabel suara resmi yang diperiksa tidak memuat Indonesian/id-ID → tidak layak PLA. |
| Naturalitas/emosi | Chirp 3 HD dirancang nuansa intonasi percakapan [Fakta resmi]; WaveNet lebih hangat dari Standard [Fakta resmi]. Belum diuji telinga pemilik. | Neural/HD + SSML gaya pada suara tertentu; gaya id-ID perlu dibuktikan per suara, jangan asumsikan. | [Sekunder] paling ekspresif/audio tags; risiko terlalu dramatis untuk guru. Belum diuji. | Paling bervariasi, bisa robotik; cukup fallback. | — |
| Jeda/pelafalan | SSML, speaking rate, custom pronunciation pada Chirp [Fakta resmi]. | SSML kuat: jeda, prosodi, fonem pada suara pendukung. | Tanda baca/audio tags, stability/style [Sekunder]; kontrol fonem lebih lemah. | Rate/pitch saja; jeda dari tanda baca/chunk. | SSML ada, tetapi bahasa absen. |
| API/web | REST/SDK, streaming Chirp; kunci harus server-side. | REST/SDK/SSML, region Southeast Asia untuk HD tertentu; kunci server-side. | API streaming/model cepat [Sekunder]; kunci server-side. | Browser langsung, tanpa kunci; tidak menghasilkan file audio. | API, tidak relevan. |
| Gratis/harga | [Sekunder, cek ulang] Standard/WaveNet 4 jt karakter/bln gratis lalu US$4/1 jt; Neural2/Chirp/Studio 1 jt gratis lalu US$16/30/160. Billing tetap perlu aktif; kelebihan otomatis ditagih. | [Fakta resmi] F0 Neural 0,5 jt karakter/bln gratis. Harga S0 pada fetch resmi tidak terbaca ($-); [Sekunder] Neural ±US$15/1 jt, HD ±US$22/1 jt, F0 20 req/menit. | [Sekunder] Free 10 rb kredit/bln tanpa lisensi komersial; Starter US$6/30 rb, Creator US$22/121 rb; API ±US$0,04–0,08/1 rb karakter. | Gratis, tanpa kuota PLA; kualitas milik perangkat. | [Fakta resmi] free tier ada, tetapi tanpa id-ID. |
| Lisensi | Syarat Google Cloud berlaku; verifikasi hak simpan/distribusi audio sebelum generate massal. | [Sekunder] hak komersial output prebuilt neural tegas untuk tier berbayar; F0 tidak sama. PLA personal nonkomersial, tetap catat syarat + label suara sintetis. | [Sekunder] Free tanpa lisensi komersial dan atribusi; berbayar untuk komersial. | Suara milik OS/browser; pemakaian dalam aplikasi mengikuti syarat perangkat. | — |
| Privasi teks | Teks dikirim ke Google; endpoint regional membantu residensi, bukan lokal. | Teks dikirim ke Microsoft region terpilih. | Teks dikirim ke ElevenLabs; retensi/zero-retention perlu cek plan. | `localService=true` lokal; `false` remote dan bisa latensi/bandwidth/biaya [Fakta resmi MDN]. Wajib saring. | Cloud. |
| Latensi/fallback | Streaming Chirp; cache audio tetap; fallback perangkat/teks. | Real-time; F0 rate-limit; fallback perangkat/teks. | Model Flash/Turbo latensi rendah [Sekunder]; fallback perangkat/teks. | Instan lokal; chunk kalimat agar tidak terpotong. | — |

## 3. Estimasi biaya PLA satu pengguna

Asumsi transparan [Asumsi]: narasi baru 5.000 karakter/hari × 26 hari = 130.000 karakter/bulan bila tanpa cache; dengan cache materi tetap, sintesis baru jauh lebih kecil.
- Google WaveNet/Chirp: di dalam kuota gratis sekunder di atas → US$0 bila kuota benar dan tidak ada layanan lain; risiko billing aktif.
- Azure F0: 130 rb < 500 rb → US$0 bila F0 dan batas request cukup.
- ElevenLabs API sekunder: 130 × US$0,04–0,08 = **US$5,20–10,40/bulan** tanpa cache; plan kredit bisa lebih mahal. Tidak masuk akal sebagai default PLA personal sebelum bukti kualitas.
Harga berubah; angka bukan janji. Keputusan berbayar [Menunggu] setelah uji sampel + cek halaman resmi pada hari keputusan.

## 4. Identitas suara karakter

[Rekomendasi] Konsistensi dari naskah, tempo, jeda, dan peran—bukan sekadar gender/pitch.
- **Saka:** dewasa tenang, tempo 0,92–0,98×, jeda lebih panjang sebelum pertanyaan, intonasi turun di penutup; tidak membentak/menghakimi. Kandidat uji: suara laki-laki id-ID Azure/Google.
- **Bu Laras:** jelas artikulasi, tempo 0,95–1,0×, contoh diucapkan perlahan lalu normal; koreksi spesifik tanpa nada menggurui. Kandidat: perempuan id-ID.
- **Bibo:** lebih cerah/cepat 1,0–1,05×, kalimat pendek, hanya penyemangat/rangkuman; tidak menilai.
- **Qori:** Indonesia jelas untuk instruksi, Inggris model terpisah untuk contoh; jangan paksa suara Indonesia membaca Inggris panjang.
- **Nara/teman:** suara pendukung hanya dialog/contoh, label nama selalu tampil.
Aturan: satu guru per sesi; suara sintetis dilabeli; tombol berhenti selalu ada; soal pilihan tidak dibacakan; teks tetap terlihat; kecepatan pengguna mengalahkan preset karakter.

## 5. Rencana uji sampel suara

1. Naskah sama 12 potong: sapaan, konsep sulit, angka/tanggal, istilah Inggris, nama tempat, kalimat tanya, koreksi lembut, jeda refleksi, kata ejaan ambigu (e), singkatan, dialog warung, penutup hari berat.
2. Setiap kandidat: 1 suara L + 1 P id-ID bila tersedia; perangkat Realme C35 dicatat nama suara+`localService`.
3. Uji buta pemilik: naturalitas, kejelasan, kelelahan 3 menit, pelafalan, emosi tepat, keinginan melanjutkan; skor 1–5 + catatan kata salah.
4. Ukur latensi ketuk→suara, gagal offline, chunk panjang, berhenti/ulang, kecepatan 0,75/1/1,15×.
5. Gerbang: tidak ada salah pelafalan makna, skor kejelasan ≥4, tidak melelahkan, privasi/biaya diterima pemilik. Tanpa gerbang, tetap perangkat+teks.

## 6. Standar multimedia

- Video hanya bila gerak/demonstrasi/suara menambah paham; teks/diagram bila lebih cepat. Ketuk-dulu, nocookie, lazy, judul/kanal/durasi, subtitle/transkrip/rangkuman Indonesia, alternatif teks offline; menonton bukan bukti.
- Audio narasi opsional, chunk per kalimat, highlight opsional tanpa menggeser layout, berhenti saat pindah langkah, satu antrean audio.
- Ilustrasi/diagram menjelaskan hubungan; alt text; animasi ringan reduced-motion; demo nyata lebih baik dari stok dekoratif.
- Offline: shell+materi teks+audio terpilih yang sudah diunduh; video YouTube tidak dijanjikan offline; status jujur.
- Sumber: URL+kanal+tanggal cek+relevansi satu konsep; referensi ilmiah terverifikasi; belum terverifikasi dilabeli.

## 7. Sumber

- Google Cloud, Supported voices and languages: https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types
- Microsoft Azure Speech pricing: https://azure.microsoft.com/en-in/pricing/details/speech/
- Microsoft Learn Speech release notes: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/releasenotes?tabs=text-to-speech
- Amazon Polly available voices: https://docs.aws.amazon.com/polly/latest/dg/available-voices.html
- Amazon Polly pricing: https://aws.amazon.com/polly/pricing/
- MDN SpeechSynthesisVoice.localService: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService
- ElevenLabs: halaman resmi pricing/Indonesian tidak dapat di-fetch karena domain terblokir kebijakan saat riset; angka di atas [Sekunder] dan wajib verifikasi resmi sebelum keputusan. Tidak ada klaim uji dengar dalam dokumen ini.
