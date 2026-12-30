// Profil personal + rencana yang diturunkan darinya.
// Rencana HARUS berubah nyata menurut jawaban onboarding: fokus jalur,
// urutan jalur, target jam tidur malam ini, ukuran sesi, titik mulai
// pelajaran, dan rencana jika–maka awal semuanya dihitung dari profil.

import { lessonsOf, pathMeta, type Lesson, type PathId } from "./curriculum";

/** Jalur yang boleh dipilih sebagai masalah terberat di onboarding. */
export type ProfilePathId = Exclude<PathId, "umum" | "karier">;

export interface Profile {
  name: string;
  hardest: ProfilePathId;
  also: ProfilePathId[];
  sleepAt: string;
  wakeAt: string;
  workStart: string;
  energyBase: "sering-habis" | "naik-turun" | "cukup";
  ability: "dari-nol" | "sedikit" | "sudah-jalan";
  minutes: number;
  obstacle: "hp" | "lelah" | "bingung-mulai" | "malu" | "uang" | "penipuan" | "waktu" | "sendiri" | "lainnya";
  obstacleText: string;
  goal30: string;
  habitPrivate: boolean;
  createdAt: string;
}

export const OBSTACLE_LABEL: Record<Profile["obstacle"], string> = {
  hp: "HP dan scroll",
  lelah: "Badan lelah, energi habis",
  "bingung-mulai": "Bingung mulai dari mana",
  malu: "Malu / tidak percaya diri",
  uang: "Uang sangat terbatas",
  penipuan: "Takut tertipu / kurang paham uang & HP",
  waktu: "Waktu sempit karena kerja",
  sendiri: "Tidak ada yang menemani/mengingatkan",
  lainnya: "Lainnya",
};

const DEFAULT_ORDER: PathId[] = ["tidur", "kendali", "tubuh", "islam", "komunikasi", "uang", "belajar"];

function toMinutes(clock: string): number {
  const [h = 0, m = 0] = clock.split(":").map(Number);
  return ((h % 24) * 60 + m) % 1440;
}

function toClock(mins: number): string {
  const v = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(v / 60);
  const m = v % 60;
  return `${String(h).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
}

/** Menit tidur saat ini (dari jam rebahan ke jam bangun). */
export function sleepDuration(p: Profile): number {
  const s = toMinutes(p.sleepAt);
  const w = toMinutes(p.wakeAt);
  return (w - s + 1440) % 1440;
}

export interface Plan {
  focus: PathId;
  order: PathId[];
  reasons: string[];
  sleepNow: string;
  sleepTonight: string;
  sleepGoal: string;
  sleepHours: string;
  sessionMinutes: number;
  heavyMinutes: number;
  startIndex: number;
  firstLesson: Lesson;
  ifThen: { trigger: string; action: string };
  weekly: string;
}

const IF_THEN_BY_OBSTACLE: Record<Profile["obstacle"], { trigger: string; action: string }> = {
  hp: { trigger: "Jika mau mulai sesi hari ini", action: "maka HP kutaruh di ruangan lain selama sesi" },
  lelah: { trigger: "Jika badan terasa habis", action: "maka aku ambil versi hari berat, bukan berhenti total" },
  "bingung-mulai": { trigger: "Jika bingung mulai dari mana", action: "maka aku membuka langkah hari ini di aplikasi dan mengerjakan 2 menit pertamanya" },
  malu: { trigger: "Jika malu memulai", action: "maka aku mulai dari versi paling kecil ke orang paling aman" },
  uang: { trigger: "Jika menerima uang", action: "maka aku menyisihkan sedikit dulu sebelum memakai" },
  penipuan: { trigger: "Jika ada yang menekan untuk transfer/kirim kode sekarang", action: "maka aku berhenti, tutup chat/teleponnya, lalu periksa lewat jalur resmi dan tanya orang yang kupercaya" },
  waktu: { trigger: "Jika selesai makan malam", action: "maka aku sesi singkat sesuai menit yang kupilih" },
  sendiri: { trigger: "Jika merasa sendirian menjalani ini", action: "maka aku membuka aplikasi dan melaporkan hambatanku ke Saka" },
  lainnya: { trigger: "Jika hambatan datang", action: "maka aku kecilkan langkahnya, bukan berhenti" },
};

export function buildPlan(p: Profile): Plan {
  const reasons: string[] = [];
  const order: PathId[] = [];
  const push = (id: PathId, why?: string) => {
    if (!order.includes(id)) {
      order.push(id);
      if (why) reasons.push(why);
    }
  };

  push(p.hardest, `Fokus utamamu: ${pathMeta(p.hardest).name} — itu yang kamu sebut paling berat.`);
  for (const id of p.also) push(id);

  // Tidur sangat larut / kurang: naikkan jalur tidur tepat setelah fokus.
  const dur = sleepDuration(p);
  const sleepMins = toMinutes(p.sleepAt);
  const veryLate = sleepMins < 4 * 60; // rebahan setelah tengah malam s.d. 04.00
  if ((veryLate || dur < 6 * 60) && p.hardest !== "tidur") {
    const at = Math.min(1, order.length);
    if (!order.includes("tidur")) order.splice(at, 0, "tidur");
    reasons.push(
      `Tidurmu sekarang sekitar ${(dur / 60).toFixed(1).replace(".", ",")} jam (rebahan ${toClock(sleepMins)}), jadi Tidur & Disiplin naik jadi prioritas kedua — energi adalah fondasi jalur lain.`,
    );
  }
  if (p.obstacle === "penipuan" && p.hardest !== "uang") {
    if (!order.includes("uang")) order.splice(Math.min(1, order.length), 0, "uang");
    reasons.push("Hambatanmu takut tertipu/kurang paham uang & HP, jadi Uang & Penghasilan naik tepat setelah fokusmu — mulai dari aman dari penipuan, bukan dari investasi.");
  }
  if (p.energyBase === "sering-habis" && p.hardest !== "tubuh" && !order.includes("tubuh")) {
    order.splice(Math.min(2, order.length), 0, "tubuh");
    reasons.push("Energimu sering habis, jadi Badan Kuat & Makan masuk tiga besar: makan teratur dan gerak ringan mengembalikan tenaga.");
  }
  if (p.habitPrivate && p.hardest !== "kendali" && !order.includes("kendali")) {
    order.splice(Math.min(2, order.length), 0, "kendali");
    reasons.push("Kamu memilih ada kebiasaan pribadi yang ingin dikurangi, jadi Mengendalikan Diri masuk prioritas — dibahas netral, tanpa label, tanpa malu.");
  }
  for (const id of DEFAULT_ORDER) push(id);

  // Target tidur: jam bangun tetap, tujuan akhir 7,5 jam sebelum bangun,
  // malam ini geser 15 menit lebih awal dari biasanya menuju tujuan itu.
  const wake = toMinutes(p.wakeAt);
  const goalSleep = (wake - 450 + 1440) % 1440;
  let tonight = (sleepMins - 15 + 1440) % 1440;
  // Jangan melewati tujuan akhir.
  const distNow = (sleepMins - goalSleep + 1440) % 1440;
  if (distNow <= 15) tonight = goalSleep;

  const startIndex = p.ability === "dari-nol" ? 0 : p.ability === "sedikit" ? 1 : 2;
  const focusLessons = lessonsOf(p.hardest);
  const firstLesson = focusLessons[Math.min(startIndex, focusLessons.length - 1)] as Lesson;
  if (p.ability !== "dari-nol") {
    reasons.push(
      `Kamu sudah punya dasar di ${pathMeta(p.hardest).name}, jadi mulai dari pelajaran ke-${startIndex + 1} — pelajaran sebelumnya tetap bisa dibuka kapan pun.`,
    );
  } else {
    reasons.push(`Kamu mulai dari dasar di ${pathMeta(p.hardest).name}, jadi kita mulai dari pelajaran pertama, pelan dan runtut.`);
  }

  const sessionMinutes = p.minutes;
  // Hari berat selalu alur ringkas 5 langkah inti (±4–5 menit, lihat
  // session.ts), berapa pun anggaran normalnya — bebannya yang
  // berkurang, bukan sekadar separuh angka label.
  const heavyMinutes = 5;
  reasons.push(
    `Sesi harianmu ${sessionMinutes} menit; hari berat dipotong jadi sesi ringkas ±4–5 menit (konsep inti, satu cek, praktik terkecil, penutup) — sesuai waktu yang kamu sanggupi, bukan target orang lain.`,
  );
  if (p.goal30.trim()) reasons.push(`Tujuan 30 harimu: “${p.goal30.trim()}” — rencana ini diarahkan ke sana.`);

  return {
    focus: p.hardest,
    order,
    reasons,
    sleepNow: toClock(sleepMins),
    sleepTonight: toClock(tonight),
    sleepGoal: toClock(goalSleep),
    sleepHours: (dur / 60).toFixed(1).replace(".", ","),
    sessionMinutes,
    heavyMinutes,
    startIndex,
    firstLesson,
    ifThen: IF_THEN_BY_OBSTACLE[p.obstacle],
    weekly: `${sessionMinutes} menit × 6 hari = ${sessionMinutes * 6} menit seminggu, 1 hari bebas tanpa rasa bersalah.`,
  };
}

export function profileContext(p: Profile | null): string {
  if (!p) return "";
  const plan = buildPlan(p);
  return [
    `Fokus: ${pathMeta(p.hardest).name}.`,
    `Tidur biasanya rebahan ${plan.sleepNow}, bangun ${p.wakeAt.replace(":", ".")} (sekitar ${plan.sleepHours} jam).`,
    `Waktu sesi sanggup ${p.minutes} menit/hari.`,
    `Hambatan utama: ${OBSTACLE_LABEL[p.obstacle]}${p.obstacleText ? ` (${p.obstacleText})` : ""}.`,
    p.goal30 ? `Tujuan 30 hari: ${p.goal30}.` : "",
    p.habitPrivate ? "Ada kebiasaan pribadi yang ingin dikurangi (bahas netral, tanpa label/malu)." : "",
  ]
    .filter(Boolean)
    .join(" ");
}
