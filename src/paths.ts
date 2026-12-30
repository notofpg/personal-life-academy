// Tujuh jalur bertahap pendamping perubahan pribadi.
// Setiap tahap: satu ajaran pendek yang dalam + satu praktik nyata kecil.
// Mode hari berat memakai versi praktik yang lebih kecil lagi.
// Tidak ada diagnosis, tidak ada label untuk pengguna, tidak ada janji
// kaya/sembuh — hanya langkah kecil yang bisa diulang.

export interface Stage {
  title: string;
  teach: string;
  practice: string;
  practiceHeavy: string;
  ifThen: { trigger: string; action: string };
}

export interface Path {
  id: string;
  name: string;
  short: string;
  color: string;
  edge: string;
  stages: Stage[];
  reference?: { label: string; url: string };
}

export const PATHS: Path[] = [
  {
    id: "tidur",
    name: "Tidur & Disiplin",
    short: "Geser jam tidur pelan-pelan, bangun lebih segar",
    color: "#4f46e5",
    edge: "#312e81",
    stages: [
      {
        title: "Kenapa begadang susah berhenti",
        teach:
          "Malam terasa seperti satu-satunya waktu bebas, jadi otak menagih “waktu untuk diri sendiri” dengan scroll. Itu bukan kelemahan moral — itu tanda siangmu terasa tidak punya jeda. Melawannya bukan dengan memaksa tidur, tapi memberi jeda kecil di siang hari dan membuat malam terasa selesai, bukan dirampas.",
        practice: "Malam ini, 30 menit sebelum target tidur, redupkan lampu dan taruh HP agak jauh dari bantal.",
        practiceHeavy: "Taruh HP di luar jangkauan tangan saat sudah rebahan malam ini.",
        ifThen: { trigger: "Jika sudah jam 23.30", action: "maka aku menaruh HP untuk diisi daya di luar kamar" },
      },
      {
        title: "Geser 15 menit, bukan 2 jam",
        teach:
          "Jam tubuh berubah bertahap. Memaksa tidur 2 jam lebih awal biasanya berakhir gelisah lalu menyerah. Menggeser 15 menit tiap beberapa hari jauh lebih bertahan, karena tubuh tidak merasa diserang. Yang dikejar bukan sempurna malam ini, tapi arah yang benar minggu ini.",
        practice: "Tentukan jam tidur malam ini 15 menit lebih awal dari biasanya, dan pasang pengingatnya.",
        practiceHeavy: "Tulis jam tidur target malam ini di catatan HP, 15 menit lebih awal dari biasa.",
        ifThen: { trigger: "Jika pengingat tidur berbunyi", action: "maka aku berhenti scroll dan cuci muka" },
      },
      {
        title: "Pagi yang menambatkan malam",
        teach:
          "Jam bangun yang tetap lebih kuat mengatur jam tidur daripada tekad malam hari. Cahaya pagi memberi sinyal ke tubuh bahwa hari sudah mulai, sehingga rasa kantuk malam datang lebih teratur. Bangun di jam yang sama, walau tidurmu belum ideal, adalah jangkar pertamanya.",
        practice: "Besok bangun di jam yang sama seperti hari ini, lalu kena cahaya luar 5 menit (teras/jendela/jalan sebentar).",
        practiceHeavy: "Buka jendela atau pintu pagi ini dan berdiri di cahaya terang 2 menit.",
        ifThen: { trigger: "Jika alarm pagi berbunyi", action: "maka aku langsung duduk dan membuka jendela" },
      },
      {
        title: "Ritual penutup hari",
        teach:
          "Otak sulit tidur kalau hari terasa belum ditutup: pikiran yang menggantung terus berputar. Ritual penutup 5 menit — menulis besok mau apa, menyiapkan baju/alat, merapikan satu sudut — memberi sinyal “hari selesai”. Pikiran yang ditulis tidak perlu lagi dijaga semalaman.",
        practice: "Sebelum tidur, tulis 3 hal untuk besok dan siapkan satu benda yang akan dipakai pagi.",
        practiceHeavy: "Tulis satu kalimat: besok langkah pertamaku adalah …",
        ifThen: { trigger: "Jika selesai makan malam", action: "maka aku menulis 3 hal untuk besok" },
      },
    ],
  },
  {
    id: "penundaan",
    name: "Mengendalikan Diri & Kebiasaan",
    short: "Mulai dari langkah 2 menit, pulih tanpa menghukum diri — termasuk kebiasaan pribadi yang ingin dikurangi, tanpa malu",
    color: "#0284c7",
    edge: "#0c4a6e",
    stages: [
      {
        title: "Menunda bukan sekadar malas",
        teach:
          "Prokrastinasi adalah menunda tugas yang sudah diniatkan, padahal tahu itu merugikan. Niatmu sering sebenarnya ada — yang macet adalah langkah pertamanya, karena tugas terasa tidak nyaman di menit pertama. Jadi yang diperbaiki bukan label dirimu, melainkan langkah pertamanya.",
        practice: "Pilih satu hal yang kamu tunda, lalu kerjakan versi 2 menitnya sekarang juga.",
        practiceHeavy: "Buka saja berkas/buku/alat tugas yang kamu tunda, tanpa wajib mengerjakan.",
        ifThen: { trigger: "Jika aku mulai menunda", action: "maka aku mengerjakan 2 menit saja, boleh berhenti setelahnya" },
      },
      {
        title: "Pemicu dan lega sesaat",
        teach:
          "Menunda memberi lega sesaat dari rasa bosan, cemas, atau bingung — dan lega itu mengajari otak untuk menunda lagi besok. Lingkaran ini putus bukan dengan tekad lebih keras, tapi dengan mengatur pemicu: HP jauh, alat sudah siap, langkah pertama sudah ditulis sebelum mulai.",
        practice: "Saat mulai satu tugas hari ini, taruh HP di ruangan lain selama 10 menit pertama.",
        practiceHeavy: "Balik HP menghadap bawah selama 5 menit pertama mengerjakan sesuatu.",
        ifThen: { trigger: "Jika mau mulai belajar/kerja", action: "maka HP kutaruh di ruangan lain dulu" },
      },
      {
        title: "Rencana jika–maka",
        teach:
          "“Nanti aku kerjakan” adalah niat. “Setelah makan malam, aku membuka buku satu halaman” adalah rencana — ada pemicunya, ada langkah pertamanya. Keputusan yang dibuat di muka tidak perlu dinegosiasikan lagi saat kamu lelah, dan di situlah kekuatannya.",
        practice: "Tulis satu rencana jika–maka untuk besok dan tempel di tempat yang pasti terlihat.",
        practiceHeavy: "Ucapkan satu rencana jika–maka untuk besok dengan suara pelan.",
        ifThen: { trigger: "Jika selesai makan malam", action: "maka aku mengerjakan langkah pertama tugasku 5 menit" },
      },
      {
        title: "Pulih setelah terlewat",
        teach:
          "Satu hari terlewat adalah data, bukan vonis. Menghukum diri dengan target dua kali lipat membuat tugas terasa makin menakutkan dan makin ditunda. Yang bekerja: cari penyebabnya, kecilkan langkahnya, mulai lagi hari ini dari versi paling ringan. Disiplin adalah keberanian kembali.",
        practice: "Ambil satu rencana yang terlewat, kecilkan jadi separuhnya, dan jalankan hari ini.",
        practiceHeavy: "Maafkan satu yang terlewat kemarin, lalu lakukan versi 1 menitnya sekarang.",
        ifThen: { trigger: "Jika rencanaku terlewat", action: "maka besok aku mulai lagi dari versi paling kecil" },
      },
    ],
  },
  {
    id: "komunikasi",
    name: "Berani Ngobrol",
    short: "Berani membuka dan menjaga percakapan, dari yang paling ringan",
    color: "#ea580c",
    edge: "#7c2d12",
    reference: { label: "Latihan lebih dalam: Belajar Public Speaking", url: "https://belajar-public-speaking-id.vercel.app" },
    stages: [
      {
        title: "Percakapan dimulai dari perhatian",
        teach:
          "Orang yang enak diajak bicara bukan yang paling pintar bicara, tapi yang membuat lawan bicara merasa didengar. Satu pertanyaan sederhana tentang hal yang sedang terjadi — “lagi sibuk apa sekarang?” — lalu benar-benar mendengarkan jawabannya, sudah membuka pintu yang selama ini terasa berat.",
        practice: "Hari ini ajukan satu pertanyaan ringan ke teman/keluarga dan dengarkan jawabannya sampai selesai tanpa memotong.",
        practiceHeavy: "Sapa satu orang hari ini dengan menyebut namanya dan senyum.",
        ifThen: { trigger: "Jika bertemu teman/keluarga", action: "maka aku bertanya satu hal ringan dan mendengarkan" },
      },
      {
        title: "Mendengarkan aktif",
        teach:
          "Mendengarkan aktif itu sederhana: ulangi inti kata lawan bicara dengan bahasamu — “jadi kamu lagi capek karena kerjaan numpuk ya”. Kalimat itu membuat orang merasa dipahami, dan percakapan mengalir tanpa kamu harus memikirkan topik baru terus-menerus.",
        practice: "Dalam satu percakapan hari ini, ulangi inti ucapan lawan bicaramu sekali sebelum menanggapi.",
        practiceHeavy: "Angguk dan ucapkan “oh, begitu” dengan tulus saat seseorang bercerita hari ini.",
        ifThen: { trigger: "Jika seseorang bercerita padaku", action: "maka aku mengulangi intinya sebelum menanggapi" },
      },
      {
        title: "Bercerita 1 menit",
        teach:
          "Cerita yang enak didengar punya bentuk: awal (situasinya), tengah (yang terjadi), akhir (yang kamu rasakan/pelajari). Satu menit cukup. Berlatih bercerita hal kecil melatih keberanian bicara jauh lebih efektif daripada menunggu berani dulu baru bicara.",
        practice: "Ceritakan satu kejadian kecil hari ini ke seseorang (atau rekam suara sendiri) dalam ±1 menit: awal–tengah–akhir.",
        practiceHeavy: "Ceritakan satu kalimat tentang harimu ke seseorang hari ini.",
        ifThen: { trigger: "Jika ditanya kabar/hari ini gimana", action: "maka aku bercerita satu kejadian kecil, bukan cuma “biasa aja”" },
      },
      {
        title: "Berani berpendapat dengan tenang",
        teach:
          "Berpendapat bukan berarti menang debat. Rumusnya: sampaikan yang kamu lihat, yang kamu rasakan, lalu yang kamu usulkan — “aku lihat …, aku merasa …, gimana kalau …”. Nada tenang dan kalimat pendek membuat pendapatmu didengar tanpa harus keras.",
        practice: "Sampaikan satu pendapat kecil hari ini dengan rumus lihat–rasa–usulkan, ke orang yang aman.",
        practiceHeavy: "Ucapkan satu pilihanmu hari ini dengan jelas, misalnya menu atau waktu, tanpa “terserah”.",
        ifThen: { trigger: "Jika diminta pendapat", action: "maka aku menjawab dengan satu kalimat jujur dan tenang" },
      },
    ],
  },
  {
    id: "tubuh",
    name: "Badan Kuat & Makan",
    short: "Makan teratur, gerak ringan yang aman, badan lebih bertenaga",
    color: "#dc2626",
    edge: "#7f1d1d",
    stages: [
      {
        title: "Makan teratur dulu, baru yang lain",
        teach:
          "Badan yang sering melewatkan makan akan lemas, sulit fokus, dan makin tidak bersemangat bergerak — lalu makin tidak nafsu makan. Lingkaran ini diputus dari yang paling dasar: makan di jam yang kurang lebih tetap, walau porsinya sederhana. Teratur mengalahkan sempurna.",
        practice: "Hari ini makan 3 kali di jam yang teratur, walau sederhana. Catat jamnya.",
        practiceHeavy: "Makan satu kali hari ini sampai kenyang wajar, jangan dilewatkan.",
        ifThen: { trigger: "Jika sudah jam makan", action: "maka aku makan dulu sebelum lanjut scroll/kerja" },
      },
      {
        title: "Protein murah yang mengenyangkan",
        teach:
          "Untuk badan lebih berisi dan bertenaga, protein adalah bahan bangunannya — dan tidak harus mahal: telur, tempe, tahu, ikan teri/kembung, susu, kacang. Menambah satu sumber protein di tiap makan jauh lebih realistis daripada diet ketat yang berhenti di minggu kedua.",
        practice: "Tambahkan satu protein (telur/tempe/tahu/ikan) ke dua kali makanmu hari ini.",
        practiceHeavy: "Tambahkan satu telur atau sepotong tempe ke makanmu hari ini.",
        ifThen: { trigger: "Jika menyiapkan makan", action: "maka aku memastikan ada proteinnya" },
      },
      {
        title: "Gerak ringan yang aman",
        teach:
          "Badan yang jarang bergerak terasa makin lemah, dan rasa lemah membuat makin malas bergerak. Jalan kaki 10–20 menit adalah awal paling aman untuk hampir semua orang. Berhenti dan periksa ke tenaga kesehatan bila ada nyeri dada, sesak berat, atau pusing yang tidak biasa.",
        practice: "Jalan kaki 15 menit hari ini dengan tempo nyaman, boleh sambil dengar sesuatu.",
        practiceHeavy: "Jalan kaki 5 menit di sekitar rumah hari ini.",
        ifThen: { trigger: "Jika selesai makan siang/sore", action: "maka aku jalan 10 menit" },
      },
      {
        title: "Kuat bertahap dari berat badan sendiri",
        teach:
          "Kekuatan dibangun dari beban yang naik sedikit demi sedikit: push-up dinding → push-up lutut → push-up biasa; squat kursi → squat biasa. Sedikit tapi rutin mengalahkan latihan berat yang membuat badan kapok seminggu. Istirahat juga bagian dari latihan, otot tumbuh saat pulih.",
        practice: "Lakukan 2 set: 8 squat kursi dan 8 push-up dinding, istirahat di antaranya. Berhenti bila nyeri tajam.",
        practiceHeavy: "Lakukan 5 squat kursi pelan-pelan hari ini.",
        ifThen: { trigger: "Jika selesai mandi pagi", action: "maka aku squat kursi 8 kali" },
      },
    ],
  },
  {
    id: "uang",
    name: "Uang & Penghasilan",
    short: "Tahu uang pergi ke mana, sisihkan sedikit, hindari jebakan utang",
    color: "#b45309",
    edge: "#78350f",
    stages: [
      {
        title: "Lihat dulu, baru mengatur",
        teach:
          "Uang terasa “habis entah ke mana” karena tidak pernah dilihat. Mencatat semua pengeluaran selama seminggu — tanpa menghakimi, tanpa langsung mengubah apa pun — biasanya membuka mata: kebocoran terbesar sering bukan yang besar, tapi yang kecil dan sering.",
        practice: "Catat setiap pengeluaran hari ini, sekecil apa pun, di catatan HP.",
        practiceHeavy: "Catat pengeluaran terbesar hari ini saja.",
        ifThen: { trigger: "Jika selesai membayar sesuatu", action: "maka aku langsung mencatatnya" },
      },
      {
        title: "Kebutuhan, keinginan, dan jeda",
        teach:
          "Keinginan tidak dilarang — yang berbahaya adalah keinginan yang menyamar jadi kebutuhan dan dibeli saat emosi. Aturan jeda sederhana: untuk pembelian di luar kebutuhan, tunggu 1 hari. Yang masih diinginkan besok dengan kepala dingin, baru dipertimbangkan.",
        practice: "Terapkan aturan jeda 1 hari untuk satu keinginan belanja hari ini: tulis, jangan beli dulu.",
        practiceHeavy: "Sebelum membeli sesuatu hari ini, tanya: ini kebutuhan atau keinginan?",
        ifThen: { trigger: "Jika ingin membeli di luar kebutuhan", action: "maka aku menunggu besok dulu" },
      },
      {
        title: "Sisihkan di awal, sekecil apa pun",
        teach:
          "Menabung dari sisa hampir tidak pernah berhasil, karena sisa selalu habis. Menyisihkan di awal — walau Rp2.000–5.000 — membalik urutannya: masa depan dibayar dulu, baru sisanya dipakai. Jumlah kecil yang rutin membangun dana darurat dan rasa kendali.",
        practice: "Sisihkan sejumlah kecil hari ini ke tempat terpisah (dompet lain/rekening/e-wallet khusus).",
        practiceHeavy: "Sisihkan Rp2.000 hari ini ke tempat terpisah.",
        ifThen: { trigger: "Jika menerima uang/penghasilan", action: "maka aku menyisihkan sebagian kecil dulu sebelum memakai" },
      },
      {
        title: "Berhenti–Periksa–Tanya sebelum uang keluar",
        teach:
          "Penipu menang bukan karena korbannya bodoh, tapi karena korban dibuat panik, malu, atau terburu-buru sampai tidak sempat berpikir. Aturan pelindungnya sederhana: berhenti, periksa lewat jalur resmi yang kamu cari sendiri, lalu tanya orang yang kamu percaya. Kode OTP, PIN, dan kata sandi tidak pernah diberikan ke siapa pun — termasuk yang mengaku bank, kurir, atau petugas.",
        practice: "Tulis kalimat penolakmu di catatan HP: “Saya tidak transfer/kirim kode hari ini. Saya periksa dulu lewat jalur resmi.” Lalu simpan nomor resmi bank/e-wallet-mu dari kartu atau aplikasi resminya.",
        practiceHeavy: "Ucapkan sekali kalimat ini: “Saya berhenti dulu, saya periksa lewat jalur resmi.”",
        ifThen: { trigger: "Jika ada yang menekan untuk transfer/kirim kode sekarang", action: "maka aku berhenti, tutup chat/teleponnya, lalu periksa lewat jalur resmi dan tanya orang yang kupercaya" },
      },
    ],
  },
  {
    id: "islam",
    name: "Dekat dengan Allah",
    short: "Kembali pelan-pelan: wudu, salat, dzikir, Qur'an",
    color: "#15803d",
    edge: "#14532d",
    stages: [
      {
        title: "Mulai dari yang paling dasar: wudu",
        teach:
          "Merasa jauh dari Allah bukan akhir cerita — pintu kembali selalu terbuka, dan langkah pertamanya bisa sekecil berwudu dengan tenang dan benar. Wudu bukan sekadar syarat salat; ia jeda membersihkan diri lahir dan batin sebelum menghadap-Nya. Pelan dan benar mengalahkan cepat dan ragu.",
        practice: "Berwudulah sekali hari ini dengan pelan, urut, dan sadar — bukan terburu-buru.",
        practiceHeavy: "Basuh wajah dan tangan dengan niat berwudu hari ini, pelan-pelan.",
        ifThen: { trigger: "Jika mendengar azan", action: "maka aku berwudu dulu sebelum membuka HP" },
      },
      {
        title: "Salat tepat waktu, satu dulu yang dijaga",
        teach:
          "Salat lima waktu adalah tiang hari seorang Muslim, dan menjaganya adalah latihan disiplin sekaligus kedekatan. Kalau lima terasa berat, jaga satu waktu dulu sampai kokoh — misalnya Subuh atau Magrib — lalu tambah berikutnya. Yang dicintai Allah adalah amal yang rutin walau sedikit.",
        practice: "Pilih satu waktu salat hari ini dan kerjakan tepat waktu, di awal waktunya.",
        practiceHeavy: "Kerjakan satu salat wajib hari ini, kapan pun masih dalam waktunya.",
        ifThen: { trigger: "Jika azan berkumandang", action: "maka aku berhenti dan salat dulu" },
      },
      {
        title: "Dzikir penenang hati",
        teach:
          "“Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.” (QS Ar-Ra'd: 28). Dzikir pendek setelah salat — Subhanallah, Alhamdulillah, Allahu Akbar — adalah cara sederhana menenangkan pikiran yang gelisah dan mengingatkan diri bahwa kita tidak sendirian menjalani hari.",
        practice: "Setelah satu salat hari ini, berdzikir masing-masing 33 kali dengan tenang, tanpa HP.",
        practiceHeavy: "Ucapkan istighfar 10 kali pelan-pelan hari ini.",
        ifThen: { trigger: "Jika selesai salat", action: "maka aku berdzikir sebentar sebelum berdiri" },
      },
      {
        title: "Qur'an sedikit tapi rutin",
        teach:
          "Membaca Qur'an tidak harus langsung banyak. Satu halaman — bahkan beberapa ayat — yang dibaca tiap hari dengan memahami artinya jauh lebih membekas daripada sesekali banyak lalu berhenti lama. Mulai dari surah pendek yang sudah dikenal, baca terjemahannya, renungkan satu ayatnya.",
        practice: "Baca satu surah pendek beserta terjemahannya hari ini, lalu pikirkan satu ayat yang menyentuhmu.",
        practiceHeavy: "Baca Al-Fatihah pelan-pelan sambil memahami artinya hari ini.",
        ifThen: { trigger: "Jika selesai salat Magrib/Subuh", action: "maka aku membaca Qur'an beberapa ayat" },
      },
    ],
  },
  {
    id: "belajar",
    name: "Belajar dari Dasar",
    short: "Cara belajar yang benar-benar membekas, sedikit tiap hari",
    color: "#6d28d9",
    edge: "#4c1d95",
    reference: { label: "Latihan bahasa: Belajar Bahasa Inggris", url: "https://belajar-bahasa-inggris-app.vercel.app" },
    stages: [
      {
        title: "Sedikit tiap hari mengalahkan maraton",
        teach:
          "Otak mengingat lebih baik dari sesi pendek yang berulang daripada satu sesi panjang yang melelahkan. Sepuluh menit fokus tiap hari membangun ingatan jangka panjang; tiga jam semalam suntuk kebanyakan menguap. Kuncinya bukan durasi, tapi kembali lagi besok.",
        practice: "Belajar satu hal kecil selama 10 menit hari ini dengan HP jauh dari tangan.",
        practiceHeavy: "Belajar 3 menit hari ini, satu hal kecil saja.",
        ifThen: { trigger: "Jika selesai makan malam", action: "maka aku belajar 10 menit" },
      },
      {
        title: "Mengingat dengan mencoba mengingat",
        teach:
          "Membaca ulang terasa seperti paham, padahal sering hanya terasa familiar. Yang benar-benar menguatkan ingatan adalah mencoba mengingat tanpa melihat — tutup buku, ucapkan kembali isinya. Susah di awal itu tanda otak sedang bekerja, bukan tanda kamu tidak berbakat.",
        practice: "Setelah belajar hari ini, tutup materinya dan ucapkan kembali 3 hal yang kamu ingat.",
        practiceHeavy: "Ucapkan satu hal yang kamu pelajari hari ini tanpa melihat catatan.",
        ifThen: { trigger: "Jika selesai membaca materi", action: "maka aku menutupnya dan mengucapkan kembali isinya" },
      },
      {
        title: "Jelaskan seperti mengajar teman",
        teach:
          "Ujian paham yang paling jujur: bisakah kamu menjelaskannya dengan bahasa sederhana ke orang lain? Bagian yang macet saat menjelaskan adalah bagian yang belum benar-benar paham. Di situlah belajar berikutnya dimulai — bukan dari halaman pertama lagi.",
        practice: "Jelaskan satu hal yang baru kamu pelajari, dengan bahasamu, seolah ke teman (boleh ke diri sendiri).",
        practiceHeavy: "Tulis satu kalimat penjelasan tentang hal yang kamu pelajari hari ini.",
        ifThen: { trigger: "Jika merasa sudah paham", action: "maka aku mencoba menjelaskannya dengan bahasa sederhana" },
      },
      {
        title: "Ulangan berjeda",
        teach:
          "Lupa itu normal; yang penting adalah mengulang sebelum lupa total. Mengulang materi kemarin hari ini, lalu minggu depan, membuat ingatan menempel jauh lebih lama. Ulangan singkat 3 menit sering lebih berharga daripada materi baru 30 menit.",
        practice: "Ulangi materi yang kamu pelajari kemarin selama 3 menit sebelum belajar hal baru.",
        practiceHeavy: "Ingat-ingat satu hal dari pelajaran kemarin selama 1 menit.",
        ifThen: { trigger: "Jika mulai sesi belajar", action: "maka aku mengulang materi kemarin 3 menit dulu" },
      },
    ],
  },
];

export function pathById(id: string): Path {
  return PATHS.find((p) => p.id === id) ?? (PATHS[1] as Path);
}

/** Tahap berikutnya yang belum selesai untuk sebuah jalur. */
export function nextStageIndex(doneStages: number[], path: Path): number {
  for (let i = 0; i < path.stages.length; i++) {
    if (!doneStages.includes(i)) return i;
  }
  return path.stages.length - 1;
}
