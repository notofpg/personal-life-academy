// Profil personal + rencana yang diturunkan darinya.
// Rencana HARUS berubah nyata menurut jawaban onboarding: fokus jalur,
// urutan jalur, target jam tidur malam ini, ukuran sesi, titik mulai
// pelajaran, dan rencana jika–maka awal semuanya dihitung dari profil.
//
// Manusia jarang punya satu masalah/hambatan saja: masalah, hambatan,
// pemicu kambuh, dan bantuan yang disukai semuanya boleh dipilih banyak
// (urutan ketuk = urutan penting) dan semuanya dipakai rencana — bukan
// hanya pilihan pertama yang disimpan lalu sisanya dibuang.

import { lessonsOf, pathMeta, type Lesson, type PathId } from "./curriculum";

/** Jalur yang boleh dipilih sebagai masalah di onboarding. */
export type ProfilePathId = Exclude<PathId, "umum" | "karier">;

export type Obstacle =
  | "hp"
  | "lelah"
  | "bingung-mulai"
  | "malu"
  | "uang"
  | "penipuan"
  | "waktu"
  | "sendiri"
  | "lainnya";

/** Kapan kebiasaan lama paling sering kambuh (boleh pilih banyak). */
export type Trigger =
  | "malam-kasur"
  | "pulang-kerja"
  | "bosan"
  | "lelah"
  | "sendirian"
  | "setelah-gajian"
  | "pagi"
  | "ditekan-orang";

/** Bantuan yang paling terasa membantu (boleh pilih banyak). */
export type Support =
  | "langkah-kecil"
  | "diingatkan"
  | "contoh-nyata"
  | "video"
  | "suara-guru"
  | "tanpa-malu";

export interface Profile {
  name: string;
  /** Masalah urutan pertama (fokus utama). */
  hardest: ProfilePathId;
  /** Masalah lain urutan berikutnya — boleh banyak. */
  also: ProfilePathId[];
  sleepAt: string;
  wakeAt: string;
  workStart: string;
  energyBase: "sering-habis" | "naik-turun" | "cukup";
  ability: "dari-nol" | "sedikit" | "sudah-jalan";
  minutes: number;
  /** Hambatan urutan pertama (kompatibilitas data lama). */
  obstacle: Obstacle;
  /** Semua hambatan terpilih berurutan; data lama tanpa field ini tetap terbaca. */
  obstacles?: Obstacle[];
  /** Kapan paling sering kambuh, boleh banyak. */
  triggers?: Trigger[];
  /** Bantuan yang disukai, boleh banyak. */
  supports?: Support[];
  obstacleText: string;
  goal30: string;
  habitPrivate: boolean;
  createdAt: string;
}

export const OBSTACLE_LABEL: Record<Obstacle, string> = {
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

export const TRIGGER_LABEL: Record<Trigger, string> = {
  "malam-kasur": "Malam, sudah di kasur",
  "pulang-kerja": "Pulang kerja / selesai aktivitas",
  bosan: "Saat bosan, tidak ada kegiatan",
  lelah: "Saat badan sangat lelah",
  sendirian: "Saat sendirian",
  "setelah-gajian": "Baru pegang uang / gajian",
  pagi: "Pagi, baru bangun",
  "ditekan-orang": "Ditekan/diburu orang lain",
};

export const SUPPORT_LABEL: Record<Support, string> = {
  "langkah-kecil": "Langkah sangat kecil",
  diingatkan: "Diingatkan langkah berikutnya",
  "contoh-nyata": "Contoh dari hidup nyata",
  video: "Video pendek",
  "suara-guru": "Dibacakan suara guru",
  "tanpa-malu": "Tanpa dimarahi/dipermalukan",
};

/** Semua masalah terpilih berurutan, fokus utama di depan. */
export function problemList(p: Profile): ProfilePathId[] {
  return [p.hardest, ...p.also.filter((a) => a !== p.hardest)];
}

/** Semua hambatan terpilih berurutan; profil lama = satu hambatan. */
export function obstacleList(p: Profile): Obstacle[] {
  const list = (p.obstacles ?? []).filter((o, i, arr) => arr.indexOf(o) === i);
  return list.length > 0 ? list : [p.obstacle];
}

export function triggerList(p: Profile): Trigger[] {
  return [...new Set(p.triggers ?? [])];
}

export function supportList(p: Profile): Support[] {
  return [...new Set(p.supports ?? [])];
}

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
  /** Rencana jika–maka untuk SETIAP hambatan terpilih, berurutan. */
  ifThens: { obstacle: Obstacle; trigger: string; action: string }[];
  weekly: string;
}

const IF_THEN_BY_OBSTACLE: Record<Obstacle, { trigger: string; action: string }> = {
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

/** Jalur pendukung yang dinaikkan tiap hambatan, agar hambatan ke-2/ke-3
 *  pun benar-benar mengubah urutan jalan — bukan hanya yang pertama. */
const OBSTACLE_PATH: Partial<Record<Obstacle, { path: PathId; why: string }>> = {
  hp: { path: "kendali", why: "scroll HP" },
  lelah: { path: "tubuh", why: "badan lelah" },
  "bingung-mulai": { path: "belajar", why: "bingung mulai dari mana" },
  malu: { path: "komunikasi", why: "malu/tidak percaya diri" },
  uang: { path: "uang", why: "uang sangat terbatas" },
  penipuan: { path: "uang", why: "takut tertipu/kurang paham uang & HP" },
  waktu: { path: "kendali", why: "waktu sempit karena kerja" },
};

export function buildPlan(p: Profile): Plan {
  const reasons: string[] = [];
  const problems = problemList(p);
  const obstacles = obstacleList(p);
  const triggers = triggerList(p);
  const supports = supportList(p);

  // Satu jalan berurutan: masalah terpilih dulu sesuai urutan pentingnya,
  // lalu jalur pendukung dari hambatan/kondisi, lalu sisanya. Tidak ada
  // lompatan: jalan ini yang diikuti Beranda, peta, dan pelajaran
  // berikutnya — satu sumber urutan untuk semua layar.
  const order: PathId[] = [];
  const push = (id: PathId, why?: string) => {
    if (!order.includes(id)) {
      order.push(id);
      if (why) reasons.push(why);
    }
  };

  push(
    p.hardest,
    problems.length > 1
      ? `Fokus utamamu: ${pathMeta(p.hardest).name} — yang pertama kamu pilih dari ${problems.length} masalahmu. Masalah lainmu (${problems
          .slice(1)
          .map((id) => pathMeta(id).name)
          .join(", ")}) menyusul berurutan setelah fondasi fokus ini, bukan dikerjakan semua sekaligus.`
      : `Fokus utamamu: ${pathMeta(p.hardest).name} — itu yang kamu sebut paling berat.`,
  );
  for (const id of p.also) push(id);

  // Tidur sangat larut / kurang: naikkan jalur tidur tepat setelah fokus.
  const dur = sleepDuration(p);
  const sleepMins = toMinutes(p.sleepAt);
  const veryLate = sleepMins < 4 * 60; // rebahan setelah tengah malam s.d. 04.00
  const insertAfterFocus = (id: PathId, why: string) => {
    if (order.includes(id)) return;
    order.splice(Math.min(1, order.length), 0, id);
    reasons.push(why);
  };
  if ((veryLate || dur < 6 * 60) && p.hardest !== "tidur") {
    insertAfterFocus(
      "tidur",
      `Tidurmu sekarang sekitar ${(dur / 60).toFixed(1).replace(".", ",")} jam (rebahan ${toClock(sleepMins)}), jadi Tidur & Disiplin naik jadi prioritas kedua — energi adalah fondasi jalur lain.`,
    );
  }
  if (obstacles.includes("penipuan") && p.hardest !== "uang") {
    insertAfterFocus(
      "uang",
      "Salah satu hambatanmu takut tertipu/kurang paham uang & HP, jadi Uang & Penghasilan naik tepat setelah fokusmu — mulai dari aman dari penipuan, bukan dari investasi.",
    );
  }
  if (p.energyBase === "sering-habis" && p.hardest !== "tubuh" && !order.includes("tubuh")) {
    order.splice(Math.min(2, order.length), 0, "tubuh");
    reasons.push("Energimu sering habis, jadi Badan Kuat & Makan masuk tiga besar: makan teratur dan gerak ringan mengembalikan tenaga.");
  }
  if (p.habitPrivate && p.hardest !== "kendali" && !order.includes("kendali")) {
    order.splice(Math.min(2, order.length), 0, "kendali");
    reasons.push("Kamu memilih ada kebiasaan pribadi yang ingin dikurangi, jadi Mengendalikan Diri masuk prioritas — dibahas netral, tanpa label, tanpa malu.");
  }
  // Setiap hambatan lain yang terpilih ikut menaikkan jalur pendukungnya
  // (setelah masalah terpilih), supaya pilihan ke-2/ke-3 tidak sia-sia.
  for (const ob of obstacles) {
    const up = OBSTACLE_PATH[ob];
    if (up && !order.includes(up.path)) {
      push(up.path, `Hambatanmu “${OBSTACLE_LABEL[ob]}” membuat ${pathMeta(up.path).name} naik urutan pendukung — karena ${up.why} ikut mengganggumu, bukan hanya hambatan pertamamu.`);
    }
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

  // Benar-benar 0 sampai 100: semua orang mulai dari Bab 1 jalur fokus.
  // Kemampuan awal mengubah kedalaman contoh/soal, BUKAN melompati bab —
  // bab awal yang terlewat adalah lubang fondasi yang membuat bab
  // berikutnya terasa melompat.
  const startIndex = 0;
  const focusLessons = lessonsOf(p.hardest);
  const firstLesson = focusLessons[0] as Lesson;
  if (p.ability === "dari-nol") {
    reasons.push(`Kamu mulai dari dasar di ${pathMeta(p.hardest).name}, jadi kita mulai dari Bab 1, pelan dan runtut sampai bab terakhir.`);
  } else if (p.ability === "sedikit") {
    reasons.push(`Kamu sudah sedikit bisa di ${pathMeta(p.hardest).name}, tapi tetap mulai Bab 1 agar tidak ada fondasi yang bolong — contoh dan soalnya kubuat lebih menantang, bukan babnya yang dilompati.`);
  } else {
    reasons.push(`Dasarmu di ${pathMeta(p.hardest).name} sudah jalan, tapi jalannya tetap Bab 1 sampai akhir tanpa lompat — bab awal jadi penguat cepat, tantangannya di studi kasus dan praktik nyata.`);
  }

  const sessionMinutes = p.minutes;
  // Hari berat selalu alur ringkas 5 langkah inti (±4–5 menit, lihat
  // session.ts), berapa pun anggaran normalnya — bebannya yang
  // berkurang, bukan sekadar separuh angka label.
  const heavyMinutes = 5;
  reasons.push(
    `Sesi harianmu ${sessionMinutes} menit; hari berat dipotong jadi sesi ringkas ±4–5 menit (konsep inti, satu cek, praktik terkecil, penutup) — sesuai waktu yang kamu sanggupi, bukan target orang lain.`,
  );
  if (obstacles.length > 1) {
    reasons.push(
      `Hambatanmu ada ${obstacles.length}: ${obstacles.map((o) => OBSTACLE_LABEL[o]).join(" · ")}. Semuanya kuingat — praktik harianmu disesuaikan dengan hambatan-hambatan itu, dan tiap hambatan punya rencana jika–makanya sendiri.`,
    );
  }
  if (triggers.length > 0) {
    reasons.push(
      `Kamu paling sering kambuh saat: ${triggers.map((t) => TRIGGER_LABEL[t].toLowerCase()).join(" · ")}. Rencana jika–maka dan jam praktikmu dijaga tepat di momen-momen itu.`,
    );
  }
  if (supports.length > 0) {
    reasons.push(
      `Bantuan yang kamu sukai: ${supports.map((s) => SUPPORT_LABEL[s].toLowerCase()).join(" · ")}. Cara gurumu mengajar menyesuaikan itu.`,
    );
  }
  if (p.goal30.trim()) reasons.push(`Tujuan 30 harimu: “${p.goal30.trim()}” — rencana ini diarahkan ke sana.`);

  const ifThens = obstacles.map((obstacle) => ({ obstacle, ...IF_THEN_BY_OBSTACLE[obstacle] }));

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
    ifThen: ifThens[0] as { trigger: string; action: string },
    ifThens,
    weekly: `${sessionMinutes} menit × 6 hari = ${sessionMinutes * 6} menit seminggu, 1 hari bebas tanpa rasa bersalah.`,
  };
}

export function profileContext(p: Profile | null): string {
  if (!p) return "";
  const plan = buildPlan(p);
  const problems = problemList(p);
  const obstacles = obstacleList(p);
  const triggers = triggerList(p);
  const supports = supportList(p);
  return [
    `Fokus utama: ${pathMeta(p.hardest).name}${problems.length > 1 ? `; masalah lain berurutan: ${problems.slice(1).map((id) => pathMeta(id).name).join(", ")}` : ""}.`,
    `Tidur biasanya rebahan ${plan.sleepNow}, bangun ${p.wakeAt.replace(":", ".")} (sekitar ${plan.sleepHours} jam).`,
    `Waktu sesi sanggup ${p.minutes} menit/hari. Kemampuan awal: ${p.ability}.`,
    `Hambatan-hambatannya (berurutan): ${obstacles.map((o) => OBSTACLE_LABEL[o]).join(" · ")}${p.obstacleText ? ` (${p.obstacleText})` : ""}.`,
    triggers.length > 0 ? `Paling sering kambuh saat: ${triggers.map((t) => TRIGGER_LABEL[t].toLowerCase()).join(" · ")}.` : "",
    supports.length > 0 ? `Bantuan yang disukai: ${supports.map((s) => SUPPORT_LABEL[s].toLowerCase()).join(" · ")}.` : "",
    p.goal30 ? `Tujuan 30 hari: ${p.goal30}.` : "",
    p.habitPrivate ? "Ada kebiasaan pribadi yang ingin dikurangi (bahas netral, tanpa label/malu)." : "",
  ]
    .filter(Boolean)
    .join(" ");
}
