import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Lightbulb,
  RotateCcw,
  SkipForward,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";

import { sakaAvatar } from "./assets-data";
import { shuffledOptions } from "./deep";
import { ReadAloud, TeacherStage } from "./teacher";
import { modulePlan } from "./session";

type State = ApiResponse<typeof api, "getState">;
export type Progress = NonNullable<State["progress"]>;
type ConceptStatus = Progress["conceptResults"][string]["status"];

export const EVIDENCE_NAMES = [
  "Belum mulai",
  "Pernah diajarkan",
  "Bisa dengan bantuan",
  "Bisa sendiri (bukti sementara)",
  "Ingat setelah jeda",
  "Praktik nyata",
  "Transfer ke konteks baru",
];

export function freshProgress(): Progress {
  return {
    step: "intro",
    conceptIndex: 0,
    shortMode: false,
    diagnosis: [],
    conceptResults: {},
    explainText: "",
    explainClass: "",
    explainFeedback: "",
    explainMode: "",
    applyResults: {},
    practice: null,
    practiceDone: false,
    weak: [],
    skipped: [],
    evidence: 0,
    reviewDue: "",
    reviewDone: false,
    reviewScore: -1,
  };
}

interface Quiz {
  q: string;
  options: string[];
  answer: number;
  why: string;
  hints: string[];
}

interface Concept {
  id: string;
  title: string;
  goal: string;
  definition: string;
  teach: string[];
  example: string;
  misconception: string;
  analogy: string;
  quiz: Quiz;
  variant: Quiz;
}

export const CONCEPTS: Concept[] = [
  {
    id: "bukan-malas",
    title: "Menunda bukan sekadar malas",
    goal: "Kamu bisa membedakan prokrastinasi dari kemalasan dan dari istirahat yang sehat.",
    definition:
      "Prokrastinasi adalah menunda dengan sukarela tugas yang sudah kamu niatkan, padahal kamu tahu penundaan itu akan merugikan dirimu sendiri.",
    teach: [
      "Perhatikan tiga kuncinya: ada niat mengerjakan, penundaannya sukarela (tidak ada yang benar-benar menghalangi), dan kamu sadar akibatnya buruk. Kalau satu kunci hilang, itu bukan prokrastinasi — bisa jadi kamu memang sedang menunggu, memprioritaskan hal lain, atau butuh istirahat.",
      "Penelitian menemukan niat orang yang menunda sering sama kuatnya dengan orang yang langsung jalan. Yang macet bukan niatnya, melainkan langkah pertamanya. Karena itu menyalahkan diri sebagai “pemalas” biasanya tidak membantu: label itu menyerang identitas, bukan memperbaiki langkah.",
      "Tugas lebih mudah ditunda bila terasa tidak menyenangkan, hasilnya masih jauh, dan langkah pertamanya tidak jelas. Tiga hal itu bisa diubah — dan itu kabar baiknya, karena berarti penundaan bisa dilawan dengan mengubah tugasnya, bukan menunggu jadi orang lain dulu.",
    ],
    example:
      "Rani berniat belajar 15 menit malam ini. Ia tahu besok akan menyesal, tetapi membuka video “sebentar saja” sampai tengah malam. Niat ada, tidak ada yang menghalangi, akibat buruk disadari — itu prokrastinasi. Bandingkan dengan Rani yang sengaja tidur lebih awal karena badan sakit: itu istirahat, bukan penundaan.",
    misconception:
      "Miskonsepsi: “Kalau aku benar-benar niat, aku pasti langsung jalan.” Kenyataannya niat dan tindakan adalah dua hal berbeda; jembatan di antaranya adalah langkah pertama yang jelas dan kecil.",
    analogy:
      "Bayangkan mobil dengan bensin penuh dan tujuan jelas, tetapi rem tangan masih terpasang. Masalahnya bukan mesinnya malas — remnya yang perlu dilepas. Di modul ini kita belajar melepas rem itu satu per satu.",
    quiz: {
      q: "Mana yang paling tepat disebut prokrastinasi?",
      options: [
        "Tidur lebih awal karena badan sedang sakit",
        "Sudah berniat belajar, tahu akan menyesal, tetapi memilih scroll sampai larut",
        "Menunggu hujan reda sebelum berangkat",
        "Mengurus keperluan keluarga yang mendesak lebih dulu",
      ],
      answer: 1,
      why: "Ada niat, penundaan sukarela, dan kesadaran akan akibat buruk — tiga kunci prokrastinasi terpenuhi.",
      hints: [
        "Ingat tiga kuncinya: niat ada, sukarela, tahu merugikan.",
        "Contoh mirip: berniat menabung, tahu uang akan habis, tetapi tetap jajan impulsif tiap hari.",
        "Pilihan yang benar menyebut niat belajar dan kesadaran akan menyesal.",
      ],
    },
    variant: {
      q: "Dedi berniat berolahraga pagi ini dan tahu badannya butuh gerak, tetapi memilih rebahan sambil main HP. Ini contoh…",
      options: ["Istirahat sehat", "Prokrastinasi", "Menunggu keadaan", "Prioritas keluarga"],
      answer: 1,
      why: "Niatnya ada dan ia tahu manfaatnya, tetapi ia sukarela menunda — prokrastinasi.",
      hints: ["Cek tiga kunci: niat, sukarela, tahu akibatnya."],
    },
  },
  {
    id: "pemicu-impuls",
    title: "Pemicu dan impuls sesaat",
    goal: "Kamu bisa mengenali pemicu penundaan dan mengapa lega sesaat membuat penundaan berulang.",
    definition:
      "Impuls adalah dorongan sesaat untuk memilih yang enak sekarang. Pemicu adalah hal yang menyalakan dorongan itu: rasa bosan, cemas, bingung, lelah, atau HP yang tergeletak di dekatmu.",
    teach: [
      "Banyak penundaan sebenarnya adalah cara cepat memperbaiki perasaan. Tugas memunculkan rasa tidak nyaman — bosan, cemas, takut salah, bingung mulai dari mana. Menunda membuat rasa itu hilang seketika. Lega sesaat itu terasa seperti hadiah, sehingga otak belajar: “kalau tidak nyaman, tunda saja.”",
      "Masalahnya, lega itu pinjaman. Tugasnya tetap ada, waktunya menyusut, dan rasa bersalah datang menyusul — yang membuat tugas terasa makin berat besok. Lingkaran ini yang membuat penundaan terasa seperti sifat, padahal ia pola yang dipelajari dan bisa diubah.",
      "Karena pemicu sering datang dari lingkungan, lingkungan bisa diatur: HP di ruangan lain saat mulai, buku sudah terbuka di meja, langkah pertama ditulis sebelum tidur. Mengubah lingkungan biasanya lebih ringan daripada memaksa diri dengan tekad setiap menit.",
    ],
    example:
      "Setiap membuka buku, Bima merasa bingung dan cemas. Ia membuka HP “untuk rileks sebentar”, merasa lega, lalu satu jam hilang. Yang Bima hindari sebenarnya bukan bukunya, melainkan rasa bingung di menit pertama. Solusinya bukan tekad lebih keras, melainkan menulis langkah pertama yang sangat jelas sebelum mulai.",
    misconception:
      "Miskonsepsi: “Aku menunda karena tidak disiplin, titik.” Disiplin memang berperan, tetapi pemicu dan lingkungan sering lebih menentukan daripada label sifat. Mengatur pemicu adalah bagian dari disiplin, bukan jalan pintas.",
    analogy:
      "Penundaan mirip menggaruk gatal: lega sesaat, tetapi kulit makin iritasi. Yang perlu diobati bukan garukannya saja, melainkan penyebab gatalnya — rasa tidak nyaman di awal tugas.",
    quiz: {
      q: "Mengapa penundaan cenderung berulang?",
      options: [
        "Karena orang yang menunda tidak punya niat sama sekali",
        "Karena menunda memberi lega sesaat dari rasa tidak nyaman, dan lega itu mengajari otak untuk menunda lagi",
        "Karena tugasnya selalu terlalu sulit untuk siapa pun",
        "Karena menunda membuat tugas selesai sendiri",
      ],
      answer: 1,
      why: "Lega sesaat adalah hadiah langsung; otak mengulang perilaku yang menghilangkan rasa tidak nyaman.",
      hints: [
        "Pikirkan apa yang terasa enak tepat setelah memutuskan menunda.",
        "Contoh mirip: menggaruk gatal terasa lega, jadi tangan kembali menggaruk.",
        "Jawaban benar menyebut lega sesaat dan belajar dari rasa lega itu.",
      ],
    },
    variant: {
      q: "Sari cemas melihat tugas yang besar, lalu membuka media sosial dan merasa lega. Rasa lega itu membuat besok ia…",
      options: [
        "Pasti langsung mengerjakan tugas",
        "Lebih mungkin menunda lagi dengan cara yang sama",
        "Lupa total pada tugasnya selamanya",
        "Tidak merasakan apa-apa lagi",
      ],
      answer: 1,
      why: "Lega sesaat memperkuat pola: tidak nyaman → tunda → lega.",
      hints: ["Apa yang dipelajari otak dari rasa lega?"],
    },
  },
  {
    id: "langkah-kecil",
    title: "Langkah kecil dan rencana jika–maka",
    goal: "Kamu bisa mengubah tugas besar menjadi langkah 2 menit dan rencana jika–maka yang jelas.",
    definition:
      "Rencana jika–maka (implementation intention) adalah keputusan yang dibuat di muka: “Jika situasi X terjadi, maka aku melakukan Y.” Langkah kecil adalah versi 2 menit dari tugasmu yang hampir tidak mungkin ditolak.",
    teach: [
      "“Nanti aku belajar” adalah niat. “Setelah makan malam, aku membuka buku dan membaca satu halaman” adalah rencana. Bedanya: rencana menyebut kapan, di mana, dan langkah pertamanya. Penelitian meta-analisis menunjukkan rencana semacam ini menaikkan peluang niat benar-benar dijalankan secara nyata.",
      "Langkah pertama dibuat sekecil mungkin karena yang paling berat biasanya memulai, bukan melanjutkan. Membuka buku, menulis satu kalimat, memakai sepatu olahraga — setelah bergerak, melanjutkan sering terasa lebih ringan. Kalau setelah 2 menit kamu benar-benar berhenti, itu tetap dihitung jalan, bukan gagal.",
      "Kebiasaan juga tumbuh dari pengulangan pada pemicu yang sama, bukan dari semangat sesekali. Studi kebiasaan di dunia nyata menemukan waktu sampai perilaku terasa otomatis sangat bervariasi antarorang — median sekitar dua bulan, bukan angka ajaib 21 hari. Melewatkan sekali tidak merusak proses; yang merusak adalah berhenti total karena merasa sudah gagal.",
    ],
    example:
      "Target “olahraga tiap hari” terasa berat. Rencana jika–makanya: “Setelah bangun dan cuci muka, aku jalan di tempat 2 menit.” Pemicunya jelas (setelah cuci muka), langkahnya kecil (2 menit), dan tidak perlu menunggu motivasi datang.",
    misconception:
      "Miskonsepsi: “Langkah kecil itu tidak ada gunanya, sekalian saja yang besar.” Justru langkah besar yang tidak pernah dimulai hasilnya nol. Langkah kecil yang berulang mengalahkan rencana besar yang hanya dibayangkan.",
    analogy:
      "Mendorong mobil mogok: dorongan pertama paling berat, setelah roda berputar dorongan berikutnya lebih ringan. Langkah 2 menit adalah dorongan pertama itu.",
    quiz: {
      q: "Mana rencana jika–maka yang paling kuat?",
      options: [
        "“Pokoknya minggu ini aku harus rajin.”",
        "“Kalau sempat, nanti aku belajar.”",
        "“Setelah makan malam, aku membuka buku dan membaca satu halaman.”",
        "“Aku akan belajar kalau sudah termotivasi.”",
      ],
      answer: 2,
      why: "Ada pemicu jelas (setelah makan malam) dan langkah pertama kecil yang konkret (membuka buku, satu halaman).",
      hints: [
        "Rencana kuat menyebut kapan dan langkah pertamanya.",
        "Contoh mirip: “Setelah cuci muka, aku jalan di tempat 2 menit.”",
        "Cari pilihan yang diawali situasi tertentu, bukan “kalau sempat”.",
      ],
    },
    variant: {
      q: "Langkah 2 menit untuk mulai menabung adalah…",
      options: [
        "Langsung menyisihkan separuh gaji",
        "Membuka aplikasi bank dan memindahkan Rp2.000",
        "Menunggu gaji naik dulu",
        "Membaca semua teori investasi",
      ],
      answer: 1,
      why: "Kecil, konkret, bisa dilakukan sekarang — itulah langkah 2 menit.",
      hints: ["Pilih yang paling kecil dan bisa dimulai sekarang juga."],
    },
  },
  {
    id: "pulih-setelah-gagal",
    title: "Disiplin kecil dan pulih setelah gagal",
    goal: "Kamu bisa menyusun ulang target setelah terlewat tanpa menghukum diri dan tanpa berhenti total.",
    definition:
      "Disiplin kecil adalah kemampuan kembali ke langkah kecil berikutnya setelah terlewat — bukan tidak pernah gagal. Pulih adalah bagian dari disiplin, bukan lawannya.",
    teach: [
      "Hampir semua orang pernah melewatkan rencana. Yang membedakan bukan siapa yang tidak pernah gagal, melainkan siapa yang kembali keesokan harinya dengan target yang disesuaikan. Satu hari terlewat adalah data, bukan vonis.",
      "Menghukum diri dengan target dua kali lipat biasanya berbalik menyerang: target terasa makin menakutkan, lalu ditunda lagi. Cara yang lebih bekerja: tanya penyebabnya (terlalu besar? pemicunya hilang? badan lelah?), kecilkan langkahnya, dan mulai lagi dari versi paling ringan.",
      "Berbicara pada diri sendiri seperti pada teman yang sedang belajar — tegas tetapi tidak kejam — membuat orang lebih berani mencoba lagi. Rasa bersalah yang berlebihan justru sering menjadi pemicu penundaan berikutnya, karena tugasnya kini terasa seperti bukti kegagalan.",
    ],
    example:
      "Target belajar 30 menit terlewat dua hari. Alih-alih memaksa 1 jam sebagai hukuman, target dikecilkan menjadi 5 menit setelah makan malam. Hari ketiga ia jalan lagi. Disiplinnya bukan pada angka 30, melainkan pada keberanian kembali.",
    misconception:
      "Miskonsepsi: “Kalau sudah terlewat, sekalian saja berhenti, sudah rusak.” Satu hari terlewat tidak menghapus hari-hari yang sudah dijalani, sama seperti satu kali makan tidak sehat tidak menghapus pola makanmu.",
    analogy:
      "Seperti belajar naik sepeda: jatuh bukan tanda kamu bukan pesepeda. Kamu bangun, pegang setang lagi, dan kayuh pelan. Yang membuat bisa adalah bangunnya, bukan tidak pernah jatuhnya.",
    quiz: {
      q: "Rencana belajarmu terlewat kemarin. Respons paling membantu adalah…",
      options: [
        "Menghukum diri dengan target dua kali lipat hari ini",
        "Berhenti total karena sudah gagal",
        "Mencari penyebabnya, mengecilkan langkah, lalu mulai lagi hari ini",
        "Menunggu Senin depan untuk mulai dari nol",
      ],
      answer: 2,
      why: "Pulih dengan langkah lebih kecil menjaga pola tetap hidup; hukuman dan berhenti total memperbesar penundaan berikutnya.",
      hints: [
        "Ingat: satu hari terlewat adalah data, bukan vonis.",
        "Contoh mirip: target 30 menit terlewat, kembali dengan 5 menit.",
        "Jawaban benar berisi mencari penyebab dan mengecilkan langkah.",
      ],
    },
    variant: {
      q: "Setelah terlewat satu hari, target yang lebih bijak adalah…",
      options: ["Dua kali lipat sebagai hukuman", "Versi lebih kecil yang sanggup dijalani", "Tidak usah ada target lagi", "Target orang lain"],
      answer: 1,
      why: "Target kecil yang dijalani mengalahkan target besar yang ditunda.",
      hints: ["Pilih yang membuatmu berani mulai lagi hari ini."],
    },
  },
];

const DIAGNOSIS: { q: string; options: string[] }[] = [
  {
    q: "Seberapa sering kamu menunda hal yang sebenarnya ingin kamu kerjakan?",
    options: ["Jarang", "Kadang-kadang", "Sering", "Hampir setiap hari"],
  },
  {
    q: "Saat menunda, perasaan apa yang paling sering muncul?",
    options: ["Bosan", "Cemas atau takut salah", "Bingung mulai dari mana", "Lelah, ingin yang enak dulu"],
  },
  {
    q: "Menurutmu sekarang, prokrastinasi itu apa?",
    options: [
      "Sama saja dengan malas",
      "Menunda yang diniatkan padahal tahu merugikan",
      "Istirahat yang memang dibutuhkan",
      "Belum tahu",
    ],
  },
];

const APPLY: (Quiz & { id: string })[] = [
  {
    id: "terapan-1",
    q: "Temanmu berkata, “Aku memang pemalas, percuma.” Berdasarkan modul ini, tanggapan paling tepat adalah…",
    options: [
      "“Iya, kamu harus lebih keras pada dirimu.”",
      "“Niatmu ada; yang macet langkah pertamanya. Kita kecilkan saja langkahnya.”",
      "“Sudah, tidak usah belajar lagi.”",
      "“Tunggu sampai kamu termotivasi dulu.”",
    ],
    answer: 1,
    why: "Label pemalas menyerang identitas. Yang diperbaiki adalah langkah pertama dan pemicunya.",
    hints: ["Ingat beda niat dan langkah pertama."],
  },
  {
    id: "terapan-2",
    q: "Kamu ingin mulai membaca tiap malam tetapi selalu kalah oleh HP. Rencana terbaik menurut modul ini…",
    options: [
      "Berjanji lebih disiplin mulai besok",
      "Setelah makan malam, HP ditaruh di ruangan lain dan buku dibuka satu halaman",
      "Membaca 3 jam sekaligus di akhir pekan",
      "Menunggu HP rusak",
    ],
    answer: 1,
    why: "Pemicu jelas, lingkungan diatur, langkah pertama kecil — tiga alat modul ini sekaligus.",
    hints: ["Gabungkan rencana jika–maka, atur lingkungan, langkah 2 menit."],
  },
];

const REVIEW: Quiz[] = [
  {
    q: "Ulangan: tiga kunci prokrastinasi adalah…",
    options: [
      "Malas, lelah, dan tidak niat",
      "Ada niat, penundaan sukarela, tahu akibatnya merugikan",
      "Bosan, cemas, dan bingung",
      "HP, video, dan media sosial",
    ],
    answer: 1,
    why: "Niat ada, sukarela menunda, sadar merugikan — itu definisinya.",
    hints: [],
  },
  {
    q: "Ulangan: mengapa penundaan berulang?",
    options: [
      "Karena lega sesaat mengajari otak menunda lagi",
      "Karena tugasnya selalu mustahil",
      "Karena niatnya tidak pernah ada",
      "Karena orang lain selalu menghalangi",
    ],
    answer: 0,
    why: "Lega sesaat adalah hadiah langsung yang memperkuat pola menunda.",
    hints: [],
  },
  {
    q: "Ulangan: contoh rencana jika–maka yang kuat adalah…",
    options: [
      "“Nanti kalau sempat aku belajar.”",
      "“Pokoknya aku harus rajin.”",
      "“Setelah makan malam, aku membuka buku satu halaman.”",
      "“Kalau termotivasi, aku mulai.”",
    ],
    answer: 2,
    why: "Pemicu dan langkah pertama sama-sama jelas dan kecil.",
    hints: [],
  },
];

const PRACTICES = [
  {
    choice: "Langkah 2 menit",
    trigger: "Setelah makan malam",
    action: "aku membuka buku/aplikasi belajar dan mengerjakan 2 menit saja",
  },
  {
    choice: "Atur lingkungan",
    trigger: "Saat mulai belajar",
    action: "aku menaruh HP di ruangan lain selama 10 menit pertama",
  },
  {
    choice: "Tulis langkah pertama",
    trigger: "Sebelum tidur",
    action: "aku menulis satu langkah pertama untuk besok di kertas/HP",
  },
];

export const REFERENCES = [
  {
    text: "Steel, P. (2007). The nature of procrastination: A meta-analytic and theoretical review of quintessential self-regulatory failure. Psychological Bulletin, 133(1), 65–94. DOI: 10.1037/0033-2909.133.1.65",
    status: "Bibliografi terverifikasi dari hasil pencarian 29 Des 2026",
  },
  {
    text: "Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69–119.",
    status: "Bibliografi terverifikasi dari hasil pencarian 29 Des 2026",
  },
  {
    text: "Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998–1009.",
    status: "Bibliografi terverifikasi dari hasil pencarian 29 Des 2026",
  },
  {
    text: "Sirois, F. M., & Pychyl, T. A. (2013). Procrastination and the priority of short-term mood regulation. Social and Personality Psychology Compass.",
    status: "Belum terverifikasi langsung di sesi ini — jangan jadikan rujukan utama sebelum dicek",
  },
];

function activeConcepts(p: Progress): Concept[] {
  return p.shortMode
    ? CONCEPTS.filter((c) => c.id === "bukan-malas" || c.id === "langkah-kecil")
    : CONCEPTS;
}

function computeWeak(p: Progress): string[] {
  const weak: string[] = [];
  for (const c of activeConcepts(p)) {
    const r = p.conceptResults[c.id];
    if (r && (r.status === "belum" || r.status === "skip" || r.status === "mungkin-menebak")) {
      weak.push(c.title);
    }
  }
  if (p.explainClass === "belum-paham" || p.explainClass === "skip") {
    weak.push("Menjelaskan kembali konsep penundaan");
  }
  for (const a of APPLY) {
    const r = p.applyResults[a.id];
    if (r && (r.status === "belum" || r.status === "mungkin-menebak")) {
      weak.push("Latihan terapan");
      break;
    }
  }
  return [...new Set(weak)].slice(0, 12);
}

function computeEvidence(p: Progress): number {
  let level = p.evidence;
  const results = Object.values(p.conceptResults);
  if (results.length > 0) level = Math.max(level, 1);
  if (results.some((r) => r.status === "dibantu" || r.status === "mandiri")) {
    level = Math.max(level, 2);
  }
  const applyMandiri = Object.values(p.applyResults).some((r) => r.status === "mandiri");
  if (p.explainClass === "bukti-sementara" && applyMandiri) level = Math.max(level, 3);
  if (p.reviewDone && p.reviewScore >= 2) level = Math.max(level, 4);
  if (p.practiceDone) level = Math.max(level, 5);
  return Math.min(level, 6);
}

function finalize(p: Progress): Progress {
  const next = { ...p };
  next.weak = computeWeak(next);
  next.evidence = computeEvidence(next);
  return next;
}

function tomorrow(today: string): string {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

const CLASS_LABEL: Record<string, string> = {
  "belum-paham": "Belum paham — kita perbaiki sama-sama",
  "paham-tapi-kurang-tepat": "Paham, tapi masih kurang tepat",
  "bukti-sementara": "Bukti sementara: kamu bisa menjelaskan dengan bahasamu",
  skip: "Dilewati — tidak ada bukti dari bagian ini",
};

function localRubric(text: string): { classification: Progress["explainClass"]; feedback: string } {
  const t = text.toLowerCase();
  const groups = [
    /niat|rencana|ingin|mau mengerjakan|seharusnya/.test(t),
    /merugikan|akibat|menyesal|buruk|terlambat|kehilangan/.test(t),
    /tidak nyaman|bosan|cemas|bingung|takut|lega|menghindari|enak sesaat/.test(t),
    /bukan malas|bukan sekadar malas|bukan pemalas/.test(t),
  ];
  const score = groups.filter(Boolean).length;
  if (score >= 3) {
    return {
      classification: "bukti-sementara",
      feedback:
        "Penjelasanmu menangkap inti konsepnya: niatnya ada, penundaannya disadari merugikan, dan ada rasa tidak nyaman yang dihindari. Itu bukti sementara yang bagus — ulangan besok akan menguji apakah masih ingat.",
    };
  }
  if (score === 2) {
    return {
      classification: "paham-tapi-kurang-tepat",
      feedback:
        "Sebagian intinya sudah kena. Coba lengkapi: orang yang menunda sebenarnya tetap berniat, tahu akibatnya buruk, dan menghindari rasa tidak nyaman sesaat. Tulis ulang dengan tiga bagian itu.",
    };
  }
  return {
    classification: "belum-paham",
    feedback:
      "Intinya belum kena. Ingat definisinya: menunda dengan sukarela tugas yang sudah diniatkan, padahal tahu penundaan itu merugikan — sering karena menghindari rasa tidak nyaman sesaat. Bukan sekadar malas. Coba jelaskan lagi pelan-pelan.",
  };
}

export function Belajar(props: {
  progress: Progress | null;
  today: string;
  onSave: (p: Progress) => void;
  goTab: (t: "beranda" | "hari" | "jalur" | "bukti") => void;
}) {
  const [p, setP] = useState<Progress>(() => props.progress ?? freshProgress());
  const concepts = useMemo(() => activeConcepts(p), [p.shortMode]);

  useEffect(() => {
    document.querySelector("main")?.scrollTo({ top: 0 });
  }, [p.step, p.conceptIndex]);
  const concept = concepts[Math.min(p.conceptIndex, concepts.length - 1)] ?? (CONCEPTS[0] as Concept);

  const save = (next: Progress) => {
    const done = finalize(next);
    setP(done);
    props.onSave(done);
  };

  const stepLabel =
    p.step === "intro"
      ? "Pengenalan modul"
      : p.step === "diagnosis"
        ? "Diagnosis awal"
        : p.step === "concept"
          ? `Konsep ${p.conceptIndex + 1} dari ${concepts.length}`
          : p.step === "explain"
            ? "Jelaskan kembali"
            : p.step === "apply"
              ? "Latihan terapan"
              : p.step === "practice"
                ? "Praktik hidup"
                : p.step === "summary"
                  ? "Rangkuman"
                  : p.step === "review"
                    ? "Ulangan tertunda"
                    : "Selesai sesi ini";
  const totalSteps = p.shortMode ? concepts.length + 3 : concepts.length + 5;
  const stepNumber =
    p.step === "intro"
      ? 0
      : p.step === "diagnosis"
        ? 1
        : p.step === "concept"
          ? 2 + p.conceptIndex
          : p.step === "explain"
            ? 2 + concepts.length
            : p.step === "apply"
              ? 3 + concepts.length
              : p.step === "practice"
                ? 4 + concepts.length
                : totalSteps;

  const bubble =
    p.step === "intro"
      ? "Halo, aku Saka. Kita belajar melawan penundaan pelan-pelan, satu konsep tiap langkah."
      : p.step === "diagnosis"
        ? "Jawab jujur saja, ini bukan ujian. Aku perlu tahu titik awalmu."
        : p.step === "concept"
          ? `Konsep ini: ${concept.title.toLowerCase()}. Baca pelan-pelan, lalu kita cek bersama.`
          : p.step === "explain"
            ? "Sekarang giliranmu mengajariku: jelaskan dengan bahasamu sendiri."
            : p.step === "apply"
              ? "Kita pakai konsepnya di situasi nyata. Kalau menebak, bilang saja — itu data berharga."
              : p.step === "practice"
                ? "Ilmu tanpa praktik cepat hilang. Pilih satu praktik kecil untuk hidupmu."
                : p.step === "summary"
                  ? "Ini rangkuman jujur sesi kita: yang sudah bisa dan yang masih perlu diulang."
                  : p.step === "review"
                    ? "Ulangan tertunda: masih ingat setelah jeda? Itu bukti yang lebih kuat."
                    : "Sesi beres. Bukti belajarmu tersimpan, bukan sekadar klik selesai.";

  return (
    <div className="pb-2">
      <div className="flex items-start gap-3">
        <img
          src={sakaAvatar}
          alt="Saka si serigala, gurumu di modul ini"
          className="h-16 w-16 shrink-0 rounded-full border-[3px] border-white object-cover shadow"
        />
        <div className="relative min-w-0 flex-1 rounded-3xl rounded-tl-md bg-[var(--surface)] px-4 py-3">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0284c7]">
            Saka · gurumu
          </p>
          <p className="font-display text-[17px] font-bold leading-snug">{bubble}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2" aria-label={`Kemajuan modul: ${stepLabel}`}>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[#0284c7] transition-all"
            style={{ width: `${Math.round((stepNumber / totalSteps) * 100)}%` }}
          />
        </div>
        <span className="shrink-0 text-xs font-extrabold text-[var(--dim)]">{stepLabel}</span>
      </div>

      {p.step === "intro" && (
        <Intro
          p={p}
          onToggleShort={(v) => save({ ...p, shortMode: v })}
          onStart={() =>
            save(
              p.shortMode
                ? {
                    ...p,
                    step: "concept",
                    conceptIndex: 0,
                    skipped: [...new Set([...p.skipped, "Diagnosis awal (mode singkat)"])],
                  }
                : { ...p, step: "diagnosis" },
            )
          }
        />
      )}
      {p.step === "diagnosis" && (
        <Diagnosis
          onDone={(answers) => save({ ...p, diagnosis: answers, step: "concept", conceptIndex: 0 })}
          onSkip={() =>
            save({
              ...p,
              step: "concept",
              conceptIndex: 0,
              skipped: [...new Set([...p.skipped, "Diagnosis awal"])],
            })
          }
        />
      )}
      {p.step === "concept" && (
        <ConceptStep
          key={concept.id}
          concept={concept}
          onDone={(status, hints) => {
            const results = { ...p.conceptResults, [concept.id]: { status, hints } };
            const skipped =
              status === "skip"
                ? [...new Set([...p.skipped, concept.title])]
                : p.skipped.filter((s) => s !== concept.title);
            if (p.conceptIndex + 1 < concepts.length) {
              save({ ...p, conceptResults: results, skipped, conceptIndex: p.conceptIndex + 1 });
            } else {
              save({ ...p, conceptResults: results, skipped, step: "explain" });
            }
          }}
        />
      )}
      {p.step === "explain" && (
        <Explain
          initial={p.explainText}
          onDone={(text, cls, feedback, mode) =>
            save({
              ...p,
              explainText: text,
              explainClass: cls,
              explainFeedback: feedback,
              explainMode: mode,
              step: p.shortMode ? "practice" : "apply",
              skipped: p.shortMode
                ? [...new Set([...p.skipped, "Latihan terapan (mode singkat)"])]
                : p.skipped,
            })
          }
          onSkip={() =>
            save({
              ...p,
              explainClass: "skip",
              explainFeedback: "",
              explainMode: "",
              skipped: [
                ...new Set([
                  ...p.skipped,
                  "Menjelaskan kembali",
                  ...(p.shortMode ? ["Latihan terapan (mode singkat)"] : []),
                ]),
              ],
              step: p.shortMode ? "practice" : "apply",
            })
          }
        />
      )}
      {p.step === "apply" && (
        <Apply
          onDone={(results, skippedApply) =>
            save({
              ...p,
              applyResults: results,
              skipped: skippedApply
                ? [...new Set([...p.skipped, "Latihan terapan"])]
                : p.skipped,
              step: "practice",
            })
          }
        />
      )}
      {p.step === "practice" && (
        <Practice
          onDone={(practice) =>
            save({
              ...p,
              practice,
              reviewDue: p.reviewDue || tomorrow(props.today),
              step: "summary",
            })
          }
          onSkip={() =>
            save({
              ...p,
              practice: null,
              reviewDue: p.reviewDue || tomorrow(props.today),
              skipped: [...new Set([...p.skipped, "Praktik hidup"])],
              step: "summary",
            })
          }
        />
      )}
      {p.step === "summary" && (
        <Summary
          p={p}
          concepts={concepts}
          onPracticeDone={() => save({ ...p, practiceDone: true })}
          onFinish={() => save({ ...p, step: "done" })}
          goTab={props.goTab}
        />
      )}
      {p.step === "review" && (
        <Review
          onDone={(score) => {
            const passed = score >= 2;
            save({
              ...p,
              reviewScore: score,
              reviewDone: passed,
              reviewDue: passed ? p.reviewDue : tomorrow(props.today),
              step: "done",
            });
          }}
          onSkip={() =>
            save({
              ...p,
              skipped: [...new Set([...p.skipped, "Ulangan tertunda"])],
              step: "done",
            })
          }
        />
      )}
      {p.step === "done" && (
        <Done
          p={p}
          today={props.today}
          onReview={() => save({ ...p, step: "review" })}
          onRestart={() => save(freshProgress())}
          onPracticeDone={() => save({ ...p, practiceDone: true })}
          goTab={props.goTab}
        />
      )}
    </div>
  );
}

function BigButton(props: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  color?: string;
  edge?: string;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className="btn-chunky font-display mt-4 flex w-full items-center justify-center gap-2 rounded-[24px] px-5 py-4 text-xl font-extrabold text-white disabled:opacity-50"
      style={
        {
          background: props.color ?? "#0284c7",
          "--btn-edge": props.edge ?? "#0c4a6e",
        } as CSSProperties
      }
    >
      {props.children}
    </button>
  );
}

function SkipButton(props: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 px-3 text-sm font-extrabold text-[var(--dim)]"
    >
      <SkipForward size={16} aria-hidden /> {props.label} (tidak memberi bukti)
    </button>
  );
}

function Intro(props: {
  p: Progress;
  onToggleShort: (v: boolean) => void;
  onStart: () => void;
}) {
  const concepts = activeConcepts(props.p);
  return (
    <div>
      <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight">
        Modul 1: Menang Melawan Penundaan
      </h1>
      <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
        Jalur Mengendalikan Diri & Kebiasaan · bersama Saka ·{" "}
        {modulePlan(props.p.shortMode).estimateLabel}{props.p.shortMode ? " (mode singkat: 2 konsep inti, tanpa diagnosis & latihan terapan)" : " (mode penuh)"} · prasyarat: tidak ada,
        mulai dari nol.
      </p>
      <div className="mt-4">
        <TeacherStage
          teacher="Saka"
          title="Modul 1: Menang Melawan Penundaan"
          color="#0284c7"
          edge="#0c4a6e"
          lines={[
            "Halo, aku Saka, gurumu di modul ini. Kita belajar melawan penundaan pelan-pelan, satu konsep tiap langkah.",
            "Bukan karena kamu malas. Menunda biasanya soal menghindari rasa tidak nyaman sesaat, lalu lega sebentar, lalu menyesal. Lingkaran itulah yang kita putus bersama.",
            props.p.shortMode
              ? "Mode singkat ±7 menit: dua konsep inti saja, kamu jelaskan kembali, praktik kecil, lalu ulangan besok. Diagnosis dan latihan terapan dilewati tercatat tanpa bukti; dua konsep lainnya tetap ada di mode penuh."
              : "Alurnya ±13–15 menit: diagnosis singkat supaya aku tahu titik awalmu, empat konsep dengan contoh dan analogi, kamu jelaskan kembali dengan bahasamu, latihan terapan, praktik kecil untuk hidupmu, lalu ulangan besok sebagai bukti ingatan.",
            props.p.shortMode
              ? "Tiap konsep bisa kubacakan lewat mode baca. Ketuk MULAI bila siap — jujur saja, tidak ada nilai dan tidak ada hukuman di sini."
              : "Tiap konsep bisa kubacakan lewat mode baca. Ketuk MULAI DIAGNOSIS bila siap — jujur saja, tidak ada nilai dan tidak ada hukuman di sini.",
          ]}
        />
      </div>
      <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4">
        <h2 className="font-display flex items-center gap-2 text-lg font-extrabold">
          <Target size={20} className="text-[#0284c7]" aria-hidden /> Setelah modul ini kamu bisa
        </h2>
        <ul className="mt-2 space-y-1.5 font-semibold leading-relaxed">
          <li>• Membedakan prokrastinasi dari malas dan istirahat sehat</li>
          <li>• Mengenali pemicu dan lingkaran lega sesaat</li>
          <li>• Membuat langkah 2 menit dan rencana jika–maka</li>
          <li>• Pulih setelah terlewat tanpa berhenti total</li>
        </ul>
      </div>

      <BigButton onClick={props.onStart}>
        <BookOpen size={22} aria-hidden /> {props.p.shortMode ? "MULAI MODE SINGKAT" : "MULAI DIAGNOSIS"}
      </BigButton>

      <h2 className="font-display mt-5 text-lg font-extrabold">Peta perjalananmu</h2>
      <ol className="mt-2 space-y-0">
        {concepts.map((c, i) => (
          <li key={c.id} className="relative flex gap-3 pb-4 last:pb-0">
            {i < concepts.length - 1 && (
              <span className="absolute left-[19px] top-11 h-[calc(100%-2.25rem)] w-1.5 rounded-full bg-[var(--border)]" aria-hidden />
            )}
            <span className="font-display z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0284c7] text-lg font-extrabold text-white">
              {i + 1}
            </span>
            <span className="min-w-0 pt-1">
              <span className="font-display block text-[17px] font-extrabold leading-tight">{c.title}</span>
              <span className="block text-sm font-semibold text-[var(--dim)]">{c.goal}</span>
            </span>
          </li>
        ))}
        <li className="relative flex gap-3">
          <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
            <Sparkles size={20} aria-hidden />
          </span>
          <span className="min-w-0 pt-1">
            <span className="font-display block text-[17px] font-extrabold leading-tight">
              Praktik hidup + ulangan besok
            </span>
            <span className="block text-sm font-semibold text-[var(--dim)]">
              Satu praktik kecil pilihanmu, lalu ulangan tertunda untuk bukti ingatan.
            </span>
          </span>
        </li>
      </ol>

      <button
        type="button"
        aria-pressed={props.p.shortMode}
        onClick={() => props.onToggleShort(!props.p.shortMode)}
        className={`btn-chunky font-display mt-4 flex w-full items-center justify-center gap-2 rounded-[24px] px-5 py-3.5 text-lg font-extrabold ${
          props.p.shortMode ? "bg-[var(--amber)] text-[#451a03]" : "bg-[var(--surface)]"
        }`}
        style={{ "--btn-edge": props.p.shortMode ? "#92400e" : "var(--border)" } as CSSProperties}
      >
        <Clock3 size={20} aria-hidden />
        {props.p.shortMode ? "Mode singkat aktif (±7 menit, 2 konsep inti)" : "Waktu sempit? Pakai mode singkat ±7 menit"}
      </button>

      <details className="mt-5 rounded-3xl bg-[var(--surface)] p-4">
        <summary className="font-display cursor-pointer text-base font-extrabold">
          Referensi modul ini
        </summary>
        <ul className="mt-2 space-y-2.5 text-sm font-semibold leading-relaxed text-[var(--dim)]">
          {REFERENCES.map((r) => (
            <li key={r.text}>
              {r.text}
              <span className="block text-xs font-extrabold">{r.status}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-[var(--dim)]">
          Modul ini pendidikan umum, bukan diagnosis atau terapi. Bila penundaan dan kecemasan
          sangat mengganggu hidupmu, pertimbangkan bicara dengan psikolog atau tenaga kesehatan.
        </p>
      </details>
    </div>
  );
}

function Diagnosis(props: { onDone: (a: string[]) => void; onSkip: () => void }) {
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const complete = answers.every(Boolean);
  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold">Diagnosis awal</h1>
      <p className="mt-1 font-semibold text-[var(--dim)]">
        Tiga pertanyaan singkat supaya Saka tahu cara mengajarimu. Tiap pertanyaan pilih 1 jawaban yang paling mirip kondisimu. Tidak ada nilai, tidak ada hukuman.
      </p>
      {DIAGNOSIS.map((d, qi) => (
        <fieldset key={d.q} className="mt-4 rounded-3xl bg-[var(--surface)] p-4">
          <legend className="font-display px-1 text-[17px] font-extrabold leading-snug">
            {qi + 1}. {d.q}
          </legend>
          <div className="mt-2 space-y-2">
            {d.options.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={answers[qi] === opt}
                onClick={() =>
                  setAnswers((prev) => prev.map((a, i) => (i === qi ? opt : a)))
                }
                className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold leading-snug ${
                  answers[qi] === opt
                    ? "border-[#0284c7] bg-[#e0f2fe] text-slate-900"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <BigButton disabled={!complete} onClick={() => props.onDone(answers)}>
        LANJUT KE KONSEP 1 <ArrowRight size={22} aria-hidden />
      </BigButton>
      <SkipButton label="Lewati diagnosis" onClick={props.onSkip} />
    </div>
  );
}

function QuizBlock(props: {
  quiz: Quiz;
  onResult: (status: ConceptStatus, hints: number) => void;
  allowSkip: boolean;
  onSkip?: () => void;
  analogy?: string;
  variant?: Quiz;
}) {
  const [phase, setPhase] = useState<"main" | "variant">("main");
  const rawQuiz = phase === "main" ? props.quiz : (props.variant ?? props.quiz);
  // Posisi jawaban benar diacak deterministik per soal agar tidak selalu
  // di posisi yang sama; stabil selama soal ini dikerjakan.
  const shuffled = useMemo(
    () => shuffledOptions(rawQuiz.options, rawQuiz.answer, `modul-${phase}-${rawQuiz.q}`),
    [rawQuiz, phase],
  );
  const quiz = { ...rawQuiz, options: shuffled.options, answer: shuffled.answer };
  const [selected, setSelected] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<"" | "wrong" | "correct" | "revealed">("");
  const [showAnalogy, setShowAnalogy] = useState(false);

  const check = () => {
    if (selected === null) return;
    if (selected === quiz.answer) {
      setFeedback("correct");
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (phase === "main" && nextWrong >= 2 && hints >= quiz.hints.length) {
        setFeedback("revealed");
      } else if (phase === "variant" && nextWrong >= 1) {
        setFeedback("revealed");
      } else {
        setFeedback("wrong");
      }
    }
  };

  const finishCorrect = () => {
    if (phase === "variant") props.onResult("dibantu", hints);
    else props.onResult(hints > 0 || wrongCount > 0 ? "dibantu" : "mandiri", hints);
  };

  return (
    <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4">
      <h3 className="font-display flex items-center gap-2 text-lg font-extrabold">
        <Lightbulb size={20} className="text-[var(--amber)]" aria-hidden />
        {phase === "main" ? "Cek cepat" : "Coba cara lain: soal yang lebih ringan"}
      </h3>
      {showAnalogy && props.analogy && (
        <p className="mt-2 rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 font-semibold leading-relaxed">
          {props.analogy}
        </p>
      )}
      <p className="mt-2 text-xs font-extrabold uppercase tracking-wide text-[var(--accent)]">Pilih 1 jawaban yang paling tepat</p>
      <p className="mt-1 text-[17px] font-bold leading-relaxed">{quiz.q}</p>
      <div className="mt-3 space-y-2" role="radiogroup" aria-label="Pilihan jawaban">
        {quiz.options.map((opt, i) => {
          const isAnswer = feedback !== "" && feedback !== "wrong" && i === quiz.answer;
          const isWrongPick = feedback === "wrong" && i === selected;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={selected === i}
              disabled={feedback === "correct" || feedback === "revealed"}
              onClick={() => {
                setSelected(i);
                if (feedback === "wrong") setFeedback("");
              }}
              className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold leading-snug ${
                isAnswer
                  ? "border-[#16a34a] bg-green-100 text-green-950"
                  : isWrongPick
                    ? "border-red-400 bg-red-50 text-red-950"
                    : selected === i
                      ? "border-[#0284c7] bg-[#e0f2fe] text-slate-900"
                      : "border-[var(--border)]"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {hints > 0 && (
        <ul className="mt-3 space-y-1.5">
          {quiz.hints.slice(0, hints).map((h, i) => (
            <li key={h} className="rounded-2xl bg-amber-50 px-3.5 py-2 text-sm font-bold text-amber-950">
              Petunjuk {i + 1}: {h}
            </li>
          ))}
        </ul>
      )}

      {feedback === "wrong" && (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-2xl bg-red-50 px-3.5 py-2.5 font-bold text-red-950">
          <X size={19} className="mt-0.5 shrink-0" aria-hidden />
          Belum tepat — tidak apa-apa, itu bagian dari belajar. Ambil petunjuk atau coba lagi.
        </p>
      )}
      {feedback === "correct" && (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-2xl bg-green-100 px-3.5 py-2.5 font-bold text-green-950">
          <Check size={19} className="mt-0.5 shrink-0" aria-hidden />
          Benar{hints > 0 || wrongCount > 0 ? " dengan bantuan" : " tanpa bantuan"}! {quiz.why}
        </p>
      )}
      {feedback === "revealed" && (
        <p role="status" className="mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 font-bold leading-relaxed">
          Jawabannya: {quiz.options[quiz.answer]}. {quiz.why}
          {phase === "main" && props.variant
            ? " Kita ganti cara: baca analogi lain, lalu coba soal yang lebih ringan."
            : " Konsep ini kami catat untuk diulang — bukan hukuman, cuma peta jalan."}
        </p>
      )}

      {feedback === "correct" ? (
        <BigButton color="#16a34a" edge="#14532d" onClick={finishCorrect}>
          LANJUT <ArrowRight size={22} aria-hidden />
        </BigButton>
      ) : feedback === "revealed" ? (
        phase === "main" && props.variant ? (
          <BigButton
            onClick={() => {
              setPhase("variant");
              setShowAnalogy(true);
              setSelected(null);
              setHints(0);
              setWrongCount(0);
              setFeedback("");
            }}
          >
            COBA CARA LAIN <ArrowRight size={22} aria-hidden />
          </BigButton>
        ) : (
          <BigButton onClick={() => props.onResult("belum", hints)}>
            LANJUT, CATAT UNTUK DIULANG <ArrowRight size={22} aria-hidden />
          </BigButton>
        )
      ) : (
        <>
          <BigButton disabled={selected === null} onClick={check}>
            PERIKSA JAWABAN
          </BigButton>
          {hints < quiz.hints.length && (
            <button
              type="button"
              onClick={() => setHints((h) => h + 1)}
              className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 px-3 font-extrabold text-[#b45309]"
            >
              <Lightbulb size={17} aria-hidden /> Minta petunjuk ({hints + 1} dari {quiz.hints.length})
            </button>
          )}
        </>
      )}
      {props.allowSkip && feedback !== "correct" && props.onSkip && (
        <SkipButton label="Lewati cek ini" onClick={props.onSkip} />
      )}
    </div>
  );
}

function ConceptStep(props: {
  concept: Concept;
  onDone: (status: ConceptStatus, hints: number) => void;
}) {
  const c = props.concept;
  return (
    <div>
      <h1 className="font-display mt-4 text-[26px] font-extrabold leading-tight">{c.title}</h1>
      <p className="mt-1 font-semibold text-[var(--dim)]">Tujuan: {c.goal}</p>
      <p className="mt-3 rounded-3xl bg-[#0284c7] px-4 py-3.5 text-[17px] font-bold leading-relaxed text-white">
        {c.definition}
      </p>
      <div className="mt-3">
        <ReadAloud
          teacher="Saka"
          color="#0284c7"
          edge="#0c4a6e"
          segments={[
            { heading: "Tujuan konsep ini", text: c.goal },
            { heading: "Definisi", text: c.definition },
            ...c.teach.map((para, i) => ({ heading: `Penjelasan, bagian ${i + 1}`, text: para })),
            { heading: "Contoh nyata", text: c.example },
            { heading: "Analogi", text: c.analogy },
            { heading: "Yang sering keliru", text: c.misconception },
          ]}
        />
      </div>
      <div className="mt-3 space-y-3 rounded-3xl bg-[var(--surface)] p-4">
        {c.teach.map((para) => (
          <p key={para.slice(0, 24)} className="font-semibold leading-relaxed">
            {para}
          </p>
        ))}
        <p className="rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 font-semibold leading-relaxed">
          <span className="font-display font-extrabold">Contoh nyata. </span>
          {c.example}
        </p>
        <p className="rounded-2xl bg-amber-50 px-3.5 py-2.5 font-semibold leading-relaxed text-amber-950">
          {c.misconception}
        </p>
      </div>
      <QuizBlock
        quiz={c.quiz}
        variant={c.variant}
        analogy={c.analogy}
        allowSkip
        onSkip={() => props.onDone("skip", 0)}
        onResult={props.onDone}
      />
    </div>
  );
}

function Explain(props: {
  initial: string;
  onDone: (
    text: string,
    cls: Progress["explainClass"],
    feedback: string,
    mode: Progress["explainMode"],
  ) => void;
  onSkip: () => void;
}) {
  const [text, setText] = useState(props.initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    cls: Progress["explainClass"];
    feedback: string;
    mode: Progress["explainMode"];
  } | null>(null);
  const [error, setError] = useState("");
  const [localNotice, setLocalNotice] = useState("");

  const check = async () => {
    const trimmed = text.trim();
    if (trimmed.length < 15) {
      setError("Tulis dulu penjelasanmu, minimal satu kalimat lengkap ya.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const ai = await Promise.race([
        api.evaluateExplanation({ text: trimmed }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("timeout")), 15000),
        ),
      ]);
      if (ai.source !== "ai" || !ai.feedback) throw new Error(ai.notice || "ai_unavailable");
      setResult({ cls: ai.classification, feedback: ai.feedback, mode: "ai" });
    } catch (e) {
      const notice = e instanceof Error && e.message !== "timeout" && e.message !== "ai_unavailable" ? e.message : "";
      if (notice) setLocalNotice(notice);
      const local = localRubric(trimmed);
      setResult({ cls: local.classification, feedback: local.feedback, mode: "lokal" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold leading-tight">
        Jelaskan dengan bahasamu
      </h1>
      <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
        Menurutmu, kenapa menunda itu bukan sekadar malas? Tulis 2–3 kalimat seperti menjelaskan
        ke teman.
      </p>
      <label htmlFor="explain-input" className="mt-3 block font-extrabold">
        Penjelasanmu
      </label>
      <textarea
        id="explain-input"
        value={text}
        maxLength={2000}
        rows={4}
        onChange={(e) => setText(e.target.value)}
        placeholder="Contoh: Menunda itu bukan malas karena…"
        className="mt-1.5 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[16px] font-semibold leading-relaxed outline-none focus:border-[#0284c7]"
      />
      {error && (
        <p role="alert" className="mt-1.5 font-bold text-red-600">
          {error}
        </p>
      )}
      {!result && (
        <BigButton disabled={busy} onClick={check}>
          {busy ? "SAKA MEMBACA…" : "PERIKSA PENJELASANKU"}
        </BigButton>
      )}
      {result && (
        <div className="mt-4 rounded-3xl bg-[var(--surface)] p-4" role="status">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
            {result.mode === "ai"
              ? "Dinilai Guru AI (Saka)"
              : localNotice
                ? `Mode lokal — ${localNotice}`
                : "Mode lokal — AI tidak terjangkau, dinilai rubrik di perangkat"}
          </p>
          <p className="font-display mt-1 text-lg font-extrabold leading-snug">
            {CLASS_LABEL[result.cls]}
          </p>
          <p className="mt-1.5 font-semibold leading-relaxed">{result.feedback}</p>
          <BigButton
            color="#16a34a"
            edge="#14532d"
            onClick={() => props.onDone(text.trim(), result.cls, result.feedback, result.mode)}
          >
            LANJUT KE LATIHAN <ArrowRight size={22} aria-hidden />
          </BigButton>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 px-3 font-extrabold text-[#0284c7]"
          >
            <RotateCcw size={16} aria-hidden /> Perbaiki penjelasanku dulu
          </button>
        </div>
      )}
      <SkipButton label="Lewati menjelaskan kembali" onClick={props.onSkip} />
    </div>
  );
}

function Apply(props: {
  onDone: (
    results: Progress["applyResults"],
    skipped: boolean,
  ) => void;
}) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Progress["applyResults"]>({});
  const [awaitingGuessCheck, setAwaitingGuessCheck] = useState<{
    status: ConceptStatus;
    hints: number;
  } | null>(null);
  const item = APPLY[index] ?? (APPLY[0] as (typeof APPLY)[number]);

  const advance = (next: Progress["applyResults"]) => {
    if (index + 1 < APPLY.length) {
      setResults(next);
      setIndex(index + 1);
      setAwaitingGuessCheck(null);
    } else {
      props.onDone(next, false);
    }
  };

  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold">Latihan terapan {index + 1} dari {APPLY.length}</h1>
      <QuizBlock
        key={item.id}
        quiz={item}
        allowSkip={false}
        onResult={(status, hints) => {
          if (status === "mandiri") {
            setAwaitingGuessCheck({ status, hints });
          } else {
            advance({ ...results, [item.id]: { status, hints } });
          }
        }}
      />
      {awaitingGuessCheck && (
        <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4" role="status">
          <p className="font-display text-lg font-extrabold">Jujur ya: tadi yakin atau menebak?</p>
          <p className="mt-1 font-semibold text-[var(--dim)]">
            Menebak itu bukan dosa — tapi kami tidak akan mencatatnya sebagai bukti paham.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                advance({ ...results, [item.id]: { status: "mandiri", hints: awaitingGuessCheck.hints } })
              }
              className="btn-chunky font-display rounded-2xl bg-[#16a34a] px-3 py-3.5 font-extrabold text-white"
              style={{ "--btn-edge": "#14532d" } as CSSProperties}
            >
              Yakin, aku paham
            </button>
            <button
              type="button"
              onClick={() =>
                advance({
                  ...results,
                  [item.id]: { status: "mungkin-menebak", hints: awaitingGuessCheck.hints },
                })
              }
              className="btn-chunky font-display rounded-2xl bg-[var(--amber)] px-3 py-3.5 font-extrabold text-[#451a03]"
              style={{ "--btn-edge": "#92400e" } as CSSProperties}
            >
              Tadi menebak
            </button>
          </div>
        </div>
      )}
      <SkipButton label="Lewati latihan terapan" onClick={() => props.onDone(results, true)} />
    </div>
  );
}

function Practice(props: {
  onDone: (practice: NonNullable<Progress["practice"]>) => void;
  onSkip: () => void;
}) {
  const [choice, setChoice] = useState(0);
  const [trigger, setTrigger] = useState((PRACTICES[0] as (typeof PRACTICES)[number]).trigger);
  const [action, setAction] = useState((PRACTICES[0] as (typeof PRACTICES)[number]).action);
  const [error, setError] = useState("");
  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold leading-tight">Praktik hidup kecilmu</h1>
      <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
        Pilih satu, lalu sesuaikan dengan hidupmu. Kecil saja — yang penting benar-benar jalan.
      </p>
      <div className="mt-3 space-y-2">
        {PRACTICES.map((pr, i) => (
          <button
            key={pr.choice}
            type="button"
            aria-pressed={choice === i}
            onClick={() => {
              setChoice(i);
              setTrigger(pr.trigger);
              setAction(pr.action);
            }}
            className={`w-full rounded-3xl border-2 px-4 py-3 text-left ${
              choice === i
                ? "border-[#16a34a] bg-green-50 text-green-950"
                : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <span className="font-display block text-[17px] font-extrabold">{pr.choice}</span>
            <span className="block font-semibold text-[var(--dim)]">
              {pr.trigger}, {pr.action}.
            </span>
          </button>
        ))}
      </div>
      <label htmlFor="practice-trigger" className="mt-4 block font-extrabold">
        Jika / setelah… (pemicunya)
      </label>
      <input
        id="practice-trigger"
        value={trigger}
        maxLength={200}
        onChange={(e) => setTrigger(e.target.value)}
        className="mt-1.5 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[16px] font-semibold outline-none focus:border-[#16a34a]"
      />
      <label htmlFor="practice-action" className="mt-3 block font-extrabold">
        Maka aku akan… (langkah kecilnya)
      </label>
      <input
        id="practice-action"
        value={action}
        maxLength={300}
        onChange={(e) => setAction(e.target.value)}
        className="mt-1.5 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[16px] font-semibold outline-none focus:border-[#16a34a]"
      />
      {error && (
        <p role="alert" className="mt-1.5 font-bold text-red-600">
          {error}
        </p>
      )}
      <p className="mt-3 rounded-3xl bg-[var(--surface-2)] px-4 py-3 font-bold leading-relaxed">
        Rencanamu: “{trigger.trim() || "…"}, {action.trim() || "…"}.”
      </p>
      <BigButton
        color="#16a34a"
        edge="#14532d"
        onClick={() => {
          if (!trigger.trim() || !action.trim()) {
            setError("Isi pemicu dan langkah kecilnya dulu ya, supaya rencanamu jelas.");
            return;
          }
          props.onDone({
            choice: (PRACTICES[choice] as (typeof PRACTICES)[number]).choice,
            trigger: trigger.trim(),
            action: action.trim(),
          });
        }}
      >
        SIMPAN RENCANA PRAKTIKKU
      </BigButton>
      <SkipButton label="Lewati praktik" onClick={props.onSkip} />
    </div>
  );
}

function Summary(props: {
  p: Progress;
  concepts: Concept[];
  onPracticeDone: () => void;
  onFinish: () => void;
  goTab: (t: "beranda" | "hari" | "jalur" | "bukti") => void;
}) {
  const { p } = props;
  const strengths = props.concepts.filter((c) => {
    const r = p.conceptResults[c.id];
    return r && (r.status === "mandiri" || r.status === "dibantu");
  });
  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold">Rangkuman jujur sesi ini</h1>
      <div className="mt-3 rounded-3xl bg-[#0284c7] p-4 text-white">
        <p className="text-xs font-extrabold uppercase tracking-wide text-white/80">Tahap buktimu</p>
        <p className="font-display text-2xl font-extrabold leading-tight">
          {EVIDENCE_NAMES[p.evidence]}
        </p>
        <p className="mt-1 font-semibold text-white/90">
          Bukan XP, bukan bintang — ini berdasarkan jawaban dan penjelasanmu sendiri.
        </p>
      </div>
      <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4">
        <h2 className="font-display text-lg font-extrabold">Yang sudah bisa</h2>
        {strengths.length === 0 && p.explainClass !== "bukti-sementara" ? (
          <p className="mt-1 font-semibold text-[var(--dim)]">
            Belum ada bukti kuat sesi ini — tidak apa-apa. Ulangan dan praktik akan membangunnya.
          </p>
        ) : (
          <ul className="mt-1.5 space-y-1.5 font-semibold">
            {strengths.map((c) => (
              <li key={c.id} className="flex gap-2">
                <Check size={19} className="mt-0.5 shrink-0 text-[#16a34a]" aria-hidden />
                {c.title}
                {p.conceptResults[c.id]?.status === "dibantu" ? " (dengan bantuan)" : " (mandiri)"}
              </li>
            ))}
            {p.explainClass === "bukti-sementara" && (
              <li className="flex gap-2">
                <Check size={19} className="mt-0.5 shrink-0 text-[#16a34a]" aria-hidden />
                Menjelaskan kembali dengan bahasa sendiri
              </li>
            )}
          </ul>
        )}
        <h2 className="font-display mt-4 text-lg font-extrabold">Yang masih perlu diulang</h2>
        {p.weak.length === 0 ? (
          <p className="mt-1 font-semibold text-[var(--dim)]">
            Tidak ada yang tercatat lemah sesi ini. Ulangan besok tetap penting untuk bukti ingatan.
          </p>
        ) : (
          <ul className="mt-1.5 space-y-1.5 font-semibold">
            {p.weak.map((w) => (
              <li key={w}>• {w}</li>
            ))}
          </ul>
        )}
        {p.skipped.length > 0 && (
          <p className="mt-3 font-semibold text-[var(--dim)]">
            Dilewati (tanpa bukti): {p.skipped.join(", ")}.
          </p>
        )}
      </div>
      {p.practice && (
        <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4">
          <h2 className="font-display text-lg font-extrabold">Praktik hidupmu</h2>
          <p className="mt-1 font-semibold leading-relaxed">
            “{p.practice.trigger}, {p.practice.action}.”
          </p>
          {p.practiceDone ? (
            <p className="mt-2 flex items-center gap-1.5 font-extrabold text-[#16a34a]">
              <Check size={18} aria-hidden /> Sudah kamu praktikkan — bukti praktik nyata tercatat.
            </p>
          ) : (
            <button
              type="button"
              onClick={props.onPracticeDone}
              className="btn-chunky font-display mt-3 w-full rounded-2xl bg-[#16a34a] px-4 py-3 font-extrabold text-white"
              style={{ "--btn-edge": "#14532d" } as CSSProperties}
            >
              SUDAH KUPRAKTIKKAN
            </button>
          )}
        </div>
      )}
      <p className="mt-3 rounded-3xl bg-[var(--surface-2)] px-4 py-3 font-bold leading-relaxed">
        Langkah berikutnya: jalankan praktik kecilmu, lalu ulangan tertunda pada {p.reviewDue}{" "}
        (besok). {p.weak.length > 0
          ? `Ulangan akan menekankan: ${p.weak[0]}.`
          : "Kalau ulangan lulus, tahap buktimu naik ke “ingat setelah jeda”."}{" "}
        Modul berikutnya belum tersedia — kami tidak mengarangnya; sambil menunggu, jalur
        Jalur lain bisa dilihat di tab Jalur.
      </p>
      <BigButton color="#16a34a" edge="#14532d" onClick={props.onFinish}>
        SELESAI, SIMPAN KEMAJUANKU
      </BigButton>
      <button
        type="button"
        onClick={() => props.goTab("bukti")}
        className="mx-auto mt-2 flex min-h-11 items-center px-3 font-extrabold text-[#0284c7]"
      >
        Lihat dashboard bukti
      </button>
    </div>
  );
}

function Review(props: { onDone: (score: number) => void; onSkip: () => void }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const item = REVIEW[index] ?? (REVIEW[0] as Quiz);
  const correct = selected === item.answer;
  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold">
        Ulangan tertunda {index + 1} dari {REVIEW.length}
      </h1>
      <p className="mt-1 font-semibold text-[var(--dim)]">
        Tanpa petunjuk — ini menguji ingatan setelah jeda, bukan kecepatan.
      </p>
      <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent)]">Pilih 1 jawaban yang paling tepat</p>
        <p className="mt-1 text-[17px] font-bold leading-relaxed">{item.q}</p>
        <div className="mt-3 space-y-2" role="radiogroup" aria-label="Pilihan jawaban ulangan">
          {item.options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={selected === i}
              disabled={checked}
              onClick={() => setSelected(i)}
              className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold leading-snug ${
                checked && i === item.answer
                  ? "border-[#16a34a] bg-green-100 text-green-950"
                  : checked && i === selected
                    ? "border-red-400 bg-red-50 text-red-950"
                    : selected === i
                      ? "border-[#0284c7] bg-[#e0f2fe] text-slate-900"
                      : "border-[var(--border)]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {checked && (
          <p role="status" className="mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 font-bold leading-relaxed">
            {correct ? "Benar. " : "Belum tepat. "}
            {item.why}
          </p>
        )}
        {!checked ? (
          <BigButton disabled={selected === null} onClick={() => setChecked(true)}>
            PERIKSA
          </BigButton>
        ) : (
          <BigButton
            color="#16a34a"
            edge="#14532d"
            onClick={() => {
              const nextScore = score + (correct ? 1 : 0);
              if (index + 1 < REVIEW.length) {
                setScore(nextScore);
                setIndex(index + 1);
                setSelected(null);
                setChecked(false);
              } else {
                props.onDone(nextScore);
              }
            }}
          >
            {index + 1 < REVIEW.length ? "SOAL BERIKUTNYA" : "LIHAT HASIL ULANGAN"}
          </BigButton>
        )}
      </div>
      <SkipButton label="Lewati ulangan" onClick={props.onSkip} />
    </div>
  );
}

function Done(props: {
  p: Progress;
  today: string;
  onReview: () => void;
  onRestart: () => void;
  onPracticeDone: () => void;
  goTab: (t: "beranda" | "hari" | "jalur" | "bukti") => void;
}) {
  const { p } = props;
  const reviewDueNow = p.reviewDue !== "" && p.reviewDue <= props.today && !p.reviewDone;
  return (
    <div>
      <h1 className="font-display mt-4 text-2xl font-extrabold leading-tight">
        Modul 1: Menang Melawan Penundaan
      </h1>
      <div className="mt-3 rounded-3xl bg-[#0284c7] p-4 text-white">
        <p className="text-xs font-extrabold uppercase tracking-wide text-white/80">Tahap buktimu</p>
        <p className="font-display text-2xl font-extrabold leading-tight">{EVIDENCE_NAMES[p.evidence]}</p>
        <p className="mt-1 font-semibold text-white/90">
          {p.reviewDone
            ? `Ulangan tertunda lulus (${p.reviewScore} dari ${REVIEW.length}).`
            : p.reviewDue
              ? `Ulangan tertunda dijadwalkan ${p.reviewDue}.`
              : "Ulangan belum dijadwalkan."}
        </p>
      </div>
      {p.weak.length > 0 && (
        <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-3 font-semibold leading-relaxed">
          Masih perlu diulang: {p.weak.join(", ")}.
        </p>
      )}
      {p.practice && !p.practiceDone && (
        <div className="mt-3 rounded-3xl bg-[var(--surface)] p-4">
          <p className="font-semibold leading-relaxed">
            Praktikmu: “{p.practice.trigger}, {p.practice.action}.”
          </p>
          <button
            type="button"
            onClick={props.onPracticeDone}
            className="btn-chunky font-display mt-3 w-full rounded-2xl bg-[#16a34a] px-4 py-3 font-extrabold text-white"
            style={{ "--btn-edge": "#14532d" } as CSSProperties}
          >
            SUDAH KUPRAKTIKKAN
          </button>
        </div>
      )}
      {reviewDueNow ? (
        <BigButton color="#16a34a" edge="#14532d" onClick={props.onReview}>
          MULAI ULANGAN TERTUNDA
        </BigButton>
      ) : (
        <BigButton onClick={() => props.goTab("jalur")}>
          LIHAT PETA JALUR <ArrowRight size={22} aria-hidden />
        </BigButton>
      )}
      <button
        type="button"
        onClick={() => props.goTab("bukti")}
        className="mx-auto mt-2 flex min-h-11 items-center px-3 font-extrabold text-[#0284c7]"
      >
        Lihat dashboard bukti
      </button>
      <button
        type="button"
        onClick={props.onRestart}
        className="mx-auto flex min-h-11 items-center gap-1.5 px-3 font-extrabold text-[var(--dim)]"
      >
        <RotateCcw size={16} aria-hidden /> Ulangi modul dari awal (kemajuan modul ini direset)
      </button>
    </div>
  );
}
