// Tantangan pilih-banyak per pelajaran: "Pilih semua yang benar".
// Berbeda dari cek 1 & cek skenario yang memang satu jawaban paling tepat,
// di sini ada DUA jawaban benar dari empat pilihan dan murid memilih
// keduanya. Penilaian jujur tiga tingkat: tepat semua, sebagian (satu
// benar terpilih / ada pilihan salah ikut), atau belum tepat. Tantangan
// ini latihan seru penguat konsep — hasilnya tidak menaikkan tingkat
// bukti sendirian (bukti tetap dari cek, jelaskan kembali, praktik,
// dan ulangan berjeda).

export interface MultiQ {
  q: string;
  options: string[];
  /** Indeks jawaban benar di options (selalu 2). */
  answers: [number, number];
  why: string;
}

function m(q: string, options: string[], answers: [number, number], why: string): MultiQ {
  return { q, options, answers, why };
}

export const MULTI: Record<string, MultiQ> = {
  "tidur-1": m("Mana saja yang membuat malam terasa sulit dilepas?",
    ["Siang penuh kewajiban, malam terasa satu-satunya waktu bebas", "Tubuh memang tidak butuh tidur", "Kebutuhan jeda milik sendiri belum terpenuhi di siang hari", "Kasur yang terlalu empuk membuat orang begadang"],
    [0, 2], "Begadang sering adalah tagihan jeda yang hilang siang hari, bukan karena tubuh tidak butuh tidur."),
  "tidur-2": m("Mana saja cara menggeser jam tidur yang sanggup dipertahankan?",
    ["Langsung dua jam lebih awal malam ini juga", "Geser 15 menit tiap beberapa hari", "Tidak tidur semalam supaya besok mengantuk berat", "Kalau meleset satu malam, kembali ke geseran terakhir yang bertahan"],
    [1, 3], "Jam tubuh bergeser bertahap; geseran kecil yang bertahan mengalahkan lompatan besar."),
  "tidur-3": m("Mana saja jangkar pagi yang membantu jam tidur malam?",
    ["Jam bangun yang tetap tiap hari", "Tidur siang dua jam setiap hari", "Cahaya terang di pagi hari", "Kopi jam 8 malam agar segar"],
    [0, 2], "Jam bangun tetap + cahaya pagi menyetel jam tubuh untuk kantuk malamnya."),
  "tidur-4": m("Mana saja bagian ritual penutup hari yang menenangkan pikiran?",
    ["Menulis rencana besok sebelum rebahan", "Membaca berita yang membuat marah di kasur", "Meredupkan lampu dan menjauhkan HP", "Memikirkan semua masalah sampai tertidur"],
    [0, 2], "Pikiran yang sudah 'dititipkan' ke catatan dan sinyal selesai membuat rebahan lebih tenang."),
  "tidur-5": m("Mana saja pengganggu tidur yang paling umum?",
    ["Layar terang dan konten seru sebelum tidur", "Kamar yang gelap dan sejuk", "Kafein di sore/malam hari", "Mandi air hangat sebelum tidur"],
    [0, 2], "Layar yang memancing emosi dan kafein membuat otak tetap siaga."),
  "tidur-6": m("Mana saja tanda susah tidur yang perlu diperiksa ke tenaga kesehatan?",
    ["Mendengkur keras dan napas seperti berhenti saat tidur", "Sesekali sulit tidur saat banyak pikiran", "Mengantuk berat di siang hari sampai mengganggu kerja/keselamatan", "Tidur 7–8 jam dan bangun segar"],
    [0, 2], "Dengkuran dengan henti napas dan kantuk siang berat adalah tanda bahaya, bukan sekadar kebiasaan."),
  "kendali-1": m("Mana saja ciri prokrastinasi yang sebenarnya?",
    ["Niat mengerjakan ada, tapi penundaan dipilih sukarela", "Sekadar malas dan tidak peduli sama sekali", "Tahu penundaan itu merugikan diri sendiri", "Sengaja istirahat karena badan sakit"],
    [0, 2], "Prokrastinasi: niat ada, penundaan sukarela, dan tahu itu merugikan — bukan sekadar malas."),
  "kendali-2": m("Mana saja bagian lingkaran menunda?",
    ["Pemicu yang terasa tidak nyaman (bosan, cemas, bingung)", "Lega sesaat setelah menghindar", "Hadiah besar dari orang lain tiap menunda", "Tugas selesai lebih cepat karena ditunda"],
    [0, 1], "Menghindar memberi lega sesaat, dan lega itulah yang menguatkan kebiasaan menunda."),
  "kendali-3": m("Mana saja rencana jika–maka yang baik?",
    ["“Jika selesai makan malam, maka aku buka buku 5 menit”", "“Nanti kalau mood, aku belajar”", "Pemicunya jelas: waktu, tempat, atau kejadian tertentu", "“Aku harus rajin mulai besok”"],
    [0, 2], "Jika–maka yang jalan punya pemicu jelas dan tindakan kecil yang spesifik."),
  "kendali-4": m("Mana saja yang membuat kebiasaan kecil menempel?",
    ["Dilakukan di konteks yang sama tiap hari", "Target sebesar mungkin sejak hari pertama", "Ukurannya kecil sampai terasa mudah dimulai", "Berhenti total setelah satu hari bolong"],
    [0, 2], "Pengulangan kecil di konteks yang sama membangun kebiasaan, bukan target raksasa."),
  "kendali-5": m("Mana saja cara memberi jeda antara dorongan dan tindakan?",
    ["Menjauhkan pemicu dari jangkauan (mis. HP di ruangan lain)", "Menunggu beberapa menit sambil bernapas pelan sebelum bertindak", "Menghukum diri sekeras-kerasnya setelah tergoda", "Membiarkan dorongan selalu langsung dituruti"],
    [0, 1], "Jeda dan jarak dari pemicu melemahkan dorongan; hukuman dan malu justru memperkuat lingkaran."),
  "kendali-6": m("Mana saja cara pulih setelah satu hari terlewat?",
    ["Kembali ke ukuran terkecil besoknya", "Menggandakan target untuk menebus yang bolong", "Menganggap bolong sebagai data, bukan kegagalan total", "Menunggu hari Senin untuk mulai lagi"],
    [0, 2], "Pulih berarti kembali kecil dan segera, tanpa hukuman dan tanpa target dobel."),
  "tubuh-1": m("Mana saja langkah awal memutus lingkaran lemas dan tidak nafsu makan?",
    ["Makan teratur walau porsi kecil", "Melewatkan makan sampai benar-benar lapar berat", "Ada protein di tiap makan utama", "Hanya minum kopi seharian"],
    [0, 2], "Makan teratur + protein adalah fondasi energi sebelum yang lain-lain."),
  "tubuh-2": m("Mana saja protein murah yang mengenyangkan?",
    ["Telur", "Tempe dan tahu", "Minuman bersoda", "Permen dan kerupuk saja"],
    [0, 1], "Telur, tempe, dan tahu adalah protein murah yang benar-benar membangun badan."),
  "tubuh-3": m("Mana saja cara menambah berat badan dengan sehat?",
    ["Surplus kalori kecil yang konsisten", "Makan sebanyak-banyaknya sesekali lalu berhenti", "Camilan berkalori padat di antara makan utama", "Hanya makan makanan manis dan berminyak"],
    [0, 2], "Surplus kecil konsisten + camilan padat kalori lebih sehat daripada asal makan banyak."),
  "tubuh-4": m("Mana saja manfaat jalan kaki teratur?",
    ["Membangun kebugaran dasar dengan aman", "Langsung membuat otot sebesar binaragawan", "Membantu tidur dan suasana hati", "Menggantikan kebutuhan makan dan tidur"],
    [0, 2], "Jalan kaki adalah gerak paling aman untuk mulai: kebugaran, tidur, dan mood ikut membaik."),
  "tubuh-5": m("Mana saja prinsip latihan kekuatan pemula yang aman?",
    ["Progresi bertahap: tambah repetisi sedikit demi sedikit", "Memaksakan gerakan tersulit di hari pertama", "Teknik benar lebih penting daripada jumlah", "Berlatih sampai nyeri tajam setiap hari"],
    [0, 2], "Kekuatan dibangun dari progresi aman dan teknik benar, bukan memaksa."),
  "tubuh-6": m("Mana saja fondasi kesehatan harian?",
    ["Cukup air putih", "Kebersihan diri dan gigi yang rutin", "Mengabaikan gejala yang menetap berminggu-minggu", "Membeli obat viral tanpa memeriksa sumbernya"],
    [0, 1], "Air, kebersihan, dan memeriksa gejala menetap adalah fondasi literasi kesehatan."),
  "komunikasi-1": m("Mana saja pembuka percakapan yang baik?",
    ["Pertanyaan terbuka soal situasi bersama", "Perhatian tulus pada lawan bicara", "Langsung mengeluh panjang lebar", "Menatap HP sambil menjawab seperlunya"],
    [0, 1], "Percakapan dibuka oleh perhatian dan pertanyaan terbuka, bukan kepintaran bicara."),
  "komunikasi-2": m("Mana saja tanda mendengarkan aktif?",
    ["Mengulang inti ucapan lawan bicara dengan bahasa sendiri", "Memotong untuk menceritakan pengalaman sendiri", "Bertanya lanjutan yang nyambung", "Menyiapkan bantahan selagi orang bicara"],
    [0, 2], "Mendengarkan aktif: tangkap intinya, lalu tanya lanjutan — bukan memotong."),
  "komunikasi-3": m("Mana saja yang membuat cerita 1 menit runtut?",
    ["Pembuka yang jelas: ini cerita tentang apa", "Tiga poin berurutan", "Melompat-lompat tanpa urutan waktu", "Menutup tanpa kesimpulan apa pun"],
    [0, 1], "Pembuka jelas + poin berurutan membuat cerita gampang diikuti."),
  "komunikasi-4": m("Mana saja cara berpendapat dengan tenang?",
    ["Sampaikan fakta dan dampaknya, bukan menyerang orangnya", "Diam selamanya walau tidak setuju", "Usulkan jalan keluar setelah menyampaikan pendapat", "Menaikkan suara sampai lawan mengalah"],
    [0, 2], "Fakta–dampak–usulan: pendapat tersampaikan tanpa menyerang dan tanpa menghilang."),
  "komunikasi-5": m("Mana saja yang benar soal gugup bicara?",
    ["Gugup adalah respons badan yang normal", "Gugup berarti tidak berbakat bicara selamanya", "Latihan bertahap di depan orang aman mengurangi gugup", "Menghafal kata demi kata menghilangkan gugup total"],
    [0, 2], "Gugup itu normal dan bisa dilatih bertahap; bukan tanda tidak berbakat."),
  "uang-1": m("Mana saja langkah sebelum membuat anggaran?",
    ["Mencatat uang masuk dan keluar apa adanya", "Langsung melarang semua pengeluaran senang-senang", "Melihat pola: uang paling banyak pergi ke mana", "Berutang dulu supaya anggaran terasa longgar"],
    [0, 2], "Lihat dulu ke mana uang pergi; anggaran tanpa data hanya tebakan."),
  "uang-2": m("Mana saja contoh kebutuhan (bukan keinginan)?",
    ["Makan pokok dan transport kerja", "Gadget model terbaru padahal yang lama masih bagus", "Obat dan kebutuhan kesehatan dasar", "Nongkrong mahal tiap hari"],
    [0, 2], "Kebutuhan menjaga hidup dan kerja jalan; keinginan boleh ada, tapi diatur jedanya."),
  "uang-3": m("Mana saja cara membangun dana darurat dari penghasilan kecil?",
    ["Sisihkan di awal saat uang diterima, sekecil apa pun", "Menunggu sisa di akhir bulan", "Pisahkan tempatnya dari uang belanja harian", "Memakai dana darurat untuk keinginan sesaat"],
    [0, 2], "Sisihkan di awal dan pisahkan tempatnya — sisa akhir bulan hampir selalu nol."),
  "uang-4": m("Mana saja tanda penipuan yang harus membuatmu berhenti?",
    ["Ditekan transfer/kirim kode sekarang juga", "Diminta OTP/PIN oleh yang mengaku petugas", "Disuruh memeriksa lewat aplikasi resmi sendiri", "Diberi waktu berpikir dan bertanya ke keluarga"],
    [0, 1], "Tekanan waktu dan permintaan OTP/PIN adalah tanda bahaya; jalur resmi dan waktu berpikir adalah tanda aman."),
  "uang-5": m("Mana saja jalan realistis menambah penghasilan?",
    ["Menguasai satu keterampilan yang ada pasarnya", "Membuat bukti karya kecil yang bisa ditunjukkan", "Ikut skema cepat kaya tanpa keterampilan", "Menunggu keberuntungan tanpa menawarkan apa-apa"],
    [0, 1], "Keterampilan yang dibutuhkan + bukti karya adalah jalan naik penghasilan yang nyata."),
  "islam-1": m("Mana saja yang benar soal taubat dan memulai lagi?",
    ["Pintu kembali selalu terbuka selama hidup", "Harus sempurna dulu baru boleh kembali", "Berhenti dari kesalahan dan menyesalinya adalah bagian taubat", "Putus asa adalah tanda iman yang kuat"],
    [0, 2], "Taubat dimulai dari berhenti dan menyesal, tanpa menunggu sempurna dan tanpa putus asa."),
  "islam-2": m("Mana saja yang termasuk urutan wudu?",
    ["Membasuh wajah", "Membasuh kedua tangan sampai siku", "Membasuh punggung", "Membasuh perut"],
    [0, 1], "Wajah dan tangan sampai siku termasuk anggota wudu; punggung dan perut tidak."),
  "islam-3": m("Mana saja cara membangun salat tepat waktu secara bertahap?",
    ["Jaga satu waktu dulu sampai kokoh, lalu tambah", "Menunggu sampai bisa sempurna lima waktu sekaligus", "Pasang pengingat dan siapkan tempat salat", "Menunda semua salat ke akhir hari"],
    [0, 2], "Satu waktu yang kokoh lalu bertambah, dibantu pengingat dan lingkungan yang siap."),
  "islam-4": m("Mana saja dzikir pendek yang bisa dirutinkan?",
    ["Subhanallah", "Alhamdulillah", "Mengeluh berulang-ulang", "Membaca berita yang membuat gelisah"],
    [0, 1], "Dzikir pendek yang rutin menenangkan hati lebih dari yang panjang tapi jarang."),
  "islam-5": m("Mana saja cara membaca Qur'an yang membekas?",
    ["Sedikit tapi rutin tiap hari", "Membaca artinya, bukan hanya bunyinya", "Menunggu waktu luang besar yang jarang datang", "Hanya membaca saat Ramadan"],
    [0, 1], "Sedikit, rutin, dan memahami artinya — itu yang menempel di hati."),
  "belajar-1": m("Mana saja yang membuat belajar membekas?",
    ["Sedikit tiap hari (terdistribusi)", "Maraton semalam sebelum ujian saja", "Mengulang pada jeda yang makin panjang", "Membaca ulang pasif berjam-jam tanpa mencoba mengingat"],
    [0, 2], "Belajar terdistribusi + ulangan berjeda mengalahkan maraton dan baca-ulang pasif."),
  "belajar-2": m("Mana saja contoh retrieval practice?",
    ["Menutup buku lalu mengucapkan kembali isinya", "Menjawab soal dari ingatan sebelum melihat kunci", "Menggarisbawahi semua kalimat di buku", "Membaca ringkasan orang lain saja"],
    [0, 1], "Mencoba mengingat dari kepala sendiri adalah latihan ingatan yang sebenarnya."),
  "belajar-3": m("Mana saja tanda kamu benar-benar paham?",
    ["Bisa menjelaskan dengan bahasa sederhana", "Bisa memberi contoh sendiri", "Hanya bisa menghafal kalimat buku persis sama", "Bingung saat ditanya dengan kata berbeda"],
    [0, 1], "Menjelaskan sederhana + contoh sendiri adalah bukti paham, bukan hafalan kalimat."),
  "belajar-4": m("Mana saja jadwal ulangan berjeda yang masuk akal?",
    ["Besok, lalu 3 hari, lalu seminggu", "Semua ulangan ditumpuk di satu malam", "Jeda makin panjang saat ingatan makin kuat", "Tidak pernah mengulang setelah paham sekali"],
    [0, 2], "Jeda yang memanjang (1→3→7→14 hari) melawan lupa dengan efisien."),
  "belajar-5": m("Mana saja yang termasuk fakta (bukan pendapat)?",
    ["“Air mendidih pada 100°C di tekanan udara normal”", "“Film ini paling bagus sepanjang masa”", "“Harga beras naik 5% bulan ini menurut data BPS”", "“Dia pasti orang jahat”"],
    [0, 2], "Fakta bisa diperiksa datanya; pendapat adalah penilaian yang bisa berbeda tiap orang."),
  "umum-1": m("Mana saja yang harus dihitung sebelum mengambil cicilan?",
    ["Total yang benar-benar dibayar sampai lunas", "Besar cicilan per bulan saja", "Biaya tambahan dan denda keterlambatan", "Warna barangnya"],
    [0, 2], "Total bayar + biaya tambahan menentukan mahal-murahnya cicilan, bukan cicilan bulanannya saja."),
  "umum-2": m("Mana saja yang benar soal sebab-akibat?",
    ["Dua hal terjadi bersamaan belum tentu yang satu menyebabkan yang lain", "Korelasi selalu berarti sebab-akibat", "Untuk menguji sebab, perlu membandingkan dengan yang tidak mendapat perlakuan", "Satu kejadian cukup membuktikan sebab"],
    [0, 2], "Bersamaan ≠ menyebabkan; pengujian butuh pembanding."),
  "umum-3": m("Mana saja yang membuat pesan tertulis jelas?",
    ["Maksud utama disebut di awal pesan", "Satu pesan satu urusan utama", "Semua urusan dicampur dalam satu paragraf panjang", "Tanpa menyebut waktu dan tempat yang dimaksud"],
    [0, 1], "Maksud di awal + satu urusan per pesan membuat pesan dipahami sekali baca."),
  "karier-1": m("Mana saja disiplin kerja yang terlihat atasan?",
    ["Datang dan menyelesaikan tugas tepat waktu", "Mengabari lebih awal bila ada hambatan", "Hilang tanpa kabar saat ada masalah", "Sering terlambat tapi banyak alasan"],
    [0, 1], "Tepat waktu + kabar lebih awal membangun reputasi bisa diandalkan."),
  "karier-2": m("Mana saja isi CV satu halaman yang jujur dan rapi?",
    ["Pengalaman dan keterampilan yang benar-benar dimiliki", "Kontak yang aktif dan mudah dihubungi", "Pengalaman karangan supaya terlihat hebat", "Semua riwayat hidup sejak kecil tanpa disaring"],
    [0, 1], "CV yang kuat itu jujur, relevan, dan mudah dihubungi — bukan karangan."),
  "karier-3": m("Mana saja pola bicara ke atasan yang tenang?",
    ["Sebut fakta masalahnya", "Sampaikan dampaknya ke pekerjaan", "Menyerang pribadi atasan", "Menghilang dan berharap masalah selesai sendiri"],
    [0, 1], "Fakta → dampak → usulan: pola yang aman untuk menyampaikan masalah ke atasan."),
};

/** Acak urutan pilihan secara deterministik per pelajaran+percobaan. */
export function shuffledMulti(q: MultiQ, seed: string): { options: string[]; answers: number[] } {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const idx = q.options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    const j = Math.abs(h) % (i + 1);
    const tmp = idx[i] ?? i;
    idx[i] = idx[j] ?? j;
    idx[j] = tmp;
  }
  return {
    options: idx.map((i) => q.options[i] ?? ""),
    answers: q.answers.map((a) => idx.indexOf(a)).sort((x, y) => x - y),
  };
}
