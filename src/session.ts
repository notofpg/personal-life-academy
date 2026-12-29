// Rencana sesi belajar yang jujur soal waktu.
//
// Akar masalah lama: janji waktu diturunkan dari target menit profil
// (mis. 10 menit, hari berat 5 menit), tetapi alur sesinya selalu
// 12–13 langkah yang sama. Hari berat hanya mengecilkan praktik dan
// angka labelnya — bebannya tidak berkurang. Estimasi realistis alur
// lama 18–21 menit (lihat tabel di bawah), jadi janji 5–10 menit
// mustahil ditepati manusia.
//
// Sekarang alur dipilih dari anggaran waktu + kondisi hari ini, dan
// angka yang ditampilkan adalah jumlah estimasi langkah yang benar-
// benar dilewati. Langkah di luar alur (video, tantangan, simulasi,
// dialog lanjutan) tetap tersedia sebagai opsional berlabel tambahan
// menit, tidak diam-diam masuk janji waktu. Materi yang tidak masuk
// sesi ringkas tetap bisa dibuka (lipatan materi lengkap + mode baca)
// dan dijadwalkan ulang lewat ulangan berjeda — tidak dihapus.
//
// Estimasi per langkah untuk pemula di HP (baca Indonesia ±120 kata/
// menit, mengetik lambat, menunggu penilaian guru): diukur dari isi
// nyata 44 pelajaran (materi penuh rata-rata 249 kata + contoh
// personal ±90 kata; inti rata-rata 67 kata).

export type SessionMode = "ringkas" | "standar" | "standar-plus" | "lengkap";

export type SessionStepId =
  | "saka"
  | "tujuan"
  | "inti"
  | "video"
  | "ajar"
  | "cek"
  | "cek2"
  | "tantangan"
  | "jelaskan"
  | "praktik"
  | "simulasi"
  | "hambatan"
  | "refleksi"
  | "penutup"
  | "selesai";

export interface StepEstimate {
  id: SessionStepId;
  label: string;
  /** Estimasi menit realistis untuk pemula, termasuk transisi layar. */
  minutes: number;
  wajib: boolean;
}

export const STEP_ESTIMATES: Record<SessionStepId, StepEstimate> = {
  saka: { id: "saka", label: "Video guru", minutes: 0.75, wajib: false },
  tujuan: { id: "tujuan", label: "Tujuan + cek awal", minutes: 1, wajib: true },
  inti: { id: "inti", label: "Konsep inti", minutes: 1.25, wajib: true },
  // Video topik dibatasi tonton 2–3 menit pertama di dalam sesi;
  // durasi penuhnya (2:27–54:05) tidak pernah masuk janji waktu.
  video: { id: "video", label: "Video topik (2–3 menit pertama)", minutes: 2.5, wajib: false },
  ajar: { id: "ajar", label: "Belajar materi", minutes: 2, wajib: true },
  cek: { id: "cek", label: "Cek pemahaman", minutes: 0.75, wajib: true },
  cek2: { id: "cek2", label: "Cek skenario", minutes: 0.75, wajib: true },
  tantangan: { id: "tantangan", label: "Tantangan pilih banyak", minutes: 1, wajib: false },
  jelaskan: { id: "jelaskan", label: "Jelaskan kembali + penilaian guru", minutes: 1.75, wajib: true },
  praktik: { id: "praktik", label: "Praktik kecil + rencana jika–maka", minutes: 1.25, wajib: true },
  simulasi: { id: "simulasi", label: "Simulasi percakapan", minutes: 2.5, wajib: false },
  hambatan: { id: "hambatan", label: "Cerita hambatan + sesuaikan target", minutes: 1.5, wajib: false },
  refleksi: { id: "refleksi", label: "Refleksi + penutup", minutes: 1.25, wajib: true },
  penutup: { id: "penutup", label: "Penutup singkat", minutes: 0.75, wajib: true },
  selesai: { id: "selesai", label: "Ringkasan bukti", minutes: 0.5, wajib: true },
};

/** Materi 3 halaman penuh di mode lengkap lebih lama dari 2 halaman standar. */
const AJAR_LENGKAP_MINUTES = 3;

export interface SessionPlan {
  mode: SessionMode;
  /** Langkah wajib yang benar-benar dilewati, berurutan. */
  steps: SessionStepId[];
  /** Jumlah estimasi langkah wajib (menit, bisa pecahan). */
  estimateMinutes: number;
  /** Batas atas janji yang ditampilkan, mis. 5 untuk "±4–5 menit". */
  promiseMinutes: number;
  /** Label janji jujur, mis. "±4–5 menit". */
  estimateLabel: string;
  /** Label ukuran sesi untuk UI. */
  sizeLabel: string;
  /** Ringkasan alur satu baris untuk Beranda/Hari Ini. */
  flowLabel: string;
  /** Langkah opsional di luar janji waktu, dengan tambahan menitnya. */
  optional: { id: SessionStepId; label: string; minutes: number }[];
}

const FLOW_LABEL: Record<SessionMode, string> = {
  ringkas: "Konsep inti → 1 cek → praktik terkecil → penutup singkat",
  standar:
    "Tujuan + cek awal → belajar → 2 cek → jelaskan kembali → praktik → refleksi & hambatan",
  "standar-plus":
    "Tujuan + cek awal → video topik → belajar → 2 cek + tantangan → jelaskan kembali → praktik → refleksi & hambatan",
  lengkap:
    "Video guru → tujuan + cek awal → video topik → belajar penuh → 2 cek + tantangan → jelaskan + dialog guru → praktik → hambatan → refleksi",
};

export function sessionSteps(mode: SessionMode, komunikasi: boolean): SessionStepId[] {
  return stepsFor(mode, komunikasi);
}

function stepsFor(mode: SessionMode, komunikasi: boolean): SessionStepId[] {
  switch (mode) {
    case "ringkas":
      // Inti yang tidak boleh hilang walau hari berat: satu konsep
      // benar-benar diajarkan, satu cek pemahaman, satu praktik
      // kecil, satu penutup/refleksi singkat.
      return ["inti", "cek", "praktik", "penutup", "selesai"];
    case "standar":
      return ["tujuan", "ajar", "cek", "cek2", "jelaskan", "praktik", "refleksi", "selesai"];
    case "standar-plus":
      return [
        "tujuan", "video", "ajar", "cek", "cek2", "tantangan",
        "jelaskan", "praktik", "refleksi", "selesai",
      ];
    case "lengkap":
      return [
        "saka", "tujuan", "video", "ajar", "cek", "cek2", "tantangan",
        "jelaskan", "praktik", ...(komunikasi ? (["simulasi"] as SessionStepId[]) : []),
        "hambatan", "refleksi", "selesai",
      ];
  }
}

function optionalFor(mode: SessionMode, komunikasi: boolean): SessionPlan["optional"] {
  const opt = (id: SessionStepId) => ({
    id,
    label: STEP_ESTIMATES[id].label,
    minutes: STEP_ESTIMATES[id].minutes,
  });
  switch (mode) {
    case "ringkas":
      // Semua materi lain tetap tersedia, di luar janji ±5 menit.
      return [opt("saka"), opt("video"), opt("ajar"), opt("cek2"), opt("jelaskan")];
    case "standar":
      return [
        opt("saka"),
        opt("video"),
        opt("tantangan"),
        ...(komunikasi ? [opt("simulasi")] : []),
      ];
    case "standar-plus":
      return [opt("saka"), ...(komunikasi ? [opt("simulasi")] : [])];
    case "lengkap":
      return [];
  }
}

/**
 * Pilih alur sesi dari anggaran waktu pengguna + kondisi hari ini.
 * Hari berat SELALU ringkas, berapa pun anggaran normalnya: beban
 * langkahnya yang berkurang nyata, bukan hanya label menitnya.
 */
export function sessionPlan(args: {
  budgetMinutes: number;
  heavy: boolean;
  veryHeavy?: boolean;
  komunikasi?: boolean;
}): SessionPlan {
  const { budgetMinutes, heavy } = args;
  const komunikasi = Boolean(args.komunikasi);
  const mode: SessionMode =
    heavy || budgetMinutes <= 5
      ? "ringkas"
      : budgetMinutes <= 10
        ? "standar"
        : budgetMinutes <= 15
          ? "standar-plus"
          : "lengkap";
  const steps = stepsFor(mode, komunikasi);
  const estimateMinutes =
    steps.reduce(
      (sum, id) =>
        sum +
        (id === "ajar" && mode === "lengkap"
          ? AJAR_LENGKAP_MINUTES
          : id === "hambatan"
            ? 1.25
            : STEP_ESTIMATES[id].minutes),
      0,
    ) +
    // Mode lengkap: cek awal ditulis (bukan hanya chip) dan dialog
    // lanjutan guru benar-benar dikerjakan, jadi ikut dihitung.
    (mode === "lengkap" ? 1.75 : 0);
  const promiseMinutes = Math.ceil(estimateMinutes);
  const low = Math.max(1, Math.floor(estimateMinutes));
  return {
    mode,
    steps,
    estimateMinutes,
    promiseMinutes,
    estimateLabel: low === promiseMinutes ? `±${promiseMinutes} menit` : `±${low}–${promiseMinutes} menit`,
    sizeLabel:
      mode === "ringkas"
        ? args.veryHeavy
          ? "terkecil"
          : heavy
            ? "hari berat"
            : "ringkas"
        : mode === "standar"
          ? "penuh"
          : mode === "standar-plus"
            ? "penuh + video"
            : "lengkap",
    flowLabel: FLOW_LABEL[mode],
    optional: optionalFor(mode, komunikasi),
  };
}

/** Ulangan berjeda: 1 soal varian + jelaskan dari ingatan + laporan rencana. */
export const REVIEW_ESTIMATE = {
  estimateMinutes: 3.25,
  promiseMinutes: 4,
  estimateLabel: "±3–4 menit",
  steps: 3,
};

/** Modul mendalam Menang Melawan Penundaan. */
export function modulePlan(shortMode: boolean): {
  steps: string[];
  estimateMinutes: number;
  estimateLabel: string;
} {
  // Singkat: 2 konsep inti saja; diagnosis + latihan terapan dilewati
  // tercatat tanpa bukti, konsep lain tetap tersedia di mode penuh.
  const steps = shortMode
    ? ["pengenalan", "konsep ×2", "jelaskan kembali", "praktik", "rangkuman"]
    : [
        "pengenalan", "diagnosis", "konsep ×4", "jelaskan kembali",
        "latihan terapan", "praktik", "rangkuman",
      ];
  const estimateMinutes = shortMode ? 6.75 : 13.5;
  return {
    steps,
    estimateMinutes,
    estimateLabel: shortMode ? "±7 menit" : "±13–15 menit",
  };
}
