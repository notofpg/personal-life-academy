// Bukti berjenjang, jadwal ulangan berjeda, dan langkah hari ini yang
// benar-benar berubah menurut kondisi + profil. Murni fungsi deterministik
// agar bisa diuji: dua kondisi berbeda harus menghasilkan langkah berbeda,
// tunda ulangan harus menghasilkan tanggal baru yang jelas (bukan hilang),
// dan skip/tunda/gagal tidak pernah menaikkan bukti.

import type { Lesson } from "./curriculum";
import {
  OBSTACLE_LABEL,
  SUPPORT_LABEL,
  TRIGGER_LABEL,
  obstacleList,
  supportList,
  triggerList,
  type Plan,
  type Profile,
} from "./plan";
import { sessionPlan, type SessionMode } from "./session";

export type Level = "belum" | "dibantu" | "mandiri" | "ingat" | "menerapkan";

export const LEVEL_LABEL: Record<Level, string> = {
  belum: "Belum paham",
  dibantu: "Paham dengan bantuan",
  mandiri: "Paham mandiri",
  ingat: "Ingat setelah jeda",
  menerapkan: "Bisa menerapkan",
};

export const LEVEL_ORDER: Level[] = ["belum", "dibantu", "mandiri", "ingat", "menerapkan"];

export interface ProgLike {
  status: string;
  check: string;
  check2?: string;
  explainClass: string;
  practice: string;
  reviewDue: string;
  reviewDone: boolean;
  level?: Level;
  reviewStage?: number;
  appliedReport?: string;
  guessFlag?: boolean;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function prettyDateId(date: string): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** Jeda ulangan berjeda: besok, lalu 3 hari, 7 hari, 14 hari, 30 hari. */
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30];

export function nextReviewDate(today: string, stage: number): string {
  const days = REVIEW_INTERVALS[Math.min(Math.max(stage, 0), REVIEW_INTERVALS.length - 1)] as number;
  return addDays(today, days);
}

/**
 * Tingkat bukti dari data sesi (termasuk data lama tanpa field level).
 * Skip/tunda tidak memberi bukti; "ingat" hanya dari ulangan tertunda yang
 * lulus; "menerapkan" hanya bila praktik nyata terbukti jalan setelah jeda.
 */
export function deriveLevel(p: ProgLike | undefined): Level | null {
  if (!p) return null;
  if (p.level) return p.level;
  if (p.status === "dilewati") return "belum";
  const explainGood = p.explainClass === "bukti-sementara";
  const explainPartial = p.explainClass === "paham-tapi-kurang-tepat";
  const checkGood = p.check === "mandiri";
  const checkHelped = p.check === "dibantu";
  if (p.reviewDone && explainGood) return p.practice === "selesai" ? "menerapkan" : "ingat";
  if (explainGood && (checkGood || p.check === "")) return "mandiri";
  if (explainGood || explainPartial || checkGood || checkHelped) return "dibantu";
  return "belum";
}

export interface SessionEvidence {
  check: string;
  check2: string;
  explainClass: string;
  practice: string;
  guessFlag: boolean;
}

/** Tingkat bukti setelah satu sesi belajar (belum termasuk ulangan). */
export function levelAfterSession(e: SessionEvidence): Level {
  const checks = [e.check, e.check2].filter((c) => c && c !== "skip");
  const anyWrong = checks.includes("belum");
  const anyHelped = checks.includes("dibantu");
  const allIndependent = checks.length > 0 && checks.every((c) => c === "mandiri");
  if (e.explainClass === "bukti-sementara" && allIndependent && !e.guessFlag) return "mandiri";
  if (
    e.explainClass === "bukti-sementara" ||
    e.explainClass === "paham-tapi-kurang-tepat" ||
    checks.some((c) => c === "mandiri" || c === "dibantu")
  ) {
    // Benar tapi mungkin menebak / dibantu petunjuk / sebagian salah = dibantu.
    if (anyWrong && e.explainClass !== "bukti-sementara") return "dibantu";
    return "dibantu";
  }
  void anyHelped;
  return "belum";
}

export interface ReviewOutcome {
  level: Level;
  status: "bukti-sementara" | "perlu-diulang";
  nextDue: string;
  nextStage: number;
  message: string;
}

/**
 * Hasil ulangan tertunda. Ulangan tidak pernah "selesai selamanya":
 * selalu ada tanggal berikutnya sampai tahap terakhir, dan gagal berarti
 * dijadwalkan ulang besok dengan status perlu diulang.
 */
export function reviewOutcome(args: {
  today: string;
  stage: number;
  mcCorrect: boolean;
  mcHints: number;
  explainClass: string;
  applied: string; // terjadi | sebagian | belum | dilewati
  practiceDoneBefore: boolean;
}): ReviewOutcome {
  const { today, stage } = args;
  const explainGood = args.explainClass === "bukti-sementara";
  const explainPartial = args.explainClass === "paham-tapi-kurang-tepat";
  const appliedReal = args.applied === "terjadi" || (args.applied === "sebagian" && args.practiceDoneBefore);

  if (!args.mcCorrect && !explainGood && !explainPartial) {
    return {
      level: "belum",
      status: "perlu-diulang",
      nextDue: addDays(today, 1),
      nextStage: 0,
      message: "Ulangan belum lulus — pelajaran ditandai perlu diulang dan ulangan berikutnya besok. Itu data, bukan hukuman.",
    };
  }
  if (explainGood && args.mcCorrect && args.mcHints === 0) {
    const nextStage = Math.min(stage + 1, REVIEW_INTERVALS.length - 1);
    return {
      level: appliedReal ? "menerapkan" : "ingat",
      status: "bukti-sementara",
      nextDue: nextReviewDate(today, nextStage),
      nextStage,
      message: appliedReal
        ? "Kamu ingat setelah jeda dan rencanamu benar-benar terjadi — itu bukti bisa menerapkan."
        : "Kamu ingat setelah jeda tanpa bantuan — bukti ingatan yang sebenarnya.",
    };
  }
  // Lulus sebagian: tetap dijadwalkan ulang, tingkat tidak naik ke ingat.
  return {
    level: "dibantu",
    status: "bukti-sementara",
    nextDue: addDays(today, 3),
    nextStage: Math.max(stage, 1),
    message: "Sebagian ingat, sebagian masih perlu dikuatkan. Ulangan berikutnya 3 hari lagi.",
  };
}

/** Tunda ulangan: tanggal baru yang jelas, bukti tidak berubah, tidak hilang. */
export function postponeReview(today: string, days: 1 | 3): { reviewDue: string; label: string } {
  const reviewDue = addDays(today, days);
  return { reviewDue, label: prettyDateId(reviewDue) };
}

// ---------- Antrean ulangan ----------
// Pelajaran yang dilewati TETAP masuk antrean: sesi yang dilewati memang
// dijanjikan diulang besok dari versi terkecil, jadi status "dilewati"
// tidak boleh menyaring pelajaran keluar dari jadwal. Yang menentukan
// hanya tanggalnya dan apakah jadwal itu sudah pernah dikerjakan
// (lastReviewDate mencapai reviewDue = jadwal itu sudah terpakai,
// tidak dimunculkan lagi sebagai duplikat).
export interface ReviewQueueProg {
  status: string;
  reviewDue: string;
  lastReviewDate?: string;
}

export function isReviewDue(p: ReviewQueueProg | undefined, today: string): boolean {
  if (!p) return false;
  // Data lama yang dilewati tanpa tanggal (sebelum jadwal tersimpan)
  // dipulihkan ke antrean hari ini, bukan hilang diam-diam.
  if (!p.reviewDue) return p.status === "dilewati";
  return p.reviewDue <= today && (p.lastReviewDate ?? "") < p.reviewDue;
}

export function isReviewUpcoming(p: ReviewQueueProg | undefined, today: string): boolean {
  if (!p || !p.reviewDue) return false;
  return p.reviewDue > today && (p.lastReviewDate ?? "") < p.reviewDue;
}

/**
 * Antrean ulangan dari daftar pelajaran + progres tersimpan.
 * Satu pelajaran muncul paling banyak sekali (id dideduplikasi),
 * yang belum jatuh tempo hanya ada di `upcoming`, bukan di `due`.
 */
export function reviewQueue<T extends { id: string }>(
  lessons: readonly T[],
  progress: Record<string, ReviewQueueProg | undefined>,
  today: string,
): { due: T[]; upcoming: { lesson: T; due: string }[] } {
  const seen = new Set<string>();
  const due: T[] = [];
  const upcoming: { lesson: T; due: string }[] = [];
  for (const lesson of lessons) {
    if (seen.has(lesson.id)) continue;
    seen.add(lesson.id);
    const p = progress[lesson.id];
    if (isReviewDue(p, today)) {
      due.push(lesson);
    } else if (isReviewUpcoming(p, today) && p) {
      upcoming.push({ lesson, due: p.reviewDue });
    }
  }
  upcoming.sort((a, b) => a.due.localeCompare(b.due));
  return { due, upcoming };
}

// ---------- Langkah hari ini yang personal ----------

export interface DayCondition {
  energy: string;
  mood: string;
  sleep: string;
  heavy: boolean;
}

export interface TodayStep {
  /** Batas atas janji waktu sesi (dari estimasi langkah nyata). */
  minutes: number;
  /** Label janji jujur, mis. "±4–5 menit". */
  estimateLabel: string;
  /** Alur sesi yang benar-benar akan dilewati. */
  mode: SessionMode;
  stepCount: number;
  flowLabel: string;
  sizeLabel: string;
  practiceText: string;
  /** Pemisahan jujur: janji waktu = sesi di aplikasi; praktik nyata di luar itu. */
  practiceNote: string;
  teacherNote: string;
  exampleNote: string;
  windowLabel: string;
  reasons: string[];
}

const OBSTACLE_ADAPT: Record<Profile["obstacle"], string> = {
  hp: "HP taruh di ruangan lain selama praktik ini.",
  lelah: "Lakukan versi duduk/rebahan yang paling ringan; berhenti bila badan menolak.",
  "bingung-mulai": "Langkah pertamanya sudah kutuliskan; kerjakan 2 menit pertamanya saja dulu.",
  penipuan: "Aturannya tetap: berhenti dulu, jangan transfer/kirim kode saat ditekan, periksa lewat jalur resmi.",
  malu: "Versi paling aman: sendiri dulu atau ke orang paling aman, tanpa penonton.",
  uang: "Versi tanpa biaya: tidak perlu membeli apa pun untuk praktik ini.",
  waktu: "Versi 2 menit yang menempel pada momen yang sudah pasti terjadi.",
  sendiri: "Setelahnya laporkan hambatanmu ke Saka di sesi ini; kamu tidak menjalani ini sendirian.",
  lainnya: "Kecilkan sampai terasa sanggup; kecil yang jalan mengalahkan besar yang ditunda.",
};

/**
 * Langkah hari ini diturunkan dari kondisi hari ini (energi, perasaan,
 * tidur semalam, hari berat) + profil (jam kerja, hambatan, kemampuan,
 * menit sanggup). Kondisi berbeda => ukuran, praktik, contoh, dan
 * rekomendasi guru yang berbeda.
 */
export function todayStep(args: {
  profile: Profile;
  plan: Plan;
  day: DayCondition;
  lesson: Lesson;
  hour: number;
}): TodayStep {
  const { profile, plan, day, lesson, hour } = args;
  const reasons: string[] = [];
  const energyLow = day.energy === "habis" || day.energy === "rendah";
  const sleepBad = day.sleep === "kurang";
  const moodHeavy = day.mood === "berat";
  const heavy = day.heavy || energyLow || sleepBad || moodHeavy;
  const veryHeavy = day.energy === "habis" || (sleepBad && moodHeavy) || (day.heavy && energyLow);

  // Alur sesi dipilih dari anggaran + kondisi; angka yang dijanjikan
  // adalah estimasi langkah yang benar-benar dilewati (session.ts),
  // bukan target profil yang ditempel ke alur yang sama untuk semua.
  const sesi = sessionPlan({
    budgetMinutes: plan.sessionMinutes,
    heavy,
    veryHeavy,
    komunikasi: lesson.path === "komunikasi",
  });
  const minutes = sesi.promiseMinutes;
  if (day.energy === "baik" && day.sleep === "nyenyak" && !day.heavy) {
    reasons.push("Energi baik dan tidur nyenyak: praktik versi penuh; video/tantangan opsional boleh ditambah setelah sesi inti, di luar janji waktunya.");
  }
  if (energyLow) reasons.push(`Energi ${day.energy}: sesi dipotong jadi alur ringkas ${sesi.steps.length} langkah (${sesi.estimateLabel}), praktik versi terkecil.`);
  if (sleepBad) reasons.push(`Tidur semalam kurang: sesi ringkas ${sesi.estimateLabel} dan target rebahan malam ini tetap ${plan.sleepTonight}, jangan digeser lebih larut.`);
  if (moodHeavy) reasons.push("Perasaan berat hari ini: sesi ringkas dari versi paling ringan dan orang/momen paling aman, tanpa target besar.");
  if (day.heavy) reasons.push(`Kamu menandai hari berat: langkah sesi benar-benar dikurangi jadi ${sesi.steps.length} langkah inti (${sesi.estimateLabel}), bukan dihukum. Materi lengkapnya tetap bisa dibuka kapan pun.`);
  if (!heavy && day.energy) reasons.push(`Kondisi cukup: sesi ${sesi.sizeLabel} ${sesi.steps.length} langkah (${sesi.estimateLabel}) sesuai waktu yang kamu sanggupi.`);
  if (!day.energy && !day.mood && !day.sleep && !day.heavy) {
    reasons.push("Kondisi hari ini belum dicek: langkah memakai ukuran rencanamu; cek kondisi di Hari Ini agar ukurannya menyesuaikan.");
  }

  // Sesi ringkas selalu praktik terkecil, termasuk bila ringkas karena
  // anggaran waktu pengguna memang 5 menit.
  const basePractice = sesi.mode === "ringkas" ? lesson.heavy : lesson.practice;
  // SEMUA hambatan terpilih menyesuaikan praktik (maksimal 3 penyesuaian
  // agar tetap terbaca), bukan hanya hambatan pertama.
  const obstacles = obstacleList(profile);
  const adaptLines = obstacles.slice(0, 3).map((o) => OBSTACLE_ADAPT[o]);
  const triggers = triggerList(profile);
  const supports = supportList(profile);
  const triggerLine =
    triggers.length > 0
      ? `Jaga momen kambuhmu: ${triggers.map((t) => TRIGGER_LABEL[t].toLowerCase()).join(" · ")} — rencana jika–makamu berlaku tepat di momen itu.`
      : "";
  const practiceText = [basePractice, ...adaptLines, triggerLine].filter(Boolean).join(" ");
  reasons.push(
    obstacles.length > 1
      ? `Hambatan-hambatanmu (${obstacles.map((o) => OBSTACLE_LABEL[o]).join(" · ")}) semuanya ikut menentukan cara praktiknya.`
      : `Hambatan utamamu (${OBSTACLE_LABEL[profile.obstacle]}) ikut menentukan cara praktiknya.`,
  );
  if (triggers.length > 0) {
    reasons.push(`Momen kambuhmu (${triggers.map((t) => TRIGGER_LABEL[t].toLowerCase()).join(" · ")}) dijaga di rencana praktik hari ini.`);
  }

  // Jendela waktu dari jam kerja + jam sekarang.
  let windowLabel = "Kapan pun hari ini, tempelkan pada momen yang sudah pasti terjadi.";
  if (profile.workStart) {
    const [wh = 0] = profile.workStart.split(":").map(Number);
    if (wh <= 7) {
      windowLabel = hour < wh ? `Sebelum kerja jam ${profile.workStart.replace(":", ".")}: sesi singkat pagi ini.` : "Setelah makan malam: kamu mulai kerja pagi, jadi sesi malam singkat lebih realistis.";
      reasons.push(`Kerja mulai ${profile.workStart.replace(":", ".")}: jendela sesi disesuaikan dengan jam kerjamu.`);
    } else if (wh >= 12) {
      windowLabel = "Pagi sebelum kerja: energimu biasanya lebih segar sebelum jam kerja siang.";
      reasons.push(`Kerja mulai ${profile.workStart.replace(":", ".")}: sesi pagi sebelum kerja lebih realistis.`);
    } else {
      windowLabel = hour >= 18 ? "Malam ini setelah makan: sesi singkat sebelum target rebahan." : "Setelah pulang dan makan: tempelkan sesi pada momen itu.";
      reasons.push(`Kerja mulai ${profile.workStart.replace(":", ".")}: sesi ditempelkan setelah makan, bukan di jam kerja.`);
    }
  }

  const exampleNote =
    profile.ability === "dari-nol"
      ? "Contoh dibaca pelan-pelan dari dasar; tidak ada yang dianggap sudah kamu kuasai."
      : profile.ability === "sudah-jalan"
        ? "Kamu sudah punya dasar: perhatikan studi kasusnya dan tantang dirimu di soal skenario tanpa petunjuk."
        : "Kamu sudah sedikit bisa: fokus pada bagian contoh yang belum pernah kamu coba sendiri.";
  reasons.push(`Kemampuan awalmu menentukan cara contoh dan soal diberikan.`);

  const supportNote =
    supports.length > 0
      ? ` Sesuai bantuan yang kamu sukai (${supports.map((x) => SUPPORT_LABEL[x].toLowerCase()).join(" · ")}), gurumu mengajar dengan cara itu.`
      : "";
  const teacherNote =
    (sesi.mode === "ringkas"
      ? `Hari ini intinya saja, ${sesi.estimateLabel}. Satu langkah ini dulu — fondasi lain menyusul.`
      : `Satu langkah dari fokusmu hari ini, ${sesi.estimateLabel}. Kerjakan ini dulu, yang lain menyusul.`) + supportNote;

  return {
    minutes,
    estimateLabel: sesi.estimateLabel,
    mode: sesi.mode,
    stepCount: sesi.steps.length,
    flowLabel: sesi.flowLabel,
    sizeLabel: sesi.sizeLabel,
    practiceText,
    practiceNote: `Janji ${sesi.estimateLabel} adalah waktu menyelesaikan langkah di aplikasi. Praktik nyatanya dilakukan di hidupmu di luar sesi — durasinya mengikuti praktiknya sendiri (mis. jalan atau jeda santai bisa lebih lama) dan tidak dihitung ke janji sesi.`,
    teacherNote,
    exampleNote,
    windowLabel,
    reasons,
  };
}

// ---------- Personalisasi isi pelajaran ----------

/**
 * Contoh yang memakai angka dan keadaan pengguna sendiri (jam rebahan,
 * bangun, kerja, hambatan, tujuan, kondisi hari ini), bukan tokoh contoh
 * generik. Profil/konteks berbeda menghasilkan contoh yang berbeda, dan
 * tiap pelajaran berbeda: praktik, pemicu jika–maka, kelemahan, dan
 * praktik sebelumnya pelajaran inilah yang dipakai — bukan teks yang sama
 * untuk semua pelajaran dalam satu jalur.
 */
export interface PriorLesson {
  status?: string;
  check?: string;
  check2?: string;
  practice?: string;
  obstacle?: string;
}

export function personalExample(args: {
  profile: Profile;
  plan: Plan;
  day: DayCondition;
  lesson: Lesson;
  ifThen?: { trigger: string; action: string } | null;
  prior?: PriorLesson | null;
}): string {
  const { profile, plan, day, lesson } = args;
  const name = profile.name ? `${profile.name}, ` : "";
  const obstacle = obstacleList(profile)
    .map((o) => OBSTACLE_LABEL[o].toLowerCase())
    .join(" dan ");
  const triggerText = triggerList(profile)
    .map((t) => TRIGGER_LABEL[t].toLowerCase())
    .join(" dan ");
  const work = profile.workStart ? `kerja mulai ${profile.workStart.replace(":", ".")}` : "jadwal harianmu";
  const condition =
    day.energy === "habis" || day.energy === "rendah"
      ? "energi hari ini rendah"
      : day.sleep === "kurang"
        ? "tidur semalam kurang"
        : day.energy === "baik"
          ? "energi hari ini baik"
          : "kondisi hari ini belum dicek";
  let base = "";
  switch (lesson.path) {
    case "tidur":
      base = `${name}dengan rebahan biasanya ${plan.sleepNow} dan bangun ${profile.wakeAt.replace(":", ".")} (tidur ±${plan.sleepHours} jam), target malam ini ${plan.sleepTonight} adalah geseran kecilmu — bukan jam tidur orang lain. Hambatanmu (${obstacle}) adalah yang paling mungkin menggagalkan target itu, jadi rencananya dibuat mengantisipasinya.`;
      break;
    case "kendali":
      base = `${name}hambatan utamamu adalah ${obstacle}. Untuk pelajaran ini, pemicunya dicari di sekitar ${work} dan jam rebahan ${plan.sleepNow} — dua momen ketika tekad biasanya paling tipis. Versi terkecilnya tetap jalan walau ${condition}.`;
      break;
    case "tubuh":
      base = `${name}dengan ${work} dan tidur ±${plan.sleepHours} jam, badanmu tidak butuh program berat — ia butuh yang teratur dan sanggup diulang. Karena ${condition}, ukuran hari ini disesuaikan, dan hambatanmu (${obstacle}) tidak dijadikan alasan berhenti total.`;
      break;
    case "komunikasi":
      base = `${name}latihannya dimulai dari orang dan momen paling aman di sekitarmu, bukan panggung. Hambatanmu (${obstacle}) menentukan seberapa kecil versi pertamanya; ${condition} menentukan apakah hari ini versi penuh atau versi terkecil.`;
      break;
    case "uang":
      base = `${name}karena hambatanmu adalah ${obstacle}, praktiknya memakai nominal sekecil apa pun yang benar-benar ada, bukan angka contoh orang lain. Yang dilatih adalah polanya: lihat, pisahkan, baru pakai.`;
      break;
    case "islam":
      base = `${name}kembalinya pelan-pelan mengikuti ritmemu: bangun ${profile.wakeAt.replace(":", ".")}, ${work}, rebahan target ${plan.sleepTonight}. Satu yang dijaga sampai kokoh lebih baik daripada semua sekaligus lalu runtuh; ${condition} tidak menghapus langkah terkecilnya.`;
      break;
    case "belajar":
      base = `${name}dengan waktu sanggup ${profile.minutes} menit/hari, sesi belajarmu memang dirancang pendek dan berulang. Kemampuan awalmu (${profile.ability === "dari-nol" ? "dari nol" : profile.ability === "sedikit" ? "sudah sedikit bisa" : "sudah jalan"}) menentukan seberapa dalam contohnya dibuka hari ini.`;
      break;
    case "umum":
      base = `${name}hitungannya memakai hidupmu: sesi ${profile.minutes} menit, tidur ±${plan.sleepHours} jam, hambatan ${obstacle}. Angka contoh di materi diganti angka aslimu saat praktik, supaya keterampilannya langsung terpakai.`;
      break;
    case "karier":
      base = `${name}dengan ${work}, pola kecil yang terlihat atasan dimulai besok pagi, bukan menunggu posisi baru. Hambatanmu (${obstacle}) diantisipasi di rencana jika–makamu, dan ${condition} menentukan versi praktik hari ini.`;
      break;
  }

  // Bagian khusus pelajaran ini: praktik dan pemicunya sendiri, ukuran
  // menurut kondisi hari ini, dan memori kelemahan/praktik sebelumnya.
  const heavyToday =
    day.heavy || day.energy === "habis" || day.energy === "rendah" || day.sleep === "kurang" || day.mood === "berat";
  const practiceToday = (heavyToday ? lesson.heavy : lesson.practice).replace(/\.$/, "");
  const trigger = args.ifThen?.trigger
    ? args.ifThen.trigger.replace(/^jika\s+/i, "")
    : "momen yang sudah pasti terjadi hari ini";
  const lessonPart = `Untuk “${lesson.title}” sendiri: saat ${trigger.charAt(0).toLowerCase()}${trigger.slice(1)}, praktikmu hari ini adalah ${practiceToday.charAt(0).toLowerCase()}${practiceToday.slice(1)}${heavyToday ? " (versi hari berat, karena " + condition + ")" : ""}. Itu versi hidupmu dari contoh di atas — bukan meniru tokohnya.`;

  const prior = args.prior;
  let memoryPart = "";
  if (prior?.obstacle?.trim()) {
    memoryPart = ` Terakhir di pelajaran ini kamu tersendat di: “${prior.obstacle.trim()}” — jadi kali ini pemicunya kita jaga lebih awal, bukan targetnya yang diperbesar.`;
  } else if (prior?.practice === "selesai") {
    memoryPart = ` Praktik pelajaran ini sebelumnya sudah pernah jalan, jadi hari ini kita jaga konsistensinya, bukan mulai dari nol lagi.`;
  } else if (prior?.practice === "belum" || prior?.practice === "dilewati") {
    memoryPart = ` Praktik pelajaran ini sebelumnya belum jalan, jadi versi hari ini sengaja dibuat lebih kecil dari sebelumnya.`;
  } else if (prior?.check === "belum" || prior?.check2 === "belum") {
    memoryPart = ` Cek pelajaran ini sebelumnya belum tepat, jadi baca contohnya pelan-pelan dan perhatikan bagian yang dulu terlewat.`;
  } else if (prior?.status === "perlu-diulang") {
    memoryPart = ` Pelajaran ini ditandai perlu diulang, jadi kita ulang dari contohnya dulu sebelum masuk ke soal.`;
  }

  const triggerPart = triggerText
    ? ` Momen yang paling perlu dijaga untukmu: ${triggerText} — di momen itulah rencana jika–makamu bekerja, bukan saat tekadmu sedang kuat.`
    : "";
  return `${base} ${lessonPart}${triggerPart}${memoryPart}`;
}

/** Kenapa pelajaran ini untuk pengguna ini, dari profilnya sendiri. */
export function whyThisLesson(args: { profile: Profile; plan: Plan; lesson: Lesson }): string {
  const { profile, plan, lesson } = args;
  const parts: string[] = [];
  if (lesson.path === plan.focus) parts.push("ini jalur fokus utamamu");
  else if ((profile.also as string[]).includes(lesson.path)) parts.push("ini salah satu masalah lain yang kamu sebut");
  else parts.push("ini fondasi pendukung fokusmu");
  if (profile.goal30.trim()) parts.push(`tujuan 30 harimu: “${profile.goal30.trim()}”`);
  parts.push(
    `hambatan yang kuingat: ${obstacleList(profile)
      .map((o) => OBSTACLE_LABEL[o].toLowerCase())
      .join(" dan ")}`,
  );
  return `Kenapa pelajaran ini untukmu: ${parts.join(" · ")}.`;
}
