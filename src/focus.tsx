// Jalur fokus 4 minggu: kurikulum sungguhan untuk SATU jalur terberat
// dari profil pengguna (bukan memperluas semua fakultas). Setiap minggu:
// modul, subbab, prasyarat, materi pendalaman, tugas hidup bertingkat,
// refleksi, dan ujian tahap dengan remedial terarah ke bab yang lemah.
// Praktik hidup dilacak target vs aktual, dicek besoknya, hambatan
// mengubah target berikutnya. Referensi yang bisa dibuka hanya yang
// terverifikasi (Kemenkes, WHO); sisanya ditandai jujur.

import { useMemo, useState } from "react";
import { Check, ChevronDown, ExternalLink, RotateCcw } from "lucide-react";
import { lessonsOf, pathMeta } from "./curriculum";
import { deepOf, shuffledOptions, type CheckQ } from "./deep";
import { OBSTACLE_LABEL, type Plan, type Profile, type ProfilePathId } from "./plan";
import { sessionPlan } from "./session";
import { BigButton, Chip, GhostButton, TeacherBubble } from "./ui";
import { ReadAloud, TeacherStage } from "./teacher";
import type { LessonsState } from "./lesson";


export interface FocusDay {
  target: string;
  actual: string;
  status: "" | "terjadi" | "sebagian" | "belum";
  obstacle: string;
  adjusted: string;
}
export interface FocusState {
  days: Record<string, FocusDay>;
  exams: Record<string, { score: number; total: number; date: string; weak: string[] }>;
}
export const EMPTY_FOCUS: FocusState = { days: {}, exams: {} };

interface FocusWeek {
  title: string;
  goal: string;
  modules: { title: string; subbab: string[] }[];
  deep: string[];
  task: string;
  taskHeavy: string;
  reflect: string;
  examNote: string;
}

const W = (
  title: string,
  goal: string,
  modules: { title: string; subbab: string[] }[],
  deep: string[],
  task: string,
  taskHeavy: string,
  reflect: string,
  examNote: string,
): FocusWeek => ({ title, goal, modules, deep, task, taskHeavy, reflect, examNote });

export const FOCUS_WEEKS: Record<ProfilePathId, FocusWeek[]> = {
  tidur: [
    W("Minggu 1 — Kenali kenapa malam susah dilepas",
      "Memahami penundaan tidur dan menggeser jam rebahan 15 menit tanpa perang tekad.",
      [
        { title: "Modul A: Malam sebagai waktu bebas", subbab: ["Penundaan tidur balas dendam", "Jeda siang yang benar-benar milikmu", "Membuat malam terasa selesai, bukan dirampas"] },
        { title: "Modul B: Geser kecil yang bertahan", subbab: ["Ritme sirkadian berubah bertahap", "Target rebahan, bukan target langsung tertidur", "Membaca arah mingguan, bukan sempurna semalam"] },
      ],
      [
        "Pendalaman: kebutuhan yang tidak terpenuhi di siang hari (jeda, rasa bebas, hiburan) tidak hilang — ia menagih di malam hari, saat tidak ada lagi kewajiban yang menahan. Karena itu intervensi pertama bukan melarang HP jam 1 pagi, melainkan membayar kebutuhan itu lebih awal dengan jeda yang sungguhan. Ukurannya bukan lama, tapi rasa: jeda 15 menit tanpa kewajiban terasa berbeda dari 15 menit sambil menunggu perintah berikutnya.",
        "Geseran 15 menit bekerja karena jam tubuh memang berubah belasan menit per hari. Yang dinilai minggu ini adalah jam rebahan (perilaku yang kamu kendalikan), bukan jam tertidur (yang tidak langsung kamu kendalikan). Mencatat jam rebahan aktual tiap malam memberi data jujur untuk target minggu berikutnya — itulah fungsi pelacak praktik di Hari Ini.",
      ],
      "Tiap hari: jeda milikmu 15 menit di siang/sore + rebahan pada jam target malammu.",
      "Taruh HP di luar jangkauan tangan saat rebahan, satu malam saja.",
      "Di jam berapa dorongan scroll paling kuat minggu ini, dan kebutuhan apa yang sebenarnya ia tagih?",
      "Ujian minggu 1 menguji konsep penundaan tidur dan geseran bertahap dari bab 1–2."),
    W("Minggu 2 — Jangkar pagi dan penutup malam",
      "Menambatkan jam tidur dari pagi (bangun tetap + cahaya) dan menutup hari agar pikiran tenang.",
      [
        { title: "Modul A: Pagi yang menambatkan malam", subbab: ["Jam bangun tetap sebagai jangkar", "Cahaya pagi sebagai sinyal jam tubuh", "Gerak ringan pagi"] },
        { title: "Modul B: Ritual penutup hari", subbab: ["Menulis tiga hal untuk besok", "Menyiapkan satu benda pagi", "Merampungkan tab pikiran yang menggantung"] },
      ],
      [
        "Pendalaman: kantuk malam hari sebagian besar ditentukan 14–16 jam sebelumnya, saat cahaya pagi menyetel jam tubuh. Inilah sebabnya orang yang bangun di jam acak merasa kantuknya juga acak, sekeras apa pun tekad malamnya. Jangkar pagi tidak menuntut bangun sangat pagi — menuntut jam yang sama, termasuk hari libur, dengan selisih sekecil mungkin.",
        "Ritual penutup bekerja lewat mekanisme berbeda: pikiran yang belum ditulis dijaga otak seperti tugas yang belum selesai. Menulis rencana besok memindahkan beban mengingat dari kepala ke kertas. Lima menit cukup; yang penting urutannya sama tiap malam sampai tubuh mengenalnya sebagai sinyal selesai.",
      ],
      "Bangun di jam yang sama tiap hari + cahaya luar 5–10 menit + ritual penutup 5 menit sebelum rebahan.",
      "Buka jendela pagi ini, berdiri di cahaya terang 2 menit.",
      "Mana yang lebih terasa mengubah malammu: jangkar pagi atau ritual penutup? Buktinya apa?",
      "Ujian minggu 2 menguji jangkar pagi dan ritual penutup dari bab 3–4."),
    W("Minggu 3 — Lingkungan dan layar",
      "Mengatur cahaya, HP, kafein, dan kamar agar tidur tidak dilawan lingkungan sendiri.",
      [
        { title: "Modul A: Layar dan cahaya malam", subbab: ["Redupkan cahaya 30–60 menit sebelum rebahan", "HP di luar jangkauan tangan", "Mengganti scroll dengan penutup yang membosankan"] },
        { title: "Modul B: Badan yang siap tidur", subbab: ["Kafein dan jam terakhirnya", "Makan besar dan jarak ke jam tidur", "Kamar gelap, sejuk, tenang"] },
      ],
      [
        "Pendalaman: layar melawan tidur lewat dua jalan sekaligus — cahaya terang menunda sinyal kantuk, dan isi yang menarik (video pendek, obrolan) memberi hadiah kecil beruntun yang membuat berhenti terasa rugi. Melawan keduanya dengan tekad di kasur adalah posisi terlemah; mengubah lingkungan sebelum rebahan adalah posisi terkuat. Jarak fisik HP lebih efektif daripada janji pada diri sendiri.",
        "Kafein punya waktu paruh berjam-jam: kopi sore masih bekerja di tengah malam pada banyak orang. Ini bukan larangan kopi, tapi soal jam terakhir. Catat jam kopi terakhirmu dan jam rebahan aktual seminggu — datamu sendiri lebih meyakinkan daripada aturan umum.",
      ],
      "Redupkan lampu + HP di luar jangkauan 30 menit sebelum target rebahan; catat jam kafein terakhir.",
      "Satu malam: HP dicas di luar kamar atau jauh dari kasur.",
      "Penghalang tidur terbesarmu minggu ini cahaya, isi layar, kafein, atau pikiran? Bagaimana kamu tahu?",
      "Ujian minggu 3 menguji lingkungan tidur dari bab 5, ditambah ulangan bab 4."),
    W("Minggu 4 — Bertahan dan pulih dari malam buruk",
      "Menjaga pola saat jadwal kacau dan pulih tanpa mengorbankan seluruh minggu.",
      [
        { title: "Modul A: Malam buruk bukan minggu rusak", subbab: ["Satu malam larut: apa yang dilakukan besoknya", "Tidur siang singkat vs balas dendam tidur", "Kembali ke jangkar, bukan mulai dari nol"] },
        { title: "Modul B: Menilai dan menetapkan pola tetap", subbab: ["Membaca data 4 minggu target vs aktual", "Menetapkan jam rebahan dan bangun tetapmu", "Kapan perlu ke tenaga kesehatan"] },
      ],
      [
        "Pendalaman: pola tidur runtuh bukan karena satu malam buruk, tapi karena reaksi terhadapnya — tidur siang panjang, bangun sangat siang, lalu malam berikutnya makin larut. Pemulihan yang benar membosankan: bangun tetap di jam jangkar, cahaya pagi, dan malam berikutnya kembali ke target. Kelelahan satu hari adalah harga yang lebih murah daripada menggeser ulang jam tubuh seminggu.",
        "Batas aman: materi ini pendidikan kebersihan tidur, bukan diagnosis. Bila sulit tidur berlanjut berminggu-minggu, mendengkur keras dengan henti napas yang disaksikan orang lain, atau kantuk siang sampai mengganggu keselamatan kerja/berkendara, itu alasan ke puskesmas/dokter — bukan untuk ditahan sendiri.",
      ],
      "Pertahankan jam bangun jangkar 6 dari 7 hari; malam buruk dipulihkan dengan kembali ke target, bukan balas tidur.",
      "Setelah malam buruk: tetap bangun di jam jangkar, cahaya pagi 5 menit.",
      "Dari data 4 minggumu, jam rebahan berapa yang realistis kamu pertahankan? Apa buktinya?",
      "Ujian tahap akhir menguji seluruh jalur tidur; bab yang lemah jadi remedial terarah."),
  ],
  kendali: [
    W("Minggu 1 — Penundaan bukan kemalasan",
      "Memahami penundaan sebagai penghindaran rasa tidak nyaman, dan memulai dengan langkah 2 menit.",
      [
        { title: "Modul A: Anatomi penundaan", subbab: ["Niat ada, penundaan sukarela, tahu merugikan", "Lega sesaat lalu rasa bersalah", "Tugas yang paling mudah ditunda"] },
        { title: "Modul B: Pemicu dan lega sesaat", subbab: ["Waktu, tempat, perasaan, orang, tindakan sebelumnya", "Lega sesaat yang menguatkan penundaan", "Langkah 2 menit sebagai pintu masuk"] },
      ],
      [
        "Pendalaman: penundaan bertahan karena ia berhasil — dalam jangka sangat pendek. Menunda menghilangkan rasa tidak nyaman sekarang juga, dan otak belajar dari hadiah yang paling cepat. Rasa bersalah datang belakangan, jadi ia kalah bersaing. Memahami ini mengubah strategi: bukan menambah rasa bersalah (yang justru ditambah), tapi mengurangi rasa tidak nyaman pada langkah pertama sampai memulai terasa lebih ringan daripada menunda.",
        "Langkah 2 menit bukan trik motivasi; ia mengubah tugas dari ancaman besar menjadi tindakan fisik kecil yang jelas: buka berkasnya, tulis satu kalimat, pakai sepatunya. Setelah mulai, melanjutkan sering lebih mudah karena bagian tersulit — transisi dari diam ke bergerak — sudah lewat.",
      ],
      "Satu langkah 2 menit tiap hari untuk tugas yang paling kamu tunda.",
      "Buka saja tugasnya selama 2 menit, lalu boleh berhenti.",
      "Rasa tidak nyaman apa yang paling sering kamu hindari: bosan, cemas, bingung, atau takut dinilai?",
      "Ujian minggu 1 menguji konsep penundaan dan langkah kecil dari bab 1–2."),
    W("Minggu 2 — Rencana jika–maka dan kebiasaan kecil",
      "Mengenali pemicu kebiasaan dan mengubah lingkungan agar pilihan baik jadi yang termudah.",
      [
        { title: "Modul A: Rencana jika–maka", subbab: ["Pemicu yang spesifik dan terlihat", "Tindakan kecil yang sudah diputuskan", "Meninjau dan memperbarui rencana"] },
        { title: "Modul B: Kebiasaan kecil yang menempel", subbab: ["Menumpuk pada rutinitas yang sudah ada", "Gesekan lingkungan: jauhkan pemicu, dekatkan alat", "Ukuran yang sanggup di hari terburuk"] },
      ],
      [
        "Pendalaman: rencana jika–maka memindahkan keputusan dari momen lemah ke momen tenang. “Jika selesai makan malam, maka aku jalan 5 menit” bekerja karena pemicunya jelas dan tindakannya sudah dipilih; otak tinggal mengenali pemicu, bukan bernegosiasi. Rencana kabur (“aku akan lebih disiplin”) gagal bukan karena kamu lemah, tapi karena tidak ada pemicu yang bisa dikenali. Peta pemicu dari minggu lalu adalah bahan bakunya.",
        "Kebiasaan kecil menempel bila ditumpuk pada rutinitas yang sudah otomatis — setelah makan, setelah bangun, setelah pulang — dan bila gesekannya diatur: HP di ruangan lain memutus banyak sesi scroll tak terencana, sepatu di dekat pintu memudahkan jalan. Lingkungan bekerja 24 jam tanpa lelah, sedangkan tekad lelah setiap malam.",
      ],
      "Satu rencana jika–maka tertulis dari pemicu terbesarmu, dijalankan dan dicatat tiap hari; ubah satu hal di lingkunganmu untuk mendukungnya.",
      "Pindahkan satu benda pemicu ke tempat yang lebih jauh hari ini.",
      "Pemicu mana yang paling sering muncul di catatanmu, dan perubahan lingkungan apa yang menyerangnya langsung?",
      "Ujian minggu 2 menguji rencana jika–maka dan kebiasaan kecil dari bab 3–4."),
    W("Minggu 3 — Mengendalikan dorongan sesaat",
      "Memasang rencana jika–maka yang spesifik dan melewati gelombang dorongan tanpa melawannya frontal.",
      [
        { title: "Modul A: Gelombang dorongan", subbab: ["Dorongan naik, memuncak, lalu turun", "Mengenali puncak tanpa melawannya frontal", "Bahasa netral untuk kebiasaan pribadi"] },
        { title: "Modul B: Melewati puncak", subbab: ["Menunda 10 menit dengan kegiatan pengganti", "Pengganti yang menyita tangan dan perhatian", "Mencatat pemicu setelah gelombang lewat"] },
      ],
      [
        "Pendalaman: dorongan berperilaku seperti gelombang — naik, memuncak, lalu turun sendiri bila tidak diberi makan. Melawannya frontal dengan tekad di puncak gelombang adalah posisi terlemah; mengulur waktu sampai puncak lewat adalah posisi terkuat. Ini dibahas netral untuk kebiasaan pribadi apa pun: tanpa label, tanpa malu, yang diukur hanya perilakunya dan pemicunya.",
        "Menunda 10 menit bekerja bila diisi kegiatan pengganti yang menyita tangan dan perhatian — jalan, mandi, membereskan satu sudut — bukan menunggu sambil menatap pemicunya. Setelah gelombang lewat, catat pemicunya: catatan itu yang memperbarui rencana jika–makamu minggu ini agar makin tepat sasaran.",
      ],
      "Satu rencana jika–maka tertulis, dijalankan dan dicatat tiap hari minggu ini.",
      "Saat dorongan datang: tunda 10 menit, lakukan pengganti yang sudah dipilih.",
      "Rencana jika–makamu terjadi atau tidak? Kalau tidak, pemicunya kurang spesifik atau tindakannya terlalu besar?",
      "Ujian minggu 3 menguji gelombang dorongan dari bab 5, ditambah ulangan bab 4."),
    W("Minggu 4 — Disiplin kecil dan pulih",
      "Membangun disiplin dari pengulangan kecil dan pulih dari hari gagal tanpa berhenti total.",
      [
        { title: "Modul A: Pengulangan mengalahkan intensitas", subbab: ["Kebiasaan terbentuk dari pengulangan di konteks sama", "Ukuran yang sanggup di hari terburuk", "Menumpuk kebiasaan pada rutinitas lama"] },
        { title: "Modul B: Pulih tanpa menghukum diri", subbab: ["Hari gagal adalah data, bukan vonis", "Aturan jangan dua kali berturut-turut", "Menilai 4 minggu dengan bukti"] },
      ],
      [
        "Pendalaman: penelitian pembentukan kebiasaan menunjukkan pengulangan dalam konteks yang sama — bukan semangat besar sesekali — yang membuat perilaku jadi otomatis, dan waktunya bervariasi lebar antar orang dan perilaku. Karena itu ukuran yang benar adalah ukuran hari terburukmu: yang tetap sanggup dilakukan saat lelah. Ukuran hari terbaik hanya menghasilkan pola naik-turun dan rasa gagal.",
        "Pemulihan adalah keterampilan tersendiri: hari yang terlewat tidak merusak pembentukan kebiasaan secara berarti, tetapi berhenti total setelahnya yang merusak. Aturan praktisnya sederhana — jangan lewatkan dua kali berturut-turut, dan versi terkecil tetap dihitung sebagai menjaga rantai.",
      ],
      "Satu kebiasaan kecil di konteks yang sama tiap hari; hari gagal dipulihkan besoknya dengan versi terkecil.",
      "Versi 1 menit dari kebiasaanmu, hari ini juga.",
      "Dari bukti 4 minggu, ukuran kebiasaan berapa yang benar-benar bertahan di hari terburukmu?",
      "Ujian tahap akhir menguji seluruh jalur kendali; bab lemah jadi remedial."),
  ],
  komunikasi: [
    W("Minggu 1 — Perhatian dan mendengarkan, fondasi membuka percakapan",
      "Menyapa dengan perhatian pada situasi bersama dan mendengarkan tanpa memotong, sebelum belajar bercerita.",
      [
        { title: "Modul A: Sapaan dan pembuka aman", subbab: ["Komentar situasi bersama", "Pertanyaan ringan yang mudah dijawab", "Bahasa tubuh yang terbuka"] },
        { title: "Modul B: Mendengarkan aktif", subbab: ["Tidak memotong, tidak menyiapkan bantahan", "Mengulang inti dengan bahasa sendiri", "Fokus ke lawan bicara, bukan ke penilaian"] },
      ],
      [
        "Pendalaman: pembuka yang aman selalu menempel pada situasi bersama — cuaca, antrean, pekerjaan yang sedang dilakukan — karena lawan bicara tidak perlu memikirkan jawaban cerdas. Pertanyaan yang baik di tahap ini mudah dijawab dan memberi ruang: bukan interogasi, bukan pula pertanyaan ya/tidak yang menutup. Keterampilan ini dilatih di simulasi percakapan dalam sesi, lalu dipraktikkan ke orang paling aman.",
        "Rasa gugup menurun terutama lewat paparan berulang yang berhasil dilewati, bukan lewat menunggu sampai berani. Karena itu target minggu ini kecil dan terukur: jumlah sapaan, bukan kualitas obrolan panjang. Setiap sapaan yang selesai — walau canggung — adalah bukti baru bagi otak bahwa situasi ini aman.",
      ],
      "Sapa satu orang tiap hari dengan komentar situasi atau pertanyaan ringan.",
      "Satu sapaan singkat ke orang paling aman hari ini.",
      "Sapaan mana yang paling mudah bagimu, dan apa yang membuatnya mudah?",
      "Ujian minggu 1 menguji perhatian dan mendengarkan aktif dari bab 1–2."),
    W("Minggu 2 — Bercerita 1 menit dan pertanyaan lanjutan",
      "Bercerita runtut 1 menit dan menjaga percakapan hidup dengan pertanyaan lanjutan dari jawaban lawan bicara.",
      [
        { title: "Modul A: Bercerita runtut 1 menit", subbab: ["Dari ya/tidak ke cerita", "Pertanyaan lanjutan dari jawaban lawan", "Berbagi sedikit tentang diri"] },
        { title: "Modul B: Pertanyaan lanjutan", subbab: ["Menangkap kata kunci dari jawaban lawan", "Bertanya tentang itu, bukan ganti topik", "Berbagi sedikit tentang diri agar seimbang"] },
      ],
      [
        "Pendalaman: percakapan terasa hidup bukan karena satu pihak pandai bicara, tapi karena jawaban lawan bicara dipakai sebagai bahan pertanyaan berikutnya. Tekniknya sederhana: tangkap satu kata kunci dari jawaban mereka, lalu tanyakan tentang itu. Ini sekaligus membuat lawan merasa didengarkan — hal yang paling diingat orang dari sebuah percakapan.",
        "Pertanyaan lanjutan yang baik lahir dari mendengarkan minggu lalu — kamu menangkap kata kunci, lalu bertanya tentang itu, bukan mengganti topik ke ceritamu sendiri. Mengulang inti (“jadi kamu pindah karena dekat kerja?”) sebelum bertanya memeriksa pemahaman sekaligus membuat lawan merasa didengar, dan mengurangi kesalahpahaman yang sering jadi sumber konflik kecil.",
      ],
      "Satu percakapan tiap hari dengan minimal dua pertanyaan lanjutan dari jawaban lawan bicara.",
      "Dalam satu obrolan hari ini, jangan memotong sampai lawan selesai bicara.",
      "Kapan kamu paling ingin memotong pembicaraan orang, dan apa yang terjadi kalau kamu menunggu?",
      "Ujian minggu 2 menguji bercerita dari bab 3, ditambah ulangan mendengarkan bab 2."),
    W("Minggu 3 — Menyampaikan pendapat",
      "Berpendapat dengan jelas dan tenang, termasuk saat tidak setuju.",
      [
        { title: "Modul A: Pendapat yang jelas", subbab: ["Fakta, perasaan, kebutuhan, permintaan", "Kalimat pendek satu gagasan", "Alasan di belakang pendapat"] },
        { title: "Modul B: Tidak setuju tanpa menyerang", subbab: ["Menyerang masalah, bukan orang", "Mengakui bagian yang benar dari lawan", "Jeda sebelum menjawab saat emosi naik"] },
      ],
      [
        "Pendalaman: pendapat yang sulit diterima biasanya tercampur: fakta, tafsir, dan perasaan disampaikan sebagai satu tuduhan. Memisahkannya — “rapatnya mundur dua kali (fakta), aku jadi cemas jadwal berantakan (perasaan), aku butuh kepastian (kebutuhan), bisa kita kunci jamnya? (permintaan)” — membuat lawan bisa menanggapi isinya, bukan membela diri.",
        "Ketidaksetujuan yang aman dimulai dengan mengakui bagian yang benar dari pihak lain. Ini bukan mengalah; ini menunjukkan kamu mendengar, sehingga bagian yang kamu tolak terdengar sebagai pertimbangan, bukan serangan. Jeda beberapa detik sebelum menjawab saat emosi naik adalah alat paling murah untuk itu.",
      ],
      "Sampaikan satu pendapat dengan pola fakta–perasaan–kebutuhan–permintaan minggu ini.",
      "Tulis dulu kalimat pendapatmu sebelum menyampaikannya.",
      "Bagian mana yang paling sulit: menyebut fakta tanpa tuduhan, atau menyebut kebutuhanmu sendiri?",
      "Ujian minggu 3 menguji menyampaikan pendapat dari bab 4, ditambah ulangan bab 3."),
    W("Minggu 4 — Percakapan sulit dan percaya diri",
      "Menghadapi percakapan yang lebih sulit dan menilai kemajuan dengan bukti nyata.",
      [
        { title: "Modul A: Percakapan sulit", subbab: ["Menyiapkan tujuan sebelum bicara", "Memilih waktu dan tempat", "Menutup dengan kesepakatan kecil"] },
        { title: "Modul B: Bukti percaya diri", subbab: ["Membaca catatan praktik 4 minggu", "Situasi yang dulu dihindari, sekarang dicoba", "Target berikutnya yang realistis"] },
      ],
      [
        "Pendalaman: percakapan sulit yang berhasil biasanya ditentukan sebelum dimulai: tujuan yang jelas (satu hal), waktu yang tidak mepet, dan kalimat pembuka yang sudah disiapkan. Tanpa itu, percakapan mudah melebar ke semua keluhan lama. Menutup dengan kesepakatan kecil yang spesifik lebih berharga daripada memenangkan argumen.",
        "Percaya diri berbicara bukan sifat yang datang; ia ringkasan bukti. Catatan praktikmu — sapaan yang dilakukan, pertanyaan lanjutan, pendapat yang disampaikan — adalah bukti itu. Menilai dari catatan mengalahkan menilai dari perasaan sesaat yang naik-turun.",
      ],
      "Satu percakapan yang selama ini kamu hindari, disiapkan tujuannya dan kalimat pembukanya.",
      "Latih kalimat pembukanya di simulasi, lalu sampaikan ke orang paling aman.",
      "Situasi bicara apa yang sekarang berani kamu coba, yang sebulan lalu kamu hindari?",
      "Ujian tahap akhir menguji seluruh jalur komunikasi; bab lemah jadi remedial."),
  ],
  tubuh: [
    W("Minggu 1 — Makan teratur dulu",
      "Menstabilkan jam makan dan protein murah sebelum memikirkan program rumit.",
      [
        { title: "Modul A: Jam makan yang teratur", subbab: ["Tiga kali makan, jam kurang lebih sama", "Sarapan sederhana yang sanggup", "Tanda lapar vs kebiasaan"] },
        { title: "Modul B: Protein murah", subbab: ["Telur, tempe, tahu, ikan teri, kacang", "Protein di tiap makan utama", "Belanja hemat tanpa mengorbankan gizi"] },
      ],
      [
        "Pendalaman: badan yang kurus dan lemah sering bukan kekurangan kemauan, tapi kekurangan bahan bakar yang teratur: makan terlambat, porsi kecil, protein jarang. Memperbaiki keteraturan lebih dulu memberi energi yang stabil untuk semua perubahan lain. Ini pendidikan gizi umum, bukan diagnosis: berat badan turun tanpa sebab, lemas berkepanjangan, atau gejala lain adalah alasan ke puskesmas.",
        "Protein adalah bahan baku otot; tanpa cukup protein, latihan sekeras apa pun hasilnya terbatas. Sumber murah Indonesia — telur, tempe, tahu, ikan, kacang-kacangan — cukup untuk fondasi. Yang dikejar minggu ini kehadiran protein di tiap makan utama, bukan angka gram yang rumit.",
      ],
      "Tiga kali makan di jam teratur, ada protein di tiap makan utama.",
      "Tambah satu telur atau sepotong tempe di makan berikutnya.",
      "Makan mana yang paling sering terlewat, dan penghalangnya apa?",
      "Ujian minggu 1 menguji makan teratur dan protein dari bab 1–2."),
    W("Minggu 2 — Kalori cukup, jalan, dan gerak harian",
      "Memastikan energi cukup untuk menambah berat dengan sehat, lalu membangun gerak harian dari jalan kaki.",
      [
        { title: "Modul B: Jalan dan aktivitas harian", subbab: ["Menambah langkah dari baseline sendiri", "WHO: 150–300 menit aktivitas sedang per minggu untuk dewasa", "Gerak yang menempel pada rutinitas"] },
        { title: "Modul A: Surplus kecil yang konsisten", subbab: ["Tambah porsi sedikit, bukan memaksa", "Satu camilan padat gizi", "Tren mingguan, bukan angka harian"] },
      ],
      [
        "Pendalaman: WHO menganjurkan dewasa 150–300 menit aktivitas aerobik sedang per minggu plus penguatan otot 2 hari atau lebih — tetapi itu tujuan akhir, bukan titik mulai. Titik mulai adalah baseline-mu hari ini ditambah sedikit. Menambah 5 menit jalan per hari yang bertahan mengalahkan program besar yang berhenti di minggu kedua.",
        "Pendalaman: menambah berat dengan sehat adalah surplus energi kecil yang konsisten — tambah sedikit porsi dan satu camilan padat gizi (pisang, kacang, susu bila cocok dan terjangkau) — bukan makan memaksa sampai mual. Jalan kaki setelah makan membantu nafsu makan dan pencernaan sekaligus menambah gerak tanpa menguras tenaga yang sedang dibangun.",
      ],
      "Tambah satu camilan padat gizi tiap hari + jalan harian dari baseline-mu, dicatat target vs aktualnya.",
      "Jalan 5 menit setelah makan hari ini.",
      "Gerakan mana yang terasa paling berat, dan versi lebih ringannya apa?",
      "Ujian minggu 2 menguji kalori dan jalan kaki dari bab 3–4."),
    W("Minggu 3 — Kuat bertahap dan pemulihan",
      "Menghubungkan pemulihan dengan kekuatan: tidur, istirahat latihan, dan perawatan dasar.",
      [
        { title: "Modul A: Pemulihan adalah bagian latihan", subbab: ["Otot dibangun saat istirahat", "Hari jeda antar sesi kekuatan", "Tanda kurang pulih"] },
        { title: "Modul B: Teknik kekuatan yang aman", subbab: ["Squat kursi, push-up dinding, gerakan menarik sederhana", "Teknik rapi sebelum menambah repetisi", "Nyeri tajam berarti berhenti"] },
      ],
      [
        "Pendalaman: latihan memberi rangsangan, pemulihan yang membangun. Tidur kurang dan latihan tiap hari tanpa jeda membuat badan makin lemah, bukan makin kuat. Karena itu minggu ini jadwal kekuatan diberi hari jeda, dan jam tidur dijaga seperti bagian program — bukan pelengkap.",
        "Latihan kekuatan pemula cukup dengan berat badan — squat ke kursi, push-up dinding lalu lantai, gerakan menarik sederhana — dengan teknik rapi dan napas teratur. Pegal 1–2 hari setelah latihan baru adalah wajar; nyeri tajam atau nyeri sendi yang menetap berarti berhenti. Batas aman: materi ini bukan diagnosis medis. Nyeri dada, sesak, pingsan, demam berkepanjangan, berat turun tanpa sebab, atau luka yang tidak sembuh adalah alasan ke fasilitas kesehatan. Gigi berlubang dan gusi berdarah terus-menerus juga perlu ditangani, bukan ditahan.",
      ],
      "Sesi kekuatan berselang hari jeda + jam rebahan dijaga; catat pemulihanmu.",
      "Malam ini rebahan pada jam targetmu, tanpa latihan berat.",
      "Tanda apa yang menunjukkan badanmu kurang pulih minggu ini?",
      "Ujian minggu 3 menguji kekuatan bertahap dan pemulihan dari bab 5, ditambah ulangan bab 4."),
    W("Minggu 4 — Air, kebersihan, dan pola tetap yang sehat",
      "Menutup fondasi dengan air, kebersihan, tanda periksa, dan pola tetap yang terukur dari bukti 4 minggu.",
      [
        { title: "Modul A: Air dan kebersihan dasar", subbab: ["Air minum cukup sepanjang hari", "Kebersihan diri dan gigi", "Tanda harus periksa ke tenaga kesehatan"] },
        { title: "Modul B: Pola tetap dan menilai 4 minggu", subbab: ["Surplus kecil yang konsisten bila menambah berat", "Tenaga, nafsu makan, kekuatan sebagai bukti", "Menetapkan pola tetap dan target bulan berikutnya"] },
      ],
      [
        "Pendalaman: menambah berat badan sehat adalah surplus energi kecil yang konsisten — tambah sedikit porsi dan satu camilan padat gizi (pisang, kacang, susu bila cocok dan terjangkau) — bukan makan memaksa sampai mual. Tren timbangan mingguan lebih jujur daripada angka harian yang naik-turun karena air dan isi perut.",
        "Bukti kemajuan minggu ini bukan hanya timbangan: tenaga yang tidak cepat habis, nafsu makan yang membaik, repetisi latihan yang bertambah. Ketiganya dicatat dari praktikmu sendiri, sehingga target bulan berikutnya lahir dari datamu, bukan janji program orang lain.",
      ],
      "Tambah satu camilan padat gizi tiap hari + latihan kekuatan 2–3 sesi; timbang sekali minggu ini.",
      "Satu camilan tambahan hari ini di antara makan utama.",
      "Dari bukti 4 minggu, perubahan apa yang paling terasa di badanmu?",
      "Ujian tahap akhir menguji seluruh jalur tubuh; bab lemah jadi remedial."),
  ],
  uang: [
    W("Minggu 1 — Tahu uang pergi ke mana",
      "Mencatat arus uang apa adanya sebelum mengubah apa pun.",
      [
        { title: "Modul A: Catatan arus kas", subbab: ["Masuk, keluar, sisa — dicatat harian", "Kategori sederhana", "Tanpa menghakimi catatan sendiri"] },
        { title: "Modul B: Kebutuhan vs keinginan", subbab: ["Membedakan dengan jujur", "Pengeluaran kecil yang berulang", "Satu kebocoran terbesar"] },
      ],
      [
        "Pendalaman: anggaran yang dibuat tanpa data adalah tebakan; catatan seminggu mengubahnya jadi peta. Kebanyakan orang terkejut bukan oleh pengeluaran besar, tapi oleh pengeluaran kecil berulang yang tidak pernah terasa. Minggu ini tugasnya hanya melihat dengan jujur — mengubah apa pun sebelum melihat biasanya gagal karena menyerang sasaran yang salah.",
        "Kebutuhan dan keinginan dibedakan dari akibatnya bila ditunda: kebutuhan mengganggu hidup bila tidak dipenuhi minggu ini; keinginan hanya mengecewakan. Batasnya personal dan berubah menurut keadaan — yang penting kamu yang menentukannya dengan sadar, bukan iklan atau gengsi.",
      ],
      "Catat semua uang masuk dan keluar tiap hari minggu ini.",
      "Catat pengeluaran hari ini saja, sekecil apa pun.",
      "Pengeluaran apa yang paling mengejutkanmu dari catatan minggu ini?",
      "Ujian minggu 1 menguji pencatatan dan kebutuhan-keinginan dari bab 1–2."),
    W("Minggu 2 — Anggaran realistis untuk uang kecil",
      "Menyusun anggaran dari data nyata, bukan dari persentase ideal orang lain.",
      [
        { title: "Modul A: Anggaran dari catatanmu", subbab: ["Pos tetap, pos berubah, pos sisihkan", "Anggaran yang sanggup di minggu terburuk", "Meninjau mingguan 10 menit"] },
        { title: "Modul B: Sisihkan di awal", subbab: ["Menabung sebelum belanja", "Jumlah kecil yang tidak terasa", "Tempat terpisah untuk sisihan"] },
      ],
      [
        "Pendalaman: persentase anggaran populer (mis. 50/30/20) adalah titik acuan, bukan hukum — untuk penghasilan sangat terbatas, kebutuhan pokok bisa jauh di atas 50%, dan memaksakan persentase hanya menghasilkan rasa gagal. Anggaran yang benar lahir dari catatanmu: pos yang tidak bisa ditawar, pos yang bisa digeser, dan sisihan sekecil apa pun yang konsisten.",
        "Menyisihkan di awal bekerja karena menghilangkan negosiasi: uang yang sudah dipindah tidak lagi terasa tersedia. Jumlahnya boleh sangat kecil; yang dibangun minggu ini adalah urutannya — terima, sisihkan, baru belanja — bukan besarnya.",
      ],
      "Susun anggaran sederhana dari catatanmu dan sisihkan di awal saat uang masuk.",
      "Sisihkan jumlah terkecil yang sanggup hari ini ke tempat terpisah.",
      "Pos mana yang paling bisa digeser tanpa menyiksa hidupmu?",
      "Ujian minggu 2 menguji anggaran dan menyisihkan dari bab 3, ditambah ulangan bab 2."),
    W("Minggu 3 — Dana darurat dan jebakan utang",
      "Membangun bantalan kecil dan mengenali utang yang berbahaya.",
      [
        { title: "Modul A: Dana darurat bertahap", subbab: ["Target pertama: satu minggu biaya hidup", "Naik bertahap ke satu bulan", "Tempat yang aman dan mudah diambil"] },
        { title: "Modul B: Utang dan risikonya", subbab: ["Total yang dibayar, bukan cicilan per bulan", "Pinjaman ilegal dan tanda-tandanya", "Cicilan dibanding penghasilan"] },
      ],
      [
        "Pendalaman: target dana darurat ideal yang sering dikutip (beberapa bulan biaya hidup) terasa mustahil dari titik nol, sehingga orang tidak mulai sama sekali. Target pertama yang benar adalah satu minggu biaya hidup — cukup untuk kejadian kecil tanpa berutang — lalu naik bertahap. Bantalan kecil yang ada mengalahkan target besar yang hanya direncanakan.",
        "Jebakan utang dinilai dari total yang dibayar dan akibat gagal bayarnya, bukan dari kecilnya cicilan. Pinjaman yang tidak jelas izinnya, menekan lewat kontak, atau meminta akses berlebihan adalah tanda bahaya. Materi ini pendidikan umum, bukan nasihat keuangan pribadi; legalitas lembaga keuangan bisa diperiksa ke OJK (referensi resmi ditandai di bawah).",
      ],
      "Tetapkan target dana darurat pertamamu dan sisihkan menuju ke sana minggu ini.",
      "Hitung biaya hidup satu minggumu dari catatan.",
      "Utang atau cicilan apa yang total bayarnya paling tidak masuk akal dibanding harganya?",
      "Ujian minggu 3 menguji dana darurat dan utang dari bab 4, ditambah ulangan bab 3."),
    W("Minggu 4 — Menambah penghasilan dengan realistis",
      "Melihat jalan menambah penghasilan tanpa ilusi cepat kaya, dan menilai 4 minggu.",
      [
        { title: "Modul A: Nilai yang bisa dijual", subbab: ["Keterampilan yang sudah punya", "Masalah orang yang bisa dibantu", "Uji kecil sebelum modal besar"] },
        { title: "Modul B: Menilai dan merencanakan", subbab: ["Membaca catatan 4 minggu", "Satu kebiasaan uang yang dipertahankan", "Target 30 hari berikutnya"] },
      ],
      [
        "Pendalaman: penghasilan tambahan yang realistis mulai dari keterampilan yang sudah ada dan masalah nyata orang di sekitar, diuji dalam skala kecil sebelum mengeluarkan modal. Janji keuntungan besar tanpa risiko adalah tanda penipuan, bukan peluang — terutama bila diminta menyetor dulu atau merekrut orang lain.",
        "Penilaian 4 minggu memakai catatanmu sendiri: kebocoran yang tertutup, sisihan yang terkumpul, bantalan yang mulai terbentuk. Angka kecil yang nyata lebih berharga daripada rencana besar yang tidak pernah jalan, dan dari sanalah target bulan berikutnya ditetapkan.",
      ],
      "Tulis satu keterampilan yang bisa diuji jadi penghasilan kecil minggu ini, dan uji sekecil mungkin.",
      "Catat tiga hal yang bisa kamu kerjakan untuk orang lain.",
      "Dari catatan 4 minggu, kebiasaan uang apa yang paling mengubah keadaanmu?",
      "Ujian tahap akhir menguji seluruh jalur uang; bab lemah jadi remedial."),
  ],
  islam: [
    W("Minggu 1 — Pintu kembali dan wudu yang tenang",
      "Memulai kembali tanpa putus asa, lalu wudu yang tenang dan benar sebagai penanda mulai.",
      [
        { title: "Modul A: Pintu kembali selalu terbuka", subbab: ["Kembali pelan-pelan, bukan sekaligus sempurna", "Putus asa adalah penghalang, bukan penanda akhir", "Langkah terkecil yang diulang"] },
        { title: "Modul B: Wudu yang benar", subbab: ["Urutan dan rukun wudu dasar", "Yang membatalkan wudu", "Wudu sebagai penanda mulai"] },
      ],
      [
        "Pendalaman: kembali beribadah setelah jauh sering runtuh karena targetnya sekaligus sempurna. Jalan yang bertahan adalah langkah kecil yang diulang: wudu yang benar, satu salat yang dijaga, lalu naik. Materi di sini pendidikan dasar dari sumber yang dikenal luas; untuk rincian fikih dan perbedaan pendapat, rujukannya guru/ustaz dan kitab yang kredibel — aplikasi ini tidak mengeluarkan fatwa.",
        "Menjaga satu waktu salat dengan konsisten membangun identitas dan ritme hari; menambah waktu berikutnya terasa sebagai kelanjutan, bukan beban baru. Yang dicatat minggu ini adalah praktik yang benar-benar terjadi, tanpa menghakimi hari yang terlewat.",
      ],
      "Jaga wudu yang benar tiap hari minggu ini dan mulai satu salat yang sanggup, catat jujur.",
      "Satu wudu dan satu salat hari ini dengan tenang.",
      "Waktu salat mana yang paling mudah kamu jaga, dan apa yang membuatnya mudah?",
      "Ujian minggu 1 menguji pintu kembali dan dasar wudu dari bab 1–2."),
    W("Minggu 2 — Salat lima waktu, jaga satu dulu",
      "Menjaga salat lima waktu bertahap: satu waktu kokoh dulu, lalu naik.",
      [
        { title: "Modul A: Menjaga satu waktu salat", subbab: ["Pilih waktu yang paling sanggup dijaga", "Menempelkan salat pada rutinitas", "Naik ke waktu berikutnya setelah kokoh"] },
        { title: "Modul B: Gerakan dan bacaan pokok", subbab: ["Urutan gerakan salat", "Bacaan pokok yang dihafal bertahap", "Khusyuk dimulai dari hadir, bukan sempurna"] },
      ],
      [
        "Pendalaman: menjaga satu waktu salat sampai kokoh membangun ritme dan identitas; menambah waktu berikutnya terasa sebagai kelanjutan, bukan beban baru. Amalan yang berkelanjutan walau sedikit lebih dicintai daripada besar tapi putus — prinsip yang dikenal luas dari hadis riwayat Bukhari-Muslim (rincian derajat dan syarahnya dirujuk ke kitab hadis, bukan diputuskan di sini).",
        "Gerakan dan bacaan pokok dipelajari bertahap: urutan gerakan dulu, bacaan yang paling pokok, lalu ditambah. Khusyuk dimulai dari hadir dan tenang, bukan dari sempurna. Rincian fikih dan perbedaan pendapat dirujuk ke guru/ustaz dan kitab kredibel — aplikasi ini tidak mengeluarkan fatwa.",
      ],
      "Jaga waktu salat yang sudah kokoh, tambah satu waktu berikutnya bila sanggup.",
      "Satu salat hari ini dengan tenang dan tepat waktu.",
      "Waktu salat mana yang sekarang paling kokoh kamu jaga, dan apa yang membuatnya kokoh?",
      "Ujian minggu 2 menguji salat lima waktu dari bab 3, ditambah ulangan bab 2."),
    W("Minggu 3 — Dzikir penenang hati dan akhlak",
      "Dzikir penenang hati yang buahnya terlihat pada lisan, janji, dan perlakuan ke orang terdekat.",
      [
        { title: "Modul A: Dzikir penenang hati", subbab: ["Dzikir singkat setelah salat", "Menghadirkan hati, bukan mengejar jumlah", "Dzikir saat gelisah dan sebelum tidur"] },
        { title: "Modul B: Akhlak sebagai buahnya", subbab: ["Menjaga lisan dan menepati janji kecil", "Berbakti ke orang tua dalam hal kecil", "Menghindari ghibah"] },
      ],
      [
        "Pendalaman: akhlak adalah buah ibadah yang terlihat orang lain. Menjaga lisan dan menepati janji kecil adalah latihan yang terukur: satu janji ditepati, satu kesempatan ghibah ditinggalkan. Perubahan di sini dicatat sebagai praktik nyata, sama seperti jalur lain — bukan sekadar niat baik.",
        "Berbakti kepada orang tua dalam keadaan terbatas tetap bisa nyata: waktu, perhatian, bantuan kecil, dan doa. Yang dinilai minggu ini adalah tindakan kecil yang benar-benar terjadi, disesuaikan dengan keadaanmu, bukan pemberian besar yang belum sanggup.",
      ],
      "Satu janji kecil ditepati dan satu kebaikan ke orang tua/terdekat tiap hari minggu ini.",
      "Satu kebaikan kecil hari ini: bantu, sapa, atau doakan orang tuamu.",
      "Janji kecil apa yang paling sering kamu ingkari, dan penghalangnya apa?",
      "Ujian minggu 3 menguji dzikir penenang hati dari bab 4, ditambah ulangan bab 3."),
    W("Minggu 4 — Qur'an sedikit tapi rutin dan ritme bertahan",
      "Menetapkan ritme ibadah harian yang realistis dan menilai 4 minggu dengan jujur.",
      [
        { title: "Modul A: Ritme harianmu", subbab: ["Menempelkan ibadah pada rutinitas", "Hari berat: versi terkecil", "Pulih setelah terlewat"] },
        { title: "Modul B: Menilai dan melanjutkan", subbab: ["Membaca catatan praktik 4 minggu", "Satu amalan yang dipertahankan", "Belajar lebih dalam ke guru yang kredibel"] },
      ],
      [
        "Pendalaman: ritme yang bertahan menempel pada rutinitas yang sudah ada — dzikir setelah salat, Qur'an setelah Subuh atau sebelum tidur — bukan pada semangat sesaat. Hari berat punya versi terkecil agar rantai tidak putus, dan hari yang terlewat dipulihkan besoknya tanpa putus asa, karena putus asa adalah penghalang kembali yang paling umum.",
        "Penilaian 4 minggu memakai catatan praktikmu. Untuk pendalaman akidah, fikih, dan sirah, langkah berikutnya adalah belajar ke guru/ustaz dan sumber kredibel secara langsung; aplikasi ini fondasi dan pengingat praktik, bukan pengganti guru agama dan bukan pemberi fatwa.",
      ],
      "Jalankan ritme ibadah harianmu 6 dari 7 hari; hari berat memakai versi terkecil.",
      "Versi terkecil ritmemu hari ini, jangan sampai nol.",
      "Amalan apa yang sekarang terasa ringan karena rutin, yang dulu terasa berat?",
      "Ujian tahap akhir menguji seluruh jalur islam; bab lemah jadi remedial."),
  ],
  belajar: [
    W("Minggu 1 — Sedikit tiap hari dan mengingat aktif",
      "Memahami kenapa membaca ulang terasa paham tapi cepat hilang, dan menggantinya dengan mengingat aktif.",
      [
        { title: "Modul A: Ilusi paham", subbab: ["Membaca ulang vs mengingat kembali", "Menandai bukan memahami", "Uji diri sebagai alat belajar"] },
        { title: "Modul B: Mengingat aktif", subbab: ["Tutup buku, tulis yang diingat", "Jelaskan dengan bahasa sendiri", "Periksa dan perbaiki"] },
      ],
      [
        "Pendalaman: rasa familiar saat membaca ulang sering disangka paham, padahal yang terlatih hanya pengenalan, bukan ingatan. Penelitian strategi belajar (Dunlosky dkk., 2013) menempatkan latihan mengingat dan latihan berjeda di kelompok kegunaan tinggi, sedangkan membaca ulang dan menandai teks di kelompok rendah. Karena itu setiap sesi di aplikasi ini memintamu menjelaskan kembali dan mengerjakan ulangan berjeda.",
        "Mengingat aktif terasa lebih sulit — dan kesulitan itulah yang membuatnya membekas. Menulis yang diingat tanpa melihat, lalu memeriksa dan memperbaiki, menunjukkan lubang pemahaman yang tidak terlihat saat membaca. Lubang yang terlihat bisa diperbaiki; lubang yang tersembunyi muncul saat ujian atau saat dibutuhkan di hidup nyata.",
      ],
      "Setiap sesi belajar minggu ini ditutup dengan menulis yang diingat tanpa melihat materi.",
      "Tutup materi, tulis tiga hal yang kamu ingat hari ini.",
      "Bagian mana yang terasa paham saat membaca tapi hilang saat kamu tulis dari ingatan?",
      "Ujian minggu 1 menguji belajar sedikit tiap hari dan mengingat aktif dari bab 1–2."),
    W("Minggu 2 — Jelaskan seperti mengajar teman",
      "Membuktikan paham dengan menjelaskan seperti mengajar teman, tanpa melihat materi.",
      [
        { title: "Modul A: Menjelaskan dengan bahasa sendiri", subbab: ["Menutup materi, menjelaskan dari ingatan", "Contoh buatan sendiri, bukan hafalan kalimat", "Bagian yang macet adalah lubang pemahaman"] },
        { title: "Modul B: Mengajar teman bayangan", subbab: ["Urutan penjelasan: inti, contoh, kesimpulan", "Menjawab pertanyaan mengapa", "Memperbaiki penjelasan dari lubang yang terlihat"] },
      ],
      [
        "Pendalaman: menjelaskan seperti mengajar teman memaksa pemahaman jadi urutan yang runtut — inti, contoh, kesimpulan. Bagian yang macet saat menjelaskan adalah lubang pemahaman yang selama membaca terasa paham. Lubang yang terlihat bisa diperbaiki; lubang tersembunyi muncul saat dibutuhkan.",
        "Contoh buatan sendiri adalah uji sebenarnya: bila kamu bisa membuat contoh baru yang benar, konsepnya kamu pegang; bila hanya bisa mengulang kalimat materi, itu pengenalan, bukan pemahaman. Karena itu Guru di aplikasi ini selalu memintamu menjelaskan kembali dan menjawab pertanyaan lanjutan.",
      ],
      "Jelaskan satu konsep minggu ini dengan bahasamu, tertulis atau terucap, tanpa membuka materi.",
      "Jelaskan satu hal yang baru kamu pelajari dalam tiga kalimat.",
      "Bagian mana yang macet saat kamu menjelaskan tanpa melihat materi?",
      "Ujian minggu 2 menguji menjelaskan seperti mengajar dari bab 3, ditambah ulangan bab 2."),
    W("Minggu 3 — Ulangan berjeda melawan lupa",
      "Mengatur ulangan berjeda dan mencampur topik agar ingatan tahan lama.",
      [
        { title: "Modul A: Latihan berjeda", subbab: ["Jeda 1–3–7–14–30 hari", "Hampir lupa adalah titik belajar terbaik", "Jadwal ulangan di aplikasi ini"] },
        { title: "Modul B: Mencampur topik", subbab: ["Tidak menghabiskan satu topik sekaligus", "Membedakan soal yang mirip", "Rasa sulit yang produktif"] },
      ],
      [
        "Pendalaman: mengulang tepat sebelum lupa memaksa otak mengambil kembali ingatan, dan pengambilan itulah yang menguatkannya. Jadwal berjeda di aplikasi ini (1, 3, 7, 14, 30 hari) mengikuti prinsip itu; menunda ulangan menggeser tanggalnya secara jujur, bukan menghapusnya, karena ingatan yang tidak diuji tidak bisa diklaim.",
        "Mencampur topik terasa lebih lambat daripada menghabiskan satu topik, tetapi melatih kemampuan membedakan — keterampilan yang dibutuhkan saat soal atau masalah nyata datang tanpa label bab. Rasa sulit di sini adalah tanda belajar yang dalam, bukan tanda gagal.",
      ],
      "Kerjakan ulangan yang jatuh tempo sebelum pelajaran baru, tiap hari minggu ini.",
      "Satu ulangan berjeda hari ini, dari ingatan tanpa membuka materi.",
      "Topik apa yang paling cepat hilang dari ingatanmu, dan jeda berapa yang cocok untuknya?",
      "Ujian minggu 3 menguji ulangan berjeda dari bab 4, ditambah ulangan bab 3."),
    W("Minggu 4 — Berpikir jernih dan sistem belajarmu",
      "Menyusun sistem belajar yang cocok dengan waktu dan energimu, dan menilai 4 minggu.",
      [
        { title: "Modul A: Sistem yang sanggup", subbab: ["Waktu tetap yang menempel pada rutinitas", "Ukuran sesi hari berat", "Lingkungan belajar tanpa gangguan"] },
        { title: "Modul B: Menilai dan menetapkan target", subbab: ["Membaca bukti belajar 4 minggu", "Topik lemah yang diulang dulu", "Target bulan berikutnya"] },
      ],
      [
        "Pendalaman: sistem belajar yang bertahan dirancang dari hari terburuk: sesi singkat yang menempel pada rutinitas tetap, versi terkecil untuk hari berat, dan lingkungan yang mengurangi gangguan sebelum mulai. Sistem yang hanya bekerja saat semangat tinggi akan berhenti pada minggu pertama yang berat.",
        "Penilaian memakai bukti: ulangan yang lulus setelah jeda, penjelasan yang utuh, praktik yang terjadi. Dari situ target bulan berikutnya ditetapkan — topik lemah diulang dulu sebelum topik baru, karena fondasi yang berlubang membuat semua yang di atasnya goyah.",
      ],
      "Jalankan sistem belajarmu 6 dari 7 hari minggu ini, ulangan lebih dulu dari materi baru.",
      "Sesi belajar terkecilmu hari ini, tetap jalan.",
      "Sistem belajar seperti apa yang terbukti sanggup kamu jalankan di minggu terberatmu?",
      "Ujian tahap akhir menguji seluruh jalur belajar; bab lemah jadi remedial."),
  ],
};


// Pendalaman tambahan per minggu jalur fokus: kasus hidup nyata,
// miskonsepsi yang diluruskan, dan latihan bertingkat (ringan →
// sedang → tantangan) supaya materi tidak berhenti di penjelasan.
interface WeekDeepening {
  kasus: string;
  keliru: string;
  latihan: [string, string, string];
}

const D = (kasus: string, keliru: string, latihan: [string, string, string]): WeekDeepening => ({
  kasus,
  keliru,
  latihan,
});

export const WEEK_DEEPENING: Record<ProfilePathId, WeekDeepening[]> = {
  tidur: [
    D(
      "Kasus: Rudi pulang kerja jam 21.30, membantu urusan rumah sampai 23.00, lalu scroll sampai 02.00 padahal mata sudah berat. Ia bukan tidak mengantuk — malam terasa satu-satunya jam miliknya. Setelah ia mengambil jeda 20 menit sepulang kerja tanpa kewajiban, dorongan scroll tengah malamnya melemah dalam seminggu.",
      "Keliru: “Aku memang manusia malam, jadi begadang itu kodratku.” Yang sering terjadi bukan kodrat, tapi kebutuhan jeda yang belum dibayar siang hari lalu ditagih tengah malam.",
      ["Catat jam rebahan aktualmu 3 malam, tanpa mengubah apa pun.", "Ambil jeda milikmu 15 menit di sore hari, 4 dari 7 hari.", "Geser jam rebahan 15 menit lebih awal dan pertahankan 5 malam."],
    ),
    D(
      "Kasus: Sari bangun jam 05.00 di hari kerja tapi jam 09.00 di hari libur; tiap Senin malam ia tidak bisa tidur. Setelah jam bangunnya disamakan selisih maksimal 30 menit dan ia kena cahaya pagi 10 menit, kantuk malamnya datang di jam yang bisa ditebak.",
      "Keliru: “Tidur dibayar di akhir pekan.” Tidur ekstra memang membantu rasa lelah, tapi menggeser jam bangun jauh membuat jam tubuh kacau lagi di hari kerja.",
      ["Bangun di jam yang sama 3 hari berturut-turut.", "Cahaya luar 5–10 menit dalam sejam setelah bangun, 5 hari.", "Ritual penutup 5 menit yang urutannya sama tiap malam selama seminggu."],
    ),
    D(
      "Kasus: Dimas menaruh HP di meja seberang kamar dan memakai alarm jam biasa. Malam pertama gelisah, malam ketiga ia tertidur 40 menit lebih cepat — bukan tekadnya yang menguat, tapi jarak fisik membuat scroll butuh usaha.",
      "Keliru: “Mode malam di layar sudah cukup.” Cahaya memang berkurang, tapi isi yang memancing emosi tetap membuat otak siaga; yang perlu dijauhkan adalah pemicunya.",
      ["Redupkan lampu kamar 30 menit sebelum rebahan.", "HP di luar jangkauan tangan saat rebahan, 3 malam.", "Tanpa kafein setelah jam 14.00 dan HP di luar kamar seminggu."],
    ),
    D(
      "Kasus: Setelah tiga malam bagus, Nadia begadang lagi karena acara keluarga. Dulu ia menyerah sebulan; kali ini ia kembali ke jam rebahan target malam berikutnya tanpa menghukum diri, dan ritmenya pulih dalam dua hari.",
      "Keliru: “Satu malam rusak berarti semua gagal.” Yang menentukan adalah kecepatan kembali, bukan kesempurnaan tanpa cela.",
      ["Satu malam buruk: tetap bangun di jam jangkar besoknya.", "Tulis rencana pulihmu: jika begadang, maka besok aku …", "Pertahankan jam rebahan dalam rentang 30 menit selama 6 dari 7 malam."],
    ),
  ],
  kendali: [
    D(
      "Kasus: Fajar berniat belajar 15 menit, tahu besok menyesal, tapi membuka video “sebentar” sampai tengah malam. Niatnya ada, tidak ada yang menghalangi — itu prokrastinasi, bukan malas. Yang ia hindari adalah rasa bosan di menit pertama.",
      "Keliru: “Aku menunda karena aku pemalas.” Label itu tidak memberi jalan keluar; mengenali rasa tidak nyaman yang dihindari memberi titik intervensi yang nyata.",
      ["Tulis satu tugas yang kamu tunda dan rasa apa yang muncul saat memikirkannya.", "Kerjakan versi 2 menitnya hari ini, berhenti boleh setelah itu.", "Ulangi versi 2 menit 5 hari, catat rasa sebelum dan sesudahnya."],
    ),
    D(
      "Kasus: Lala menulis “jika selesai makan malam, maka aku buka buku dan kerjakan satu soal”. Karena keputusannya dibuat sebelum lelah, ia tidak lagi bernegosiasi dengan dirinya tiap malam; dalam dua minggu soal yang selesai lebih banyak dari target awalnya.",
      "Keliru: “Rencana yang baik harus besar dan rinci.” Rencana jika–maka yang kecil dan spesifik mengalahkan rencana besar yang kabur, karena pemicunya jelas.",
      ["Tulis satu rencana jika–maka untuk tugas terpentingmu.", "Jalankan rencana itu 4 hari, tandai terjadi/tidak tanpa menghakimi.", "Perbaiki pemicunya dari catatanmu, lalu jalankan seminggu penuh."],
    ),
    D(
      "Kasus: Bimo ingin berhenti scroll berlebihan. Ia tidak menghapus aplikasi; ia memindahkan ikonnya dari layar utama dan menyalakan pengingat waktu. Dorongannya tetap datang, tapi jeda 10 detik sebelum membuka cukup untuk memilih sadar.",
      "Keliru: “Mengendalikan diri berarti menahan dengan tekad.” Lingkungan yang diubah bekerja bahkan saat tekad sedang habis; tekad saja kalah di hari lelah.",
      ["Kenali satu pemicu doronganmu dan tulis jam biasanya ia muncul.", "Tambah satu gesekan kecil: jarak, kata sandi, atau pengingat.", "Tunda dorongan 10 menit dengan aktivitas pengganti, 5 kali minggu ini."],
    ),
    D(
      "Kasus: Setelah seminggu rajin, Tania terlewat tiga hari karena sakit. Ia kembali dengan versi terkecil — satu halaman — bukan mengejar ketertinggalan. Sebulan kemudian kebiasaannya masih hidup, sementara target “sempurna” temannya sudah berhenti di minggu kedua.",
      "Keliru: “Disiplin berarti tidak pernah terlewat.” Disiplin yang bertahan adalah sistem pulih yang cepat, bukan catatan tanpa cela.",
      ["Tentukan versi terkecil kebiasaanmu untuk hari terberat.", "Terlewat satu hari: lakukan versi terkecil besoknya, tanpa dobel.", "Jaga rantai 6 dari 7 hari selama dua minggu berturut-turut."],
    ),
  ],
  komunikasi: [
    D(
      "Kasus: Andi selalu bingung membuka obrolan. Ia mulai dari komentar situasi yang sama-sama dialami — “antreannya panjang ya hari ini” — lalu satu pertanyaan ringan. Lawan bicara menjawab panjang karena pertanyaannya mudah dijawab.",
      "Keliru: “Harus pintar bicara dulu baru bisa ngobrol.” Percakapan hidup dari perhatian dan pertanyaan yang tepat, bukan dari kepintaran monolog.",
      ["Sapa satu orang aman dengan komentar situasi hari ini.", "Ajukan satu pertanyaan terbuka dan dengarkan tanpa memotong.", "Buka percakapan dengan orang yang belum akrab, 2 kali minggu ini."],
    ),
    D(
      "Kasus: Rina bercerita dengan urutan situasi–kejadian–perasaan dalam satu menit. Pendengarnya menangkap maksudnya dan bertanya lanjut, berbeda dari cerita acak yang dulu membuat orang bingung harus menanggapi apa.",
      "Keliru: “Cerita bagus harus panjang dan dramatis.” Satu menit yang runtut lebih diingat daripada sepuluh menit yang berputar.",
      ["Ceritakan satu kejadian kecilmu dalam 1 menit dengan tiga bagian.", "Tangkap kata kunci lawan bicara dan tanyakan lanjutannya.", "Bercerita 2 menit ke orang aman, lalu minta satu masukan jujur."],
    ),
    D(
      "Kasus: Dedi tidak setuju jadwal kerja diubah mendadak. Ia memakai rumus lihat–rasa–usulkan dengan nada tenang; atasannya tidak defensif dan jadwal diumumkan sehari sebelumnya mulai bulan depan.",
      "Keliru: “Berpendapat berarti harus menang.” Tujuan pendapat adalah didengar dan dipertimbangkan; menyerang orangnya membuat isi pendapatmu ikut ditolak.",
      ["Tulis satu pendapatmu dengan rumus lihat–rasa–usulkan.", "Sampaikan pendapat kecil ke orang aman memakai rumus itu.", "Sampaikan usulan nyata di kerja/keluarga dan catat tanggapannya."],
    ),
    D(
      "Kasus: Maya harus menolak ajakan yang memberatkannya. Ia berterima kasih, menyebut batasnya singkat, lalu menawarkan alternatif kecil. Hubungannya tetap baik — menolak permintaan bukan menolak orangnya.",
      "Keliru: “Orang percaya diri tidak pernah gugup.” Gugup itu sinyal badan, bukan vonis; yang dilatih adalah tetap bicara sambil gugup, mulai dari situasi aman.",
      ["Latih satu kalimat menolak dengan sopan, ucapkan keras-keras.", "Tolak satu hal kecil yang memang tidak sanggup kamu lakukan.", "Hadapi satu percakapan sulit yang selama ini kamu hindari, dengan persiapan tertulis."],
    ),
  ],
  tubuh: [
    D(
      "Kasus: Joko sering melewatkan sarapan lalu makan sangat banyak malam hari dan tetap kurus. Setelah tiga kali makan teratur ditambah camilan berprotein murah, beratnya naik pelan dan energinya stabil — bukan dari suplemen, dari keteraturan.",
      "Keliru: “Makan sekali tapi banyak itu sama saja.” Tubuh dan nafsu makan bekerja lebih baik dengan asupan tersebar; sekali makan raksasa sulit menutup kebutuhan harian.",
      ["Makan 3 kali sehari, jamnya kurang lebih sama, 3 hari.", "Tambah satu sumber protein murah tiap makan utama.", "Tiga makan + satu camilan berkalori sehat, 6 dari 7 hari."],
    ),
    D(
      "Kasus: Putri menambah nasi satu centong dan telur tiap hari, lalu jalan 20 menit sepulang kerja. Dalam dua bulan beratnya naik 2 kg dan napasnya tidak mudah habis naik tangga.",
      "Keliru: “Naik berat harus makan junk food sebanyak-banyaknya.” Surplus kalori dari makanan bergizi memberi tenaga dan bahan otot; junk food memberi lelah dan masalah baru.",
      ["Jalan kaki 10 menit hari ini.", "Jalan 20–30 menit, 4 hari minggu ini.", "Catat makan dan jalan seminggu, nilai arahnya, bukan sempurnanya."],
    ),
    D(
      "Kasus: Hendra mulai dari 5 push-up dinding dan squat kursi. Tiap minggu tambah sedikit. Sebulan kemudian ia bisa push-up lantai — progresi kecil yang konsisten mengalahkan latihan keras sekali lalu kapok.",
      "Keliru: “Latihan harus sampai sakit baru terasa.” Nyeri tajam adalah sinyal berhenti; pegal ringan dan teknik benar adalah tanda latihan yang tepat untuk pemula.",
      ["Satu set gerakan dasar dengan teknik benar hari ini.", "Latihan kekuatan pemula 2 kali minggu ini.", "Tambah repetisi sedikit dari minggu lalu, catat angkanya."],
    ),
    D(
      "Kasus: Wati menaruh botol air di meja kerjanya dan minum tiap selesai satu tugas. Sakit kepala sore yang dulu sering datang berkurang; kebersihan gigi sebelum tidur ia jaga dengan menaruh sikat di tempat terlihat.",
      "Keliru: “Sehat itu soal program besar.” Air cukup, tidur, kebersihan, dan gerak harian adalah fondasi yang mengalahkan program mahal yang tidak bertahan.",
      ["Botol air terisi dan terlihat sepanjang hari ini.", "Sikat gigi sebelum tidur 5 malam berturut-turut.", "Susun pola tetapmu: jam makan, gerak, air, tidur — jalankan seminggu."],
    ),
  ],
  uang: [
    D(
      "Kasus: Rizki merasa gajinya “hilang entah ke mana”. Seminggu mencatat semua pengeluaran, ia menemukan Rp180 ribu habis untuk jajan kecil dan ongkir. Bukan untuk dihakimi — untuk dilihat, karena yang tidak terlihat tidak bisa diatur.",
      "Keliru: “Mencatat pengeluaran itu untuk orang kaya.” Justru uang kecil yang perlu terlihat jalannya, karena selisih kecil menentukan bisa menabung atau tidak.",
      ["Catat semua pengeluaran hari ini, sekecil apa pun.", "Catat 7 hari dan kelompokkan: kebutuhan, keinginan, bocor halus.", "Tentukan satu bocor terbesar dan kecilkan minggu berikutnya."],
    ),
    D(
      "Kasus: Dewi menyisihkan Rp10 ribu tiap menerima uang, sebelum belanja apa pun. Jumlahnya kecil, tapi karena diambil di depan, tabungannya tumbuh; dulu ia menabung “sisa” dan sisanya selalu nol.",
      "Keliru: “Anggaran harus mengikuti persentase populer.” Untuk penghasilan terbatas, kebutuhan pokok bisa jauh di atas persentase ideal; anggaran yang benar lahir dari catatanmu sendiri.",
      ["Tulis pos tetapmu: yang tidak bisa ditawar dan yang bisa digeser.", "Sisihkan jumlah terkecil yang sanggup, di depan, minggu ini.", "Jalankan anggaran versimu seminggu dan perbaiki dari kenyataan."],
    ),
    D(
      "Kasus: Arif ditawari pinjaman online “cair 5 menit”. Ia menghitung total yang harus dibayar: hampir dua kali lipat dalam sebulan. Ia menolak dan mulai dana darurat Rp5 ribu sehari; tiga bulan kemudian ban motor bocor tidak lagi jadi utang.",
      "Keliru: “Cicilan kecil berarti murah.” Yang menentukan adalah total yang dibayar dan legalitas lembaganya — periksa lewat OJK, kontak resmi 157.",
      ["Hitung total bayar satu tawaran kredit yang pernah kamu lihat.", "Mulai dana darurat terpisah, jumlah terkecil, hari ini.", "Tulis aturan utangmu: kapan boleh, kapan mutlak tidak."],
    ),
    D(
      "Kasus: Sinta belajar edit video dari HP, membuat lima contoh untuk warung sekitar, lalu mendapat klien berbayar pertamanya. Penghasilan naik dari bukti kemampuan yang bisa ditunjukkan, bukan dari janji cepat kaya.",
      "Keliru: “Harus modal besar dulu baru bisa menambah penghasilan.” Keterampilan yang dibutuhkan pasar, dibuktikan dengan karya kecil, sering lebih menentukan daripada modal.",
      ["Pilih satu keterampilan yang ada pasarnya di sekitarmu.", "Buat satu bukti karya kecil minggu ini.", "Tawarkan ke tiga orang terdekat dengan harga jujur pemula."],
    ),
  ],
  islam: [
    D(
      "Kasus: Yusuf lama jauh dari ibadah dan merasa malu untuk kembali. Ia mulai dari wudu yang tenang dan satu salat yang dijaga. Rasa malu itu berubah jadi rindu — pintu kembali memang dibuka untuk yang merasa kotor, bukan hanya yang sudah bersih.",
      "Keliru: “Harus jadi baik dulu baru boleh mendekat.” Urutannya terbalik: mendekatlah, dan kebaikan tumbuh dari kedekatan itu, pelan-pelan.",
      ["Wudu dengan tenang dan sadar hari ini, satu kali saja dulu.", "Jaga satu waktu salat yang paling sanggup, 3 hari.", "Tambah satu waktu lagi setelah yang pertama stabil seminggu."],
    ),
    D(
      "Kasus: Fatimah menjaga salat Subuh dulu karena paling berat baginya; alarm dan tidur lebih awal ia atur untuk itu. Setelah Subuh stabil, waktu lain menyusul lebih mudah karena harinya sudah dimulai dengan benar.",
      "Keliru: “Kalau belum bisa lima waktu sempurna, percuma.” Satu waktu yang dijaga sungguh-sungguh adalah fondasi; kesempurnaan bukan syarat memulai.",
      ["Pilih satu waktu salat jangkar dan jaga hari ini.", "Jaga waktu jangkar itu 7 hari, catat yang terlewat tanpa putus asa.", "Tambah waktu kedua dan jaga keduanya seminggu."],
    ),
    D(
      "Kasus: Ilham mengganti scroll pagi dengan dzikir lima menit. Pikirannya lebih tenang sebelum kerja, dan ia lebih mudah menahan kata kasar saat kesal — akhlak tumbuh dari hati yang diisi lebih dulu.",
      "Keliru: “Dzikir harus lama baru terasa.” Sedikit yang rutin dan hadir hatinya mengalahkan banyak yang sesekali sambil melamun.",
      ["Dzikir pagi 3 menit hari ini, tanpa HP di tangan.", "Dzikir pagi dan petang versi singkat, 4 hari.", "Satu akhlak dilatih minggu ini: menahan satu kata kasar tiap hari."],
    ),
    D(
      "Kasus: Aisyah membaca Qur'an lima ayat tiap selesai Subuh beserta artinya. Setahun kemudian ia khatam juz demi juz tanpa pernah merasa terbebani — istiqamah kecil mengalahkan semangat besar yang padam.",
      "Keliru: “Membaca Qur'an harus langsung banyak dan paham semua.” Sedikit tapi rutin, dengan arti yang direnungkan, adalah jalan yang dicontohkan untuk bertahan.",
      ["Baca 3–5 ayat beserta artinya hari ini.", "Jaga bacaan singkat itu 7 hari di jam yang sama.", "Tulis satu ayat yang menyentuhmu dan satu amal kecil darinya."],
    ),
  ],
  belajar: [
    D(
      "Kasus: Galih belajar 15 menit tiap hari dan menutup buku lalu mencoba mengingat. Sebulan kemudian ia ingat lebih banyak dari temannya yang belajar 3 jam sekali seminggu dengan membaca ulang.",
      "Keliru: “Membaca ulang sampai hafal itu belajar.” Rasa familiar bukan ingatan; mencoba mengingat tanpa melihatlah yang memperkuat ingatan.",
      ["Belajar 10 menit, lalu tulis yang kamu ingat tanpa melihat.", "Ulangi pola itu 4 hari dengan materi yang sama.", "Uji dirimu dengan soal dari ingatan di akhir minggu."],
    ),
    D(
      "Kasus: Nia menjelaskan materi ke temannya dan macet di satu bagian. Macet itu menunjukkan persis bagian yang belum ia pahami; ia kembali ke bagian itu saja, bukan mengulang semuanya.",
      "Keliru: “Kalau sudah bisa membaca materinya, berarti paham.” Paham terbukti saat bisa menjelaskan dengan bahasa sederhana ke orang lain.",
      ["Jelaskan satu konsep hari ini dengan bahasamu, tertulis.", "Jelaskan ke orang lain atau rekam suaramu 2 menit.", "Perbaiki bagian yang macet, lalu jelaskan ulang sampai lancar."],
    ),
    D(
      "Kasus: Bima mengulang materi di hari ke-1, ke-3, ke-7, ke-14. Tiap ulangan terasa lebih ringan dan ingatannya bertahan berbulan-bulan, sementara materi yang hanya dibaca sekali hilang dalam seminggu.",
      "Keliru: “Lupa berarti otakku lemah.” Lupa adalah cara kerja ingatan semua orang; ulangan berjeda adalah cara mengakalinya, bukan bakat.",
      ["Jadwalkan ulangan materi hari ini untuk besok.", "Jalankan ulangan 1–3–7 hari untuk satu materi.", "Buat daftar ulangan mingguanmu dan jaga sebulan."],
    ),
    D(
      "Kasus: Raka memeriksa klaim viral sebelum membagikannya: siapa sumbernya, apa buktinya, apakah ada penjelasan lain. Ia terhindar dari hoaks obat ajaib dan dari membeli kursus yang menjanjikan hasil mustahil.",
      "Keliru: “Berpikir kritis itu membantah semua orang.” Berpikir jernih adalah memeriksa bukti dengan tenang, termasuk bukti yang tidak kita sukai.",
      ["Periksa satu klaim yang kamu temui hari ini: sumber dan buktinya.", "Bedakan fakta dan opini dalam satu berita.", "Tulis sistem belajarmu sendiri: jam, cara, ulangan, bukti."],
    ),
  ],
};

export const FOCUS_REFERENCES: Record<ProfilePathId, { label: string; url?: string }[]> = {
  tidur: [
    { label: "Kemenkes RI — Kesulitan tidur? Cobalah terapkan sleep hygiene (halaman resmi, bisa dibuka)", url: "https://keslan.kemkes.go.id/view_artikel/2661/kesulitan-tidur-cobalah-terapkan-sleep-hygiene" },
    { label: "Literatur kedokteran tidur tentang ritme sirkadian — sitasi rinci belum terverifikasi di aplikasi ini" },
  ],
  kendali: [
    { label: "Steel, P. (2007). The nature of procrastination. Psychological Bulletin, 133(1), 65–94." },
    { label: "Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement. Advances in Experimental Social Psychology, 38, 69–119." },
    { label: "Lally, P., dkk. (2010). How are habits formed. European Journal of Social Psychology, 40(6), 998–1009." },
  ],
  komunikasi: [
    { label: "Prinsip mendengarkan aktif dan pertanyaan terbuka — buku teks komunikasi rinci belum terverifikasi di aplikasi ini" },
  ],
  tubuh: [
    { label: "WHO — Physical activity (fact sheet resmi, bisa dibuka): dewasa 150–300 menit aktivitas sedang/minggu + penguatan otot ≥2 hari", url: "https://www.who.int/europe/news-room/fact-sheets/item/physical-activity" },
    { label: "Pendidikan gizi umum; bukan diagnosis. Gejala menetap → puskesmas/dokter." },
  ],
  uang: [
    { label: "OJK — literasi keuangan & pemeriksaan legalitas lembaga (tautan resmi belum terverifikasi di aplikasi ini; periksa lewat kontak resmi OJK 157)" },
    { label: "Materi pendidikan umum, bukan nasihat keuangan pribadi; tidak ada janji cepat kaya." },
  ],
  islam: [
    { label: "Dasar wudu, salat, dzikir, akhlak dari sumber yang dikenal luas; rincian fikih/perbedaan pendapat dirujuk ke guru dan kitab kredibel — bukan fatwa" },
  ],
  belajar: [
    { label: "Dunlosky, J., dkk. (2013). Improving students' learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58." },
  ],
};

/** Bab jalur fokus yang masuk minggu tertentu (distribusi prasyarat). */
export function weekLessonIds(path: ProfilePathId, week: number): string[] {
  const list = lessonsOf(path);
  const splits: Record<number, number[]> = { 6: [2, 2, 1, 1], 5: [2, 1, 1, 1], 3: [1, 1, 1, 0] };
  const sizes = splits[list.length] ?? [1, 1, 1, 1];
  const start = sizes.slice(0, week - 1).reduce((a, b) => a + b, 0);
  const slice = list.slice(start, start + (sizes[week - 1] ?? 1));
  return (slice.length ? slice : list.slice(-1)).map((l) => l.id);
}

export function currentWeek(path: ProfilePathId, lessons: LessonsState, focus: FocusState): number {
  for (let w = 1; w <= 4; w++) {
    const exam = focus.exams[`${path}-minggu-${w}`];
    if (exam && exam.total > 0 && exam.score / exam.total >= 0.7) continue;
    const ids = weekLessonIds(path, w);
    const done = ids.filter((id) => lessons.lessons[id]?.status === "bukti-sementara").length;
    if (done < ids.length) return w;
    if (!exam) return w;
  }
  return 4;
}

/** Target praktik hari ini: berubah nyata menurut profil + kondisi + hambatan kemarin. */
export function focusTarget(args: {
  profile: Profile;
  plan: Plan;
  week: number;
  heavy: boolean;
  yesterdayObstacle: string;
}): { target: string; why: string } {
  const { profile, plan, week, heavy } = args;
  const wk = FOCUS_WEEKS[profile.hardest][week - 1] as FocusWeek;
  // Target benar-benar mengecil bila hari berat, baru mulai dari nol di
  // minggu pertama, atau kemarin ada hambatan — bukan hanya diberi catatan.
  const shrink = heavy || Boolean(args.yesterdayObstacle) || (profile.ability === "dari-nol" && week === 1);
  const base = shrink ? wk.taskHeavy : wk.task;
  const obstacleAdj: Record<Profile["obstacle"], string> = {
    hp:
      profile.hardest === "komunikasi"
        ? "HP disimpan di saku selama praktik ini; yang dilatih orang di depanmu."
        : "HP ditaruh di ruangan lain selama praktik ini.",
    lelah: "Dikerjakan di jam energimu paling ada, bukan menunggu malam.",
    "bingung-mulai": "Mulai dari 2 menit pertama saja; sisanya bonus.",
    penipuan: "Tanpa transfer, tanpa kirim kode, tanpa klik tautan dari orang asing selama praktik ini.",
    malu:
      profile.hardest === "komunikasi"
        ? "Ke orang paling aman dulu; satu kalimat cukup, tidak perlu obrolan panjang."
        : "Versi paling kecil dan paling pribadi dulu, tanpa penonton.",
    uang:
      profile.hardest === "tubuh"
        ? "Memakai bahan termurah yang sudah ada di rumah; tidak membeli apa pun."
        : "Tanpa mengeluarkan uang sepeser pun minggu ini.",
    waktu: `Ditempelkan setelah makan malam, maksimal ${heavy ? plan.heavyMinutes : plan.sessionMinutes} menit.`,
    sendiri: "Setelah selesai, laporkan hasilnya di sini agar ada yang menemani.",
    lainnya: "Ukuran terkecil yang tetap sanggup hari ini.",
  };
  const sleepNote =
    profile.hardest === "tidur"
      ? ` Target rebahan malammu ${plan.sleepTonight} (sekarang biasanya ${plan.sleepNow}, bangun ${profile.wakeAt.replace(":", ".")}).`
      : profile.workStart
        ? ` Selesaikan sebelum jam kerjamu ${profile.workStart.replace(":", ".")} atau ditempelkan sesudahnya, pilih yang energinya ada.`
        : "";
  const abilityNote =
    profile.ability === "dari-nol"
      ? week === 1
        ? " Karena kamu mulai dari nol, minggu pertama memakai versi terkecil dulu."
        : " Karena kamu mulai dari nol, naiknya bertahap dari bukti minggumu."
      : profile.ability === "sudah-jalan" && !shrink
        ? " Karena dasarnya sudah jalan, bila versi ini terasa ringan tambahkan satu pengulangan."
        : "";
  const yesterdayNote = args.yesterdayObstacle
    ? ` Kemarin hambatanmu: “${args.yesterdayObstacle}” — karena itu target hari ini memakai versi terkecil, bukan diulang persis.`
    : "";
  const goalNote = profile.goal30
    ? ` Ini langkah menuju tujuan 30 harimu: “${profile.goal30}”.`
    : "";
  return {
    target: `${base} ${obstacleAdj[profile.obstacle]}${sleepNote}`,
    why: `Minggu ${week} jalur ${pathMeta(profile.hardest).name} · hambatan utamamu ${OBSTACLE_LABEL[profile.obstacle]} · sesi ${heavy ? "ringkas ±4–5" : plan.sessionMinutes} menit${heavy ? " (hari berat)" : ""}.${abilityNote}${yesterdayNote}${goalNote}`,
  };
}

function addDaysStr(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- Pelacak praktik: target vs aktual, dicek besoknya ----------
export function FocusPractice(props: {
  profile: Profile;
  plan: Plan;
  lessons: LessonsState;
  focus: FocusState;
  today: string;
  heavy: boolean;
  onSave: (f: FocusState) => void;
}) {
  const { profile, plan, focus, today } = props;
  const week = currentWeek(profile.hardest, props.lessons, focus);
  const yesterday = addDaysStr(today, -1);
  const yDay = focus.days[yesterday];
  const tDay = focus.days[today];
  const suggested = focusTarget({
    profile,
    plan,
    week,
    heavy: props.heavy,
    yesterdayObstacle: yDay?.obstacle ?? "",
  });
  const [actual, setActual] = useState(tDay?.actual ?? "");
  const [status, setStatus] = useState<FocusDay["status"]>(tDay?.status ?? "");
  const [obstacle, setObstacle] = useState(tDay?.obstacle ?? "");
  const [yStatus, setYStatus] = useState<FocusDay["status"]>(yDay?.status ?? "");
  const [saved, setSaved] = useState(false);

  const last7 = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const date = addDaysStr(today, i - 6);
        return { date, day: focus.days[date] };
      }),
    [focus.days, today],
  );
  const barH = (s: FocusDay["status"] | undefined) =>
    s === "terjadi" ? "h-12" : s === "sebagian" ? "h-7" : s === "belum" ? "h-3" : "h-1.5";

  const saveToday = () => {
    const adjusted = obstacle.trim()
      ? `Besok target dikecilkan karena hambatan: ${obstacle.trim()}`
      : status === "terjadi"
        ? "Besok target tetap, naikkan sedikit bila sanggup."
        : "Besok target versi terkecil.";
    props.onSave({
      ...focus,
      days: {
        ...focus.days,
        [today]: { target: tDay?.target || suggested.target, actual: actual.trim(), status, obstacle: obstacle.trim(), adjusted },
      },
    });
    setSaved(true);
  };
  const saveYesterday = () => {
    if (!yDay || !yStatus) return;
    props.onSave({
      ...focus,
      days: { ...focus.days, [yesterday]: { ...yDay, status: yStatus } },
    });
  };

  return (
    <section aria-label="Praktik jalur fokus" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
      <h2 className="font-display text-lg font-bold">
        Praktik jalur fokusmu · Minggu {week} dari 4
      </h2>
      <p className="mt-1 text-sm font-bold text-[var(--dim)]">{suggested.why}</p>

      {yDay && !yDay.status && (
        <div className="mt-4 rounded-2xl bg-[var(--surface-2)] p-4">
          <p className="font-display font-bold">Cek praktik kemarin dulu</p>
          <p className="mt-1 font-semibold">Target kemarin: {yDay.target}</p>
          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Praktik kemarin terjadi atau tidak">
            {([["terjadi", "Terjadi"], ["sebagian", "Sebagian"], ["belum", "Belum terjadi"]] as [FocusDay["status"], string][]).map(
              ([v, label]) => (
                <Chip key={v} label={label} active={yStatus === v} onClick={() => setYStatus(v)} />
              ),
            )}
          </div>
          <button
            type="button"
            disabled={!yStatus}
            onClick={saveYesterday}
            className="font-display mt-3 min-h-11 rounded-2xl bg-[var(--accent)] px-5 py-2.5 font-bold text-white disabled:opacity-50"
          >
            Simpan cek kemarin
          </button>
        </div>
      )}

      <div className="mt-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">Target hari ini</p>
        <p className="font-display mt-1 text-lg font-bold leading-snug">{tDay?.target || suggested.target}</p>
        {tDay?.adjusted && <p className="mt-1 text-sm font-bold text-[var(--dim)]">{tDay.adjusted}</p>}
      </div>

      <label className="mt-4 block">
        <span className="font-display text-base font-bold">Yang benar-benar terjadi (aktual)</span>
        <textarea
          aria-label="Praktik aktual hari ini"
          value={actual}
          onChange={(e) => setActual(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder="Tulis jujur apa adanya…"
          className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Status praktik hari ini">
        {([["terjadi", "Terjadi"], ["sebagian", "Sebagian"], ["belum", "Belum terjadi"]] as [FocusDay["status"], string][]).map(
          ([v, label]) => (
            <Chip key={v} label={label} active={status === v} onClick={() => setStatus(v)} />
          ),
        )}
      </div>
      <label className="mt-3 block">
        <span className="font-display text-base font-bold">Hambatan hari ini (mengubah target besok)</span>
        <input
          aria-label="Hambatan praktik hari ini"
          value={obstacle}
          onChange={(e) => setObstacle(e.target.value)}
          maxLength={500}
          placeholder="Boleh dikosongkan…"
          className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
        />
      </label>
      <button
        type="button"
        disabled={!status}
        onClick={saveToday}
        className="btn-chunky font-display mt-4 w-full rounded-3xl bg-[var(--accent)] px-6 py-3.5 text-lg font-bold text-white disabled:opacity-50"
      >
        {status ? "SIMPAN PRAKTIK HARI INI" : "PILIH STATUS DULU"}
      </button>
      {saved && (
        <p role="status" className="mt-2 text-center text-sm font-bold text-[var(--dim)]">
          Tersimpan. Besok pagi praktik ini dicek lagi di sini — target vs aktual, tanpa hukuman.
        </p>
      )}

      <div className="mt-5" aria-label="Riwayat praktik 7 hari">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
          7 hari terakhir · tinggi batang = terjadi / sebagian / belum
        </p>
        <div className="mt-2 flex items-end gap-2">
          {last7.map(({ date, day }) => (
            <div key={date} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`w-full rounded-t-lg ${barH(day?.status)} ${
                  day?.status === "terjadi"
                    ? "bg-[var(--green)]"
                    : day?.status === "sebagian"
                      ? "bg-[var(--amber)]"
                      : day?.status === "belum"
                        ? "bg-red-400"
                        : "bg-[var(--surface-2)]"
                }`}
                title={`${date}: ${day?.status || "belum dicatat"}`}
              />
              <span className="text-[10px] font-extrabold text-[var(--dim)]">{date.slice(8, 10)}/{date.slice(5, 7)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Kurikulum 4 minggu + ujian tahap ----------
export function FocusCurriculum(props: {
  profile: Profile;
  plan: Plan;
  lessons: LessonsState;
  focus: FocusState;
  today: string;
  openLesson: (id: string, review?: boolean) => void;
  onSave: (f: FocusState) => void;
}) {
  const { profile, focus } = props;
  const path = profile.hardest;
  const meta = pathMeta(path);
  const weeks = FOCUS_WEEKS[path];
  const weekNow = currentWeek(path, props.lessons, focus);
  const [openWeek, setOpenWeek] = useState(weekNow);
  const [examWeek, setExamWeek] = useState<number | null>(null);

  return (
    <section aria-label="Kurikulum jalur fokus 4 minggu" className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm">
      <div className="p-5 text-white" style={{ background: meta.color }}>
        <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">
          Jalur fokusmu didalami · kurikulum 4 minggu
        </p>
        <h2 className="font-display mt-1 text-2xl font-bold leading-tight">{meta.name}</h2>
        <p className="mt-1 text-sm font-bold opacity-90">
          Ini jalur terberat dari profilmu, jadi ini yang didalami jadi kurikulum sungguhan: minggu, modul,
          subbab, prasyarat, tugas hidup, ujian tahap dengan remedial. Fakultas lain tetap fondasi — tidak
          diperluas dulu, tidak dipalsukan. Kamu sekarang di Minggu {weekNow}.
        </p>
      </div>
      <div className="space-y-3 p-4">
        <TeacherStage
          teacher={meta.teacher}
          title={`Jalur fokusmu: ${meta.name}`}
          color={meta.color}
          edge={meta.edge}
          lines={[
            `Halo${profile.name ? `, ${profile.name}` : ""}, aku ${meta.teacher}. Ini jalur terberat dari profilmu — ${meta.name} — jadi jalur inilah yang kudalamkan jadi kurikulum 4 minggu untukmu.`,
            `Kamu sekarang di Minggu ${weekNow}: ${weeks[weekNow - 1]?.title ?? ""}. ${weeks[weekNow - 1]?.goal ?? ""}`,
            `Tiap minggu ada modul, subbab berprasyarat, materi pendalaman yang bisa kubacakan lewat mode baca, tugas hidup bertingkat, dan ujian tahap. Gagal ujian bukan hukuman: bab yang lemah jadi remedial terarah.`,
            `Buka minggumu di bawah, dengarkan pendalamannya, lalu kerjakan babnya satu per satu. Di tiap bab aku membuka sesi dengan video guru dan bisa kamu tanya bebas.`,
          ]}
        />
        {weeks.map((wk, i) => {
          const w = i + 1;
          const ids = weekLessonIds(path, w);
          const exam = focus.exams[`${path}-minggu-${w}`];
          const passed = exam && exam.total > 0 && exam.score / exam.total >= 0.7;
          const open = openWeek === w;
          return (
            <div key={w} className="rounded-3xl border-2 border-[var(--border)]">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenWeek(open ? 0 : w)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span
                  aria-hidden
                  className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white"
                  style={{ background: passed ? "var(--green)" : meta.color }}
                >
                  {passed ? <Check size={18} aria-hidden /> : w}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block font-bold leading-tight">{wk.title}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">
                    {w === weekNow ? "Kamu di sini · " : ""}
                    {exam ? `Ujian tahap: ${exam.score}/${exam.total}${passed ? " · lulus" : " · remedial terarah di bawah"}` : "Ujian tahap belum dikerjakan"}
                  </span>
                </span>
                <ChevronDown size={22} aria-hidden className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <div className="space-y-4 px-4 pb-4">
                  <p className="font-semibold"><strong>Tujuan minggu ini:</strong> {wk.goal}</p>
                  {wk.modules.map((m) => (
                    <div key={m.title}>
                      <h3 className="font-display font-bold" style={{ color: meta.color }}>{m.title}</h3>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 font-semibold text-[var(--dim)]">
                        {m.subbab.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {wk.deep.map((para, di) => (
                    <p key={di} className="font-semibold leading-relaxed">{para}</p>
                  ))}
                  {WEEK_DEEPENING[path][i] && (
                    <div className="space-y-3">
                      <p className="rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-semibold leading-relaxed">
                        {WEEK_DEEPENING[path][i]?.kasus}
                      </p>
                      <p className="rounded-2xl border-2 border-dashed border-[var(--border)] px-4 py-3 font-semibold leading-relaxed">
                        {WEEK_DEEPENING[path][i]?.keliru}
                      </p>
                      <div>
                        <h3 className="font-display font-bold">Latihan bertingkat minggu ini</h3>
                        <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 font-semibold leading-relaxed">
                          <li><strong>Ringan:</strong> {WEEK_DEEPENING[path][i]?.latihan[0]}</li>
                          <li><strong>Sedang:</strong> {WEEK_DEEPENING[path][i]?.latihan[1]}</li>
                          <li><strong>Tantangan:</strong> {WEEK_DEEPENING[path][i]?.latihan[2]}</li>
                        </ol>
                        <p className="mt-2 text-sm font-bold text-[var(--dim)]">
                          Untuk hidupmu: rebahan {profile.sleepAt}, bangun {profile.wakeAt}
                          {profile.workStart ? `, kerja mulai ${profile.workStart}` : ""}, sesi ±{profile.minutes} menit.
                          Mulai dari tingkat ringan; naik hanya bila yang ringan sudah terjadi, bukan karena merasa harus.
                          {profile.goal30.trim() ? ` Tujuan 30 harimu: ${profile.goal30.trim()}.` : ""}
                        </p>
                      </div>
                    </div>
                  )}
                  <ReadAloud
                    teacher={meta.teacher}
                    color={meta.color}
                    edge={meta.edge}
                    segments={[
                      { heading: `Tujuan Minggu ${w}`, text: wk.goal },
                      ...wk.modules.map((m) => ({
                        heading: m.title,
                        text: `Subbabnya: ${m.subbab.join("; ")}.`,
                      })),
                      ...wk.deep.map((para, di) => ({
                        heading: `Materi pendalaman ${di + 1}`,
                        text: para,
                      })),
                      ...(WEEK_DEEPENING[path][i]
                        ? [
                            { heading: "Kasus hidup nyata", text: WEEK_DEEPENING[path][i]?.kasus ?? "" },
                            { heading: "Yang sering keliru", text: WEEK_DEEPENING[path][i]?.keliru ?? "" },
                            {
                              heading: "Latihan bertingkat",
                              text: `Ringan: ${WEEK_DEEPENING[path][i]?.latihan[0]} Sedang: ${WEEK_DEEPENING[path][i]?.latihan[1]} Tantangan: ${WEEK_DEEPENING[path][i]?.latihan[2]}`,
                            },
                          ]
                        : []),
                      { heading: "Tugas hidup minggu ini", text: `${wk.task} Versi hari berat: ${wk.taskHeavy}` },
                      { heading: "Refleksi akhir minggu", text: wk.reflect },
                    ]}
                  />
                  <div>
                    <h3 className="font-display font-bold">Bab minggu ini (prasyarat berurutan)</h3>
                    <div className="mt-2 space-y-2">
                      {ids.map((id) => {
                        const lesson = lessonsOf(path).find((l) => l.id === id);
                        if (!lesson) return null;
                        const p = props.lessons.lessons[id];
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => props.openLesson(id)}
                            className="w-full rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-left font-bold"
                          >
                            {lesson.title}
                            <span className="block text-sm font-semibold text-[var(--dim)]">
                              {p?.status === "bukti-sementara" ? "Bukti sementara" : p?.status === "perlu-diulang" ? "Perlu diulang" : p ? "Sedang berjalan" : "Belum dimulai"} · sesi {sessionPlan({ budgetMinutes: props.plan.sessionMinutes, heavy: false, komunikasi: lesson.path === "komunikasi" }).estimateLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <p className="rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-semibold">
                    <strong>Tugas hidup minggu ini:</strong> {wk.task}
                    <span className="block text-sm font-bold text-[var(--dim)]">Versi hari berat: {wk.taskHeavy}</span>
                  </p>
                  <p className="font-semibold"><strong>Refleksi akhir minggu:</strong> {wk.reflect}</p>
                  <p className="text-sm font-bold text-[var(--dim)]">{wk.examNote} Lulus ujian tahap: minimal 70% benar tanpa petunjuk. Gagal bukan hukuman — bab yang lemah jadi remedial.</p>
                  {examWeek === w ? (
                    <WeekExam
                      path={path}
                      week={w}
                      today={props.today}
                      color={meta.color}
                      edge={meta.edge}
                      onDone={(score, total, weak) => {
                        props.onSave({
                          ...focus,
                          exams: { ...focus.exams, [`${path}-minggu-${w}`]: { score, total, date: props.today, weak } },
                        });
                        setExamWeek(null);
                      }}
                      onCancel={() => setExamWeek(null)}
                      openLesson={props.openLesson}
                    />
                  ) : (
                    <>
                      {exam && !passed && exam.weak.length > 0 && (
                        <div className="rounded-2xl border-2 border-dashed border-[var(--amber)] p-4">
                          <p className="font-display font-bold">Remedial terarah dari ujian terakhirmu</p>
                          <p className="mt-1 font-semibold">Ulangi bab ini dulu, lalu ujian lagi. Bukan mengulang semuanya.</p>
                          <div className="mt-2 space-y-2">
                            {exam.weak.map((id) => {
                              const lesson = lessonsOf(path).find((l) => l.id === id);
                              return lesson ? (
                                <button
                                  key={id}
                                  type="button"
                                  onClick={() => props.openLesson(id)}
                                  className="flex min-h-11 w-full items-center gap-2 rounded-2xl bg-[var(--surface-2)] px-4 py-2.5 text-left font-bold"
                                >
                                  <RotateCcw size={17} aria-hidden /> {lesson.title}
                                </button>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}
                      <BigButton color={meta.color} edge={meta.edge} onClick={() => setExamWeek(w)}>
                        {exam ? "UJIAN TAHAP LAGI" : `UJIAN TAHAP MINGGU ${w}`}
                      </BigButton>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div className="rounded-2xl bg-[var(--surface-2)] px-4 py-3">
          <p className="font-display font-bold">Referensi jalur ini</p>
          <ul className="mt-1 space-y-1.5 font-semibold">
            {FOCUS_REFERENCES[path].map((r) => (
              <li key={r.label}>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-[var(--accent)] underline">
                    {r.label} <ExternalLink size={15} aria-hidden className="mt-1 shrink-0" />
                  </a>
                ) : (
                  r.label
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function WeekExam(props: {
  path: ProfilePathId;
  week: number;
  today: string;
  color: string;
  edge: string;
  onDone: (score: number, total: number, weak: string[]) => void;
  onCancel: () => void;
  openLesson: (id: string) => void;
}) {
  const questions = useMemo(() => {
    const ids = weekLessonIds(props.path, props.week);
    // Ujian tahap tanpa petunjuk, minimal 4 soal agar lulus 70% tidak
    // berarti harus sempurna: soal skenario + varian ulangan tiap bab
    // minggu ini; minggu satu bab ditambah soal konsep bab itu dan satu
    // soal ulangan bab minggu sebelumnya (kumulatif, prasyarat diuji lagi).
    // Bab yang salah tercatat sebagai remedial.
    const list = lessonsOf(props.path);
    const out: { lessonId: string; title: string; q: CheckQ }[] = [];
    for (const id of ids) {
      const deep = deepOf(id);
      const lesson = list.find((l) => l.id === id);
      if (!deep || !lesson) continue;
      if (ids.length === 1) {
        out.push({
          lessonId: id,
          title: lesson.title,
          q: { q: lesson.check.q, options: deep.options1, answer: deep.answer1, hints: lesson.check.hints, why: lesson.check.why },
        });
      }
      out.push({ lessonId: id, title: lesson.title, q: deep.check2 });
      out.push({ lessonId: id, title: lesson.title, q: deep.reviewQ });
    }
    if (props.week > 1 && out.length < 4) {
      const prevIds = weekLessonIds(props.path, props.week - 1);
      const prevId = prevIds[prevIds.length - 1];
      const deep = prevId ? deepOf(prevId) : undefined;
      const lesson = prevId ? list.find((l) => l.id === prevId) : undefined;
      if (prevId && deep && lesson) {
        out.push({ lessonId: prevId, title: lesson.title, q: deep.reviewQ });
      }
    }
    return out;
  }, [props.path, props.week]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ lessonId: string; correct: boolean }[]>([]);
  const [finished, setFinished] = useState(false);

  const cur = questions[idx];
  const shuffled = useMemo(
    () =>
      cur
        ? shuffledOptions(cur.q.options, cur.q.answer, `ujian-${props.path}-${props.week}-${props.today}-${idx}`)
        : null,
    [cur, idx, props.path, props.week, props.today],
  );
  const score = answers.filter((a) => a.correct).length;
  const weak = [...new Set(answers.filter((a) => !a.correct).map((a) => a.lessonId))];

  if (finished) {
    const passed = questions.length > 0 && score / questions.length >= 0.7;
    return (
      <div className="space-y-3 rounded-3xl bg-[var(--surface-2)] p-5">
        <TeacherBubble
          teacher={pathMeta(props.path).teacher}
          text={
            passed
              ? `Ujian tahap Minggu ${props.week} lulus: ${score} dari ${questions.length} benar tanpa petunjuk. Ini bukti, bukan klik. Ulangan berjeda bab-babnya tetap berjalan.`
              : `Ujian tahap Minggu ${props.week}: ${score} dari ${questions.length} benar — belum 70%. Bukan hukuman: bab yang lemah di bawah jadi remedial terarah, lalu ujian lagi.`
          }
        />
        {!passed &&
          weak.map((id) => {
            const lesson = lessonsOf(props.path).find((l) => l.id === id);
            return lesson ? (
              <button
                key={id}
                type="button"
                onClick={() => props.openLesson(id)}
                className="flex min-h-11 w-full items-center gap-2 rounded-2xl bg-[var(--surface)] px-4 py-2.5 text-left font-bold"
              >
                <RotateCcw size={17} aria-hidden /> Remedial: {lesson.title}
              </button>
            ) : null;
          })}
        <BigButton color={props.color} edge={props.edge} onClick={() => props.onDone(score, questions.length, weak)}>
          SIMPAN HASIL UJIAN
        </BigButton>
      </div>
    );
  }
  if (!cur || !shuffled) return null;
  return (
    <div className="space-y-3 rounded-3xl border-2 border-[var(--border)] p-4">
      <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
        Ujian tahap Minggu {props.week} · soal {idx + 1} dari {questions.length} · tanpa petunjuk · pilih 1 jawaban
      </p>
      <h3 className="font-display text-lg font-bold leading-snug">{cur.q.q}</h3>
      <div className="space-y-2.5">
        {shuffled.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold ${
              picked === i ? "border-[var(--accent)] bg-[var(--surface-2)]" : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      <BigButton
        color={props.color}
        edge={props.edge}
        disabled={picked === null}
        onClick={() => {
          setAnswers([...answers, { lessonId: cur.lessonId, correct: picked === shuffled.answer }]);
          setPicked(null);
          if (idx + 1 >= questions.length) setFinished(true);
          else setIdx(idx + 1);
        }}
      >
        {idx + 1 >= questions.length ? "SELESAIKAN UJIAN" : "SOAL BERIKUTNYA"}
      </BigButton>
      <GhostButton onClick={props.onCancel}>Batalkan ujian (tidak tercatat)</GhostButton>
    </div>
  );
}
