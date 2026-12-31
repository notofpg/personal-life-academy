// Lapisan data versi web mandiri.
//
// Di Space, fungsi-fungsi ini adalah server action (database + Guru AI).
// Di versi web ini tidak ada server: profil, bukti pelajaran, praktik, dan
// cek kondisi tersimpan di localStorage browser pengguna sendiri — tidak
// dikirim ke mana pun. Guru AI tidak tersedia di sini, jadi panggilan guru
// memakai endpoint server api/guru.js + api/suara.js (suara AI Gemini
// TTS untuk teks materi); bila env server belum terpasang, aplikasi
// memakai penilaian lokal/suara perangkat yang berlabel
// jujur ("penilaian lokal (Guru AI tidak terjangkau)"), bukan pura-pura AI.
import type { Profile } from "./plan";
import type { FocusState } from "./focus";

export type ApiResponse<T, K extends keyof T> = T[K] extends (
  ...args: never[]
) => Promise<infer R>
  ? R
  : never;

export interface Report {
  date: string;
  englishDone: boolean;
  speakingDone: boolean;
  psychologyDone: boolean;
  smallMode: boolean;
}

type ConceptResult = {
  status: "mandiri" | "dibantu" | "belum" | "skip" | "mungkin-menebak";
  hints: number;
};

export interface Progress {
  step:
    | "intro"
    | "diagnosis"
    | "concept"
    | "explain"
    | "apply"
    | "practice"
    | "summary"
    | "review"
    | "done";
  conceptIndex: number;
  shortMode: boolean;
  diagnosis: string[];
  conceptResults: Record<string, ConceptResult>;
  explainText: string;
  explainClass: "" | "belum-paham" | "paham-tapi-kurang-tepat" | "bukti-sementara" | "skip";
  explainFeedback: string;
  explainMode: "" | "ai" | "lokal";
  applyResults: Record<string, ConceptResult>;
  practice: { choice: string; trigger: string; action: string } | null;
  practiceDone: boolean;
  weak: string[];
  skipped: string[];
  evidence: number;
  reviewDue: string;
  reviewDone: boolean;
  reviewScore: number;
}

export interface CompanionDay {
  energy: "" | "habis" | "rendah" | "cukup" | "baik";
  mood: "" | "berat" | "biasa" | "ringan";
  sleep: "" | "kurang" | "cukup" | "nyenyak";
  heavy: boolean;
  obstacle: string;
  sakaReply: string;
  focus: string;
  stage: number;
  step: "kondisi" | "fokus" | "ajaran" | "praktik" | "refleksi" | "jika-maka" | "selesai";
  practice: string;
  practiceStatus: "" | "selesai" | "dilewati" | "belum";
  reflection: string;
  ifTrigger: string;
  ifAction: string;
  reviewAnswer: "" | "terjadi" | "sebagian" | "belum" | "dilewati";
}

export interface Companion {
  days: Record<string, CompanionDay>;
  paths: Record<string, { doneStages: number[]; skippedStages: number[] }>;
}

export interface LessonProgress {
  status: "sedang" | "bukti-sementara" | "perlu-diulang" | "dilewati";
  check: "" | "mandiri" | "dibantu" | "belum" | "skip";
  explainClass: "" | "belum-paham" | "paham-tapi-kurang-tepat" | "bukti-sementara" | "skip";
  practice: "" | "selesai" | "belum" | "dilewati";
  obstacle: string;
  reflection: string;
  ifTrigger: string;
  ifAction: string;
  reviewDue: string;
  reviewDone: boolean;
  updatedAt: string;
  level?: "belum" | "dibantu" | "mandiri" | "ingat" | "menerapkan";
  check2?: "" | "mandiri" | "dibantu" | "belum" | "skip";
  guessFlag?: boolean;
  reviewStage?: number;
  reviewCount?: number;
  postponeCount?: number;
  lastReviewDate?: string;
  appliedReport?: "" | "terjadi" | "sebagian" | "belum" | "dilewati";
  evidenceLog?: { date: string; kind: string; result: string }[];
}

export interface LessonsState {
  lessons: Record<string, LessonProgress>;
}

interface Store {
  reports: Record<string, Report>;
  progress: Progress | null;
  companion: Companion | null;
  profile: Profile | null;
  lessons: LessonsState | null;
  focus: FocusState | null;
}

const KEY = "personal-life-academy-v1";
const EMPTY: Store = {
  reports: {},
  progress: null,
  companion: null,
  profile: null,
  lessons: null,
  focus: null,
};

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, reports: {} };
    const parsed = JSON.parse(raw) as Partial<Store>;
    return { ...EMPTY, reports: {}, ...parsed };
  } catch {
    return { ...EMPTY, reports: {} };
  }
}

function save(store: Store): void {
  localStorage.setItem(KEY, JSON.stringify(store));
}

function emptyReport(date: string): Report {
  return { date, englishDone: false, speakingDone: false, psychologyDone: false, smallMode: false };
}

async function postGuru<T>(kind: string, args: unknown): Promise<T> {
  const res = await fetch("/api/guru", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, args }),
  });
  const data = (await res.json().catch(() => null)) as
    | (T & { notice?: string })
    | { notice?: string }
    | null;
  if (!res.ok) {
    // Status jujur dari server (batas tercapai / penjaga batas tidak
    // tersedia / AI tidak tersedia) diteruskan sebagai pesan error agar
    // label fallback lokal menyebut alasan sebenarnya.
    throw new Error(
      data?.notice || "Guru AI sedang tidak tersedia, jadi jawaban lokal dari materi yang dipakai",
    );
  }
  return data as T;
}

export const api = {
  async getState(args: { today: string }) {
    const store = load();
    const history = Object.values(store.reports)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 14);
    return {
      today: store.reports[args.today] ?? emptyReport(args.today),
      history,
      progress: store.progress,
      companion: store.companion,
      profile: store.profile,
      lessons: store.lessons,
      focus: store.focus,
    };
  },

  async setMission(args: {
    date: string;
    mission: "english" | "speaking" | "psychology";
    done: boolean;
  }) {
    const store = load();
    const next = { ...(store.reports[args.date] ?? emptyReport(args.date)) };
    if (args.mission === "english") next.englishDone = args.done;
    if (args.mission === "speaking") next.speakingDone = args.done;
    if (args.mission === "psychology") next.psychologyDone = args.done;
    store.reports[args.date] = next;
    save(store);
    return { today: next };
  },

  async setSmallMode(args: { date: string; smallMode: boolean }) {
    const store = load();
    const next = { ...(store.reports[args.date] ?? emptyReport(args.date)), smallMode: args.smallMode };
    store.reports[args.date] = next;
    save(store);
    return { today: next };
  },

  async resetDay(args: { date: string }) {
    const store = load();
    delete store.reports[args.date];
    save(store);
    return { today: emptyReport(args.date) };
  },

  async saveProgress(args: { progress: Progress }) {
    const store = load();
    store.progress = args.progress;
    save(store);
    return { ok: true };
  },

  async saveCompanion(args: { companion: Companion }) {
    const store = load();
    store.companion = args.companion;
    save(store);
    return { ok: true };
  },

  async saveProfile(args: { profile: Profile }) {
    const store = load();
    store.profile = args.profile;
    save(store);
    return { ok: true };
  },

  async saveLessons(args: { lessons: LessonsState }) {
    const store = load();
    store.lessons = args.lessons;
    save(store);
    return { ok: true };
  },

  async saveFocus(args: { focus: FocusState }) {
    const store = load();
    store.focus = args.focus;
    save(store);
    return { ok: true };
  },

  async askTeacher(args: {
    lessonTitle: string;
    concept: string;
    question: string;
    context?: string;
    mode?: "tanya" | "simulasi";
  }): Promise<{ reply: string; followUp: string; source: "ai" | "batas" | "tidak-tersedia"; notice: string }> {
    return postGuru("ask", args);
  },

  async tutorCheck(args: {
    lessonTitle: string;
    concept: string;
    prompt: string;
    text: string;
    context?: string;
  }): Promise<{
    classification: "belum-paham" | "paham-tapi-kurang-tepat" | "bukti-sementara";
    feedback: string;
    misconception: string;
    followUp: string;
    source: "ai" | "batas" | "tidak-tersedia";
    notice: string;
  }> {
    return postGuru("tutor", args);
  },

  async evaluateExplanation(args: { text: string }): Promise<{
    classification: "belum-paham" | "paham-tapi-kurang-tepat" | "bukti-sementara";
    feedback: string;
    source: "ai" | "batas" | "tidak-tersedia";
    notice: string;
  }> {
    return postGuru("evaluate", args);
  },

  async companionReply(args: {
    obstacle: string;
    energy: string;
    focusName: string;
    stageTitle: string;
    context?: string;
  }): Promise<{ reply: string; source: "ai" | "batas" | "tidak-tersedia"; notice: string }> {
    return postGuru("companion", args);
  },

  async synthesizeSpeech(args: {
    text: string;
    teacher: "Saka" | "Bibo" | "Qori";
    voice?: "tenang" | "ceria" | "lembut" | "tegas" | "semangat" | "ringan";
  }): Promise<{
    source: "ai" | "batas" | "tidak-tersedia";
    notice: string;
    audioUrl: string;
    audioBase64: string;
    mimeType: string;
    cached: boolean;
  }> {
    const res = await fetch("/api/suara", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(args),
    });
    const data = (await res.json().catch(() => null)) as
      | {
          source?: "ai" | "batas" | "tidak-tersedia";
          notice?: string;
          audioUrl?: string;
          audioBase64?: string;
          mimeType?: string;
          cached?: boolean;
        }
      | null;
    if (!res.ok || !data) {
      throw new Error(
        data?.notice || "suara AI sedang tidak tersedia, jadi suara perangkat yang dipakai",
      );
    }
    return {
      source: data.source ?? "tidak-tersedia",
      notice: data.notice ?? "",
      audioUrl: data.audioUrl ?? "",
      audioBase64: data.audioBase64 ?? "",
      mimeType: data.mimeType ?? "",
      cached: data.cached ?? false,
    };
  },

  async exportData(_args: Record<string, never>) {
    const store = load();
    return {
      exportedAt: new Date().toISOString(),
      missions: Object.values(store.reports).sort((a, b) => b.date.localeCompare(a.date)),
      progress: store.progress,
      companion: store.companion,
      profile: store.profile,
      lessons: store.lessons,
      focus: store.focus,
    };
  },

  async deleteAllData(_args: { confirm: true }) {
    localStorage.removeItem(KEY);
    return { ok: true };
  },
};
