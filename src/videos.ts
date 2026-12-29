// Video pendamping per pelajaran, tertanam di dalam aplikasi (bukan tautan
// keluar). Setiap video diverifikasi 2026-12-29 lewat YouTube oEmbed
// (judul + channel cocok dan penanaman diizinkan) dan durasinya dari
// halaman pencarian YouTube. Video dimuat malas (facade): iframe hanya
// dibuat setelah tombol putar diketuk, supaya HP lemah tetap ringan.
// Video adalah pendamping seru, bukan pengganti materi/cek/praktik, dan
// menonton tidak pernah dihitung sebagai bukti penguasaan.

export interface LessonVideo {
  youtubeId: string;
  title: string;
  channel: string;
  duration: string;
  /** Kenapa video ini nyambung dengan pelajaran ini, satu kalimat. */
  why: string;
  /** Catatan jujur bila perlu (bahasa, panjang, tonton sebagian). */
  note?: string;
}

const v = (
  youtubeId: string,
  title: string,
  channel: string,
  duration: string,
  why: string,
  note?: string,
): LessonVideo => ({ youtubeId, title, channel, duration, why, note });

const KOKBISA_TIDUR = v("GuksIGlsSG8", "Kenapa Ada Orang Yang Gampang Tidur dan Enggak?", "Kok Bisa?", "3:33", "Animasi singkat kenapa kantuk datangnya beda-beda tiap orang — pembuka yang ringan sebelum materi.");
const SATUPERSEN_TIDUR = v("4g524719m3M", "Penyebab Susah Tidur Dan Cara Mengatasinya", "Satu Persen - Indonesian Life School", "10:30", "Penyebab susah tidur (stres & khawatir) dan cara mengatasinya, sejalan dengan ritual penutup hari.");
const KATA_DOKTER = v("aAuUVn-3cZ4", "Insomnia atau Susah Tidur - Kenali Gejala, Penyebab, dan Pencegahannya", "Kata Dokter", "3:05", "Penjelasan dokter soal gejala susah tidur dan pencegahannya, termasuk kapan perlu periksa.");
const TIRTA_BEGADANG = v("JkQCRwyrXxI", "Bahaya Begadang Untuk Kesehatan", "Tirta PengPengPeng", "8:41", "Dokter Tirta menjawab pertanyaan netizen soal bahaya begadang — blak-blakan dan gampang diikuti.");
const SP_MENUNDA1 = v("CWGHpFEX1ss", "Kenapa Kita Sering Menunda Pekerjaan?", "Satu Persen - Indonesian Life School", "11:57", "Hubungan kerja otak dan prokrastinasi: menunda bukan sekadar malas.");
const SP_MENUNDA2 = v("mVrh-0lgqN0", "Tidak Produktif dan Menunda Pekerjaan (Cara Stop Menunda)", "Satu Persen - Indonesian Life School", "8:19", "Cara menghentikan lingkaran pemicu → menunda → lega sesaat.");
const SP_MENUNDA3 = v("kGfb0Ps0jDs", "3 Cara Optimal Buat Tidak Menunda-Nunda", "Satu Persen - Indonesian Life School", "5:48", "Tiga cara praktis anti-menunda yang bisa langsung dipasangkan dengan rencana jika–maka.");
const MAUDY_KEBIASAAN = v("uqGf4PWDOUw", "Tips Disiplin Membangun Kebiasaan!", "Maudy Ayunda", "8:23", "Membangun kebiasaan dari buku Atomic Habits, diceritakan santai dan membumi.");
const SP_ALASAN_NUNDA = v("uiogmCR7TnY", "Ini Alasan Kenapa Kamu Suka Nunda-Nunda Pekerjaan!", "Satu Persen - Indonesian Life School", "9:29", "Alasan di balik dorongan menunda dan cara melawannya tanpa menyalahkan diri.");
const SP_SELFLOVE = v("IFO8yvq1Prc", "Cara Ampuh Mengatasi Prokrastinasi dan Malas (Self Love)", "Satu Persen - Indonesian Life School", "8:00", "Pulih setelah terlewat dengan belas kasih ke diri sendiri, bukan hukuman.");
const KEMENKES_GIZI = v("1bcI39ssaaw", "ILM Edukasi Gizi Seimbang", "Ayo Sehat Kementerian Kesehatan RI", "2:27", "Video resmi Kemenkes soal gizi seimbang — singkat dan langsung ke intinya.");
const BPOM_PIRINGKU = v("3e2SZB6zzaA", "Ayo Terapkan Gizi Seimbang melalui Prinsip Isi Piringku", "Klub Pompi BPOM", "5:41", "Prinsip Isi Piringku dari BPOM: porsi piring yang seimbang tanpa ribet.");
const EMA_BERAT = v("CapeCyFKokc", "8 Makanan Murah Menambah Berat Badan", "dr.Emasuperr", "9:49", "Makanan murah penambah berat badan dari dokter — protein tidak harus mahal.");
const JALAN_KAKI = v("qQCWcrFLuBs", "Manfaat Jalan Kaki 30 Menit Setiap Hari", "ManfaatJalanKaki.com", "5:01", "Manfaat jalan kaki 30 menit yang membuat gerak paling aman ini terasa worth it.");
const SKWAD_PEMULA = v("5KQKCB5P0UM", "15 Menit Latihan Total Tubuh Tanpa Beban di Rumah untuk Pemula", "SKWAD Fitness", "15:34", "Latihan kekuatan pemula tanpa alat yang bisa diikuti langsung di rumah.", "Boleh diikuti sebagian dulu, sesuaikan dengan kemampuan badanmu.");
const SP_NGOBROL = v("ZLvRrjLFEaE", "Tips Ngobrol Sama Orang Baru", "Satu Persen - Indonesian Life School", "15:00", "Cara memulai percakapan dan membangun pertemanan tanpa harus pintar bicara.");
const SP_MENDENGAR = v("ZQtOklSDlVA", "Cara Menjadi Teman dan Pendengar yang Baik (Active Listening)", "Satu Persen - Indonesian Life School", "5:28", "Teknik empati dan mendengarkan aktif, persis inti pelajaran ini.");
const SP_PUBLIC = v("rKOp0DpfbGY", "Tips Public Speaking: Komunikasi Baik dan Benar", "Satu Persen - Indonesian Life School", "12:24", "Dasar komunikasi dan public speaking untuk bercerita lebih runtut.");
const SP_MINDER = v("wMawdgZe1wY", "Social Skill Buat Lo yang Minder dan Takut Bergaul", "Satu Persen - Indonesian Life School", "12:36", "Untuk yang minder: berani berpendapat dan bergaul mulai dari langkah kecil.");
const KOKBISA_GUGUP = v("x2V2f-ouTv0", "Kenapa Kita Gugup Kalau Ngomong di Depan Umum?", "Kok Bisa?", "3:42", "Animasi kenapa gugup itu normal — badanmu bukan musuhmu.");
const SP_UANG = v("7yW_GD-RoZY", "Gak Bisa Nabung? Cara Mengelola & Mengatur Keuangan untuk Pemula", "Satu Persen - Indonesian Life School", "4:30", "Mengelola uang pemula: lihat dulu ke mana uang pergi, baru mengatur.");
const TIMOTHY_UANG = v("sCUghGYNGC4", "Cara Ngatur Duit Tanpa Ribet", "Timothy Ronald", "17:44", "Mengatur duit tanpa ribet, termasuk membedakan kebutuhan dan keinginan.", "Panjang; tonton bagian awalnya dulu juga cukup.");
const OJK_PINJOL = v("Hi2kV28iPUs", "Penguatan Pemahaman Bahaya Pinjaman Online dan Investasi Ilegal", "Otoritas Jasa Keuangan", "4:32", "Video resmi OJK soal bahaya pinjol dan investasi ilegal — sumbernya langsung regulator.");
const ADI_TAUBAT = v("NuuUcIVcohg", "Taubat, Jalan Tenang Menuju Pulang", "Adi Hidayat Official", "14:41", "Ustadz Adi Hidayat soal taubat sebagai jalan pulang yang menenangkan.");
const YUFID_WUDU = v("5LTFZ7kT36A", "Tata Cara Wudhu yang Benar Sesuai Sunnah (Lengkap)", "Yufid.TV - Pengajian & Ceramah Islam", "5:51", "Tutorial wudu lengkap dengan keran, urut dan jelas gerakannya.");
const YUFID_SALAT = v("LH4Te_KiILY", "Cara Sholat & Bacaan Sholat yang Benar", "Yufid.TV - Pengajian & Ceramah Islam", "8:13", "Tata cara dan bacaan salat yang benar, bisa diikuti gerakan demi gerakan.");
const MUZAMMIL_DZIKIR = v("b1P9GJl5Urk", "Dzikir Pagi - Muzammil Hasballah", "Muzammil Hasballah", "44:05", "Dzikir pagi dengan suara yang menenangkan untuk menemani rutinitasmu.", "Panjang; dengarkan 5 menit pertamanya saja sudah cukup untuk mulai.");
const ISTIQAMAH_QURAN = v("ByF3teRrzm4", "Keutamaan Orang Yang Istiqamah Membaca Al Quran", "Majelis Alkisa'", "2:49", "Keutamaan istiqamah membaca Al-Qur'an — sedikit tapi rutin.");
const LAYAR_BELAJAR = v("EwuqifCvo3I", "Cara Belajar Apapun 10X Lebih Efektif (Make It Stick)", "Layar Kertas", "13:35", "Teknik belajar dari buku Make It Stick: mencoba mengingat mengalahkan membaca ulang.");
const MALAKA_LUPA = v("lOKUQc8jtzE", "Kenapa Kamu Lupa 80% Materi dalam 1 Minggu", "MALAKA", "8:34", "Kenapa materi cepat lupa dan cara mengakalinya dengan ulangan berjeda.");
const OSMOSIS_SPACED = v("cVf38y07cfk", "Spaced Repetition in Learning Theory", "Osmosis from Elsevier", "4:28", "Penjelasan visual pengulangan berjarak dari Osmosis.", "Bahasa Inggris — nyalakan subtitle (CC) di pemutar video.");
const ZENIUS_FAKTA = v("2h02qUhXiR4", "Fakta dan Opini, Bagaimana Membedakannya?", "Zenius", "5:11", "Zenius membedakan fakta dan opini dengan contoh yang jelas.");
const PERSEN = v("mXl_bPtTbvQ", "Pengenalan Persentase - Fundamental Logika", "Alternatifa.Project", "10:28", "Persen dari dasar, fondasi untuk menghitung diskon dan total cicilan.");
const TEDX_KORELASI = v("8B271L3NtAw", "The Danger of Mixing Up Causality and Correlation", "TEDx Talks", "5:57", "TEDx soal bahaya mencampur sebab-akibat dengan korelasi.", "Bahasa Inggris — nyalakan subtitle (CC) di pemutar video.");
const ETIKA_PENDAPAT = v("GnAXJMskDq0", "Cara dan Etika Menyampaikan Pendapat yang Baik dan Benar", "hebat berguna", "6:29", "Menyampaikan pendapat dengan jelas dan sopan, termasuk lewat pesan tertulis.");
const ADI_ETOS = v("LWtBLfZCXlc", "Etos Kerja dan Keikhlasan dalam Islam", "Adi Hidayat Official", "54:05", "Etos kerja dan disiplin dari Ustadz Adi Hidayat.", "Panjang; tonton 10 menit pertamanya dulu juga cukup.");
const JOBSTREET_CV = v("ujPEb8f8huQ", "Cara Bikin CV ATS Friendly dengan Vina Muliana", "Jobstreet by SEEK (Indonesia)", "3:53", "Jobstreet menjelaskan CV yang mudah dibaca perekrut dan sistem ATS.");
const BEDA_ATASAN = v("3erdTMXhQc4", "Beda Pendapat dengan Atasan? Gini Caranya", "Mohamad Ario Adimas", "6:51", "Cara menyampaikan beda pendapat ke atasan dengan tenang dan aman.");

export const LESSON_VIDEO: Record<string, LessonVideo> = {
  "tidur-1": KOKBISA_TIDUR,
  "tidur-2": SATUPERSEN_TIDUR,
  "tidur-3": KATA_DOKTER,
  "tidur-4": SATUPERSEN_TIDUR,
  "tidur-5": TIRTA_BEGADANG,
  "tidur-6": KATA_DOKTER,
  "kendali-1": SP_MENUNDA1,
  "kendali-2": SP_MENUNDA2,
  "kendali-3": SP_MENUNDA3,
  "kendali-4": MAUDY_KEBIASAAN,
  "kendali-5": SP_ALASAN_NUNDA,
  "kendali-6": SP_SELFLOVE,
  "tubuh-1": KEMENKES_GIZI,
  "tubuh-2": EMA_BERAT,
  "tubuh-3": EMA_BERAT,
  "tubuh-4": JALAN_KAKI,
  "tubuh-5": SKWAD_PEMULA,
  "tubuh-6": BPOM_PIRINGKU,
  "komunikasi-1": SP_NGOBROL,
  "komunikasi-2": SP_MENDENGAR,
  "komunikasi-3": SP_PUBLIC,
  "komunikasi-4": SP_MINDER,
  "komunikasi-5": KOKBISA_GUGUP,
  "uang-1": SP_UANG,
  "uang-2": TIMOTHY_UANG,
  "uang-3": SP_UANG,
  "uang-4": OJK_PINJOL,
  "uang-5": TIMOTHY_UANG,
  "islam-1": ADI_TAUBAT,
  "islam-2": YUFID_WUDU,
  "islam-3": YUFID_SALAT,
  "islam-4": MUZAMMIL_DZIKIR,
  "islam-5": ISTIQAMAH_QURAN,
  "belajar-1": LAYAR_BELAJAR,
  "belajar-2": MALAKA_LUPA,
  "belajar-3": LAYAR_BELAJAR,
  "belajar-4": OSMOSIS_SPACED,
  "belajar-5": ZENIUS_FAKTA,
  "umum-1": PERSEN,
  "umum-2": TEDX_KORELASI,
  "umum-3": ETIKA_PENDAPAT,
  "karier-1": ADI_ETOS,
  "karier-2": JOBSTREET_CV,
  "karier-3": BEDA_ATASAN,
};

export function videoOf(lessonId: string): LessonVideo | undefined {
  return LESSON_VIDEO[lessonId];
}
