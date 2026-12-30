// Lapisan pendalaman + penilaian untuk tiap pelajaran perpustakaan.
// Setiap pelajaran punya: istilah kunci, penjelasan bertahap, studi kasus,
// ringkasan, rencana jika–maka bawaan yang spesifik, pilihan jawaban soal
// pertama yang masuk akal (menggantikan distraktor lama yang mudah ditebak),
// soal kedua berbentuk skenario, dan varian soal untuk ulangan tertunda.
// Posisi jawaban benar diacak deterministik per pelajaran+percobaan
// (lihat shuffledOptions) sehingga tidak menumpuk di satu posisi.

export interface CheckQ {
  q: string;
  options: string[];
  answer: number;
  hints: string[];
  why: string;
}

export interface LessonDeep {
  terms: [string, string][];
  steps: string[];
  caseText: string;
  summary: string;
  ifThen: { trigger: string; action: string };
  options1: string[];
  answer1: number;
  check2: CheckQ;
  reviewQ: CheckQ;
}

function q(qText: string, options: string[], answer: number, hints: string[], why: string): CheckQ {
  return { q: qText, options, answer, hints, why };
}

export const DEEP: Record<string, LessonDeep> = {
  // ---------- TIDUR & DISIPLIN (jalur fokus: materi mendalam) ----------
  "tidur-1": {
    terms: [
      ["Penundaan tidur balas dendam", "Menunda tidur untuk merebut kembali rasa waktu bebas yang hilang di siang hari."],
      ["Jeda milik sendiri", "Waktu singkat tanpa kewajiban yang benar-benar dipilih sendiri, bukan sisa tenaga."],
    ],
    steps: [
      "Kenali polanya: siang penuh kewajiban, malam terasa satu-satunya waktu bebas, maka otak menagihnya lewat scroll.",
      "Penuhi kebutuhan jeda lebih awal: 15–20 menit santai pilihanmu sendiri di sore hari, tanpa HP yang memancing.",
      "Tutup hari dengan sinyal selesai: lampu redup, HP jauh, dan satu kalimat rencana besok.",
      "Ukur hasilnya seminggu: dorongan scroll tengah malam biasanya melemah bila jeda sore terpenuhi.",
    ],
    caseText:
      "Kasus: Bima pulang kerja jam 21.00, langsung membantu urusan rumah, baru jam 23.30 merasa bebas lalu scroll sampai 02.00. Setelah ia mengambil 20 menit duduk santai sepulang kerja tanpa kewajiban, jam rebahannya maju ke 00.30 dalam seminggu — bukan karena tekad malamnya menguat, tapi karena tagihan jedanya sudah dibayar sore hari.",
    summary:
      "Begadang sering bukan soal tidak mengantuk, tapi kebutuhan waktu bebas yang belum terpenuhi. Bayar jeda itu di sore hari dan buat malam terasa selesai, bukan dirampas.",
    ifThen: { trigger: "Jika selesai makan malam", action: "maka aku ambil jeda 15 menit milikku sendiri, lalu redupkan lampu dan jauhkan HP" },
    options1: [
      "Karena malam terasa satu-satunya waktu bebas, jadi otak menagih jeda yang hilang siang hari",
      "Karena tubuhnya memang tidak butuh tidur sebanyak orang lain pada umumnya",
      "Karena ia belum cukup lelah secara fisik untuk bisa tertidur lebih awal, jadi perlu olahraga malam",
    ],
    answer1: 0,
    check2: q(
      "Skenario: Dita kerja sampai malam, lalu scroll sampai jam 2 padahal mengantuk. Langkah pertama yang paling sesuai materi?",
      [
        "Memaksa tidur jam 22.00 mulai malam ini juga dan menahan diri di kasur walau belum mengantuk",
        "Mengambil jeda milik sendiri di sore hari dan menutup hari dengan sinyal selesai",
        "Minum kopi sore agar tidak mengantuk saat scroll",
      ],
      1,
      ["Ingat kata “menagih”.", "Kebutuhan jedanya dibayar lebih awal."],
      "Dorongan tengah malam melemah bila kebutuhan jeda terpenuhi lebih awal.",
    ),
    reviewQ: q(
      "Dari ingatan: seseorang begadang bukan karena tidak mengantuk. Penjelasan yang paling tepat?",
      [
        "Ia menagih waktu bebas yang tidak ia dapatkan di siang hari",
        "Jam tubuhnya rusak permanen dan tidak bisa digeser lagi",
        "Ia kurang berolahraga sehingga energinya berlebih di malam hari",
      ],
      0,
      ["Hubungannya dengan siang yang penuh kewajiban."],
      "Itulah penundaan tidur balas dendam: jeda ditagih tengah malam.",
    ),
  },
  "tidur-2": {
    terms: [
      ["Ritme sirkadian", "Jam tubuh 24 jam yang mengatur kapan mengantuk dan kapan segar."],
      ["Geseran bertahap", "Memajukan jam rebahan sekitar 15 menit tiap beberapa hari, bukan sekaligus."],
    ],
    steps: [
      "Catat jam rebahan aslimu 3 malam terakhir; itu titik mulai yang jujur, bukan target impian.",
      "Malam ini rebahan 15 menit lebih awal dari biasanya; yang ditepati jam rebahannya, bukan harus langsung tertidur.",
      "Pertahankan 2–3 hari, lalu geser 15 menit lagi. Sepuluh geseran kecil membawa jam 02.00 ke 23.30.",
      "Bila satu malam meleset, kembali ke geseran terakhir yang bertahan — jangan mulai dari nol dan jangan menggandakan target.",
    ],
    caseText:
      "Kasus: Rudi memaksa tidur jam 22.00 dari biasanya 01.00; ia gelisah dua jam, menyerah, dan merasa gagal. Bulan berikutnya ia menggeser 15 menit tiap 3 hari dan sampai di 23.45 tanpa satu malam pun berperang dengan kasur.",
    summary:
      "Jam tubuh berubah belasan menit per hari. Geseran 15 menit yang bertahan mengalahkan lompatan 2 jam yang runtuh.",
    ifThen: { trigger: "Jika jam menunjukkan 15 menit sebelum target rebahan", action: "maka aku matikan layar, redupkan lampu, dan rebahan walau belum mengantuk" },
    options1: [
      "Langsung dua jam lebih awal agar tubuh cepat terbiasa dengan jam baru",
      "Tidak tidur semalam agar besok malam mengantuk berat dan tertidur awal",
      "Lima belas menit lebih awal tiap beberapa hari sampai mencapai target",
    ],
    answer1: 2,
    check2: q(
      "Skenario: target akhir tidur 23.30, sekarang rebahan 01.30. Rencana minggu ini yang paling realistis?",
      [
        "Rebahan 01.15 beberapa hari, lalu 01.00, sambil menjaga jam bangun tetap",
        "Rebahan 23.30 malam ini dan menahan diri sampai tertidur",
        "Tidur siang dua jam agar malam bisa begadang lebih segar dan bangun tetap pagi",
      ],
      0,
      ["Arah minggu ini, bukan sempurna malam ini.", "Jam bangun adalah jangkarnya."],
      "Geseran kecil tidak dilawan tubuh sehingga bisa diulang sampai jadi kebiasaan.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa memaksa tidur dua jam lebih awal biasanya gagal?",
      [
        "Karena kasurnya kurang nyaman untuk tidur lebih awal dibanding larut malam, begitu juga bantalnya",
        "Karena jam tubuh hanya bergeser bertahap; memaksa membuat gelisah lalu menyerah",
        "Karena tidur awal membuat bangun terlalu pagi dan hari terasa panjang",
      ],
      1,
      ["Ritme sirkadian berubah belasan menit per hari."],
      "Tubuh melawan lompatan besar, menerima geseran kecil.",
    ),
  },
  "tidur-3": {
    terms: [
      ["Jangkar pagi", "Jam bangun tetap plus cahaya terang pagi yang menyetel jam tubuh untuk malamnya."],
      ["Sinyal cahaya", "Cahaya terang di pagi hari memberi tahu otak bahwa hari dimulai; kantuk datang 14–16 jam kemudian."],
    ],
    steps: [
      "Tetapkan satu jam bangun dan tepati tiap hari, termasuk hari libur, selama dua minggu pertama.",
      "Dalam 30 menit setelah bangun, kena cahaya luar 5–10 menit: teras, jalan ke warung, atau jendela terang.",
      "Bergerak ringan di pagi hari memperkuat sinyalnya; kopi boleh, tapi bukan pengganti cahaya.",
      "Malamnya perhatikan jam kantuk datang; biasanya ia maju sendiri tanpa dipaksa.",
    ],
    caseText:
      "Kasus: Sari bangun tidak menentu antara 05.30–09.00 dan tidurnya melayang sampai 01.00. Setelah dua minggu bangun tetap 06.00 dan jalan pagi kena matahari, jam 23.00 matanya sudah berat sendiri.",
    summary:
      "Perbaiki tidur dari pagi: jam bangun tetap dan cahaya pagi menyetel kantuk malam yang teratur.",
    ifThen: { trigger: "Jika alarm bangun berbunyi", action: "maka aku langsung berdiri, buka pintu/jendela, dan kena cahaya luar 5 menit" },
    options1: [
      "Tekad yang lebih keras sesaat sebelum rebahan di malam hari",
      "Jam bangun yang tetap ditambah cahaya terang di pagi hari",
      "Kopi yang lebih banyak di siang hari agar malamnya lelah",
    ],
    answer1: 1,
    check2: q(
      "Skenario: jam tidurmu melayang makin larut tiap hari. Perubahan pertama yang paling kuat?",
      [
        "Menetapkan jam bangun tetap dan kena cahaya pagi, walau tidur belum ideal",
        "Menambah durasi tidur siang agar tidak mengantuk di sore hari setelah pulang kerja",
        "Mengganti kasur dan bantal dengan yang lebih empuk dan sejuk",
      ],
      0,
      ["Kantuk malam diatur dari pagi.", "Sinyal cahaya menyetel jam tubuh."],
      "Jangkar pagi membuat kantuk malam bisa ditebak lagi.",
    ),
    reviewQ: q(
      "Dari ingatan: apa peran cahaya pagi untuk tidur malam?",
      [
        "Membuat badan lelah sehingga malam cepat mengantuk",
        "Menghangatkan tubuh agar malam terasa lebih sejuk dan cepat mengantuk",
        "Memberi sinyal jam tubuh; kantuk teratur datang belasan jam kemudian",
      ],
      2,
      ["Sinyal ke otak di pagi hari."],
      "Cahaya pagi menyetel ritme sirkadian untuk malamnya.",
    ),
  },
  "tidur-4": {
    terms: [
      ["Ritual penutup", "Rutinitas singkat sebelum tidur yang memberi sinyal hari selesai."],
      ["Pikiran menggantung", "Tugas dan rencana yang belum ditulis sehingga terus dijaga otak semalaman."],
    ],
    steps: [
      "Lima menit sebelum rebahan, tulis tiga hal untuk besok di kertas atau catatan HP, lalu tutup catatannya.",
      "Siapkan satu benda untuk pagi: baju, tas, atau gelas air; pagi yang siap membuat malam lebih tenang.",
      "Rapikan satu sudut kecil saja; tujuannya sinyal selesai, bukan rumah sempurna.",
      "Rebahan dengan lampu redup dan HP jauh; bila pikiran datang, ingatkan diri: sudah ditulis.",
    ],
    caseText:
      "Kasus: Andi sering terbangun jam 3 pagi memikirkan pekerjaan. Setelah menulis daftar besok sebelum tidur selama seminggu, ia tertidur lebih cepat dan jarang terbangun memikirkan tugas.",
    summary:
      "Otak sulit tidur bila hari terasa belum ditutup. Tulis rencana besok, siapkan pagi, dan beri sinyal selesai.",
    ifThen: { trigger: "Jika selesai sikat gigi malam ini", action: "maka aku tulis tiga hal untuk besok lalu rebahan tanpa membuka HP lagi" },
    options1: [
      "Karena menulis membuat tangan dan mata lelah sehingga cepat mengantuk",
      "Karena otak berhenti menjaga pikiran yang sudah ditulis dan hari terasa selesai",
      "Karena daftar tugas membuat besok terasa lebih ringan untuk dijalani sejak pagi",
    ],
    answer1: 1,
    check2: q(
      "Skenario: badan lelah tapi pikiran ramai soal besok saat rebahan. Langkah ritual penutup yang tepat?",
      [
        "Membuka HP untuk memeriksa semua pesan sekali lagi sebelum rebahan dan tidur",
        "Menulis tiga hal untuk besok, menyiapkan satu benda pagi, lalu rebahan",
        "Memikirkan semua kemungkinan besok sampai tuntas di kasur",
      ],
      1,
      ["Tab yang belum ditutup.", "Di kertas ia selesai, di kasur ia berputar."],
      "Menulis memindahkan pikiran dari kepala ke kertas.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa pikiran berputar saat rebahan walau badan lelah?",
      [
        "Karena hari terasa belum ditutup dan otak menjaga pikiran yang menggantung",
        "Karena badan belum cukup lelah untuk bisa tertidur",
        "Karena kamar terlalu sunyi sehingga pikiran terdengar keras",
      ],
      0,
      ["Ritual penutup memberi sinyal selesai."],
      "Pikiran menggantung dijaga otak sampai ditulis atau ditutup.",
    ),
  },
  "tidur-5": {
    terms: [
      ["Masa peralihan", "Waktu membosankan sebelum tidur agar otak turun dari mode siaga."],
      ["Waktu paruh kafein", "Separuh kafein masih ada di tubuh 5–6 jam setelah diminum."],
    ],
    steps: [
      "Tiga puluh menit sebelum rebahan: redupkan layar, aktifkan jangan ganggu, taruh HP di luar jangkauan bantal.",
      "Isi masa peralihan dengan hal membosankan: mandi air hangat, baca ringan, dzikir, atau peregangan pelan.",
      "Kafein terakhir sebelum jam 14.00; ganti kopi sore dengan air atau minuman tanpa kafein.",
      "Bila terbangun tengah malam, jangan membuka HP; cahaya dan isi layar menyalakan lagi mode siaga.",
    ],
    caseText:
      "Kasus: Budi ngopi jam 16.00 dan scroll sampai rebahan; ia merasa kebal kafein karena tetap bisa tertidur, tapi bangun tidak segar. Setelah kafein berhenti jam 14.00 dan HP di luar kamar jam 23.00, ia mengantuk sendiri sebelum tengah malam dan bangun lebih segar.",
    summary:
      "Layar yang memancing emosi dan kafein sore menjaga otak tetap siaga. Beri masa peralihan 30 menit dan batas kafein jam 14.00.",
    ifThen: { trigger: "Jika sudah 30 menit sebelum target rebahan", action: "maka aku cas HP di luar jangkauan bantal dan aktifkan mode jangan ganggu" },
    options1: [
      "Karena kafein membuat perut lapar sehingga tidur terganggu tengah malam",
      "Karena separuh kafein masih bekerja di tubuh berjam-jam setelah diminum",
      "Karena kopi sore membuat jadwal makan malam ikut bergeser lebih larut",
    ],
    answer1: 1,
    check2: q(
      "Skenario: kamu bisa tertidur walau ngopi malam, tapi bangun tidak segar. Penjelasan yang paling masuk akal?",
      [
        "Kafein memotong tidur dalam tanpa terasa, walau tetap bisa tertidur",
        "Kopi malam membuat mimpi lebih banyak sehingga tidur terasa pendek",
        "Bangun tidak segar pasti karena kasur yang sudah lama dipakai",
      ],
      0,
      ["Bisa tertidur bukan berarti tidur dalam.", "Waktu paruh kafein 5–6 jam."],
      "Kafein mengurangi kualitas tidur dalam secara diam-diam.",
    ),
    reviewQ: q(
      "Dari ingatan: dua aturan praktis soal HP dan kafein sebelum tidur?",
      [
        "HP boleh sampai mengantuk; kafein boleh asal tidak terasa efeknya",
        "HP dijauhkan 30 menit sebelum rebahan; kafein terakhir sebelum jam 14.00",
        "HP dimatikan total seharian; kafein dilarang sama sekali selamanya tanpa kecuali",
      ],
      1,
      ["Masa peralihan dan batas jam 14.00."],
      "Dua aturan itu menurunkan mode siaga otak sebelum tidur.",
    ),
  },
  "tidur-6": {
    terms: [
      ["Kebutuhan tidur dewasa", "Umumnya 7–9 jam per malam untuk kebanyakan orang dewasa."],
      ["Tanda bahaya tidur", "Mendengkur keras dengan napas berhenti, kantuk siang berat, atau sulit tidur berminggu-minggu."],
    ],
    steps: [
      "Hitung rata-rata jam tidurmu 3 malam terakhir dengan jujur, dari rebahan sampai bangun.",
      "Bandingkan dengan kebutuhan 7–9 jam; kekurangan 1 jam tiap malam adalah utang yang terasa di fokus dan emosi.",
      "Perbaiki dengan geseran 15 menit dan jangkar pagi, bukan dengan tidur balas dendam di akhir pekan.",
      "Bila ada tanda bahaya, periksakan ke puskesmas/dokter; itu langkah kuat, bukan kelemahan.",
    ],
    caseText:
      "Kasus: Tono tidur 5 jam dan merasa sudah terbiasa, tapi sering salah hitung dan mudah marah. Dua minggu tidur 7 jam, dua hal itu membaik nyata — rasa terbiasa ternyata menipu.",
    summary:
      "Dewasa butuh 7–9 jam. Kurang tidur kronis menurunkan kinerja walau terasa terbiasa; tanda bahaya tertentu wajib diperiksa.",
    ifThen: { trigger: "Jika bangun pagi", action: "maka aku catat jam rebahan dan jam bangun semalam, satu baris saja" },
    options1: [
      "Mengantuk sekali setelah makan siang yang sangat kenyang di kantor",
      "Mimpi yang terasa aneh dan mengganggu semalam",
      "Mendengkur keras disertai napas berhenti sesaat saat tidur",
    ],
    answer1: 2,
    check2: q(
      "Skenario: temanmu tidur 5 jam, merasa biasa saja, tapi sering salah dan mudah marah. Penjelasan materinya?",
      [
        "Ia memang berbakat tidur sedikit dan tidak perlu berubah",
        "Rasa terbiasa menipu; kinerja tetap turun pada kurang tidur kronis",
        "Ia hanya butuh kopi lebih banyak agar fokusnya kembali",
      ],
      1,
      ["Terbiasa bukan berarti tidak terdampak.", "Kebutuhan dewasa 7–9 jam."],
      "Kurang tidur kronis menurunkan fokus dan emosi walau terasa biasa.",
    ),
    reviewQ: q(
      "Dari ingatan: berapa kebutuhan tidur kebanyakan orang dewasa?",
      [
        "Empat sampai lima jam sudah cukup untuk semua orang",
        "Tujuh sampai sembilan jam per malam pada umumnya",
        "Sebanyak mungkin, makin lama selalu makin sehat",
      ],
      1,
      ["Konsensus kedokteran tidur."],
      "7–9 jam adalah rentang kebutuhan umum orang dewasa.",
    ),
  },

  // ---------- MENGENDALIKAN DIRI & KEBIASAAN (jalur fokus) ----------
  "kendali-1": {
    terms: [
      ["Prokrastinasi", "Menunda dengan sukarela tugas yang diniatkan, padahal tahu itu merugikan diri sendiri."],
      ["Langkah pertama", "Bagian tugas yang paling kecil dan konkret; di sinilah penundaan biasanya macet."],
    ],
    steps: [
      "Sebutkan tugas yang ditunda dan rasa tidak nyaman di menit pertamanya: bosan, bingung, atau takut dinilai.",
      "Kecilkan langkah pertama sampai terasa hampir terlalu mudah: membuka dokumen, menulis judul, menyiapkan alat.",
      "Kerjakan versi 2 menit itu sekarang; boleh berhenti setelahnya tanpa rasa bersalah.",
      "Catat apa yang terjadi: biasanya kelanjutan terasa lebih ringan daripada bayangannya.",
    ],
    caseText:
      "Kasus: Nina menunda laporan seminggu dan tiap malam merasa bersalah — itu bukti niatnya ada. Saat ia hanya membuka dokumen dan menulis judul, 20 menit kemudian laporannya jalan. Yang macet bukan niatnya, tapi langkah pertamanya.",
    summary:
      "Menunda bukan sekadar malas: niat ada, tapi langkah pertama macet oleh rasa tidak nyaman. Kecilkan langkah pertama sampai bisa dimulai 2 menit.",
    ifThen: { trigger: "Jika teringat tugas yang kutunda", action: "maka aku kerjakan versi 2 menitnya sekarang, boleh berhenti setelah itu" },
    options1: [
      "Tidak punya niat sama sekali untuk mengerjakan tugasnya",
      "Menunda tugas yang sudah diniatkan padahal tahu itu merugikan diri",
      "Tidak mengetahui sama sekali tugas apa yang harus dikerjakan",
    ],
    answer1: 1,
    check2: q(
      "Skenario: seseorang menunda tugas, tiap malam kepikiran dan merasa bersalah. Kesimpulan yang paling tepat?",
      [
        "Ia malas dan tidak peduli pada tugasnya sama sekali sejak awal dan memang tidak berniat berubah",
        "Niatnya ada; yang macet adalah langkah pertamanya karena rasa tidak nyaman",
        "Ia harus menunggu motivasi besar datang sebelum mulai",
      ],
      1,
      ["Rasa bersalah menunjukkan niat.", "Label malas tidak memperbaiki langkah."],
      "Prokrastinasi adalah niat yang macet di langkah pertama.",
    ),
    reviewQ: q(
      "Dari ingatan: apa beda prokrastinasi dengan sekadar malas?",
      [
        "Prokrastinasi menunda tugas yang diniatkan dan tahu itu merugikan",
        "Prokrastinasi hanya terjadi pada orang yang sangat sibuk",
        "Tidak ada bedanya, keduanya soal tidak mau berusaha sama sekali",
      ],
      0,
      ["Niat ada, langkah pertama macet."],
      "Definisi Steel (2007): penundaan sukarela yang disadari merugikan.",
    ),
  },
  "kendali-2": {
    terms: [
      ["Pemicu", "Situasi, benda, atau rasa yang menyalakan dorongan perilaku lama."],
      ["Lega sesaat", "Hadiah langsung berupa hilangnya rasa tidak nyaman, yang mengajari otak mengulang penundaan."],
    ],
    steps: [
      "Petakan lingkaranmu: pemicu apa, perilaku apa, lega sesaat apa yang didapat.",
      "Ubah lingkungan sebelum pemicu muncul: HP di ruangan lain, alat disiapkan, langkah pertama ditulis.",
      "Beri hadiah kecil setelah memulai, bukan setelah selesai: misalnya minuman enak setelah 10 menit pertama.",
      "Tinjau seminggu sekali pemicu mana yang paling sering menang, lalu atur ulang lingkungannya.",
    ],
    caseText:
      "Kasus: setiap mau belajar, Fajar membuka HP sebentar dan hilang satu jam. Setelah HP ditaruh di dapur selama 15 menit pertama, belajarnya jalan tanpa perlawanan besar. Lingkungannya yang berubah, bukan tekadnya yang tiba-tiba kuat.",
    summary:
      "Menunda diperkuat lega sesaat. Putus lingkarannya dengan mengatur pemicu dan lingkungan sebelum dorongan muncul.",
    ifThen: { trigger: "Jika mau mulai tugas hari ini", action: "maka aku taruh HP di ruangan lain selama 10 menit pertama" },
    options1: [
      "Karena tugasnya menjadi makin sulit dari hari ke hari",
      "Karena waktu yang tersisa makin sedikit sehingga makin panik",
      "Karena lega sesaat mengajari otak untuk menunda lagi besok",
    ],
    answer1: 2,
    check2: q(
      "Skenario: tiap mau belajar kamu membuka HP dan hilang satu jam. Intervensi paling kuat menurut materi?",
      [
        "Berjanji lebih keras untuk tidak membuka HP saat belajar setiap malam sebelum tidur",
        "Menaruh HP di ruangan lain selama menit-menit pertama belajar",
        "Belajar lebih lama sebagai hukuman setiap kali membuka HP",
      ],
      1,
      ["Mengubah lingkungan mengalahkan melawan dorongan.", "Atur pemicu sebelum muncul."],
      "Lingkungan yang diatur membuat perilaku baik jadi jalan termudah.",
    ),
    reviewQ: q(
      "Dari ingatan: urutan lingkaran penundaan yang benar?",
      [
        "Pemicu muncul, menunda, lega sesaat, dorongan menunda menguat",
        "Lega sesaat, pemicu muncul, tugas selesai, rasa bangga",
        "Tugas sulit, tekad kuat, menunda, tugas menjadi mudah dengan sendirinya",
      ],
      0,
      ["Hadiah langsung memperkuat perilaku."],
      "Lega sesaat adalah hadiah yang memperkuat penundaan.",
    ),
  },
  "kendali-3": {
    terms: [
      ["Rencana jika–maka", "Keputusan di muka berbentuk: jika pemicu X terjadi, maka aku melakukan langkah Y."],
      ["Pemicu yang jelas", "Momen harian yang pasti terjadi, misalnya setelah makan malam atau setelah bangun."],
    ],
    steps: [
      "Pilih satu pemicu harian yang stabil: setelah bangun, setelah makan, setelah salat, setelah pulang.",
      "Tempelkan satu langkah pertama yang kecil dan konkret pada pemicu itu, lengkap dengan tempatnya.",
      "Tulis rencananya dan tempel di tempat yang pasti terlihat saat pemicu terjadi.",
      "Bila gagal, periksa pemicunya: mungkin kurang jelas atau langkahnya terlalu besar; perbaiki, jangan menyalahkan diri.",
    ],
    caseText:
      "Kasus: “Besok olahraga” gagal tiga hari berturut-turut. “Setelah bangun dan cuci muka, aku jalan 10 menit keliling blok” berhasil empat hari. Bedanya bukan niat, tapi kejelasan pemicu dan langkah pertamanya.",
    summary:
      "Niat kabur kalah oleh kelelahan; rencana jika–maka menang karena keputusan sudah dibuat sebelum momennya tiba.",
    ifThen: { trigger: "Jika selesai makan malam", action: "maka aku kerjakan langkah pertama rencanaku selama 5 menit di tempat yang sudah kutentukan" },
    options1: [
      "Pokoknya besok aku akan belajar lebih rajin dari hari ini",
      "Aku harus menjadi orang yang lebih disiplin mulai sekarang",
      "Setelah makan malam, aku membuka buku satu halaman di meja",
    ],
    answer1: 2,
    check2: q(
      "Skenario: niat “nanti malam belajar” selalu kalah oleh lelah. Perbaikan sesuai materi?",
      [
        "Menambah niat yang lebih kuat dan target yang lebih besar",
        "Mengubahnya jadi: setelah makan malam, buka buku satu halaman di meja",
        "Menunggu malam ketika badan terasa segar dan bersemangat",
      ],
      1,
      ["Pemicu jelas + langkah pertama kecil.", "Keputusan dibuat di muka."],
      "Rencana jika–maka menghilangkan negosiasi saat lelah.",
    ),
    reviewQ: q(
      "Dari ingatan: dua unsur wajib rencana jika–maka?",
      [
        "Target besar dan tenggat yang ketat untuk memaksa diri",
        "Pemicu yang jelas dan langkah pertama yang konkret",
        "Hadiah besar dan hukuman bila rencana tidak dijalankan",
      ],
      1,
      ["Implementation intentions, Gollwitzer & Sheeran (2006)."],
      "Pemicu dikenali otak, langkahnya sudah ditentukan.",
    ),
  },
  "kendali-4": {
    terms: [
      ["Konteks yang sama", "Momen dan tempat yang berulang sehingga perilaku menjadi otomatis."],
      ["Otomatisasi", "Keadaan ketika kebiasaan berjalan tanpa banyak berpikir atau bernegosiasi."],
    ],
    steps: [
      "Pilih kebiasaan versi 2 menit dan tempelkan pada momen yang sudah pasti terjadi tiap hari.",
      "Ulangi di konteks yang sama; konsistensi momen mengalahkan besarnya target.",
      "Bila bolong sehari, lanjutkan besok tanpa menggandakan; bolong tidak merusak prosesnya.",
      "Setelah terasa otomatis, naikkan sedikit: 2 menit menjadi 5, satu halaman menjadi tiga.",
    ],
    caseText:
      "Kasus: Rina membaca satu halaman setelah salat Isya. Sebulan kemudian ia membaca lima halaman tanpa memaksa, karena momennya sudah otomatis. Yang membangunnya bukan target besar, tapi pengulangan di konteks yang sama.",
    summary:
      "Kebiasaan menempel dari pengulangan kecil di konteks yang sama selama berminggu-minggu; bolong sehari tidak merusaknya.",
    ifThen: { trigger: "Jika momen jangkarku tiba (setelah bangun/makan/salat)", action: "maka aku lakukan kebiasaan 2 menitku sebelum membuka HP" },
    options1: [
      "Target yang besar sejak awal agar hasilnya cepat terlihat",
      "Pengulangan kecil dalam konteks yang sama secara rutin",
      "Tidak boleh bolong sehari pun agar rangkaian tidak rusak",
    ],
    answer1: 1,
    check2: q(
      "Skenario: kamu bolong satu hari dari kebiasaan barumu. Reaksi yang sesuai penelitian kebiasaan?",
      [
        "Mulai lagi dari nol karena rangkaian sudah rusak total dan tidak berarti",
        "Lanjutkan besok seperti biasa; bolong sehari tidak merusak proses",
        "Gandakan target besok untuk menebus hari yang bolong",
      ],
      1,
      ["Lally dkk. (2010): bolong sesekali tidak merusak.", "Yang merusak adalah berhenti total."],
      "Otomatisasi dibangun pengulangan, bukan kesempurnaan rangkaian.",
    ),
    reviewQ: q(
      "Dari ingatan: apa yang paling menentukan kebiasaan menempel?",
      [
        "Pengulangan dalam konteks yang sama sampai menjadi otomatis",
        "Motivasi yang tinggi di hari pertama memulai kebiasaan dan semangat awalnya",
        "Target besar yang membuat hasil cepat terasa nyata",
      ],
      0,
      ["Konsistensi konteks mengalahkan intensitas."],
      "Konteks yang sama adalah mesin otomatisasi kebiasaan.",
    ),
  },
  "kendali-5": {
    terms: [
      ["Gelombang dorongan", "Dorongan sesaat yang naik, memuncak beberapa menit, lalu turun sendiri bila tidak diberi makan."],
      ["Jeda 10 menit", "Menunda keputusan 10 menit sambil mengubah posisi/lingkungan sampai puncak gelombang lewat."],
    ],
    steps: [
      "Saat dorongan datang, sebutkan dalam hati: ini gelombang, ia akan memuncak lalu turun.",
      "Berdiri, pindah tempat, cuci muka atau minum air; ubah lingkungan, bukan hanya menahan diri di tempat.",
      "Tunggu 10 menit sebelum memutuskan apa pun; kebanyakan dorongan sudah turun sebelum waktunya habis.",
      "Bila tetap kalah sekali, catat pemicunya sebagai data untuk mengatur lingkungan besok — tanpa label, tanpa malu berlebihan.",
    ],
    caseText:
      "Kasus: saat dorongan scroll tengah malam datang, Dedi berdiri, cuci muka, dan menunggu 10 menit sambil minum air. Sering kali dorongannya sudah turun sebelum 10 menit habis, dan ia kembali rebahan.",
    summary:
      "Dorongan adalah gelombang yang memuncak lalu turun. Jeda 10 menit plus ganti lingkungan melewati puncaknya; kalah sekali adalah data, bukan vonis.",
    ifThen: { trigger: "Jika dorongan yang ingin kukurangi datang", action: "maka aku berdiri, cuci muka, dan menunggu 10 menit sebelum memutuskan" },
    options1: [
      "Melawannya dengan tekad sekuat mungkin sambil tetap di tempat dan memejamkan mata",
      "Memberi jeda 10 menit dan mengubah lingkungan, lalu memutuskan lagi",
      "Menghukum diri sendiri agar kapok dan tidak mengulanginya",
    ],
    answer1: 1,
    check2: q(
      "Skenario: dorongan kuat datang saat kamu lelah dan sendirian malam hari. Langkah pertama terbaik?",
      [
        "Menunggu di tempat yang sama sambil menahan diri sekuatnya sampai dorongan lewat",
        "Berdiri, pindah tempat, cuci muka, jeda 10 menit sebelum memutuskan",
        "Berjanji besok akan berhenti total selamanya mulai sekarang",
      ],
      1,
      ["Gelombang memuncak lalu turun.", "Ubah lingkungan, bukan hanya tekad."],
      "Jeda dan ganti lingkungan melewati puncak dorongan.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa jeda 10 menit bekerja melawan dorongan sesaat?",
      [
        "Karena dorongan naik seperti gelombang, memuncak, lalu turun sendiri",
        "Karena sepuluh menit cukup untuk melupakan semua tujuan hidup",
        "Karena tubuh menjadi lelah berdiri sehingga dorongan hilang dengan sendirinya",
      ],
      0,
      ["Puncak gelombang hanya beberapa menit."],
      "Jeda memberi otak waktu ingat tujuan yang lebih besar.",
    ),
  },
  "kendali-6": {
    terms: [
      ["Lapse (terlewat)", "Satu kali rencana tidak jalan; data untuk diperbaiki, bukan vonis."],
      ["Pemulihan cepat", "Kembali jalan dari versi paling ringan pada hari yang sama atau besoknya."],
    ],
    steps: [
      "Sebutkan penyebab bolongnya dengan jujur: lelah, lupa, pemicu hilang, atau target terlalu besar.",
      "Kecilkan langkah berikutnya jadi separuhnya dan jalankan hari ini juga.",
      "Perbaiki pemicunya bila perlu: pindahkan jam, siapkan alat malam sebelumnya, tempel pengingat.",
      "Ukur disiplin dari kecepatan kembali, bukan dari tidak pernah bolong.",
    ],
    caseText:
      "Kasus: setelah tiga hari tidak jalan pagi, Wati tidak memaksa satu jam. Ia jalan lima menit hari itu, dan minggu berikutnya ritmenya kembali. Target dobel justru akan membuatnya menunda lebih lama.",
    summary:
      "Bolong adalah data. Kecilkan langkah, perbaiki pemicu, dan kembali hari ini dari versi paling ringan.",
    ifThen: { trigger: "Jika rencanaku terlewat hari ini", action: "maka aku jalankan versi separuhnya hari ini juga, tanpa target dobel besok" },
    options1: [
      "Target besok dibuat dua kali lipat sebagai hukuman yang adil",
      "Berhenti sekalian karena rangkaian sudah terlanjur rusak",
      "Kecilkan langkah dan mulai lagi hari ini dari versi ringan",
    ],
    answer1: 2,
    check2: q(
      "Skenario: rencana belajarmu bolong tiga hari dan kamu merasa sudah rusak. Langkah pemulihan yang benar?",
      [
        "Belajar tiga kali lipat malam ini untuk menebus semuanya",
        "Belajar versi 5 menit hari ini dan perbaiki pemicu jamnya",
        "Menunggu awal bulan depan untuk memulai dari awal lagi",
      ],
      1,
      ["Data, bukan vonis.", "Keberanian kembali lebih penting dari rangkaian."],
      "Langkah kecil yang jalan lagi memulihkan ritme.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa menghukum diri setelah bolong membuat makin berhenti?",
      [
        "Karena target hukuman terasa makin menakutkan sehingga makin ditunda",
        "Karena hukuman membuat tubuh terlalu lelah untuk bergerak keesokan harinya",
        "Karena orang lain akan tahu dan ikut menghakimi kegagalan itu",
      ],
      0,
      ["Target dobel memperpanjang penundaan."],
      "Hukuman menaikkan rasa tidak nyaman yang memicu penundaan.",
    ),
  },

  // ---------- BADAN KUAT & MAKAN ----------
  "tubuh-1": {
    terms: [
      ["Isi Piringku", "Panduan Kemenkes: separuh piring sayur-buah, separuh lagi makanan pokok dan lauk protein."],
      ["Makan teratur", "Jam makan kurang lebih tetap tiga kali sehari, walau menunya sederhana."],
    ],
    steps: [
      "Tetapkan tiga jam makan yang realistis dengan jadwal kerjamu dan tepati seminggu.",
      "Sarapan sederhana tetap dihitung: telur dan roti/nasi kecil lebih baik daripada kosong.",
      "Isi piring mengikuti Isi Piringku sebisanya; tidak harus sempurna di setiap makan.",
      "Catat jam makanmu; keteraturan biasanya memulihkan nafsu makan berikutnya.",
    ],
    caseText:
      "Kasus: Joko melewatkan sarapan, makan besar jam 15.00, lalu tidak lapar malam dan lemas. Setelah sarapan sederhana tiap pagi, nafsu makan siang dan malamnya ikut membaik dalam dua minggu.",
    summary: "Teratur mengalahkan sempurna: jam makan tetap memutus lingkaran lemas dan tidak nafsu makan.",
    ifThen: { trigger: "Jika jam makanku tiba", action: "maka aku makan walau sederhana, sebelum membuka HP untuk scroll" },
    options1: [
      "Menu diet ketat dari internet yang harus diikuti persis tanpa kecuali",
      "Suplemen mahal agar nafsu makan kembali dengan cepat",
      "Jam makan teratur tiga kali sehari, walau menunya sederhana",
    ],
    answer1: 2,
    check2: q(
      "Skenario: badan lemas, sarapan sering lewat, malam tidak lapar. Langkah pertama?",
      [
        "Menetapkan jam makan teratur dan sarapan sederhana tiap pagi",
        "Makan sangat banyak sekali duduk di malam hari",
        "Menunggu nafsu makan datang sendiri baru mulai makan seperti biasanya",
      ],
      0,
      ["Lingkaran diputus dari keteraturan.", "Teratur mengalahkan sempurna."],
      "Keteraturan memulihkan nafsu makan dan energi.",
    ),
    reviewQ: q(
      "Dari ingatan: isi piring yang dianjurkan Kemenkes?",
      [
        "Seluruhnya makanan pokok agar kenyang lebih lama sampai malam hari",
        "Separuh sayur dan buah, separuh makanan pokok dan lauk protein",
        "Sebagian besar lauk berprotein, sayur boleh dilewatkan",
      ],
      1,
      ["Isi Piringku."],
      "Separuh sayur-buah, separuh pokok dan protein.",
    ),
  },
  "tubuh-2": {
    terms: [
      ["Protein", "Bahan bangunan otot dan jaringan; kebutuhan aktif umumnya 1,2–1,6 g per kg berat badan."],
      ["Aturan telapak tangan", "Satu sumber protein sebesar telapak tangan di tiap makan utama."],
    ],
    steps: [
      "Pilih protein murah yang mudah didapat: telur, tempe, tahu, ikan kembung/teri, ayam, susu, kacang.",
      "Pastikan tiap makan utama ada satu sumber protein sebesar telapak tangan.",
      "Siapkan stok sederhana di rumah agar tidak bergantung pada jajan.",
      "Nilai seminggu: protein rutin lebih penting daripada satu hari makan daging banyak.",
    ],
    caseText:
      "Kasus: telur rebus pagi, tempe siang, ikan kembung malam — kebutuhan protein Rudi terpenuhi tanpa suplemen, dengan biaya yang masuk akal untuk penghasilan terbatas.",
    summary: "Protein murah yang rutin di tiap makan mengalahkan suplemen yang hanya sesekali.",
    ifThen: { trigger: "Jika menyiapkan makan utama", action: "maka aku pastikan ada telur/tempe/tahu/ikan sebesar telapak tangan di piring" },
    options1: [
      "Membeli suplemen protein impor agar hasilnya cepat terlihat",
      "Satu sumber protein murah di tiap makan utama, secara rutin",
      "Makan daging sapi setiap hari walau harus berutang",
    ],
    answer1: 1,
    check2: q(
      "Skenario: uang terbatas tapi ingin badan lebih berisi dan kuat. Pilihan protein paling realistis?",
      [
        "Telur, tempe, tahu, dan ikan murah yang rutin tiap makan",
        "Whey protein impor yang dibeli dengan cicilan",
        "Hanya nasi lebih banyak tanpa lauk berprotein",
      ],
      0,
      ["Bahan bangunan otot tidak harus mahal.", "Rutin mengalahkan sesekali."],
      "Protein murah rutin memenuhi kebutuhan harian.",
    ),
    reviewQ: q(
      "Dari ingatan: aturan praktis protein di tiap makan utama?",
      [
        "Sebesar telapak tangan dari sumber protein apa pun yang terjangkau",
        "Sebanyak-banyaknya sampai perut terasa sangat penuh",
        "Cukup seminggu sekali dalam jumlah yang sangat besar sekaligus di akhir pekan",
      ],
      0,
      ["Aturan telapak tangan."],
      "Satu porsi telapak tangan tiap makan adalah fondasi yang kuat.",
    ),
  },
  "tubuh-3": {
    terms: [
      ["Surplus kecil", "Energi masuk sedikit lebih besar dari yang dipakai, sekitar 300–500 kkal per hari."],
      ["Laju naik sehat", "Sekitar 0,25–0,5 kg per minggu untuk kebanyakan orang."],
    ],
    steps: [
      "Tambahkan satu camilan padat gizi tiap hari: susu, telur, kacang, pisang, atau roti selai kacang.",
      "Pertahankan protein di tiap makan dan gerak ringan agar kenaikan jadi otot, bukan hanya lemak.",
      "Timbang seminggu sekali di jam yang sama; nilai rata-rata mingguan, bukan angka harian.",
      "Bila dua minggu tidak naik, tambah sedikit lagi; bila naik terlalu cepat, kurangi camilannya.",
    ],
    caseText:
      "Kasus: Sinta menambah segelas susu dan sebutir telur tiap sore. Dua bulan kemudian beratnya naik 2 kg dan badannya lebih bertenaga — surplus kecil yang konsisten, bukan makan raksasa sesekali.",
    summary: "Berat naik sehat dari surplus kecil konsisten plus protein dan gerak; badan merespons rata-rata, bukan hari terbaik.",
    ifThen: { trigger: "Jika selesai makan siang", action: "maka aku siapkan satu camilan bergizi untuk sore ini" },
    options1: [
      "Makan dalam porsi raksasa sesekali saat ada kesempatan",
      "Surplus kecil yang konsisten, ditambah protein dan gerak",
      "Hanya makan makanan berlemak agar cepat gemuk",
    ],
    answer1: 1,
    check2: q(
      "Skenario: makan sangat banyak dua hari lalu sedikit seminggu, berat tidak naik. Penjelasannya?",
      [
        "Badan merespons rata-rata mingguan, bukan hari terbaikmu",
        "Timbangan di rumah pasti rusak dan tidak bisa dipercaya",
        "Makanan yang dimakan kurang berlemak untuk menaikkan berat",
      ],
      0,
      ["Konsistensi mengalahkan lonjakan.", "Surplus 300–500 kkal per hari."],
      "Rata-rata surplus menentukan kenaikan berat.",
    ),
    reviewQ: q(
      "Dari ingatan: laju kenaikan berat yang sehat umumnya?",
      [
        "Sekitar 0,25–0,5 kg per minggu",
        "Dua kilogram per minggu agar cepat terlihat",
        "Sebanyak mungkin dalam waktu sesingkat-singkatnya",
      ],
      0,
      ["Naik perlahan, bukan lemak berlebihan."],
      "0,25–0,5 kg per minggu adalah laju sehat umum.",
    ),
  },
  "tubuh-4": {
    terms: [
      ["Intensitas sedang", "Napas lebih cepat tapi masih bisa bicara kalimat pendek (tes bicara)."],
      ["Anjuran WHO", "Gerak aerobik sedang 150–300 menit per minggu untuk orang dewasa."],
    ],
    steps: [
      "Tempelkan jalan 10–20 menit pada momen tetap, misalnya setelah makan malam.",
      "Jaga tempo sedang dengan tes bicara; tidak perlu ngos-ngosan berat.",
      "Naikkan durasi 5 menit tiap minggu sampai mendekati anjuran WHO.",
      "Berhenti dan periksa bila nyeri dada, sesak berat, atau pusing tidak biasa.",
    ],
    caseText:
      "Kasus: mulai dari jalan 10 menit setelah makan malam, sebulan kemudian durasinya 25 menit dan tidur lebih nyenyak. Jalan kaki memutus lingkaran lemah–malas bergerak dari titik paling aman.",
    summary: "Jalan kaki tempo sedang yang rutin adalah gerak paling aman dan murah untuk membangun kebugaran dasar.",
    ifThen: { trigger: "Jika selesai makan malam", action: "maka aku jalan kaki 10–15 menit di sekitar rumah" },
    options1: [
      "Santai sekali tanpa ada perubahan napas sama sekali",
      "Napas lebih cepat tapi masih bisa bicara kalimat pendek",
      "Sampai tidak bisa bicara sama sekali karena ngos-ngosan",
    ],
    answer1: 1,
    check2: q(
      "Skenario: pemula yang jarang bergerak ingin mulai berolahraga aman. Pilihan terbaik?",
      [
        "Lari secepat mungkin sampai kelelahan di hari pertama",
        "Jalan kaki 10–20 menit tempo sedang, naik bertahap tiap minggu",
        "Menunggu punya alat gym lengkap baru mulai bergerak dengan serius",
      ],
      1,
      ["Tes bicara untuk intensitas sedang.", "Anjuran WHO 150–300 menit/minggu."],
      "Jalan rutin memberi manfaat besar untuk pemula.",
    ),
    reviewQ: q(
      "Dari ingatan: anjuran gerak aerobik sedang WHO untuk dewasa?",
      [
        "150–300 menit per minggu",
        "30 menit per bulan sudah cukup",
        "Setiap hari sampai kelelahan berat",
      ],
      0,
      ["WHO 2020."],
      "150–300 menit per minggu adalah anjuran WHO.",
    ),
  },
  "tubuh-5": {
    terms: [
      ["Progresi", "Menaikkan beban/sulitnya gerakan sedikit demi sedikit saat tingkat sekarang terasa ringan."],
      ["Pemulihan", "Istirahat dan tidur cukup; otot menguat saat pulih, bukan saat dipaksa."],
    ],
    steps: [
      "Mulai dari tingkat termudah: push-up dinding, squat kursi, plank 10 detik, teknik rapi.",
      "Latih selang sehari untuk kelompok otot yang sama; beri waktu pulih.",
      "Saat satu tingkat terasa ringan dengan teknik rapi, naik satu tingkat.",
      "Berhenti bila nyeri tajam; nyeri tajam adalah sinyal berhenti, bukan kemajuan.",
    ],
    caseText:
      "Kasus: minggu pertama push-up dinding 8 kali, minggu ketiga push-up lutut 10 kali, dua bulan kemudian push-up biasa 6 kali. Progresi kecil yang rutin membangun kekuatan tanpa alat.",
    summary: "Kekuatan dibangun dari progresi bertahap, teknik rapi, protein cukup, dan istirahat.",
    ifThen: { trigger: "Jika selesai mandi pagi di hari latihan", action: "maka aku lakukan 2 set squat kursi dan push-up dinding" },
    options1: [
      "Latihan seberat mungkin setiap hari tanpa istirahat",
      "Progresi bertahap ditambah istirahat dan teknik yang rapi",
      "Menahan nyeri tajam karena itu tanda otot berkembang",
    ],
    answer1: 1,
    check2: q(
      "Skenario: push-up dinding sudah terasa ringan dengan teknik rapi. Langkah berikutnya?",
      [
        "Naik ke push-up lutut dengan jumlah yang sanggup dan rapi",
        "Langsung push-up satu tangan agar cepat kuat",
        "Berhenti latihan karena tingkat dasar sudah selesai",
      ],
      0,
      ["Progresi satu tingkat.", "Teknik rapi dulu, baru naik."],
      "Naik satu tingkat saat tingkat sekarang ringan.",
    ),
    reviewQ: q(
      "Dari ingatan: kapan otot sebenarnya menguat?",
      [
        "Saat dipaksa sampai nyeri tajam di setiap latihan",
        "Saat pulih dengan istirahat, tidur, dan protein cukup",
        "Saat latihan dilakukan setiap hari tanpa jeda",
      ],
      1,
      ["Istirahat adalah bagian dari latihan."],
      "Pemulihan adalah mesin penguatan otot.",
    ),
  },
  "tubuh-6": {
    terms: [
      ["PHBS", "Perilaku hidup bersih dan sehat: cuci tangan, sikat gigi, air cukup, kebersihan diri."],
      ["Literasi medis", "Tahu tanda gejala yang harus diperiksakan dan kapan mencari tenaga kesehatan."],
    ],
    steps: [
      "Cuci tangan pakai sabun sebelum makan dan setelah dari luar rumah.",
      "Sikat gigi pagi dan malam; minum sampai urine berwarna kuning muda.",
      "Kenali tanda periksa: demam >3 hari, batuk >2 minggu, berat turun tanpa sebab, luka tak sembuh.",
      "Periksa ke puskesmas/dokter bila tanda itu muncul; jangan menebak dan mengobati asal.",
    ],
    caseText:
      "Kasus: batuk tiga minggu dan berat turun — periksa ke puskesmas memberi penanganan tepat, jauh lebih baik daripada menahan dan menebak sendiri berbulan-bulan.",
    summary: "Kebersihan dasar mencegah banyak penyakit; mengetahui kapan harus periksa adalah keterampilan hidup.",
    ifThen: { trigger: "Jika mau makan", action: "maka aku cuci tangan pakai sabun dulu, dan sikat gigi sebelum tidur malam ini" },
    options1: [
      "Pilek ringan yang baru berjalan dua hari",
      "Batuk lebih dari dua minggu disertai berat badan turun",
      "Mengantuk setelah makan siang yang sangat kenyang",
    ],
    answer1: 1,
    check2: q(
      "Skenario: demam tinggi sudah empat hari dan badan makin lemas. Langkah yang benar?",
      [
        "Menunggu seminggu lagi, anak muda biasanya sembuh sendiri",
        "Memeriksakan diri ke puskesmas atau dokter hari ini",
        "Membeli obat apa saja yang disarankan komentar media sosial",
      ],
      1,
      ["Demam >3 hari adalah tanda periksa.", "Literasi medis, bukan kepanikan."],
      "Gejala menetap adalah sinyal periksa.",
    ),
    reviewQ: q(
      "Dari ingatan: patokan praktis kebutuhan air harian?",
      [
        "Minum saat haus dan jaga urine berwarna kuning muda",
        "Harus tepat delapan gelas untuk semua orang setiap hari",
        "Minum sebanyak mungkin sampai perut terasa penuh",
      ],
      0,
      ["Kebutuhan tiap orang berbeda."],
      "Haus dan warna urine adalah patokan praktisnya.",
    ),
  },

  // ---------- BERANI NGOBROL ----------
  "komunikasi-1": {
    terms: [
      ["Pertanyaan terbuka", "Pertanyaan yang jawabannya tidak cukup ya/tidak, mengundang cerita."],
      ["Perhatian", "Membuat lawan bicara merasa didengar, kunci percakapan yang enak."],
    ],
    steps: [
      "Sapa dengan menyebut nama dan senyum; itu membuat sapaan terasa personal.",
      "Ajukan satu pertanyaan terbuka tentang hal yang sedang terjadi: “lagi sibuk apa sekarang?”",
      "Dengarkan jawabannya sampai selesai sebelum menanggapi atau bercerita tentang diri.",
      "Latih di percakapan paling ringan dulu: warung, tetangga, keluarga.",
    ],
    caseText:
      "Kasus: di warung, pertanyaan “hari ini ramai, Bu? lagi musim apa yang laku?” mengalirkan percakapan lima menit tanpa harus memikirkan topik — perhatian membuka pintu yang terasa berat.",
    summary: "Percakapan dibuka oleh perhatian dan pertanyaan terbuka, bukan oleh kepintaran bicara.",
    ifThen: { trigger: "Jika bertemu teman/keluarga hari ini", action: "maka aku sapa namanya dan ajukan satu pertanyaan terbuka ringan" },
    options1: [
      "Sudah makan belum hari ini?",
      "Lagi sibuk apa sekarang?",
      "Kamu mau pergi ke mana?",
    ],
    answer1: 1,
    check2: q(
      "Skenario: ingin membuka obrolan dengan rekan kerja yang belum akrab. Pembuka terbaik?",
      [
        "Bertanya terbuka soal pekerjaannya saat ini lalu mendengarkan",
        "Langsung bercerita panjang tentang masalah pribadimu sejak awal",
        "Menunggu sampai ia yang mengajak bicara lebih dulu",
      ],
      0,
      ["Pertanyaan terbuka mengundang cerita.", "Perhatian membuat orang merasa didengar."],
      "Perhatian dan pertanyaan terbuka membuka percakapan.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa pertanyaan terbuka membuka percakapan?",
      [
        "Karena jawabannya mengundang cerita, bukan sekadar ya/tidak",
        "Karena pertanyaannya terdengar lebih pintar dan berkelas",
        "Karena lawan bicara terpaksa menjawab dengan panjang",
      ],
      0,
      ["Gimana dan apa lebih membuka."],
      "Pertanyaan terbuka memberi ruang bercerita.",
    ),
  },
  "komunikasi-2": {
    terms: [
      ["Mendengarkan aktif", "Mengulangi inti ucapan lawan bicara sebelum menanggapi, agar ia merasa dipahami."],
      ["Pertanyaan lanjutan", "Pertanyaan yang lahir dari jawaban lawan bicara, bukan ganti topik."],
    ],
    steps: [
      "Biarkan lawan bicara menyelesaikan kalimatnya; jangan menyiapkan jawaban selagi ia bicara.",
      "Ulangi intinya dengan bahasamu: “jadi yang bikin capek revisi mendadaknya ya”.",
      "Ajukan pertanyaan lanjutan dari jawabannya sebelum bercerita tentang dirimu.",
      "Jauhkan HP selama percakapan; perhatian yang terlihat adalah separuh keterampilan ini.",
    ],
    caseText:
      "Kasus: teman bercerita soal bosnya; tanggapan “jadi yang bikin capek bukan kerjaannya, tapi revisi mendadaknya ya?” membuatnya bercerita lebih dalam — ia merasa dipahami.",
    summary: "Mengulangi inti ucapan membuat orang merasa dipahami dan percakapan mengalir.",
    ifThen: { trigger: "Jika seseorang bercerita kepadaku hari ini", action: "maka aku ulangi inti ucapannya sekali sebelum menanggapi" },
    options1: [
      "Memotong pembicaraan untuk bercerita tentang diri sendiri",
      "Mengulangi inti ucapan lawan bicara sebelum menanggapi",
      "Mengangguk-angguk sambil tetap melihat layar HP",
    ],
    answer1: 1,
    check2: q(
      "Skenario: teman berkata, “Kerjaan numpuk, bos revisi terus.” Tanggapan mendengarkan aktif?",
      [
        "“Aku juga, kemarin malah lebih parah dari kamu.”",
        "“Jadi yang paling melelahkan revisinya yang mendadak ya?”",
        "“Sabar saja, semua orang juga begitu kok, nanti juga lewat.”",
      ],
      1,
      ["Ulangi intinya dengan bahasamu.", "Rasa dipahami mengalirkan cerita."],
      "Parafrase inti adalah jantung mendengarkan aktif.",
    ),
    reviewQ: q(
      "Dari ingatan: musuh utama mendengarkan aktif?",
      [
        "Menyiapkan jawaban dan memotong untuk bercerita tentang diri",
        "Bertanya terlalu banyak kepada lawan bicara sampai ia lelah menjawab",
        "Mengulangi inti ucapan lawan bicara terlalu sering",
      ],
      0,
      ["Biarkan ia selesai, ulangi intinya, baru tanggapi."],
      "Memotong dan menyiapkan jawaban merusak rasa dipahami.",
    ),
  },
  "komunikasi-3": {
    terms: [
      ["Struktur cerita", "Awal (situasi), tengah (kejadian), akhir (rasa atau pelajaran)."],
      ["Jam terbang kecil", "Keberanian bicara adalah hasil pengulangan kecil, bukan syarat memulainya."],
    ],
    steps: [
      "Pilih kejadian kecil hari ini; tidak perlu luar biasa.",
      "Susun tiga bagian: situasinya, yang terjadi, yang kamu rasakan/pelajari.",
      "Ceritakan ±1 menit ke orang paling aman, atau rekam suara sendiri.",
      "Ulangi dengan kejadian berbeda; runtut lebih penting daripada seru.",
    ],
    caseText:
      "Kasus: “Motor mogok di jalan (awal), ternyata businya kotor dan ada bengkel dekat (tengah), sekarang aku cek motor tiap minggu (akhir).” Satu menit, runtut, enak didengar.",
    summary: "Cerita awal–tengah–akhir membuatmu tidak kehilangan arah dan pendengar mudah mengikuti.",
    ifThen: { trigger: "Jika makan bersama keluarga/teman hari ini", action: "maka aku ceritakan satu kejadian kecil: awal, tengah, akhir" },
    options1: [
      "Akhir cerita disampaikan dulu baru awalnya",
      "Awal situasi, tengah kejadian, akhir rasa atau pelajaran",
      "Semua detail disampaikan sekaligus agar lengkap",
    ],
    answer1: 1,
    check2: q(
      "Skenario: ceritamu sering berputar-putar dan pendengar bingung. Perbaikan sesuai materi?",
      [
        "Berbicara lebih cepat agar cepat selesai",
        "Menyusun awal–tengah–akhir sebelum bercerita",
        "Menambah detail sebanyak mungkin agar jelas",
      ],
      1,
      ["Struktur tiga bagian.", "Runtut mengalahkan seru."],
      "Struktur membuat cerita mudah diikuti.",
    ),
    reviewQ: q(
      "Dari ingatan: tiga bagian cerita 1 menit?",
      [
        "Awal situasi, tengah kejadian, akhir rasa/pelajaran",
        "Pembuka lucu, isi panjang, penutup mengejutkan",
        "Judul, daftar detail, kesimpulan resmi",
      ],
      0,
      ["Awal–tengah–akhir."],
      "Tiga bagian itu membuat cerita runtut.",
    ),
  },
  "komunikasi-4": {
    terms: [
      ["Kalimat “aku”", "Menyampaikan rasa dan kebutuhan sendiri tanpa menyalahkan lawan bicara."],
      ["Rumus lihat–rasa–usulkan", "Yang kulihat, yang kurasakan, lalu usulku; berpendapat tanpa menyerang."],
    ],
    steps: [
      "Sebutkan fakta yang kamu lihat, tanpa kata “selalu” dan “tidak pernah”.",
      "Sampaikan rasamu dengan kalimat “aku”, singkat dan tenang.",
      "Akhiri dengan usulan konkret yang bisa didiskusikan.",
      "Terima bahwa orang boleh tidak setuju; tujuanmu menyampaikan dengan jelas dan hormat.",
    ],
    caseText:
      "Kasus: “Aku lihat cucian menumpuk, aku capek kalau sendiri, gimana kalau gantian?” jauh lebih diterima daripada “Kalian tidak pernah bantu!” — isinya sama, caranya berbeda.",
    summary: "Lihat–rasa–usulkan dengan kalimat “aku” menyampaikan pendapat tanpa menyerang dan tanpa menghilang.",
    ifThen: { trigger: "Jika ada pendapat kecil yang ingin kusampaikan", action: "maka aku pakai rumus lihat–rasa–usulkan ke orang yang aman" },
    options1: [
      "Kamu selalu salah dan tidak pernah mau mendengar",
      "Lihat, rasa, lalu usulkan dengan kalimat “aku” yang tenang",
      "Diam saja selamanya agar tidak terjadi konflik dengan siapa pun",
    ],
    answer1: 1,
    check2: q(
      "Skenario: jadwal kerja berubah mendadak dan kamu kewalahan. Kalimat yang sesuai rumus?",
      [
        "“Kalian selalu mengubah jadwal seenaknya tanpa memberi tahu kami dulu!”",
        "“Aku lihat jadwal berubah mendadak, aku kewalahan, gimana kalau diumumkan sehari sebelumnya?”",
        "Diam saja dan menahan sampai akhirnya meledak",
      ],
      1,
      ["Kalimat aku, bukan kamu selalu.", "Lihat–rasa–usulkan."],
      "Kalimat “aku” menyampaikan kebutuhan tanpa menyalahkan.",
    ),
    reviewQ: q(
      "Dari ingatan: urutan rumus berpendapat yang tidak menyerang?",
      [
        "Usulkan dulu dengan nada tinggi, baru marah bila ditolak",
        "Lihat, rasa, usulkan dengan kalimat “aku”",
        "Salahkan, tuntut, lalu diam",
      ],
      1,
      ["Lihat–rasa–usulkan."],
      "Rumus itu menjaga kejelasan dan kehormatan dua pihak.",
    ),
  },
  "komunikasi-5": {
    terms: [
      ["Paparan bertahap", "Melatih bicara dari satu orang aman ke kelompok yang makin besar."],
      ["Poin utama", "Pembuka plus tiga poin; bukan hafalan kata per kata yang rapuh."],
    ],
    steps: [
      "Siapkan kalimat pembuka dan tiga poin utama; jangan hafalkan kata per kata.",
      "Bicara 1 menit ke satu orang aman atau rekam video sendiri.",
      "Naik bertahap: dua-tiga orang, lalu kelompok kecil.",
      "Bernapas pelan sebelum mulai dan bicara lebih lambat dari biasanya.",
    ],
    caseText:
      "Kasus: berlatih presentasi 2 menit ke adik, lalu ke dua teman; saat tampil di kelas gugupnya masih ada tapi ia bisa menyelesaikan. Gugup berkurang karena paparan, bukan karena menunggu hilang.",
    summary: "Gugup itu normal; paparan bertahap dan persiapan poin utama melatih tubuh mengelolanya.",
    ifThen: { trigger: "Jika ada kesempatan bicara kecil hari ini", action: "maka aku ambil versi terkecilnya: satu menit ke orang paling aman" },
    options1: [
      "Menunggu sampai rasa gugup hilang sama sekali baru bicara",
      "Paparan bertahap ditambah persiapan pembuka dan poin utama",
      "Menghafal naskah kata per kata agar tidak ada yang lupa",
    ],
    answer1: 1,
    check2: q(
      "Skenario: minggu depan harus bicara di depan kelompok. Latihan terbaik mulai hari ini?",
      [
        "Menghafal naskah penuh kata per kata setiap malam",
        "Bicara 1–2 menit ke satu orang aman dengan pembuka dan tiga poin",
        "Menghindari semua kesempatan bicara sampai hari H tiba dan berlatih sendiri di kamar",
      ],
      1,
      ["Paparan bertahap dari orang aman.", "Poin, bukan hafalan kata."],
      "Paparan bertahap melatih tubuh mengelola gugup.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa hafalan kata per kata rapuh?",
      [
        "Lupa satu kata membuat panik dan kehilangan seluruh alur",
        "Hafalan membuat suara terdengar terlalu lantang",
        "Pendengar tidak suka pembicara yang terlalu siap",
      ],
      0,
      ["Poin utama lebih lentur daripada naskah."],
      "Poin utama bisa diucapkan dengan bahasa sendiri bila lupa.",
    ),
  },

  // ---------- UANG & PENGHASILAN ----------
  "uang-1": {
    terms: [
      ["Pencatatan pengeluaran", "Menulis semua pengeluaran tanpa menghakimi, untuk melihat pola nyata."],
      ["Kebocoran kecil", "Pengeluaran kecil dan sering yang totalnya mengalahkan pengeluaran besar."],
    ],
    steps: [
      "Catat setiap pengeluaran hari ini sekecil apa pun di catatan HP.",
      "Lanjutkan 7 hari tanpa mengubah apa pun; ini diagnosis, bukan hukuman.",
      "Jumlahkan per kategori dan temukan kebocoran terbesar yang sebenarnya.",
      "Baru buat keputusan mengatur berdasarkan pola nyatamu, bukan tebakan.",
    ],
    caseText:
      "Kasus: setelah mencatat seminggu, jajan kecil totalnya Rp180 ribu — lebih besar dari tagihan listrik. Tanpa pencatatan, kebocoran itu tidak pernah terlihat.",
    summary: "Lihat dulu ke mana uang pergi; anggaran tanpa data biasanya tidak realistis dan ditinggalkan.",
    ifThen: { trigger: "Jika selesai membayar sesuatu", action: "maka aku langsung catat jumlahnya di catatan HP sebelum lupa" },
    options1: [
      "Agar terlihat rajin dan disiplin di mata orang lain",
      "Agar keputusan mengatur berdasarkan pola nyata, bukan tebakan",
      "Karena semua aplikasi keuangan menyuruh mencatat dulu sebelum mengatur",
    ],
    answer1: 1,
    check2: q(
      "Skenario: uang selalu habis entah ke mana padahal merasa tidak boros. Langkah pertama?",
      [
        "Membuat anggaran ketat berdasarkan perkiraan sendiri",
        "Mencatat semua pengeluaran seminggu tanpa menghakimi",
        "Berhenti jajan total mulai hari ini juga",
      ],
      1,
      ["Diagnosis sebelum pengobatan.", "Kebocoran kecil dan sering."],
      "Data seminggu menunjukkan kebocoran sebenarnya.",
    ),
    reviewQ: q(
      "Dari ingatan: kebocoran uang terbesar biasanya berasal dari?",
      [
        "Pengeluaran besar yang jarang terjadi",
        "Pengeluaran kecil yang sering dan tidak terasa",
        "Biaya yang dibayar setahun sekali",
      ],
      1,
      ["Kecil kali sering menjadi besar."],
      "Yang kecil dan sering mengalahkan yang besar dan jarang.",
    ),
  },
  "uang-2": {
    terms: [
      ["Kebutuhan", "Yang membuat hidup berjalan: makan, tempat tinggal, transport kerja, obat."],
      ["Aturan jeda", "Menunggu 1 hari (barang besar 3 hari) sebelum membeli keinginan di luar kebutuhan."],
    ],
    steps: [
      "Sebelum membeli, tanya: ini kebutuhan atau keinginan yang menyamar?",
      "Untuk keinginan, tulis dan tunggu 1 hari; yang besar tunggu 3 hari.",
      "Besoknya nilai lagi dengan kepala dingin dan anggaran yang ada.",
      "Beri tempat terbatas untuk keinginan yang sadar; hemat bukan berarti tidak boleh senang.",
    ],
    caseText:
      "Kasus: sepatu Rp400 ribu karena promo ditunggu sehari; besoknya disadari sepatu lama masih bagus dan uangnya lebih perlu untuk servis motor. Keinginan impulsif mati dalam jeda.",
    summary: "Jeda memisahkan dorongan sesaat dari keinginan yang benar-benar dipilih dengan sadar.",
    ifThen: { trigger: "Jika ingin membeli sesuatu di luar kebutuhan", action: "maka aku tulis dulu dan tunggu besok sebelum memutuskan" },
    options1: [
      "Membuat promo yang sedang berjalan menjadi hangus dan harganya kembali normal",
      "Keinginan impulsif mati sendiri dan keputusan jadi dingin",
      "Menghukum diri agar tidak berani berbelanja lagi",
    ],
    answer1: 1,
    check2: q(
      "Skenario: promo besar berakhir malam ini dan kamu tergoda membeli gawai baru. Langkah sesuai materi?",
      [
        "Beli sekarang sebelum promo berakhir dan menyesal belakangan",
        "Tulis keinginan itu, tunggu 1–3 hari, nilai lagi dengan anggaran",
        "Pinjam uang teman agar bisa membeli selagi promo berlangsung hari ini juga",
      ],
      1,
      ["Aturan jeda.", "Impulsif vs sadar."],
      "Jeda melindungi dari keputusan karena emosi dan gengsi.",
    ),
    reviewQ: q(
      "Dari ingatan: beda kebutuhan dan keinginan?",
      [
        "Kebutuhan membuat hidup berjalan; keinginan membuat hidup lebih enak",
        "Kebutuhan selalu mahal dan penting; keinginan selalu murah dan sepele",
        "Tidak ada bedanya, tergantung suasana hati saat membeli",
      ],
      0,
      ["Keinginan tidak dilarang, tapi disadari dan dibatasi."],
      "Keinginan yang menyamar jadi kebutuhan adalah yang berbahaya.",
    ),
  },
  "uang-3": {
    terms: [
      ["Sisihkan di awal", "Menyimpan sebagian uang segera saat menerima, sebelum dipakai belanja."],
      ["Dana darurat", "Bantalan untuk kejadian tak terduga, disimpan terpisah dari uang harian."],
    ],
    steps: [
      "Tentukan jumlah terkecil yang sanggup disisihkan tiap menerima uang, walau Rp2.000–5.000.",
      "Sisihkan segera ke tempat terpisah: dompet lain, rekening, atau e-wallet khusus.",
      "Target bertahap: Rp500 ribu pertama, lalu satu bulan kebutuhan pokok.",
      "Jangan buka-buka tempat itu untuk keinginan; ia khusus keadaan darurat.",
    ],
    caseText:
      "Kasus: menyisihkan Rp20 ribu tiap menerima upah ke e-wallet khusus; lima bulan kemudian dana darurat Rp400 ribu dan ban motor bocor tidak perlu pinjam. Kecil yang rutin membangun dana dan rasa kendali.",
    summary: "Menabung dari sisa hampir selalu gagal; sisihkan di awal sekecil apa pun, simpan terpisah.",
    ifThen: { trigger: "Jika menerima uang", action: "maka aku sisihkan sedikit dulu ke tempat terpisah sebelum memakai sisanya" },
    options1: [
      "Karena bank memberikan hadiah untuk yang menabung di awal setiap bulannya",
      "Karena sisa selalu habis; yang disisihkan dulu aman dari belanja",
      "Karena jumlah yang disisihkan di awal selalu lebih besar",
    ],
    answer1: 1,
    check2: q(
      "Skenario: penghasilan kecil dan tidak pernah ada sisa untuk ditabung. Strategi materi?",
      [
        "Menunggu penghasilan besar baru mulai menabung",
        "Menyisihkan jumlah sangat kecil di awal ke tempat terpisah",
        "Berutang dulu untuk modal menabung yang lebih besar",
      ],
      1,
      ["Urutan dibalik: masa depan dibayar dulu.", "Kebiasaan dibangun saat kecil."],
      "Yang tidak terlihat sebagai uang belanja tidak ikut terbelanjakan.",
    ),
    reviewQ: q(
      "Dari ingatan: target awal dana darurat yang realistis?",
      [
        "Langsung dua belas bulan gaji sebelum boleh mulai",
        "Rp500 ribu pertama, lalu satu bulan kebutuhan pokok",
        "Sebesar mungkin dengan mengorbankan makan harian",
      ],
      1,
      ["Bertahap, bukan langsung besar."],
      "Target bertahap membuat dana darurat bisa dimulai sekarang.",
    ),
  },
  "uang-4": {
    terms: [
      ["OTP / PIN", "Kode sekali pakai dan nomor rahasia — kunci akunmu. Tidak pernah diberikan ke siapa pun, termasuk yang mengaku bank/petugas."],
      ["Jalur resmi", "Aplikasi resmi, nomor di kartu, atau situs resmi yang kamu cari dan ketik sendiri — bukan tautan/nomor dari pengirim pesan."],
      ["Tekanan waktu", "“Sekarang juga, kalau tidak hangus/diblokir” — senjata penipu agar kamu tidak sempat berpikir."],
    ],
    steps: [
      "BERHENTI: jangan transfer, jangan kirim kode, jangan klik tautan, jangan pasang APK dari chat saat ditekan.",
      "PERIKSA lewat jalur resmi yang kamu cari sendiri (aplikasi resmi/nomor di kartu), bukan dari pengirim pesan.",
      "TANYA orang yang kamu percaya sebelum uang keluar, terutama untuk jumlah yang terasa besar bagimu.",
      "Sudah terlanjur? Segera hubungi bank/e-wallet lewat jalur resmi, ganti PIN/kata sandi dari perangkat aman, simpan bukti, laporkan. Cepat lebih penting daripada malu.",
    ],
    caseText:
      "Kasus: chat mengaku kurir meminta klik tautan resi dan memasukkan kode yang masuk ke HP. Yang berhenti dan memeriksa aplikasi resminya sendiri menemukan paketnya baik-baik saja. Yang memasukkan kode memberi kunci akunnya ke orang asing. Bedanya bukan kepintaran — bedanya rem Berhenti–Periksa–Tanya dipakai atau tidak.",
    summary: "Tidak ada urusan uang sah yang rusak karena kamu menunggu dan memeriksa. Panik adalah sinyal untuk berhenti, bukan untuk transfer.",
    ifThen: { trigger: "Jika ada yang menekan untuk transfer/kirim kode sekarang", action: "maka aku berhenti, tutup chat/teleponnya, lalu periksa lewat jalur resmi dan tanya orang yang kupercaya" },
    options1: [
      "Kirim kode OTP agar akun tidak jadi diblokir petugas",
      "Berhenti, jangan kirim kode, periksa lewat jalur resmi sendiri",
      "Balas chat itu dan tanya apakah dia petugas yang asli",
    ],
    answer1: 1,
    check2: q(
      "Skenario: tawaran kerja dari chat — tugas gampang, tapi harus setor deposit dulu agar komisi cair. Langkah aman?",
      [
        "Setor deposit terkecil dulu untuk membuktikan mereka membayar",
        "Berhenti dan menolak setor; kerja sah tidak meminta deposit untuk mencairkan komisi",
        "Pinjam uang teman agar depositnya cepat terkumpul hari ini",
      ],
      1,
      ["Setor dulu untuk membuka uang adalah pola penipuan klasik.", "Berhenti–Periksa–Tanya sebelum uang keluar."],
      "Meminta setor dulu agar hadiah/komisi/keuntungan cair adalah tanda penipuan.",
    ),
    reviewQ: q(
      "Dari ingatan: urutan rem sebelum uang keluar saat ditekan orang asing?",
      [
        "Transfer dulu, periksa belakangan, tanya kalau sudah rugi",
        "Berhenti, periksa lewat jalur resmi, tanya orang tepercaya",
        "Klik tautannya dulu untuk melihat isinya, baru memutuskan",
      ],
      1,
      ["Panik adalah sinyal berhenti."],
      "Berhenti–Periksa–Tanya: rem yang bekerja untuk hampir semua modus.",
    ),
  },
  "uang-5": {
    terms: [
      ["Bukti karya", "Contoh nyata kemampuan yang bisa ditunjukkan ke calon pembeli jasa."],
      ["Satu keterampilan", "Fokus menguasai satu kemampuan yang ada pasarnya sampai bisa dijual."],
    ],
    steps: [
      "Pilih satu keterampilan yang dekat dengan hidupmu dan ada pasarnya.",
      "Buat bukti karya kecil minggu ini: contoh edit, desain, servis, atau jualan pertama.",
      "Tawarkan ke lingkaran terdekat dengan harga awal yang masuk akal.",
      "Naikkan harga seiring bukti dan kepuasan pelanggan; jangan menunggu sempurna.",
    ],
    caseText:
      "Kasus: belajar edit video dari HP, membuat lima contoh edit untuk warung sekitar, lalu mendapat klien berbayar pertama Rp150 ribu per video. Pasar membayar bukti kemampuan.",
    summary: "Penghasilan naik dari keterampilan yang terbukti dan ditawarkan, bertahap, tanpa ilusi cepat kaya.",
    ifThen: { trigger: "Jika ada waktu luang 30 menit minggu ini", action: "maka aku buat satu bukti karya kecil dari keterampilanku" },
    options1: [
      "Meminjam modal besar dulu lalu memikirkan usahanya belakangan",
      "Satu keterampilan, bukti karya, tawarkan, lalu naikkan harga",
      "Mengikuti skema cepat kaya yang sedang ramai dibicarakan",
    ],
    answer1: 1,
    check2: q(
      "Skenario: belajar lima keterampilan sekaligus, tidak satu pun jadi bukti, penghasilan tidak naik. Perbaikannya?",
      [
        "Menambah kursus keenam agar pilihan makin banyak untuk dicoba satu per satu",
        "Fokus satu keterampilan sampai jadi bukti karya yang bisa ditawarkan",
        "Menunggu sampai benar-benar sempurna baru menawarkan jasa",
      ],
      1,
      ["Satu keterampilan yang bisa mengalahkan sepuluh kursus tak selesai.", "Bukti karya kecil minggu ini."],
      "Fokus dan bukti adalah jalan realistis menaikkan penghasilan.",
    ),
    reviewQ: q(
      "Dari ingatan: urutan realistis menambah penghasilan?",
      [
        "Modal besar, sewa tempat, baru mencari pelanggan yang mau membeli",
        "Keterampilan, bukti karya, tawarkan, naikkan harga bertahap",
        "Ikut tren viral, berharap cepat kaya dalam sebulan",
      ],
      1,
      ["Maraton keterampilan, bukan lotre."],
      "Pasar membayar bukti kemampuan yang ditawarkan.",
    ),
  },

  // ---------- DEKAT DENGAN ALLAH ----------
  "islam-1": {
    terms: [
      ["Taubat", "Menyesali, berhenti dari perbuatan dosa, dan bertekad tidak mengulang, sambil memohon ampun Allah."],
      ["Rahmat Allah", "Kasih sayang Allah yang luas; berputus asa darinya justru dilarang."],
    ],
    steps: [
      "Akui dengan jujur di hadapan Allah tanpa putus asa; pintu kembali terbuka.",
      "Berhenti dari perbuatan itu sejauh yang sanggup hari ini dan bertekad tidak mengulang.",
      "Ambil satu langkah kecil kembali: satu salat, istighfar dengan hati hadir, satu kebaikan.",
      "Bila goyah lagi, perbarui taubat; kembali tidak menunggu jadi orang baik dulu.",
    ],
    caseText:
      "Kasus: setelah lama meninggalkan salat, ia tidak menunggu siap; mulai dari satu salat hari itu, dan dari situlah membangun lagi. Kembali adalah cara menjadi lebih baik.",
    summary: "Merasa jauh bukan akhir; taubat dimulai dari menyesal, berhenti, bertekad, dan satu langkah kecil hari ini.",
    ifThen: { trigger: "Jika teringat dosa dan merasa jauh", action: "maka aku istighfar pelan-pelan dan lakukan satu kebaikan kecil hari ini" },
    options1: [
      "Berputus asa dan berhenti berusaha sekalian",
      "Kembali dengan langkah kecil, pintu taubat selalu terbuka",
      "Menunggu menjadi sempurna dulu baru boleh kembali",
    ],
    answer1: 1,
    check2: q(
      "Skenario: seseorang merasa dosanya terlalu banyak untuk kembali. Sikap yang benar menurut materi?",
      [
        "Menunggu sampai dosanya berkurang sendiri baru kembali beribadah",
        "Kembali sekarang dengan langkah kecil; rahmat Allah lebih luas",
        "Berhenti beribadah karena merasa tidak pantas lagi",
      ],
      1,
      ["QS Az-Zumar ayat 53: larangan berputus asa.", "Sekecil apa pun langkah pertamanya."],
      "Putus asa dilarang; kembali dimulai hari ini.",
    ),
    reviewQ: q(
      "Dari ingatan: tiga inti taubat yang sungguh-sungguh?",
      [
        "Menyesali, berhenti, dan bertekad tidak mengulang",
        "Menunggu, berharap, dan melupakan semuanya",
        "Mengaku ke semua orang dan menghukum diri sendiri",
      ],
      0,
      ["Menyesal, berhenti, tekad."],
      "Tiga hal itu inti taubat, diperbarui bila goyah.",
    ),
  },
  "islam-2": {
    terms: [
      ["Rukun wudu", "Niat, wajah, tangan sampai siku, usap kepala, kaki sampai mata kaki, tertib."],
      ["Tertib", "Melakukan rukun wudu berurutan sesuai urutannya."],
    ],
    steps: [
      "Berniat dalam hati, lalu basuh wajah merata.",
      "Basuh kedua tangan sampai siku, kanan lalu kiri.",
      "Usap sebagian kepala, lalu basuh kedua kaki sampai mata kaki.",
      "Lakukan pelan dan urut; selesai tanpa mengulang-ulang karena waswas.",
    ],
    caseText:
      "Kasus: wudu 30 detik terburu-buru membuat ragu terus saat salat; wudu pelan urut dua menit menghilangkan keraguan itu. Tenang dan benar mengalahkan cepat dan ragu.",
    summary: "Wudu adalah syarat sah salat; lakukan rukunnya berurutan dengan tenang dan sadar.",
    ifThen: { trigger: "Jika masuk waktu salat", action: "maka aku berwudu pelan dan urut sebelum mengerjakan hal lain" },
    options1: [
      "Kaki sampai mata kaki, wajah, tangan, lalu usap kepala di akhir",
      "Niat, wajah, tangan sampai siku, usap kepala, kaki sampai mata kaki, tertib",
      "Kepala diusap dulu, lalu kaki, wajah, dan tangan sebagai penutup",
    ],
    answer1: 1,
    check2: q(
      "Skenario: sering ragu apakah wudunya sah saat salat. Perbaikan sesuai materi?",
      [
        "Mengulang wudu berkali-kali sampai benar-benar yakin dan hati terasa tenang",
        "Berwudu pelan, urut, dan sadar sekali, lalu selesai tanpa waswas",
        "Memakai air sebanyak mungkin agar pasti sah",
      ],
      1,
      ["Keraguan sering datang dari terburu-buru.", "Air mengenai anggota wajib, tidak berlebihan."],
      "Wudu tenang dan urut menghilangkan keraguan berulang.",
    ),
    reviewQ: q(
      "Dari ingatan: urutan rukun wudu yang benar?",
      [
        "Niat, wajah, tangan sampai siku, usap kepala, kaki sampai mata kaki",
        "Wajah, kaki sampai mata kaki, niat, tangan sampai siku, usap kepala",
        "Usap kepala, wajah, kaki, tangan sampai siku, niat",
      ],
      0,
      ["QS Al-Ma'idah ayat 6; tertib berurutan."],
      "Rukun wudu dilakukan berurutan dari wajah sampai kaki.",
    ),
  },
  "islam-3": {
    terms: [
      ["Jangkar waktu", "Salat lima waktu membagi hari menjadi penanda yang mengatur ritme hidup."],
      ["Amal rutin", "Amal yang paling dicintai Allah adalah yang rutin walau sedikit (hadis Bukhari-Muslim)."],
    ],
    steps: [
      "Pilih satu waktu salat yang paling mungkin dijaga tepat di awal waktunya.",
      "Jaga waktu itu seminggu penuh sampai terasa kokoh dan otomatis.",
      "Tambah waktu berikutnya satu per satu dengan cara yang sama.",
      "Khusyuk dilatih sambil salat; jangan menunggu khusyuk untuk mulai.",
    ],
    caseText:
      "Kasus: menjaga Magrib tepat waktu dua minggu, lalu menambah Isya, lalu Subuh; dua bulan kemudian lima waktunya terjaga. Satu jangkar yang kokoh menjadi fondasi berikutnya.",
    summary: "Jaga satu waktu sampai kokoh, lalu tambah; rutin walau sedikit mengalahkan sesekali banyak lalu berhenti.",
    ifThen: { trigger: "Jika azan waktu jangkarku berkumandang", action: "maka aku berhenti sejenak, berwudu, dan salat di awal waktu" },
    options1: [
      "Langsung sempurna lima waktu atau tidak sama sekali",
      "Jaga satu waktu tepat waktu sampai kokoh, lalu tambah berikutnya",
      "Salat hanya ketika merasa benar-benar siap dan khusyuk",
    ],
    answer1: 1,
    check2: q(
      "Skenario: lima waktu terasa berat dan sering terlewat semua. Strategi materi?",
      [
        "Menunggu sampai hidup lebih tenang baru mulai salat",
        "Menjaga satu waktu tepat waktu sampai kokoh, lalu menambah",
        "Mengganti semua salat dengan dzikir yang lebih ringan",
      ],
      1,
      ["Rutin walau sedikit.", "Satu jangkar dulu."],
      "Satu waktu kokoh adalah fondasi lima waktu.",
    ),
    reviewQ: q(
      "Dari ingatan: amal yang paling dicintai Allah menurut hadis?",
      [
        "Yang paling banyak walau hanya sesekali dilakukan",
        "Yang rutin dilakukan walau sedikit",
        "Yang paling berat dan menyulitkan diri sendiri",
      ],
      1,
      ["Hadis riwayat Bukhari dan Muslim."],
      "Kerutinan mengalahkan jumlah sesekali.",
    ),
  },
  "islam-4": {
    terms: [
      ["Dzikir", "Mengingat Allah dengan lisan dan hati: tasbih, tahmid, takbir, istighfar."],
      ["Hati yang hadir", "Mengucapkan dzikir pelan sambil memahami artinya, tanpa HP."],
    ],
    steps: [
      "Setelah satu salat, duduk tenang tanpa HP selama lima menit.",
      "Ucapkan Subhanallah, Alhamdulillah, Allahu Akbar masing-masing 33 kali pelan-pelan.",
      "Pahami artinya sambil mengucapkan; kehadiran hati adalah ruhnya.",
      "Tempelkan dzikir pendek juga pada momen gelisah di hari itu.",
    ],
    caseText:
      "Kasus: dzikir 33 kali masing-masing setelah Magrib tanpa HP membuat malam lebih tenang dan tidur lebih mudah — mengingat Allah menenteramkan hati (QS Ar-Ra'd: 28).",
    summary: "Dzikir pendek yang rutin dan hadir hatinya menenangkan hati; jumlah besar sesekali kalah oleh kerutinan.",
    ifThen: { trigger: "Jika selesai salat", action: "maka aku dzikir 33 kali masing-masing dengan tenang sebelum membuka HP" },
    options1: [
      "Jumlah sebanyak-banyaknya dengan secepat mungkin setiap hari tanpa jeda",
      "Mengingat Allah dengan lisan dan hati yang hadir, secara rutin",
      "Hanya boleh dilakukan di dalam masjid saja",
    ],
    answer1: 1,
    check2: q(
      "Skenario: hati gelisah di malam hari dan pikiran berputar. Amalan sesuai materi?",
      [
        "Scroll HP sampai mata lelah dan tertidur sendiri di atas kasur",
        "Dzikir pendek pelan-pelan dengan hati hadir, tanpa HP",
        "Menunggu gelisah hilang sendiri baru bisa tenang",
      ],
      1,
      ["QS Ar-Ra'd ayat 28.", "Kehadiran hati dan kerutinan."],
      "Mengingat Allah menenteramkan hati yang gelisah.",
    ),
    reviewQ: q(
      "Dari ingatan: ayat tentang hati yang tenteram dengan mengingat Allah?",
      [
        "QS Ar-Ra'd ayat 28",
        "QS Al-Ma'idah ayat 6",
        "QS Az-Zumar ayat 53",
      ],
      0,
      ["Ar-Ra'd 28: hanya dengan mengingat Allah hati menjadi tenteram."],
      "Ar-Ra'd 28 adalah ayat dzikir penenang hati.",
    ),
  },
  "islam-5": {
    terms: [
      ["Sedikit tapi rutin", "Beberapa ayat tiap hari yang dipahami lebih membekas daripada sesekali banyak."],
      ["Memahami arti", "Membaca terjemahan dan merenungkan satu ayat untuk diamalkan hari itu."],
    ],
    steps: [
      "Pilih surah pendek yang dikenal: Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas.",
      "Baca teksnya pelan-pelan, lalu baca terjemahan resminya.",
      "Renungkan satu ayat: apa petunjuknya untuk harimu hari ini?",
      "Ulangi tiap hari di momen tetap, misalnya setelah Subuh; kelancaran menyusul.",
    ],
    caseText:
      "Kasus: satu surah pendek plus terjemahannya tiap selesai Subuh; sebulan kemudian arti surah yang dibaca dalam salat dipahami dan salat terasa berbeda.",
    summary: "Qur'an sedikit tapi rutin beserta artinya mengubah bacaan menjadi petunjuk yang diamalkan.",
    ifThen: { trigger: "Jika selesai salat Subuh", action: "maka aku baca satu surah pendek beserta terjemahannya" },
    options1: [
      "Langsung satu juz penuh tanpa membaca artinya",
      "Sedikit tiap hari beserta terjemahan dan perenungan",
      "Menunggu lancar membaca Arab dulu baru mulai",
    ],
    answer1: 1,
    check2: q(
      "Skenario: belum lancar membaca huruf Arab tapi ingin dekat dengan Qur'an. Mulai dari mana?",
      [
        "Menunggu sampai lancar dulu, bertahun-tahun lagi, baru mulai membaca",
        "Surah pendek plus terjemahan dan mendengarkan bacaannya sambil mengikuti teks",
        "Membaca terjemahan saja selamanya tanpa teks Arab",
      ],
      1,
      ["Kelancaran dibangun bertahap.", "Sedikit, rutin, memahami."],
      "Mulai dari yang sanggup hari ini, bertahap naik.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa sedikit tapi rutin dan memahami lebih membekas?",
      [
        "Karena ayat yang dipahami bisa diamalkan hari itu juga",
        "Karena membaca sedikit tidak membutuhkan usaha sama sekali",
        "Karena surah pendek selalu lebih utama dari surah panjang",
      ],
      0,
      ["Rutin dan paham mengubah bacaan jadi petunjuk."],
      "Pemahaman mengubah bacaan menjadi amalan.",
    ),
  },

  // ---------- BELAJAR DARI DASAR ----------
  "belajar-1": {
    terms: [
      ["Efek distribusi", "Sesi pendek berulang menguatkan ingatan lebih baik daripada satu sesi panjang."],
      ["Konsolidasi tidur", "Otak menguatkan ingatan yang dipelajari saat tidur malam."],
    ],
    steps: [
      "Tetapkan 10 menit belajar di jam yang sama tiap hari, HP jauh dari tangan.",
      "Satu sesi satu hal kecil; berhenti saat waktu habis walau terasa tanggung.",
      "Kembali besok pada jam yang sama; kerutinan adalah target sebenarnya.",
      "Nilai setelah seminggu: ingatan sesi pendek berulang mengalahkan maraton.",
    ],
    caseText:
      "Kasus: kosakata Inggris 10 menit tiap malam menghasilkan ratusan kata dalam sebulan, jauh lebih banyak dari belajar 3 jam sekali seminggu yang kebanyakan menguap.",
    summary: "10 menit tiap hari mengalahkan 70 menit semalam suntuk untuk ingatan jangka panjang.",
    ifThen: { trigger: "Jika jam belajarku tiba", action: "maka aku belajar 10 menit dengan HP jauh dari tangan" },
    options1: [
      "Tiga jam belajar semalam suntuk sebelum ujian",
      "Sepuluh menit belajar tiap hari secara berulang",
      "Membaca materi sambil scroll media sosial",
    ],
    answer1: 1,
    check2: q(
      "Skenario: hanya punya 10 menit sehari untuk belajar bahasa. Penilaian materi?",
      [
        "Terlalu sedikit, lebih baik menunggu waktu luang besar",
        "Cukup, asal rutin tiap hari dan fokus tanpa HP",
        "Harus digabung jadi 70 menit di akhir pekan saja",
      ],
      1,
      ["Efek distribusi.", "Otak menguatkan saat tidur."],
      "Sesi pendek berulang adalah cara belajar yang terbukti.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa sesi pendek berulang mengalahkan maraton?",
      [
        "Karena setiap sesi memberi otak kesempatan menguatkan ingatan saat tidur",
        "Karena belajar lama membuat mata lelah dan mengantuk di tengah sesi belajar yang panjang",
        "Karena materi pendek selalu lebih mudah daripada materi panjang",
      ],
      0,
      ["Dunlosky dkk. (2013)."],
      "Distribusi sesi adalah prinsip belajar efektif.",
    ),
  },
  "belajar-2": {
    terms: [
      ["Retrieval practice", "Mencoba mengingat tanpa melihat, lalu memeriksa dan memperbaiki yang keliru."],
      ["Rasa familiar", "Terasa paham karena sering melihat, padahal belum bisa mengingat sendiri."],
    ],
    steps: [
      "Setelah membaca materi, tutup buku/catatan sepenuhnya.",
      "Ucapkan atau tulis kembali isinya dengan bahasamu, semampunya.",
      "Buka lagi untuk memeriksa; tandai bagian yang macet atau keliru.",
      "Ulangi bagian yang macet itu saja, bukan membaca ulang semuanya.",
    ],
    caseText:
      "Kasus: menutup buku dan mengucapkan tiga poin utama, lalu membaca ulang yang macet; seminggu kemudian isinya masih diingat. Rasa susah saat mengingat adalah tanda otak bekerja.",
    summary: "Mengambil ingatan dari kepala menguatkannya jauh lebih dari melihatnya lagi.",
    ifThen: { trigger: "Jika selesai membaca materi", action: "maka aku tutup materinya dan ucapkan kembali tiga hal yang kuingat" },
    options1: [
      "Membaca ulang materi yang sama berkali-kali",
      "Menutup buku dan mencoba mengucapkan kembali isinya",
      "Menggarisbawahi semua kalimat yang terasa penting",
    ],
    answer1: 1,
    check2: q(
      "Skenario: sudah membaca ulang tiga kali dan terasa paham, tapi saat ditanya kosong. Masalahnya?",
      [
        "Kurang banyak membaca ulang sampai benar-benar hafal di luar kepala tanpa melihat buku",
        "Rasa familiar disangka paham; belum pernah mencoba mengingat tanpa melihat",
        "Materinya terlalu sulit untuk dipelajari sendiri",
      ],
      1,
      ["Retrieval practice.", "Susah itu tanda otak bekerja."],
      "Mencoba mengingat adalah ujian dan penguat ingatan sekaligus.",
    ),
    reviewQ: q(
      "Dari ingatan: teknik belajar dengan bukti terkuat untuk ingatan?",
      [
        "Menggarisbawahi dan membaca ulang berkali-kali",
        "Retrieval practice: mencoba mengingat lalu memeriksa",
        "Menyalin materi dengan tulisan yang rapi",
      ],
      1,
      ["Dunlosky dkk. (2013); Roediger & Karpicke (2006)."],
      "Retrieval practice termasuk teknik paling efektif.",
    ),
  },
  "belajar-3": {
    terms: [
      ["Teknik Feynman", "Menjelaskan seolah ke anak kecil, menemukan lubang paham, lalu memperbaikinya."],
      ["Lubang paham", "Bagian yang macet saat menjelaskan; di situlah belajar berikutnya dimulai."],
    ],
    steps: [
      "Pilih satu hal yang baru dipelajari dan jelaskan dengan bahasa sederhana.",
      "Tandai bagian yang macet atau terpaksa memakai istilah rumit.",
      "Kembali ke materi hanya untuk lubang itu, lalu jelaskan lagi lebih sederhana.",
      "Ulangi sampai penjelasanmu lancar tanpa istilah yang menyembunyikan ketidakpahaman.",
    ],
    caseText:
      "Kasus: merasa paham bunga bank sampai mencoba menjelaskannya ke adik dan macet di tengah; dari macet itu diketahui persis apa yang harus dipelajari lagi.",
    summary: "Bisa menjelaskan dengan sederhana adalah ujian paham yang paling jujur.",
    ifThen: { trigger: "Jika selesai belajar satu hal", action: "maka aku jelaskan dengan bahasaku seolah mengajar teman" },
    options1: [
      "Bisa menyebut istilah sulitnya dengan lancar",
      "Bisa menjelaskan isinya dengan bahasa sederhana",
      "Sudah membaca materinya sebanyak tiga kali",
    ],
    answer1: 1,
    check2: q(
      "Skenario: penjelasanmu macet di tengah saat mengajar teman. Artinya?",
      [
        "Kamu tidak berbakat mengajar dan sebaiknya berhenti mencobanya lagi di depan teman",
        "Itu lubang paham yang menunjukkan persis apa yang perlu dipelajari lagi",
        "Temanmu yang kurang pintar sehingga tidak bisa mengikuti",
      ],
      1,
      ["Macet menunjukkan lubang.", "Kembali ke materi untuk lubang itu saja."],
      "Lubang paham adalah peta belajar berikutnya.",
    ),
    reviewQ: q(
      "Dari ingatan: langkah teknik Feynman setelah menemukan lubang paham?",
      [
        "Kembali ke materi untuk lubang itu, lalu sederhanakan lagi penjelasannya",
        "Menghafal istilah yang lebih rumit agar terdengar meyakinkan di depan teman",
        "Mengganti topik belajar ke hal yang lebih mudah",
      ],
      0,
      ["Jelaskan, temukan lubang, perbaiki, sederhanakan."],
      "Perbaiki lubangnya, bukan seluruh materinya.",
    ),
  },
  "belajar-4": {
    terms: [
      ["Kurva lupa", "Ingatan menurun cepat di hari-hari pertama lalu melandai; lupa itu normal."],
      ["Spaced repetition", "Mengulang sebelum lupa total dengan jeda yang makin membesar."],
    ],
    steps: [
      "Setelah belajar, jadwalkan ulangan besok selama 3 menit.",
      "Ulangi lagi beberapa hari kemudian, lalu minggu depannya.",
      "Setiap ulangan yang berhasil membuat ingatan bertahan lebih lama.",
      "Ulangan singkat sering lebih berharga daripada materi baru yang panjang.",
    ],
    caseText:
      "Kasus: kata yang diulang besok, tiga hari lagi, lalu seminggu lagi masih diingat sebulan kemudian; yang tidak diulang hilang dalam seminggu.",
    summary: "Lupa itu normal; ulangan berjeda sebelum lupa total adalah cara melawannya.",
    ifThen: { trigger: "Jika mau belajar hal baru", action: "maka aku ulangi materi kemarin 3 menit lebih dulu" },
    options1: [
      "Mengulang semua materi dalam satu malam suntuk sebelum hari ujian tiba",
      "Mengulang sebelum lupa total dengan jeda yang membesar",
      "Tidak perlu mengulang kalau sudah merasa paham",
    ],
    answer1: 1,
    check2: q(
      "Skenario: materi kemarin mulai terasa samar. Langkah paling efisien?",
      [
        "Menunggu sampai benar-benar lupa baru belajar ulang dari awal seperti materi baru",
        "Mengulang 3 menit sekarang sebelum lupa total, lalu jeda berikutnya",
        "Membaca materi baru yang lebih menarik agar semangat lagi",
      ],
      1,
      ["Kurva lupa menurun cepat di awal.", "Jeda membesar tiap ulangan berhasil."],
      "Ulangan tepat sebelum lupa total paling efisien.",
    ),
    reviewQ: q(
      "Dari ingatan: prinsip spaced repetition?",
      [
        "Mengulang sebelum lupa total dengan jeda yang makin membesar",
        "Mengulang sebanyak mungkin dalam satu sesi yang sama sampai hafal",
        "Mengulang hanya saat ujian sudah sangat dekat",
      ],
      0,
      ["Dunlosky dkk. (2013); kurva lupa Ebbinghaus."],
      "Jeda membesar menguatkan ingatan jangka panjang.",
    ),
  },
  "belajar-5": {
    terms: [
      ["Fakta", "Pernyataan yang bisa diperiksa benar-salahnya."],
      ["Pendapat", "Penilaian atau tafsiran; sering dicampur fakta agar terasa seperti fakta."],
    ],
    steps: [
      "Pisahkan fakta dan pendapat dalam klaim yang kamu temui.",
      "Tanyakan: siapa sumbernya, apa buktinya, sumber tepercaya lain bilang apa?",
      "Klaim luar biasa butuh bukti luar biasa; emosi meledak adalah tanda berhenti memeriksa.",
      "Jangan membagikan sebelum memeriksa; penyebaran mengukur emosi, bukan kebenaran.",
    ],
    caseText:
      "Kasus: video viral obat ajaib diperiksa; tidak ada sumber medis tepercaya yang mendukungnya, dan video itu tidak dibagikan. Memeriksa melindungi dari hoaks dan manipulasi.",
    summary: "Pisahkan fakta dan pendapat, periksa sumber dan bukti sebelum percaya atau membagikan.",
    ifThen: { trigger: "Jika melihat klaim mengejutkan di media sosial", action: "maka aku berhenti, pisahkan fakta dan pendapat, dan periksa sumbernya" },
    options1: [
      "Langsung membagikan agar orang lain cepat tahu",
      "Berhenti, pisahkan fakta dan pendapat, periksa sumbernya",
      "Percaya karena sudah banyak orang yang membagikannya",
    ],
    answer1: 1,
    check2: q(
      "Skenario: “Harga beras naik bulan ini, pemerintah tidak becus.” Analisis yang benar?",
      [
        "Keduanya fakta karena disampaikan dalam satu kalimat yang sama persis",
        "Kenaikan harga adalah fakta yang bisa diperiksa; “tidak becus” adalah pendapat",
        "Keduanya pendapat karena soal pemerintah",
      ],
      1,
      ["Fakta bisa diperiksa, pendapat adalah penilaian.", "Keduanya sering dicampur."],
      "Memisahkan fakta dan pendapat adalah langkah pertama berpikir jernih.",
    ),
    reviewQ: q(
      "Dari ingatan: tiga pertanyaan memeriksa klaim penting?",
      [
        "Siapa sumbernya, apa buktinya, sumber tepercaya lain bilang apa",
        "Berapa yang membagikan, seberapa viral, seberapa emosi pembacanya",
        "Siapa yang marah, siapa yang senang, siapa yang dirugikan",
      ],
      0,
      ["Klaim luar biasa butuh bukti luar biasa."],
      "Sumber, bukti, dan pembanding tepercaya.",
    ),
  },
  // ---------- PENDIDIKAN UMUM ----------
  "umum-1": {
    terms: [
      ["Persen", "Per seratus: 25% berarti 25 dari setiap 100, sama dengan seperempat."],
      ["Total bayar", "Seluruh uang yang keluar sampai lunas: cicilan per bulan dikali jumlah bulan."],
    ],
    steps: [
      "Cari patokannya dulu: 10% sepersepuluh, 25% seperempat, 50% separuh.",
      "Diskon: hitung potongannya dari harga awal, lalu kurangkan.",
      "Cicilan: kalikan bayaran bulanan dengan jumlah bulan untuk mendapat total bayar.",
      "Bandingkan total bayar dengan harga tunai; selisihnya adalah biaya meminjam.",
    ],
    caseText:
      "Kasus: Rina ditawari kulkas Rp3.000.000 tunai atau Rp320.000 × 12 bulan. Total cicilannya Rp3.840.000, selisih Rp840.000. Ia menabung Rp320.000 per bulan dan membeli tunai di bulan ke-10, menghemat selisih itu untuk kebutuhan lain.",
    summary: "Persen mudah dengan patokan sepersepuluh, seperempat, separuh. Cicilan dinilai dari total bayarnya, bukan ringannya per bulan.",
    ifThen: { trigger: "Jika ditawari cicilan barang", action: "maka aku hitung total bayarnya dan selisihnya dari harga tunai sebelum menjawab" },
    options1: ["Rp150.000", "Rp175.000", "Rp125.000"],
    answer1: 0,
    check2: q(
      "Skenario: motor tunai Rp15.000.000, cicilan Rp800.000 × 24 bulan. Berapa selisih total cicilan dari harga tunai?",
      ["Rp4.200.000", "Rp800.000", "Rp2.400.000"],
      0,
      ["Total cicilan dulu: 800.000 × 24.", "Lalu kurangkan harga tunai."],
      "800.000 × 24 = 19.200.000; selisihnya 4.200.000 dari harga tunai.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa cicilan per bulan yang ringan bisa tetap mahal?",
      ["Karena total bayar selama masa cicilan bisa jauh di atas harga tunai", "Karena cicilan selalu dikenai denda setiap bulan selama masa cicilan", "Karena harga tunai selalu naik selama cicilan berjalan"],
      0,
      ["Bandingkan total, bukan bulanan."],
      "Yang menentukan mahal-murah adalah total bayar dibanding harga tunai.",
    ),
  },
  "umum-2": {
    terms: [
      ["Kebersamaan (korelasi)", "Dua hal sering muncul bersama, tanpa membuktikan satu menyebabkan yang lain."],
      ["Menguji sebab", "Mengubah satu hal, menjaga yang lain tetap, dan mengamati hasilnya berulang kali."],
    ],
    steps: [
      "Tulis dugaannya dengan jelas: hal A diduga menyebabkan hal B.",
      "Cari penjelasan lain: adakah hal ketiga yang berubah bersamaan?",
      "Ubah satu hal saja selama beberapa hari, jaga sisanya tetap.",
      "Bandingkan hasilnya; pola berulang lebih bisa dipercaya daripada sekali kejadian.",
    ],
    caseText:
      "Kasus: Budi yakin gelang keberuntungannya menaikkan penjualan. Ternyata di minggu yang sama ia mulai membuka warung lebih pagi. Saat gelang dilepas tapi jam buka dipertahankan, penjualan tetap naik — sebabnya jam buka, bukan gelang.",
    summary: "Bersamaan bukan berarti sebab. Uji dengan mengubah satu hal dan mengamati berulang kali sebelum percaya.",
    ifThen: { trigger: "Jika mendengar klaim “sejak pakai ini, hidupku berubah”", action: "maka aku tanya apa lagi yang berubah di waktu yang sama sebelum percaya" },
    options1: [
      "Belum tentu sebabnya gelang; bisa ada faktor lain yang berubah bersamaan",
      "Gelang itu menyebabkan penjualan naik sejak pertama kali dipakai di warung",
      "Penjualan naik membuktikan gelangnya bekerja",
    ],
    answer1: 0,
    check2: q(
      "Skenario: kamu merasa lebih segar sejak minum ramuan, tapi juga mulai tidur lebih awal. Cara menguji yang benar?",
      [
        "Berhenti ramuan beberapa hari sambil mempertahankan jam tidur, lalu bandingkan rasa segarnya",
        "Minum ramuan dua kali lipat agar efeknya lebih jelas terasa di badan",
        "Tanya teman apakah ramuan itu terasa manjur baginya",
      ],
      0,
      ["Ubah satu hal, jaga yang lain tetap."],
      "Hanya dengan mengubah satu variabel kita tahu mana yang bekerja.",
    ),
    reviewQ: q(
      "Dari ingatan: orang membawa payung sering kehujanan. Apakah payung menyebabkan hujan?",
      ["Tidak; keduanya disebabkan hal ketiga, yaitu musim hujan", "Ya, karena payung muncul sebelum hujan turun", "Ya, bila kejadiannya berulang cukup sering"],
      0,
      ["Ingat hal ketiga."],
      "Kebersamaan bisa lahir dari sebab ketiga, bukan sebab-akibat langsung.",
    ),
  },
  "umum-3": {
    terms: [
      ["Maksud utama", "Satu hal terpenting yang ingin disampaikan pesan, diletakkan di kalimat pertama."],
      ["Penutup pesan", "Bagian akhir yang menyebut harapanmu: izin, jawaban, atau terima kasih."],
    ],
    steps: [
      "Tulis salam dan maksudmu di kalimat pertama.",
      "Isi singkat: fakta yang perlu diketahui pembaca, tanpa bertele-tele.",
      "Penutup: apa yang kamu harapkan dan ucapan terima kasih.",
      "Baca ulang sekali dengan suara pelan sebelum mengirim.",
    ],
    caseText:
      "Kasus: pesan “Bang besok bisa?” tidak dibalas seharian karena atasannya tidak paham maksudnya. Setelah ditulis ulang dengan salam, maksud izin masuk jam 9, alasan, dan usulan tukar shift, izin diberikan dalam sepuluh menit.",
    summary: "Pesan jelas: salam dan maksud di awal, isi singkat, penutup berisi harapan. Satu pesan, satu maksud.",
    ifThen: { trigger: "Jika mau mengirim pesan penting", action: "maka aku tulis maksudnya di kalimat pertama dan baca ulang sekali sebelum kirim" },
    options1: [
      "Di akhir setelah basa-basi panjang",
      "Di kalimat pertama setelah salam",
      "Tidak perlu ditulis, biar pembaca menebak",
    ],
    answer1: 1,
    check2: q(
      "Skenario: kamu perlu izin pulang lebih awal besok. Pembuka pesan mana yang paling jelas?",
      [
        "“Selamat pagi, Bu. Besok saya mohon izin pulang jam 3 untuk mengantar anak periksa.”",
        "“Bu, besok gimana ya, saya ada urusan keluarga yang penting sekali.”",
        "“Bu, maaf mengganggu, saya mau cerita dulu soal keluarga saya di rumah…”",
      ],
      0,
      ["Salam + maksud di kalimat pertama."],
      "Maksud langsung di awal membuat atasan mudah memahami dan memutuskan.",
    ),
    reviewQ: q(
      "Dari ingatan: kenapa satu pesan sebaiknya satu maksud utama?",
      ["Agar pembaca fokus dan tidak ada maksud yang setengah diperhatikan", "Agar pesan terlihat lebih pendek dari pesan orang lain di grup keluarga", "Agar tidak perlu menulis penutup sama sekali"],
      0,
      ["Dua maksud, keduanya setengah."],
      "Satu maksud membuat pesan dipahami dan ditanggapi tuntas.",
    ),
  },
  // ---------- KARIER ----------
  "karier-1": {
    terms: [
      ["Bisa diandalkan", "Pola perilaku yang membuat atasan yakin pekerjaanmu selesai tanpa diawasi."],
      ["Kabar lebih awal", "Mengabari sebelum terlambat atau sebelum masalah membesar, bukan sesudah ditanya."],
    ],
    steps: [
      "Datang siap sebelum jam mulai, bukan baru bersiap saat jam mulai.",
      "Bila akan terlambat atau ada masalah, kabari sebelum ditanya dengan alasan singkat.",
      "Catat tugas hari ini dan coret yang selesai.",
      "Sebelum pulang, tulis satu kalimat hasil hari ini dan lanjutan besok.",
    ],
    caseText:
      "Kasus: dua pekerja gudang sama kuatnya. Yang satu sering hilang tanpa kabar saat ada kendala; yang lain mengabari lebih awal dan mencatat stok. Saat mandor resign, yang kedua ditawari naik — kepercayaan dibangun dari pola kecil yang terlihat.",
    summary: "Reputasi kerja dibangun pola: siap lebih awal, kabar lebih awal, selesai atau kabar, dan catatan tugas yang rapi.",
    ifThen: { trigger: "Jika akan terlambat atau ada kendala kerja", action: "maka aku kabari atasan sebelum jam mulai dengan alasan singkat dan perkiraan selesai" },
    options1: [
      "Diam saja, berharap tidak ketahuan atasan sampai jam pulang",
      "Kabar sebelum jam mulai: alasan singkat dan perkiraan sampai",
      "Kabar setelah sampai dengan alasan panjang",
    ],
    answer1: 1,
    check2: q(
      "Skenario: tugas hari ini ternyata tidak akan selesai. Tindakan yang menjaga kepercayaan atasan?",
      [
        "Mengabari lebih awal, menyebut yang sudah selesai dan kapan sisanya beres",
        "Pulang diam-diam dan berharap besok tidak ditanya soal tugas itu sama sekali",
        "Menyalahkan rekan yang membantumu hari itu",
      ],
      0,
      ["Kabar lebih awal + rencana."],
      "Atasan bisa mengatur ulang bila tahu lebih awal; kejutan di akhir merusak kepercayaan.",
    ),
    reviewQ: q(
      "Dari ingatan: tiga pola apa yang membuat pekerja terlihat bisa diandalkan?",
      ["Siap sebelum mulai, kabar lebih awal, menyelesaikan atau mengabari", "Paling cepat, paling kuat, paling lama bekerja", "Tidak pernah bertanya, tidak pernah izin, tidak pernah salah"],
      0,
      ["Pola kecil yang konsisten."],
      "Kepercayaan lahir dari pola yang terlihat berulang, bukan satu hari hebat.",
    ),
  },
  "karier-2": {
    terms: [
      ["Ringkasan CV", "Satu kalimat: pengalamanmu, kemampuanmu, dan pekerjaan yang kamu cari."],
      ["Bukti kemampuan", "Tugas konkret dan angka hasil yang bisa diperiksa, bukan kata sifat umum."],
    ],
    steps: [
      "Tulis nama dan nomor HP yang benar-benar aktif.",
      "Satu kalimat ringkasan: pengalaman, kemampuan, tujuan.",
      "Pengalaman terbaru dulu, dengan kata kerja dan angka bila ada.",
      "Keterampilan yang bisa dibuktikan, lalu pendidikan terakhir. Jujur semuanya.",
    ],
    caseText:
      "Kasus: CV Sinta awalnya tiga halaman penuh kata “rajin dan bertanggung jawab” tanpa satu pun angka. Setelah dipadatkan jadi satu halaman dengan “melayani ±40 pembeli/hari, menutup kas tanpa selisih”, ia dipanggil wawancara di dua tempat.",
    summary: "CV satu halaman: kontak aktif, ringkasan satu kalimat, pengalaman berangka, keterampilan terbukti, dan semuanya jujur.",
    ifThen: { trigger: "Jika menulis pengalaman di CV", action: "maka aku pakai kata kerja dan angka hasil, bukan kata sifat umum" },
    options1: [
      "Bekerja dengan baik dan rajin di sebuah toko selama bertahun-tahun",
      "Melayani ±40 pembeli/hari dan mencatat stok harian di toko kelontong",
      "Punya pengalaman kerja yang sangat banyak sekali",
    ],
    answer1: 1,
    check2: q(
      "Skenario: kamu belum bisa mengoperasikan komputer, tapi lowongan menyebutnya. Tulisan CV yang benar?",
      [
        "Menulis “mahir komputer” agar lolos seleksi berkas lamaran kerja yang masuk",
        "Tidak menulisnya, atau menulis jujur sedang belajar dasar komputer bila benar",
        "Menyalin keterampilan dari CV teman yang sudah bekerja",
      ],
      1,
      ["Kebohongan terbongkar di minggu pertama."],
      "Kejujuran menjaga nama baik; keterampilan yang sedang dipelajari boleh ditulis apa adanya.",
    ),
    reviewQ: q(
      "Dari ingatan: apa isi ringkasan CV satu kalimat?",
      ["Pengalaman, kemampuan, dan pekerjaan yang dicari", "Riwayat hidup lengkap sejak sekolah dasar", "Daftar semua sifat baik yang kamu miliki"],
      0,
      ["Tiga hal dalam satu kalimat."],
      "Ringkasan memberi perekrut gambaran cepat kecocokanmu.",
    ),
  },
  "karier-3": {
    terms: [
      ["Fakta–dampak–usulan", "Pola menyampaikan masalah: keadaannya, akibatnya, lalu penyelesaian yang kamu usulkan."],
      ["Contoh nyata wawancara", "Jawaban berisi situasi, tindakanmu, dan hasilnya — bukan janji umum."],
    ],
    steps: [
      "Sebutkan faktanya singkat, tanpa emosi berlebihan.",
      "Jelaskan dampaknya bagi pekerjaan, bukan hanya perasaanmu.",
      "Bawa satu usulan penyelesaian yang masuk akal.",
      "Di wawancara, jawab dengan contoh: situasi, tindakan, hasil.",
    ],
    caseText:
      "Kasus: Dodi minta izin dengan “Pak, besok saya tidak bisa masuk, ada urusan” dan ditolak. Minggu berikutnya ia memakai pola fakta–dampak–usulan lengkap dengan tukar shift yang sudah disetujui rekannya, dan izin diberikan.",
    summary: "Atasan mudah berkata ya pada fakta yang jelas, dampak yang dipahami, dan usulan yang sudah dipikirkan.",
    ifThen: { trigger: "Jika perlu menyampaikan masalah ke atasan", action: "maka aku siapkan tiga kalimat: fakta, dampak, usulanku" },
    options1: [
      "Keluhan panjang agar atasan paham perasaanmu",
      "Fakta, dampak, lalu usulan penyelesaian",
      "Menunggu sampai masalahnya besar agar dianggap serius",
    ],
    answer1: 1,
    check2: q(
      "Skenario wawancara: “Kenapa kami harus menerima kamu?” Jawaban terkuat?",
      [
        "“Saya pekerja keras, bisa bekerja dalam tim, dan cepat belajar hal baru.”",
        "“Di tempat sebelumnya kas sering selisih; saya buat catatan harian dan selisihnya berhenti.”",
        "“Saya sangat membutuhkan pekerjaan ini untuk keluarga saya.”",
      ],
      1,
      ["Contoh nyata: situasi, tindakan, hasil."],
      "Contoh konkret membuktikan kemampuan; janji umum tidak.",
    ),
    reviewQ: q(
      "Dari ingatan: urutan pola bicara dengan atasan adalah…",
      ["Fakta, dampak, usulan", "Usulan, keluhan, fakta", "Perasaan, fakta, diam"],
      0,
      ["Tiga bagian berurutan."],
      "Fakta–dampak–usulan membuat keputusan atasan mudah.",
    ),
  },
};

// Pilihan keempat untuk tiap soal: pengecoh tambahan yang masuk akal
// (miskonsepsi yang benar-benar sering muncul), ditulis per soal agar
// panjang dan gayanya setara pilihan lain — bukan ekor kalimat template.
// Digabung di deepOf; indeks jawaban benar tidak berubah.
const PILIHAN_KEEMPAT: Record<string, [string, string, string]> = {
  "tidur-1": [
    "Karena cahaya layar membuat mata lelah sehingga kantuknya hilang",
    "Mengganti scroll dengan menonton video sampai benar-benar mengantuk",
    "Ia memang tipe orang malam yang tidak cocok tidur lebih awal",
  ],
  "tidur-2": [
    "Tidur lebih lama di akhir pekan untuk menebus kekurangan seminggu",
    "Rebahan 23.30 tapi boleh main HP sampai mengantuk sendiri",
    "Karena kasur yang sama membuat otak mengaitkannya dengan begadang",
  ],
  "tidur-3": [
    "Jam rebahan yang dipaksakan sama persis setiap malam",
    "Tidur siang lebih lama agar malam tidak terlalu mengantuk",
    "Membuat mata lelah lebih cepat agar kantuk datang lebih awal",
  ],
  "tidur-4": [
    "Karena menulis rencana membuat besok terasa sudah selesai dikerjakan",
    "Menghafalkan semua rencana besok berulang-ulang sampai yakin",
    "Karena pikiran yang ramai tanda badan belum cukup bergerak sepanjang hari",
  ],
  "tidur-5": [
    "Karena kopi sore membuat jam makan malam bergeser lebih larut",
    "Kafein hanya mengganggu bila diminum setelah makan malam",
    "Kopi boleh kapan pun asal diganti yang tanpa gula",
  ],
  "tidur-6": [
    "Bangun sekali untuk ke kamar mandi di tengah malam",
    "Ia butuh vitamin agar kebutuhan tidurnya berkurang dan tetap fokus",
    "Lima sampai enam jam, asal tidurnya tidak terputus-putus",
  ],
  "kendali-1": [
    "Mengerjakan tugas lain yang lebih ringan lebih dulu sampai selesai",
    "Ia belum menemukan cara belajar yang cocok untuk dirinya",
    "Malas tidak punya niat, prokrastinasi niatnya terlalu besar",
  ],
  "kendali-2": [
    "Karena tugas yang ditunda berubah jadi lebih membosankan",
    "Menghapus aplikasi HP lalu memasangnya lagi setelah belajar",
    "Pemicu muncul, tekad menguat, tugas selesai, lalu lega",
  ],
  "kendali-3": [
    "Besok pagi aku akan mulai belajar dengan sungguh-sungguh",
    "Menulis target belajar besar di kertas dan menempelnya di dinding kamar",
    "Hadiah untuk diri sendiri dan tenggat yang jelas",
  ],
  "kendali-4": [
    "Semangat yang besar di minggu pertama memulai kebiasaan",
    "Mengulang dari awal dengan target yang lebih besar lagi",
    "Hadiah besar setiap kali kebiasaan berhasil dilakukan",
  ],
  "kendali-5": [
    "Mengalihkan dorongan ke dorongan lain yang sama kuatnya",
    "Menghubungi teman untuk mengingatkan agar tidak menyerah",
    "Karena setelah 10 menit dorongan berubah jadi rasa lapar",
  ],
  "kendali-6": [
    "Menceritakan kegagalan itu ke orang lain agar malu mengulanginya",
    "Mengganti rencana belajar dengan rencana yang sama sekali baru",
    "Karena orang lain akan ikut kecewa dan menjauh",
  ],
  "tubuh-1": [
    "Makan dua kali sehari dengan porsi yang sangat besar",
    "Makan besar sekali di malam hari untuk menebus sarapan",
    "Seluruhnya sayur dan buah agar badan terasa ringan",
  ],
  "tubuh-2": [
    "Minum susu kental manis setiap hari sebagai sumber protein",
    "Hanya makan protein di akhir pekan saat uang lebih longgar",
    "Sebesar piring penuh agar kebutuhan protein pasti tercukupi",
  ],
  "tubuh-3": [
    "Makan lebih banyak hanya di hari-hari latihan berat",
    "Berat naik dari otot yang terbentuk tanpa surplus kalori",
    "Satu kilogram per minggu masih tergolong aman untuk pemula",
  ],
  "tubuh-4": [
    "Napas biasa saja, yang penting durasinya lama",
    "Berlari ringan 5 menit lalu berhenti karena sudah cukup",
    "60 menit per minggu",
  ],
  "tubuh-5": [
    "Mengganti jenis latihan setiap hari agar otot tidak bosan",
    "Langsung menambah beban besar agar otot cepat beradaptasi",
    "Saat latihan dilakukan sampai otot terasa sangat panas",
  ],
  "tubuh-6": [
    "Nyeri otot ringan sehari setelah mulai berolahraga untuk pertama kali",
    "Menunggu demam turun sendiri karena obat bisa menutupi gejala",
    "Minum air hanya setelah selesai berolahraga",
  ],
  "komunikasi-1": [
    "Kamu dari mana asalnya?",
    "Langsung bertanya soal gaji dan rencana pindah kerja",
    "Karena pertanyaan terbuka terdengar lebih sopan dan resmi",
  ],
  "komunikasi-2": [
    "Memberi solusi cepat sebelum ia selesai bercerita",
    "“Coba kamu atur ulang jadwalmu biar tidak numpuk.”",
    "Terlalu lama diam tanpa memberi tanggapan apa pun",
  ],
  "komunikasi-3": [
    "Pelajaran dulu, baru kejadian yang melatarbelakanginya secara berurutan",
    "Menceritakan ulang dari akhir agar pendengar penasaran",
    "Tokoh, tempat, dan waktu kejadian secara berurutan",
  ],
  "komunikasi-4": [
    "Kamu tidak pernah mendengarkan pendapat orang lain",
    "“Jadwalnya berubah lagi ya, memang selalu begitu di sini.”",
    "Diam, usulkan, lalu lihat hasilnya",
  ],
  "komunikasi-5": [
    "Berlatih di depan cermin sampai tidak ada kesalahan sama sekali",
    "Menulis naskah lengkap dan membacanya apa adanya",
    "Hafalan membuat pembicara terdengar kaku dan tidak alami",
  ],
  "uang-1": [
    "Agar bisa membandingkan pengeluaran dengan teman-teman",
    "Langsung memotong semua jajan mulai hari ini juga",
    "Pengeluaran untuk kebutuhan pokok yang memang harus dibayar",
  ],
  "uang-2": [
    "Agar ada waktu membandingkan harga di toko lain dulu",
    "Minta pendapat teman yang juga ingin membeli gawai itu",
    "Kebutuhan dibeli tunai, keinginan dibeli dengan cicilan",
  ],
  "uang-3": [
    "Karena menabung di awal membuat jumlahnya terasa lebih ringan",
    "Menabung dari sisa, tapi sisanya dipaksa ada dengan berhemat",
    "Tiga bulan gaji, dikumpulkan sebelum kebutuhan lain dibayar",
  ],
  "uang-4": [
    "Minta petugas menunggu, lalu kirim kodenya setelah ia menyebut namamu",
    "Minta bukti transfer dari peserta lain yang sudah menerima komisi",
    "Tanya orang tepercaya dulu, lalu transfer bila ia ikut setuju",
  ],
  "uang-5": [
    "Belajar banyak keterampilan agar peluangnya makin besar",
    "Menurunkan harga serendah mungkin agar cepat dapat pelanggan",
    "Keterampilan, modal besar, sewa tempat, naikkan harga",
  ],
  "islam-1": [
    "Memperbanyak ibadah dulu untuk menebus dosa masa lalu sebelum berani kembali",
    "Menunggu hatinya benar-benar bersih baru berani kembali",
    "Menyesali, menghukum diri, dan berjanji di depan orang",
  ],
  "islam-2": [
    "Wajah, tangan sampai siku, kaki, lalu usap kepala",
    "Berwudu dua kali agar yang kedua menutup kekurangan pertama",
    "Tangan sampai siku, wajah, usap kepala, kaki sampai mata kaki",
  ],
  "islam-3": [
    "Menjaga salat yang paling mudah dulu, yang lain menyusul kapan-kapan",
    "Mengganti salat yang terlewat dengan salat sunah yang banyak",
    "Yang dilakukan berjamaah di masjid setiap waktu",
  ],
  "islam-4": [
    "Dzikir hanya bermanfaat bila dilakukan setelah salat fardu",
    "Mendengarkan murotal keras-keras sampai tertidur",
    "QS Al-Baqarah ayat 286",
  ],
  "islam-5": [
    "Membaca satu surah panjang sampai selesai dalam sekali duduk",
    "Menghafal surah pendek dulu baru membaca terjemahannya",
    "Karena ayat yang sedikit lebih mudah dihafal urutannya",
  ],
  "belajar-1": [
    "Belajar hanya saat ada ujian yang sudah dekat",
    "Sepuluh menit cukup untuk semua materi tanpa pengulangan",
    "Karena otak hanya bisa fokus paling lama sepuluh menit",
  ],
  "belajar-2": [
    "Menyalin materi dengan tulisan tangan yang rapi dan berwarna",
    "Membaca lebih lambat sambil menandai kata yang penting",
    "Mendengarkan penjelasan guru berulang-ulang sampai hafal",
  ],
  "belajar-3": [
    "Bisa menjawab soal latihan tanpa melihat catatan",
    "Berhenti mengajar dan kembali membaca dari awal bab",
    "Mencari contoh yang lebih sulit untuk menguji diri",
  ],
  "belajar-4": [
    "Mengulang materi yang sama setiap hari tanpa jeda",
    "Menandai materi itu untuk diulang bulan depan sekaligus",
    "Mengulang dengan membaca ulang catatan secara perlahan",
  ],
  "belajar-5": [
    "Memeriksa siapa yang pertama kali membagikan klaim itu",
    "Kenaikan harga pendapat, “tidak becus” fakta yang teramati",
    "Kapan klaim itu dibuat, di mana, dan oleh siapa",
  ],
  "umum-1": [
    "Rp160.000",
    "Rp1.600.000",
    "Karena bunga cicilan dihitung dari sisa pokok setiap bulan",
  ],
  "umum-2": [
    "Penjualan naik karena gelang itu, tapi hanya untuk warung ini",
    "Berhenti tidur lebih awal sambil tetap minum ramuan, lalu bandingkan",
    "Ya, karena hujan turun setelah payung dibawa keluar rumah",
  ],
  "umum-3": [
    "Di tengah pesan, setelah pembaca membaca pembukanya",
    "“Selamat pagi, Bu. Saya mau cerita, kemarin anak saya demam dan hari ini masih rewel.”",
    "Agar pesan bisa diteruskan ke orang lain dengan mudah",
  ],
  "karier-1": [
    "Kabar lewat teman kerja agar tidak langsung ke atasan",
    "Menunggu sampai ditanya atasan baru menjelaskan keadaannya",
    "Tidak pernah terlambat, tidak pernah salah, tidak pernah izin",
  ],
  "karier-2": [
    "Rajin, jujur, dan bertanggung jawab dalam bekerja",
    "Menulis “bisa komputer” karena pernah memakai HP untuk bekerja",
    "Daftar semua pelatihan yang pernah diikuti sejak sekolah",
  ],
  "karier-3": [
    "Perasaan, fakta, lalu permintaan maaf",
    "“Saya memang orangnya disiplin dan tidak pernah terlambat.”",
    "Dampak, fakta, usulan",
  ],
};

export function deepOf(id: string): LessonDeep | undefined {
  const d = DEEP[id];
  if (!d) return undefined;
  const extra = PILIHAN_KEEMPAT[id];
  if (!extra) return d;
  return {
    ...d,
    options1: [...d.options1, extra[0]],
    check2: { ...d.check2, options: [...d.check2.options, extra[1]] },
    reviewQ: { ...d.reviewQ, options: [...d.reviewQ.options, extra[2]] },
  };
}


// ---------- Pengacakan posisi jawaban (deterministik, bervariasi) ----------

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface Shuffled {
  options: string[];
  answer: number;
}

/**
 * Mengacak urutan pilihan secara deterministik dari seed
 * (id pelajaran + nomor soal + percobaan/ulangan ke-berapa).
 * Posisi jawaban benar tersebar merata dan berubah antar percobaan,
 * tetapi stabil dalam satu percobaan yang sama.
 */
export function shuffledOptions(options: string[], answer: number, seed: string): Shuffled {
  // Posisi jawaban benar ditentukan bergiliran dari nomor pelajaran +
  // jenis soal + percobaan, sehingga tersebar merata antar pelajaran
  // (tidak menumpuk di tengah) dan berubah pada percobaan berikutnya.
  const m = seed.match(/^(.*?)-(\d+)-(cek1|cek2|ulangan)-(\d+)$/);
  let target: number;
  if (m) {
    const pathOffset = [...(m[1] as string)].reduce((a, c) => a + c.charCodeAt(0), 0);
    const kindOffset = m[3] === "cek1" ? 0 : m[3] === "cek2" ? 1 : 2;
    target = (pathOffset + Number(m[2]) + kindOffset + Number(m[4])) % options.length;
  } else {
    target = hashSeed(seed) % options.length;
  }
  const distractors = options.filter((_, i) => i !== answer);
  if (hashSeed(seed) % 2 === 1) distractors.reverse();
  const result: string[] = [];
  let d = 0;
  for (let i = 0; i < options.length; i++) {
    result.push(i === target ? (options[answer] as string) : (distractors[d++] as string));
  }
  return { options: result, answer: target };
}
