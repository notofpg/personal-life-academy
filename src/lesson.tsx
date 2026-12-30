// Sesi Guru untuk satu pelajaran perpustakaan:
// tujuan → ajar bertahap (istilah, langkah, contoh, kasus, miskonsepsi,
// ringkasan) → cek 1 → cek 2 skenario → jelaskan kembali (Guru AI,
// fallback rubrik lokal berlabel jujur, ganti metode bila belum paham) →
// praktik nyata terhubung rencana jika–maka bawaan yang bisa disesuaikan →
// laporan hambatan yang mengubah target → refleksi → selesai dengan
// ulangan berjeda bertanggal jelas. Skip/tunda/gagal tidak memberi bukti;
// tingkat bukti: belum / dibantu / mandiri / ingat / menerapkan.

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Clapperboard, Lightbulb, MessageCircle, PartyPopper, Play, SkipForward, Sparkles, Volume2 } from "lucide-react";
import { api, type ApiResponse } from "./api";

import { pathMeta, type Lesson } from "./curriculum";
import { deepOf, shuffledOptions, type CheckQ } from "./deep";
import {
  LEVEL_LABEL,
  addDays,
  deriveLevel,
  levelAfterSession,
  postponeReview,
  prettyDateId,
  personalExample,
  reviewOutcome,
  whyThisLesson,
  type DayCondition,
  type TodayStep,
} from "./evidence";
import { profileContext, type Plan, type Profile } from "./plan";
import { REVIEW_ESTIMATE, sessionSteps, type SessionMode } from "./session";
import { BigButton, Chip, GhostButton, TeacherBubble } from "./ui";
import { videoOf, type LessonVideo } from "./videos";
import { ReadAloud, TeacherStage, type SpeechSegment } from "./teacher";
import { MULTI, shuffledMulti, type MultiQ } from "./multi";

type State = ApiResponse<typeof api, "getState">;
export type LessonsState = NonNullable<State["lessons"]>;
export type LessonProgress = LessonsState["lessons"][string];

export function freshLessonProgress(): LessonProgress {
  return {
    status: "sedang",
    check: "",
    explainClass: "",
    practice: "",
    obstacle: "",
    reflection: "",
    ifTrigger: "",
    ifAction: "",
    reviewDue: "",
    reviewDone: false,
    updatedAt: "",
  };
}

export function tomorrowOf(today: string): string {
  return addDays(today, 1);
}

const CLASS_LABEL: Record<string, string> = {
  "belum-paham": "Belum paham — kita ulang pelan-pelan",
  "paham-tapi-kurang-tepat": "Paham sebagian — ada yang perlu diluruskan",
  "bukti-sementara": "Bukti sementara — intinya kamu pegang",
  skip: "Dilewati — belum ada bukti",
};

function localRubric(lesson: Lesson, text: string): { classification: LessonProgress["explainClass"]; feedback: string; misconception: string; followUp: string } {
  const lower = text.toLowerCase();
  const hits = lesson.explain.keys.filter((k) => lower.includes(k.toLowerCase()));
  if (text.trim().length < 15 || hits.length === 0) {
    return {
      classification: "belum-paham",
      feedback: `Jawabanmu belum menyentuh inti pelajaran ini. Coba ingat lagi: ${lesson.goal} Tulis dengan bahasamu, tidak harus sempurna.`,
      misconception: "Inti konsepnya belum muncul dalam jawabanmu.",
      followUp: `Menurutmu, bagian mana dari tujuan ini yang paling terasa di hidupmu: ${lesson.goal}`,
    };
  }
  if (hits.length < Math.ceil(lesson.explain.keys.length / 2)) {
    return {
      classification: "paham-tapi-kurang-tepat",
      feedback: `Sebagian intinya sudah kamu sebut (${hits.join(", ")}). Yang belum tersentuh: ${lesson.explain.keys.filter((k) => !hits.includes(k)).join(", ")}.`,
      misconception: `Bagian yang hilang: ${lesson.explain.keys.filter((k) => !hits.includes(k)).join(", ")}.`,
      followUp: "Kalau konsep ini kamu terapkan besok, langkah terkecil apa yang akan kamu lakukan, dan kapan?",
    };
  }
  return {
    classification: "bukti-sementara",
    feedback: `Intinya kamu pegang dengan bahasamu sendiri (${hits.join(", ")}). Bukti sebenarnya nanti: ulangan berjeda dan praktik nyatanya.`,
    misconception: "",
    followUp: "Sekarang terapkan ke hidupmu: kapan situasi ini paling sering muncul, dan apa langkah terkecilmu saat itu?",
  };
}

type Step =
  | "saka" | "tujuan" | "inti" | "video" | "ajar" | "cek" | "cek2" | "tantangan" | "jelaskan" | "praktik"
  | "simulasi" | "hambatan" | "refleksi" | "penutup" | "selesai" | "ulangan" | "ulangan-selesai" | "tunda-selesai";
/** Empat fase sesi: pemula cukup tahu sedang di fase mana. */
const PHASES = [
  { name: "Pahami", steps: ["saka", "tujuan", "inti", "video", "ajar"] },
  { name: "Latihan", steps: ["cek", "cek2", "tantangan", "jelaskan", "simulasi"] },
  { name: "Praktik", steps: ["praktik", "hambatan", "refleksi", "penutup"] },
  { name: "Selesai", steps: ["selesai"] },
] as const;

function phaseOf(step: string): number {
  const i = PHASES.findIndex((ph) => (ph.steps as readonly string[]).includes(step));
  return i >= 0 ? i : 0;
}

const STEP_LABEL: Record<string, string> = {
  saka: "Video guru",
  tujuan: "Tujuan",
  inti: "Konsep inti",
  video: "Video topik",
  ajar: "Belajar + mode baca",
  cek: "Cek pemahaman",
  cek2: "Cek skenario",
  tantangan: "Pilih banyak",
  jelaskan: "Jelaskan kembali",
  praktik: "Praktik nyata",
  simulasi: "Simulasi",
  hambatan: "Hambatan",
  refleksi: "Refleksi",
  penutup: "Penutup singkat",
  selesai: "Selesai",
};

type CheckResult = "mandiri" | "dibantu" | "belum" | "skip";

function QuestionBlock(props: {
  title: string;
  q: CheckQ;
  seed: string;
  color: string;
  edge: string;
  nextLabel: string;
  onDone: (result: CheckResult, guess: boolean) => void;
}) {
  const shuffled = useMemo(
    () => shuffledOptions(props.q.options, props.q.answer, props.seed),
    [props.q, props.seed],
  );
  const [picked, setPicked] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [done, setDone] = useState(false);
  const shownAt = useRef(Date.now());
  const firstPickMs = useRef<number | null>(null);

  const result = (): CheckResult =>
    picked === shuffled.answer ? (hintsUsed === 0 ? "mandiri" : "dibantu") : "belum";
  const guess =
    picked === shuffled.answer &&
    hintsUsed === 0 &&
    firstPickMs.current !== null &&
    firstPickMs.current < 2000;

  return (
    <>
      <section aria-label={props.title} className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs font-extrabold text-[var(--accent)]">
          Pilih 1 jawaban yang paling tepat
        </p>
        <h2 className="font-display text-lg font-bold leading-snug">{props.q.q}</h2>
        <div className="mt-4 space-y-2.5">
          {shuffled.options.map((opt, i) => {
            const isPicked = picked === i;
            const isAnswer = i === shuffled.answer;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={isPicked}
                disabled={done}
                onClick={() => {
                  if (firstPickMs.current === null) firstPickMs.current = Date.now() - shownAt.current;
                  setPicked(i);
                }}
                className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold ${
                  done && isAnswer
                    ? "border-[var(--green)] bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100"
                    : done && isPicked && !isAnswer
                      ? "border-red-400 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100"
                      : isPicked
                        ? "border-[var(--accent)] bg-[var(--surface-2)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span>{opt}</span>
                  {isPicked && <Check size={20} aria-hidden className="shrink-0" />}
                </span>
              </button>
            );
          })}
        </div>
        {hintsUsed > 0 && (
          <div className="mt-4 space-y-2" aria-label="Petunjuk">
            {props.q.hints.slice(0, hintsUsed).map((h, i) => (
              <p key={i} className="flex gap-2 rounded-2xl bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                <Lightbulb size={18} aria-hidden className="shrink-0" /> Petunjuk {i + 1}: {h}
              </p>
            ))}
          </div>
        )}
        {done && (
          <p role="status" className="pop-in mt-4 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-bold">
            {picked === shuffled.answer
              ? guess
                ? "Benar, tapi sangat cepat — soal berikutnya memastikan ini bukan tebakan. "
                : hintsUsed === 0
                  ? "Benar tanpa petunjuk — mandiri. "
                  : "Benar dengan bantuan petunjuk — paham dengan bantuan. "
              : "Belum tepat, dan itu data yang berguna. "}
            {props.q.why}
          </p>
        )}
      </section>
      {!done ? (
        <>
          <BigButton color={props.color} edge={props.edge} disabled={picked === null} onClick={() => setDone(true)}>
            {picked === null ? "PILIH SATU JAWABAN DULU" : "PERIKSA JAWABANKU"}
          </BigButton>
          {hintsUsed < props.q.hints.length && (
            <GhostButton onClick={() => setHintsUsed(hintsUsed + 1)}>Minta petunjuk {hintsUsed + 1}</GhostButton>
          )}
          <button
            type="button"
            onClick={() => props.onDone("skip", false)}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 font-extrabold text-[var(--dim)]"
          >
            <SkipForward size={18} aria-hidden /> Lewati soal ini (tanpa bukti)
          </button>
        </>
      ) : (
        <BigButton color={props.color} edge={props.edge} onClick={() => props.onDone(result(), guess)}>
          {props.nextLabel}
        </BigButton>
      )}
    </>
  );
}


// Pemutar video tertanam malas-muat: yang tampil dulu hanya gambar sampul
// + tombol putar besar (ringan di HP lemah & hemat kuota). Iframe YouTube
// baru dibuat setelah diketuk. Bila sampul/iframe gagal, tampil pesan
// jujur + tombol coba lagi; materi tetap bisa dilanjutkan tanpa video.
function VideoCard(props: { video: LessonVideo; color: string }) {
  const { video } = props;
  const [playing, setPlaying] = useState(false);
  const [thumbOk, setThumbOk] = useState(true);
  const [frameFailed, setFrameFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  return (
    <section aria-label={`Video: ${video.title}`} className="pop-in overflow-hidden rounded-3xl bg-black shadow-sm">
      <div className="relative aspect-video w-full">
        {playing && !frameFailed ? (
          <iframe
            key={reloadKey}
            title={`Video ${video.title} dari ${video.channel}`}
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setFrameFailed(true)}
          />
        ) : (
          <button
            type="button"
            onClick={() => { setFrameFailed(false); setPlaying(true); }}
            aria-label={`Putar video ${video.title} dari ${video.channel}, durasi ${video.duration}`}
            className="absolute inset-0 block h-full w-full text-left"
          >
            {thumbOk ? (
              <img
                src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                onError={() => setThumbOk(false)}
                className="absolute inset-0 h-full w-full object-cover opacity-90"
              />
            ) : (
              <span className="absolute inset-0 block" style={{ background: props.color }} />
            )}
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 px-4 text-center text-white">
              <span className="play-pulse flex h-16 w-16 items-center justify-center rounded-full bg-red-600 shadow-lg">
                <Play size={32} aria-hidden fill="currentColor" />
              </span>
              <span className="font-display text-base font-bold drop-shadow">Ketuk untuk memutar di sini</span>
              <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-extrabold">{video.duration}</span>
            </span>
          </button>
        )}
      </div>
      <div className="space-y-1 bg-[var(--surface)] p-4">
        <p className="flex items-start gap-2 font-display text-base font-bold leading-snug">
          <Clapperboard size={19} aria-hidden className="mt-0.5 shrink-0 text-red-600" />
          {video.title}
        </p>
        <p className="text-sm font-bold text-[var(--dim)]">
          {video.channel} · {video.duration} · diputar di dalam aplikasi, tidak keluar situs
        </p>
        {video.note && <p className="text-sm font-bold text-[var(--dim)]">{video.note}</p>}
        {playing && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-[var(--dim)]">
            Video tidak jalan atau hanya berputar-putar?
            <button
              type="button"
              onClick={() => { setFrameFailed(false); setReloadKey(reloadKey + 1); }}
              className="min-h-11 font-extrabold text-[var(--accent)] underline"
            >
              Muat ulang video
            </button>
            atau tekan LANJUT BELAJAR — materinya tetap lengkap tanpa video.
          </p>
        )}
        {frameFailed && (
          <p role="alert" className="rounded-2xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-100">
            Video gagal dimuat (mungkin jaringan). Ketuk gambar untuk coba lagi — atau lanjut belajar, materinya tetap lengkap tanpa video.
          </p>
        )}
      </div>
    </section>
  );
}

// Tantangan pilih-banyak: dua jawaban benar dari empat pilihan.
// Petunjuk jumlah jelas + penghitung terpilih; penilaian tepat /
// sebagian / belum, dengan warna per pilihan setelah diperiksa.
function MultiBlock(props: {
  q: MultiQ;
  seed: string;
  color: string;
  edge: string;
  nextLabel?: string;
  onDone: () => void;
}) {
  const shuffled = useMemo(() => shuffledMulti(props.q, props.seed), [props.q, props.seed]);
  const need = shuffled.answers.length;
  const [picked, setPicked] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const correctPicked = picked.filter((i) => shuffled.answers.includes(i)).length;
  const wrongPicked = picked.length - correctPicked;
  const verdict =
    correctPicked === need && wrongPicked === 0
      ? "tepat"
      : correctPicked > 0
        ? "sebagian"
        : "belum";
  const toggle = (i: number) => {
    if (done) return;
    setPicked((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : prev.length < need ? [...prev, i] : prev,
    );
  };
  return (
    <>
      <section aria-label="Tantangan pilih semua yang benar" className="pop-in rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs font-extrabold text-[var(--accent)]">
          <Sparkles size={14} aria-hidden /> Pilih {need} jawaban yang benar — boleh lebih dari satu!
        </p>
        <h2 className="font-display text-lg font-bold leading-snug">{props.q.q}</h2>
        <p role="status" className="mt-1.5 text-sm font-extrabold text-[var(--dim)]">
          Terpilih {picked.length} dari {need}
          {picked.length === need && !done ? " — siap diperiksa" : ""}
        </p>
        <div className="mt-3 space-y-2.5">
          {shuffled.options.map((opt, i) => {
            const isPicked = picked.includes(i);
            const isAnswer = shuffled.answers.includes(i);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={isPicked}
                disabled={done}
                onClick={() => toggle(i)}
                className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold ${
                  done && isAnswer
                    ? "border-[var(--green)] bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100"
                    : done && isPicked && !isAnswer
                      ? "border-red-400 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100"
                      : isPicked
                        ? "border-[var(--accent)] bg-[var(--surface-2)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      isPicked ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] text-transparent"
                    }`}
                  >
                    <Check size={16} aria-hidden />
                  </span>
                  <span>{opt}</span>
                </span>
              </button>
            );
          })}
        </div>
        {done && (
          <p role="status" className="pop-in mt-4 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-bold">
            {verdict === "tepat"
              ? `Tepat semua, ${need} dari ${need}! `
              : verdict === "sebagian"
                ? `Sebagian benar: ${correctPicked} dari ${need} jawaban benar kamu pilih${wrongPicked > 0 ? `, tapi ${wrongPicked} pilihan lain keliru` : ""}. Yang berwarna hijau adalah jawaban benarnya. `
                : "Belum tepat kali ini — yang berwarna hijau adalah jawaban benarnya. "}
            {props.q.why}
          </p>
        )}
      </section>
      {!done ? (
        <>
          <BigButton color={props.color} edge={props.edge} disabled={picked.length !== need} onClick={() => setDone(true)}>
            {picked.length === need ? "PERIKSA JAWABANKU" : `PILIH ${need - picked.length} LAGI`}
          </BigButton>
          <button
            type="button"
            onClick={props.onDone}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 font-extrabold text-[var(--dim)]"
          >
            <SkipForward size={18} aria-hidden /> Lewati tantangan ini
          </button>
        </>
      ) : (
        <BigButton color={props.color} edge={props.edge} onClick={props.onDone}>
          {props.nextLabel ?? "LANJUT: JELASKAN KEMBALI"}
        </BigButton>
      )}
    </>
  );
}

/** Timer praktik: menemani langkah kecil. Terdistraksi bukan gagal —
 *  timer berhenti, napas sebentar, lalu lanjut atau kecilkan jadi 2 menit. */
function PracticeTimer(props: { heavy: boolean; color: string; edge: string }) {
  const [total, setTotal] = useState(props.heavy ? 120 : 300);
  const [left, setLeft] = useState(props.heavy ? 120 : 300);
  const [running, setRunning] = useState(false);
  const [distracted, setDistracted] = useState(0);
  const [started, setStarted] = useState(false);
  const done = left <= 0;
  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [running, done]);
  useEffect(() => {
    if (done && running) {
      setRunning(false);
      try { navigator.vibrate?.(200); } catch { /* perangkat tanpa getar */ }
    }
  }, [done, running]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const pick = (mins: number) => { setTotal(mins * 60); setLeft(mins * 60); setRunning(false); setStarted(false); };
  return (
    <section aria-label="Timer praktik" className="rounded-3xl bg-[var(--surface)] p-5 text-center shadow-sm">
      <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
        {done ? "Waktu selesai" : running ? "Sedang jalan — fokus ke langkah kecilmu" : "Timer menemani praktikmu"}
      </p>
      <p className="font-display mt-1 text-5xl font-bold tabular-nums" role="timer" aria-label={`Sisa waktu ${mm} menit ${ss} detik`}>
        {mm}:{ss}
      </p>
      <div className="mx-auto mt-3 h-2.5 max-w-xs overflow-hidden rounded-full bg-[var(--surface-2)]" aria-hidden>
        <div className="h-full rounded-full transition-all" style={{ background: props.color, width: `${total ? ((total - left) / total) * 100 : 0}%` }} />
      </div>
      {!running && !done && !started && (
        <div className="mt-3 flex justify-center gap-2" role="radiogroup" aria-label="Durasi timer">
          {[2, 5, 10].map((m) => (
            <Chip key={m} label={`${m} menit`} active={total === m * 60} onClick={() => pick(m)} />
          ))}
        </div>
      )}
      {distracted > 0 && !done && (
        <p role="status" className="mx-auto mt-3 max-w-sm rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-sm font-bold leading-relaxed">
          Tidak apa-apa, terdistraksi itu bukan gagal. Tarik napas, kembali ke langkah terkecilmu. Lanjut saat siap.
        </p>
      )}
      {done ? (
        <p role="status" className="mx-auto mt-3 max-w-sm text-sm font-bold leading-relaxed text-[var(--dim)]">
          Kerja bagus. Sekarang laporkan jujur di bawah, lalu refleksi sebentar.
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          <BigButton color={props.color} edge={props.edge} onClick={() => { setStarted(true); setRunning(!running); }}>
            {running ? "JEDA SEBENTAR" : started ? "LANJUT LAGI" : "MULAI TIMER"}
          </BigButton>
          {running && (
            <GhostButton onClick={() => { setRunning(false); setDistracted((d) => d + 1); }}>
              Saya terdistraksi
            </GhostButton>
          )}
          {!running && started && (
            <GhostButton onClick={() => pick(2)}>Kecilkan jadi 2 menit saja</GhostButton>
          )}
        </div>
      )}
    </section>
  );
}

export function LessonSession(props: {
  lesson: Lesson;
  heavy: boolean;
  profile: Profile | null;
  existing: LessonProgress | undefined;
  today: string;
  review: boolean;
  stepInfo: TodayStep;
  conditionLabel: string;
  plan: Plan | null;
  day: DayCondition;
  nextLesson: { id: string; title: string } | null;
  onSave: (id: string, p: LessonProgress) => void;
  onClose: () => void;
  onOpenLesson: (id: string) => void;
}) {
  const { lesson } = props;
  const meta = pathMeta(lesson.path);
  const deep = deepOf(lesson.id);
  const video = videoOf(lesson.id);
  const multiQ = MULTI[lesson.id];
  // Alur mengikuti anggaran waktu + kondisi (session.ts): hari berat
  // benar-benar 5 langkah inti, bukan 13 langkah berlabel 5 menit.
  const mode: SessionMode = props.stepInfo.mode;
  const ringkas = mode === "ringkas";
  const lengkap = mode === "lengkap";
  const stepOrder = sessionSteps(mode, lesson.path === "komunikasi") as Step[];
  const afterPraktik: Step = ringkas
    ? "penutup"
    : lengkap
      ? lesson.path === "komunikasi"
        ? "simulasi"
        : "hambatan"
      : "refleksi";
  const [step, setStep] = useState<Step>(
    props.review ? "ulangan" : ringkas ? "inti" : lengkap ? "saka" : "tujuan",
  );
  const [askOpen, setAskOpen] = useState(false);
  const askRef = useRef<HTMLDivElement>(null);
  const [prog, setProg] = useState<LessonProgress>(props.existing ?? freshLessonProgress());
  const [explainText, setExplainText] = useState("");
  const [explainResult, setExplainResult] = useState<{ cls: string; feedback: string; mode: string; misconception?: string; followUp?: string } | null>(null);
  const [explainRetry, setExplainRetry] = useState(false);
  const [judging, setJudging] = useState(false);
  const [obstacleText, setObstacleText] = useState("");
  const [sakaReply, setSakaReply] = useState("");
  const [replyMode, setReplyMode] = useState("");
  const [adjust, setAdjust] = useState<"" | "kecilkan" | "tetap" | "naikkan">("");
  const [reflection, setReflection] = useState(prog.reflection);
  const [ifTrigger, setIfTrigger] = useState(prog.ifTrigger || deep?.ifThen.trigger || "");
  const [ifAction, setIfAction] = useState(prog.ifAction || deep?.ifThen.action || "");
  const [ifError, setIfError] = useState("");
  const [postponeLabel, setPostponeLabel] = useState("");
  const [reviewMc, setReviewMc] = useState<{ result: CheckResult; guess: boolean } | null>(null);
  const [applied, setApplied] = useState<"" | "terjadi" | "sebagian" | "belum" | "dilewati">("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [checkGuess, setCheckGuess] = useState(false);
  const [preCheck, setPreCheck] = useState<"" | "belum" | "pernah" | "bisa">("");
  const [preText, setPreText] = useState("");
  const [preFeedback, setPreFeedback] = useState("");
  const [dialogText, setDialogText] = useState("");
  const [dialogResult, setDialogResult] = useState<{ cls: string; feedback: string; mode: string } | null>(null);
  const [ajarPage, setAjarPage] = useState(0);
  const [penutupPilihan, setPenutupPilihan] = useState<"" | "lanjut" | "kecilkan" | "belum">("");
  // Mode baca dari batang bawah tidak boleh menghilangkan tempat:
  // ingat langkah asal supaya ada jalan kembali yang jelas.
  const [readReturn, setReadReturn] = useState<Step | null>(null);

  // Setiap langkah baru mulai dari atas: tombol LANJUT ada di bawah, dan
  // tanpa ini pemula mendarat di tengah langkah berikutnya dan mengira
  // layarnya kosong/rusak.
  useEffect(() => {
    document.querySelector("main")?.scrollTo({ top: 0 });
  }, [step, ajarPage]);

  const attempt = (prog.reviewCount ?? 0) + (prog.postponeCount ?? 0);
  const check1: CheckQ = deep
    ? { ...lesson.check, options: deep.options1, answer: deep.answer1 }
    : lesson.check;

  const save = (patch: Partial<LessonProgress>) => {
    const next = { ...prog, ...patch, updatedAt: new Date().toISOString() };
    setProg(next);
    props.onSave(lesson.id, next);
    return next;
  };

  const logEvent = (base: LessonProgress, kind: string, result: string): LessonProgress["evidenceLog"] =>
    [...(base.evidenceLog ?? []), { date: props.today, kind, result }].slice(-40);

  const finish = (finalPatch: Partial<LessonProgress>) => {
    const merged = { ...prog, ...finalPatch };
    const skippedAll =
      merged.check === "skip" && (merged.check2 ?? "skip") === "skip" &&
      merged.explainClass === "skip" && merged.practice === "dilewati";
    const level = skippedAll
      ? "belum"
      : levelAfterSession({
          check: merged.check,
          check2: merged.check2 ?? "",
          explainClass: merged.explainClass,
          practice: merged.practice,
          guessFlag: merged.guessFlag ?? false,
        });
    // Bukti lama yang lebih tinggi (ingat/menerapkan) tidak diturunkan sesi ulang.
    const prevLevel = deriveLevel(prog);
    const keepPrev =
      prevLevel === "ingat" || prevLevel === "menerapkan" ? prevLevel : level;
    const status: LessonProgress["status"] = skippedAll
      ? "dilewati"
      : level === "belum"
        ? "perlu-diulang"
        : "bukti-sementara";
    save({
      ...finalPatch,
      status,
      level: keepPrev,
      reviewDue: tomorrowOf(props.today),
      reviewStage: 0,
      reviewDone: false,
      evidenceLog: logEvent(merged, "sesi", `${LEVEL_LABEL[level]} · praktik ${merged.practice || "-"}`),
    });
    setStep("selesai");
  };

  const judge = async (text: string): Promise<{ cls: LessonProgress["explainClass"]; feedback: string; mode: string; misconception: string; followUp: string }> => {
    try {
      const r = await Promise.race([
        api.tutorCheck({
          lessonTitle: lesson.title,
          concept: `${lesson.goal} ${lesson.teach.join(" ")} ${deep?.summary ?? ""}`.slice(0, 1500),
          prompt: lesson.explain.prompt,
          text,
          context: `${profileContext(props.profile)} Kondisi hari ini: ${props.conditionLabel}.`.slice(0, 400),
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
      ]);
      if (r.source !== "ai") {
        const local = localRubric(lesson, text);
        return { cls: local.classification, feedback: local.feedback, mode: `penilaian lokal — ${r.notice}`, misconception: local.misconception, followUp: local.followUp };
      }
      return { cls: r.classification, feedback: r.feedback, mode: "dinilai Guru AI", misconception: r.misconception, followUp: r.followUp };
    } catch {
      const local = localRubric(lesson, text);
      return { cls: local.classification, feedback: local.feedback, mode: "penilaian lokal (Guru AI tidak terjangkau)", misconception: local.misconception, followUp: local.followUp };
    }
  };

  const submitExplain = async () => {
    if (!explainText.trim()) return;
    setJudging(true);
    const r = await judge(explainText.trim());
    setJudging(false);
    setExplainResult({ cls: r.cls, feedback: r.feedback, mode: r.mode, misconception: r.misconception, followUp: r.followUp });
    save({ explainClass: r.cls });
  };

  const submitReview = async () => {
    if (!explainText.trim() || !reviewMc || !applied) return;
    setJudging(true);
    const r = await judge(explainText.trim());
    setJudging(false);
    setExplainResult({ cls: r.cls, feedback: r.feedback, mode: r.mode });
    const outcome = reviewOutcome({
      today: props.today,
      stage: prog.reviewStage ?? 0,
      mcCorrect: reviewMc.result === "mandiri" || reviewMc.result === "dibantu",
      mcHints: reviewMc.result === "dibantu" ? 1 : 0,
      explainClass: r.cls,
      applied,
      practiceDoneBefore: prog.practice === "selesai",
    });
    setReviewMessage(
      `${outcome.message} Ulangan berikutnya: ${prettyDateId(outcome.nextDue)}.`,
    );
    save({
      explainClass: r.cls,
      level: outcome.level,
      status: outcome.status,
      reviewDue: outcome.nextDue,
      reviewStage: outcome.nextStage,
      reviewDone: outcome.level === "ingat" || outcome.level === "menerapkan",
      reviewCount: (prog.reviewCount ?? 0) + 1,
      lastReviewDate: props.today,
      appliedReport: applied,
      evidenceLog: logEvent(prog, "ulangan", `${LEVEL_LABEL[outcome.level]} · rencana ${applied}`),
    });
    setStep("ulangan-selesai");
  };

  const postpone = (days: 1 | 3) => {
    const { reviewDue, label } = postponeReview(props.today, days);
    save({
      reviewDue,
      reviewDone: false,
      postponeCount: (prog.postponeCount ?? 0) + 1,
      evidenceLog: logEvent(prog, "tunda-ulangan", `ke ${reviewDue}`),
    });
    setPostponeLabel(label);
    setStep("tunda-selesai");
  };

  const submitObstacle = async () => {
    const text = obstacleText.trim();
    save({ obstacle: text });
    if (!text) {
      setSakaReply("Tidak apa-apa kalau hari ini tidak ada hambatan yang mau diceritakan. Target besok tetap seperti rencana jika–makamu.");
      setReplyMode("");
      return;
    }
    setJudging(true);
    try {
      const r = await Promise.race([
        api.companionReply({
          obstacle: text,
          energy: props.conditionLabel.slice(0, 20),
          focusName: meta.name,
          stageTitle: lesson.title,
          context: `${profileContext(props.profile)} Kondisi hari ini: ${props.conditionLabel}. Rencana jika–maka: ${ifTrigger}, ${ifAction}.`.slice(0, 400),
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
      ]);
      if (r.source !== "ai" || !r.reply) throw new Error(r.notice || "ai_unavailable");
      setSakaReply(r.reply);
      setReplyMode("tanggapan Guru AI");
    } catch (e) {
      setSakaReply(
        `Terima kasih sudah jujur soal hambatan itu. Hambatan bukan tanda gagal — itu petunjuk untuk menyesuaikan target. Untuk “${lesson.title}”, versi terkecilnya: ${lesson.heavy} Rencana jika–makamu besok kita kecilkan ke versi itu bila kamu memilihnya di bawah.`,
      );
      const notice = e instanceof Error && e.message !== "timeout" && e.message !== "ai_unavailable" ? e.message : "";
      setReplyMode(notice ? `tanggapan lokal — ${notice}` : "tanggapan lokal (Guru AI tidak terjangkau)");
    }
    setJudging(false);
  };

  const stepIdx = stepOrder.indexOf(step);
  const level = deriveLevel(prog);
  // Memori pembelajaran: kelemahan/hambatan/praktik gagal sebelumnya
  // mengubah sesi ini secara terlihat, bukan sekadar disimpan.
  const memoryNotes: string[] = [];
  if (props.existing?.obstacle) memoryNotes.push(`Hambatan terakhirmu di pelajaran ini: “${props.existing.obstacle}” — praktik hari ini kusesuaikan ukurannya karenanya.`);
  if (props.existing?.practice === "belum" || props.existing?.practice === "dilewati") memoryNotes.push("Praktik sebelumnya belum terjadi, jadi hari ini kita pakai versi terkecil dulu.");
  if (props.existing?.check === "belum" || props.existing?.check2 === "belum") memoryNotes.push("Cek sebelumnya belum tepat di bagian konsep/skenario, jadi aku mulai dari contoh sebelum teori.");
  if (props.existing?.explainClass === "belum-paham") memoryNotes.push("Penjelasan sebelumnya belum menyentuh inti, jadi kali ini kita pakai kasus nyata sebagai jembatan.");
  if (props.existing?.guessFlag) memoryNotes.push("Ada jawaban cepat yang mungkin tebakan sebelumnya, jadi cek hari ini kupastikan lewat skenario.");
  const memoryContext = memoryNotes.join(" ");

  const nameCall = props.profile?.name ? `, ${props.profile.name}` : "";
  const stageLines: string[] = [
    `Halo${nameCall}, aku ${meta.teacher}, gurumu hari ini. Satu hal saja kita pelajari: ${lesson.title}. Tujuannya: ${lesson.goal}`,
    props.profile && props.plan
      ? whyThisLesson({ profile: props.profile, plan: props.plan, lesson })
      : `Pelajaran ini bagian dari jalur ${meta.name}, disusun berurutan dari dasar supaya tidak ada fondasi yang terlewat.`,
    memoryNotes[0] ??
      `Kondisimu hari ini kubaca sebagai ${props.conditionLabel}, jadi sesinya ${props.stepInfo.estimateLabel} (${props.stepInfo.sizeLabel}, ${props.stepInfo.stepCount} langkah). Praktik nyatanya: ${props.stepInfo.practiceText}`,
    `Alurnya ${props.stepInfo.estimateLabel}: ${props.stepInfo.flowLabel.toLowerCase()}. Bingung di tengah? Ketuk Tanya ${meta.teacher} bebas di batang bawah; aku menjawab dengan konteks materimu dan hidupmu. Siap? Kita mulai pelan-pelan.`,
  ];

  const readSegments: SpeechSegment[] = [
    { heading: "Tujuan pelajaran", text: lesson.goal },
    ...lesson.teach.map((para, i) => ({ heading: `Konsep inti, bagian ${i + 1}`, text: para })),
    ...(deep
      ? [
          {
            heading: "Istilah kunci",
            text: deep.terms.map(([term, def]) => `${term}: ${def}`).join(" "),
          },
          {
            heading: "Cara menjalankannya, bertahap",
            text: deep.steps.map((st, i) => `Langkah ${i + 1}. ${st}`).join(" "),
          },
        ]
      : []),
    { heading: "Contoh nyata", text: lesson.example },
    ...(props.profile && props.plan
      ? [
          {
            heading: "Untuk hidupmu sendiri",
            personal: true,
            text: personalExample({
              profile: props.profile,
              plan: props.plan,
              day: props.day,
              lesson,
              ifThen: deep?.ifThen ?? null,
              prior: props.existing ?? null,
            }),
          },
        ]
      : []),
    ...(deep ? [{ heading: "Studi kasus", text: deep.caseText }] : []),
    { heading: "Yang sering keliru", text: lesson.myth },
    ...(deep ? [{ heading: "Ringkasan", text: deep.summary }] : []),
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
     <div className="min-h-0 flex-1 overflow-y-auto pb-6">
      <button type="button" onClick={props.onClose} className="mb-3 flex min-h-11 items-center gap-1.5 px-1 font-extrabold text-[var(--accent)]">
        <ArrowLeft size={19} aria-hidden /> Kembali
      </button>

      <div className="rounded-3xl px-4 py-3 text-white" style={{ background: meta.color }}>
        <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">{meta.name}</p>
        <h1 className="font-display mt-0.5 text-lg font-bold leading-tight">{lesson.title}</h1>
        <p className="mt-1 text-sm font-bold opacity-90">
          {props.review
            ? `Ulangan ${REVIEW_ESTIMATE.estimateLabel} dari ingatan`
            : `${props.stepInfo.estimateLabel} · ${props.stepInfo.stepCount} langkah${ringkas ? " · hari berat: intinya saja" : ""}`}
          {props.existing && level ? ` · bukti: ${LEVEL_LABEL[level]}` : ""}
        </p>
      </div>

      {!props.review && (
        <div
          className="mt-3"
          aria-label={`Fase ${phaseOf(step) + 1} dari 4: ${PHASES[phaseOf(step)]?.name}. Langkah ${stepIdx + 1} dari ${stepOrder.length}: ${step === "saka" ? `Video ${meta.teacher}` : STEP_LABEL[step]}`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-[15px] font-bold">
              {PHASES[phaseOf(step)]?.name}
              <span className="font-bold text-[var(--dim)]">
                {" "}· {step === "saka" ? `Video ${meta.teacher}` : STEP_LABEL[step]}
              </span>
            </p>
            <p className="shrink-0 text-sm font-extrabold text-[var(--dim)]">
              {stepIdx >= 0 ? `${stepIdx + 1} dari ${stepOrder.length}` : "opsional"}
            </p>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]" aria-hidden>
            <div
              className="h-full rounded-full transition-all"
              style={{
                background: meta.color,
                width: `${stepIdx >= 0 ? Math.round(((stepIdx + 1) / stepOrder.length) * 100) : 8}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="mt-4 space-y-4">
        {step === "saka" && (
          <>
            <TeacherStage
              teacher={meta.teacher}
              title={lesson.title}
              lines={stageLines}
              personalLines={[Boolean(nameCall), Boolean(props.profile && props.plan), true, false]}
              color={meta.color}
              edge={meta.edge}
            />
            <BigButton color={meta.color} edge={meta.edge} onClick={() => setStep("tujuan")}>
              LANJUT
            </BigButton>
            <GhostButton onClick={() => setStep("tujuan")}>
              Lewati video {meta.teacher}, langsung tujuan
            </GhostButton>
          </>
        )}

        {step === "inti" && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={`Satu konsep saja hari ini, tapi benar-benar kita pegang: ${lesson.goal}`}
            />
            <section aria-label="Konsep inti" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">Konsep intinya</h2>
              <p className="mt-2 font-semibold leading-relaxed">{lesson.teach[0]}</p>
              {deep && (
                <p className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-semibold leading-relaxed">
                  Ringkasnya: {deep.summary}
                </p>
              )}
              <p className="mt-3 font-semibold leading-relaxed">{lesson.myth}</p>
            </section>
            <details className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <summary className="font-display min-h-11 cursor-pointer text-base font-bold">
                Materi lengkapnya tetap ada di sini (opsional, +±3 menit)
              </summary>
              <div className="mt-3 space-y-3 font-semibold leading-relaxed">
                {lesson.teach.slice(1).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
                {deep && (
                  <>
                    <dl className="space-y-2">
                      {deep.terms.map(([term, def]) => (
                        <div key={term}>
                          <dt className="font-display font-bold">{term}</dt>
                          <dd className="text-[var(--dim)]">{def}</dd>
                        </div>
                      ))}
                    </dl>
                    <ol className="list-decimal space-y-1.5 pl-5">
                      {deep.steps.map((s2, i) => (
                        <li key={i}>{s2}</li>
                      ))}
                    </ol>
                    <p>{deep.caseText}</p>
                  </>
                )}
                <p>{lesson.example}</p>
                <p className="text-xs font-bold text-[var(--dim)]">
                  Tidak membukanya hari ini tidak apa-apa: ia tetap tersedia di pelajaran ini dan ulangan besok menanyakan intinya dari ingatan.
                </p>
              </div>
            </details>
            <BigButton color={meta.color} edge={meta.edge} onClick={() => setStep("cek")}>
              CEK PEMAHAMANKU
            </BigButton>
            <GhostButton onClick={() => finish({ check: "skip", check2: "skip", explainClass: "skip", practice: "dilewati" })}>
              Lewati pelajaran ini (tanpa bukti)
            </GhostButton>
          </>
        )}

        {step === "tujuan" && (
          <>
            <TeacherBubble teacher={meta.teacher} text={`Hari ini satu hal saja: ${lesson.goal}`} />
            {props.profile && props.plan && (
              <details className="rounded-3xl bg-[var(--surface-2)] px-5 py-3">
                <summary className="font-display flex min-h-11 cursor-pointer items-center text-base font-bold">
                  Kenapa pelajaran ini untuk hidupmu?
                </summary>
                <p className="pb-2 font-semibold leading-relaxed">
                  {whyThisLesson({ profile: props.profile, plan: props.plan, lesson })}
                </p>
              </details>
            )}
            {memoryNotes.length > 0 && (
              <section aria-label="Yang guru ingat tentangmu" className="rounded-3xl border-2 border-dashed border-[var(--accent)] bg-[var(--surface)] p-5">
                <h2 className="font-display text-lg font-bold">Yang kuingat tentangmu</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-semibold">
                  {memoryNotes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-label="Cek awal" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">Sebelum kuajarkan, jawab dulu dengan bahasamu</h2>
              <p className="mt-1 font-semibold">{lesson.explain.prompt}</p>
              <p className="mt-1 text-sm font-bold text-[var(--dim)]">
                Satu ketuk saja cukup — jawabanmu menentukan cara mengajarku. Belum tahu juga jawaban yang jujur.
              </p>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Pengetahuan awalmu">
                <Chip label="Aku belum tahu" active={preCheck === "belum"} onClick={() => { setPreCheck("belum"); setPreFeedback("Baik, jujur belum tahu — itu titik mulai terbaik. Kita mulai benar-benar dari dasar: istilah dulu, lalu konsepnya pelan-pelan."); }} />
                <Chip label="Pernah dengar, belum bisa" active={preCheck === "pernah"} onClick={() => { setPreCheck("pernah"); setPreFeedback("Sebagian sudah pernah kamu dengar. Kita mulai dari contoh nyata supaya yang pernah didengar jadi bisa dipakai, lalu konsepnya diluruskan."); }} />
                <Chip label="Sudah bisa menjelaskan" active={preCheck === "bisa"} onClick={() => { setPreCheck("bisa"); setPreFeedback("Kamu merasa sudah bisa. Materi kubuka ringkas, lalu buktikan di cek tanpa petunjuk — buktinya dari sana, bukan dari pengakuan ini."); }} />
              </div>
              <label className="mt-3 block">
                <span className="sr-only">Jawaban awalmu sebelum diajarkan</span>
                <textarea
                  aria-label="Jawaban awalmu sebelum diajarkan"
                  value={preText}
                  onChange={(e) => setPreText(e.target.value)}
                  rows={2}
                  maxLength={2000}
                  placeholder="Tulis sebisamu, tidak harus benar…"
                  className="w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
                />
              </label>
              {preFeedback && (
                <p role="status" className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-semibold">{preFeedback}</p>
              )}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!preText.trim()}
                  onClick={() => {
                    const r = localRubric(lesson, preText.trim());
                    const lvl = r.classification === "bukti-sementara" ? "bisa" : r.classification === "paham-tapi-kurang-tepat" ? "pernah" : "belum";
                    setPreCheck(lvl);
                    setPreFeedback(
                      lvl === "bisa"
                        ? `Jawaban awalmu sudah menyentuh inti (${r.feedback}) Materi kubuka ringkas, lalu buktikan di cek tanpa petunjuk dan dialog lanjutan.`
                        : lvl === "pernah"
                          ? `Sebagian sudah kamu pegang. ${r.misconception} Kita mulai dari contoh nyata supaya yang pernah kamu dengar jadi bisa dipakai, lalu konsepnya diluruskan.`
                          : `Belum menyentuh inti, dan itu titik mulai yang jelas. ${r.misconception} Kita mulai benar-benar dari dasar: istilah dulu, lalu konsepnya pelan-pelan. Tidak ada yang dianggap sudah kamu kuasai.`,
                    );
                  }}
                  className="btn-chunky font-display min-h-11 rounded-3xl px-4 py-3 font-bold text-white disabled:opacity-50"
                  style={{ background: meta.color, ["--btn-edge" as string]: meta.edge }}
                >
                  KIRIM JAWABAN AWAL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreCheck("belum");
                    setPreFeedback("Baik, jujur belum tahu — itu titik mulai terbaik. Kita mulai benar-benar dari dasar: istilah dulu, lalu konsepnya pelan-pelan.");
                  }}
                  className="font-display min-h-11 rounded-3xl border-2 border-[var(--border)] px-4 py-3 font-bold text-[var(--dim)]"
                >
                  Aku belum tahu
                </button>
              </div>
            </section>
            <details className="rounded-3xl bg-[var(--surface)] px-5 py-3 shadow-sm">
              <summary className="font-display flex min-h-11 cursor-pointer items-center text-base font-bold">
                Ukuran sesimu hari ini: {props.stepInfo.estimateLabel} ({props.stepInfo.sizeLabel}) — kenapa segini?
              </summary>
              <ul className="list-disc space-y-1 pb-2 pl-5 font-semibold">
                {props.stepInfo.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
                <li>{props.stepInfo.windowLabel}</li>
                <li>Alur sesi {props.stepInfo.estimateLabel}: {props.stepInfo.flowLabel}.</li>
              </ul>
            </details>
            {mode === "standar" && (
              <>
                <details className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                  <summary className="font-display min-h-11 cursor-pointer text-base font-bold">
                    Video {meta.teacher} (opsional, +±1 menit di luar janji sesi)
                  </summary>
                  <div className="mt-3">
                    <TeacherStage teacher={meta.teacher} title={lesson.title} lines={stageLines} personalLines={[Boolean(nameCall), Boolean(props.profile && props.plan), true, false]} color={meta.color} edge={meta.edge} />
                  </div>
                </details>
                {video && (
                  <details className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                    <summary className="font-display min-h-11 cursor-pointer text-base font-bold">
                      Video topik {video.duration} (opsional, di luar janji sesi)
                    </summary>
                    <p className="mb-3 mt-2 font-semibold">
                      Dari {video.channel}: “{video.title}”. {video.why} Menonton tidak dihitung bukti; materinya tetap lengkap tanpa video.
                    </p>
                    <VideoCard video={video} color={meta.color} />
                  </details>
                )}
              </>
            )}
            <BigButton
              color={meta.color}
              edge={meta.edge}
              disabled={!preCheck}
              onClick={() => { setAjarPage(0); setStep(mode === "standar" ? "ajar" : "video"); }}
            >
              {!preCheck
                ? "PILIH CEK AWAL DULU DI ATAS"
                : mode === "standar"
                  ? "MULAI BELAJAR"
                  : "MULAI: NONTON VIDEO TOPIK"}
            </BigButton>
            <GhostButton onClick={() => finish({ check: "skip", check2: "skip", explainClass: "skip", practice: "dilewati" })}>
              Lewati pelajaran ini (tanpa bukti)
            </GhostButton>
          </>
        )}


        {step === "video" && !video && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text="Untuk pelajaran ini belum ada video topik yang terverifikasi bisa diputar di dalam aplikasi, jadi tidak kupasang video asal-asalan. Video gurumu sudah membuka sesi tadi; materinya tetap lengkap dan bisa kubacakan lewat mode baca."
            />
            <BigButton color={meta.color} edge={meta.edge} onClick={() => { setAjarPage(0); setStep("ajar"); }}>
              LANJUT + MODE BACA
            </BigButton>
          </>
        )}

        {step === "video" && video && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={`Video topiknya dari ${video.channel}: “${video.title}” (${video.duration}). ${video.why} ${
                Number(video.duration.split(":")[0]) >= 4
                  ? "Di dalam sesi ini cukup tonton 2–3 menit pertamanya agar janji waktunya tetap jujur; sisanya boleh kapan pun di luar sesi. "
                  : ""
              }Menonton tidak dihitung bukti dan boleh dilewati — buktinya tetap dari cek, penjelasan, dan praktikmu.`}
            />
            <VideoCard video={video} color={meta.color} />
            <BigButton color={meta.color} edge={meta.edge} onClick={() => { setAjarPage(0); setStep("ajar"); }}>
              LANJUT BELAJAR
            </BigButton>
            <GhostButton onClick={() => { setAjarPage(0); setStep("ajar"); }}>
              Lewati video topik, langsung materi
            </GhostButton>
          </>
        )}

        {step === "ajar" && (
          <>
            {readReturn && readReturn !== "ajar" && (
              <button
                type="button"
                onClick={() => { const back = readReturn; setReadReturn(null); setStep(back); }}
                className="btn-chunky font-display flex min-h-12 w-full items-center justify-center gap-2 rounded-3xl px-5 py-3 font-bold text-white"
                style={{ background: meta.color, ["--btn-edge" as string]: meta.edge }}
              >
                <ArrowLeft size={20} aria-hidden /> Kembali ke langkahmu: {STEP_LABEL[readReturn] ?? readReturn}
              </button>
            )}
            <ReadAloud teacher={meta.teacher} segments={readSegments} color={meta.color} edge={meta.edge} />
            <div className="flex items-center justify-between" aria-label={`Materi bagian ${ajarPage + 1} dari ${lengkap ? 3 : 2}`}>
              <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
                Materi · bagian {ajarPage + 1} dari {lengkap ? 3 : 2}
              </p>
              <div className="flex gap-1.5" aria-hidden>
                {(lengkap ? [0, 1, 2] : [0, 1]).map((i) => (
                  <span key={i} className={`h-2.5 w-8 rounded-full ${i <= ajarPage ? "bg-[var(--accent)]" : "bg-[var(--surface-2)]"}`} />
                ))}
              </div>
            </div>

            {ajarPage === 0 && (
              <>
                {preCheck === "bisa" && deep && (
                  <section aria-label="Ringkasan untuk yang sudah bisa" className="rounded-3xl bg-[var(--surface-2)] p-5">
                    <h2 className="font-display text-lg font-bold">Karena kamu sudah bisa: ringkasannya dulu</h2>
                    <p className="mt-1 font-semibold leading-relaxed">{deep.summary}</p>
                    <p className="mt-2 text-sm font-bold text-[var(--dim)]">Baca konsepnya untuk memastikan tidak ada yang terlewat, lalu buktikan di cek tanpa petunjuk.</p>
                  </section>
                )}
                <section aria-label="Konsep inti" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                  <h2 className="font-display text-lg font-bold">Konsep inti — satu ide dulu</h2>
                  <p className="mt-1 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-semibold leading-relaxed">
                    Tujuan kita: {lesson.goal} Baca pelan-pelan, tidak perlu menghafal kalimatnya — yang penting idenya masuk.
                  </p>
                  {lesson.teach.map((para, i) => (
                    <div key={i} className="mt-4 flex gap-3">
                      <span aria-hidden className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: meta.color }}>
                        {i + 1}
                      </span>
                      <p className="min-w-0 font-semibold leading-relaxed">{para}</p>
                    </div>
                  ))}
                </section>
                {deep && (
                  <section aria-label="Istilah kunci" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                    <h2 className="font-display text-lg font-bold">Istilah kunci</h2>
                    <dl className="mt-2 space-y-2">
                      {deep.terms.map(([term, def]) => (
                        <div key={term}>
                          <dt className="font-display font-bold">{term}</dt>
                          <dd className="font-semibold text-[var(--dim)]">{def}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}
              </>
            )}

            {ajarPage === 1 && (
              <>
                {deep && (
                  <section aria-label="Langkah bertahap" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                    <h2 className="font-display text-lg font-bold">Cara menjalankannya, bertahap</h2>
                    <ol className="mt-2 list-decimal space-y-2 pl-5 font-semibold leading-relaxed">
                      {deep.steps.map((s2, i) => (
                        <li key={i}>{s2}</li>
                      ))}
                    </ol>
                  </section>
                )}
                <section aria-label="Contoh nyata" className="rounded-3xl bg-[var(--surface-2)] p-5">
                  <h2 className="font-display text-lg font-bold">Contoh nyata</h2>
                  <p className="mt-1 text-sm font-bold text-[var(--dim)]">{props.stepInfo.exampleNote}</p>
                  <p className="mt-1 font-semibold leading-relaxed">{lesson.example}</p>
                </section>
                {props.profile && props.plan && (
                  <section aria-label="Contoh untuk hidupmu" className="rounded-3xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5">
                    <h2 className="font-display text-lg font-bold">Untuk hidupmu sendiri</h2>
                    <p className="mt-1 font-semibold leading-relaxed">
                      {personalExample({ profile: props.profile, plan: props.plan, day: props.day, lesson, ifThen: deep?.ifThen ?? null, prior: props.existing ?? null })}
                    </p>
                  </section>
                )}
                {!lengkap && (
                  <details className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                    <summary className="font-display min-h-11 cursor-pointer text-base font-bold">
                      Studi kasus, yang sering keliru &amp; ringkasan (opsional, +±1 menit)
                    </summary>
                    <div className="mt-3 space-y-3 font-semibold leading-relaxed">
                      {deep && <p>{deep.caseText}</p>}
                      <p>{lesson.myth}</p>
                      {deep && <p>Ringkasan: {deep.summary}</p>}
                      <p className="text-xs font-bold text-[var(--dim)]">Referensi: {lesson.ref}</p>
                    </div>
                  </details>
                )}
              </>
            )}

            {ajarPage === 2 && (
              <>
                {deep && (
                  <section aria-label="Studi kasus" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                    <h2 className="font-display text-lg font-bold">Studi kasus</h2>
                    <p className="mt-1 font-semibold leading-relaxed">{deep.caseText}</p>
                  </section>
                )}
                <section aria-label="Miskonsepsi" className="rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-5">
                  <h2 className="font-display text-lg font-bold">Yang sering keliru</h2>
                  <p className="mt-1 font-semibold leading-relaxed">{lesson.myth}</p>
                </section>
                {deep && (
                  <section aria-label="Ringkasan" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                    <h2 className="font-display text-lg font-bold">Ringkasan</h2>
                    <p className="mt-1 font-semibold leading-relaxed">{deep.summary}</p>
                  </section>
                )}
                <p className="text-xs font-bold text-[var(--dim)]">Referensi: {lesson.ref}</p>
              </>
            )}

            {ajarPage < (lengkap ? 2 : 1) ? (
              <BigButton color={meta.color} edge={meta.edge} onClick={() => { setAjarPage(ajarPage + 1); document.querySelector("main")?.scrollTo({ top: 0 }); }}>
                {ajarPage === 0 ? "LANJUT: CARA & CONTOH" : "LANJUT: KASUS & RINGKASAN"}
              </BigButton>
            ) : (
              <BigButton color={meta.color} edge={meta.edge} onClick={() => { setReadReturn(null); setStep("cek"); }}>
                CEK PEMAHAMANKU
              </BigButton>
            )}
            {ajarPage > 0 && (
              <GhostButton onClick={() => setAjarPage(ajarPage - 1)}>Kembali ke bagian sebelumnya</GhostButton>
            )}
          </>
        )}

        {step === "cek" && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={
                ringkas
                  ? "Satu cek saja di sesi ringkas ini: konsep intinya. Ada petunjuk bertangga; memakai petunjuk tercatat sebagai paham dengan bantuan, bukan kegagalan. Cek skenario dan jelaskan kembali tidak masuk sesi ini dan tidak memberi bukti — ulangan besok yang mengujinya."
                  : "Cek pertama: konsep intinya. Ada petunjuk bertangga; memakai petunjuk tercatat sebagai paham dengan bantuan, bukan kegagalan."
              }
            />
            <QuestionBlock
              title="Soal cek pertama"
              q={check1}
              seed={`${lesson.id}-cek1-${attempt}`}
              color={meta.color}
              edge={meta.edge}
              nextLabel={ringkas ? "LANJUT: PRAKTIK TERKECIL" : "LANJUT: SOAL SKENARIO"}
              onDone={(result, guess) => {
                setCheckGuess(guess);
                if (ringkas) {
                  // Langkah yang tidak masuk sesi ringkas dicatat
                  // dilewati tanpa bukti, bukan dianggap paham.
                  save({ check: result, check2: "skip", explainClass: "skip", guessFlag: guess });
                  setStep("praktik");
                } else {
                  save({ check: result, guessFlag: guess });
                  setStep("cek2");
                }
              }}
            />
          </>
        )}

        {step === "cek2" && deep && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={
                checkGuess
                  ? "Soal skenario ini memastikan jawaban cepatmu tadi bukan tebakan: terapkan konsepnya pada situasi nyata."
                  : "Soal kedua berbentuk skenario: bukan menghafal kalimat materi, tapi menerapkan konsepnya pada situasi nyata."
              }
            />
            <QuestionBlock
              title="Soal cek skenario"
              q={deep.check2}
              seed={`${lesson.id}-cek2-${attempt}`}
              color={meta.color}
              edge={meta.edge}
              nextLabel={mode === "standar" ? "LANJUT: JELASKAN KEMBALI" : "LANJUT: TANTANGAN PILIH BANYAK"}
              onDone={(result, guess) => {
                save({ check2: result, guessFlag: checkGuess && result !== "mandiri" ? true : guess });
                // Tantangan pilih banyak opsional di sesi standar
                // (tersedia di layar selesai, +±1 menit).
                setStep(mode !== "standar" && multiQ ? "tantangan" : "jelaskan");
              }}
            />
          </>
        )}


        {step === "tantangan" && multiQ && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text="Tantangan seru: kali ini jawabannya tidak cuma satu. Pilih semua yang benar — ada dua jawaban benar. Ini latihan penguat, bukan penentu bukti."
            />
            <MultiBlock
              q={multiQ}
              seed={`${lesson.id}-multi-${attempt}`}
              color={meta.color}
              edge={meta.edge}
              nextLabel={mode === "standar" ? "KEMBALI KE RINGKASAN" : undefined}
              onDone={() => setStep(mode === "standar" ? "selesai" : "jelaskan")}
            />
          </>
        )}

        {step === "jelaskan" && (
          <>
            <TeacherBubble teacher={meta.teacher} text={lesson.explain.prompt} />
            {explainRetry && deep && (
              <section aria-label="Cara lain memahami" className="rounded-3xl bg-[var(--surface-2)] p-5">
                <h2 className="font-display text-lg font-bold">Kita ganti cara: mulai dari kasusnya</h2>
                <p className="mt-1 font-semibold leading-relaxed">{deep.caseText}</p>
                <p className="mt-2 font-semibold leading-relaxed">
                  Sekarang jelaskan dengan meniru pola kasus itu memakai situasimu sendiri. Ringkasannya: {deep.summary}
                </p>
                <p className="font-display mt-3 font-bold">Contoh terkerjakan, ikuti urutannya:</p>
                <ol className="mt-1 list-decimal space-y-1 pl-5 font-semibold leading-relaxed">
                  {deep.steps.map((st, i) => (
                    <li key={i}>{st}</li>
                  ))}
                </ol>
                <p className="mt-2 text-sm font-bold text-[var(--dim)]">
                  Metodeku berubah karena jawabanmu: dari teori ke kasus dan contoh terkerjakan. Kalau masih macet, ketuk Tanya {meta.teacher} bebas di atas dan ceritakan bagian yang membingungkan.
                </p>
              </section>
            )}
            {!explainResult && (
              <div>
                <p className="mb-2 text-sm font-extrabold text-[var(--dim)]">Bingung mulai dari mana? Ketuk kerangka kalimat ini, lalu lanjutkan dengan bahasamu:</p>
                <div className="flex flex-wrap gap-2">
                  {["Menurutku intinya adalah…", "Ini penting karena…", "Di hidupku, contohnya…"].map((starter) => (
                    <Chip
                      key={starter}
                      label={starter}
                      active={false}
                      onClick={() => setExplainText((prev) => (prev.trim() ? `${prev.trim()} ${starter} ` : `${starter} `))}
                    />
                  ))}
                </div>
              </div>
            )}
            <label className="block">
              <span className="font-display text-base font-bold">Jawabanmu dengan bahasa sendiri</span>
              <textarea
                value={explainText}
                onChange={(e) => setExplainText(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Tulis seperti menjelaskan ke teman…"
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
              />
            </label>
            {explainResult && (
              <section aria-label="Hasil penilaian" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                <p className="font-display text-lg font-bold">{CLASS_LABEL[explainResult.cls]}</p>
                <p className="mt-1 font-semibold leading-relaxed">{explainResult.feedback}</p>
                {explainResult.misconception && (
                  <p className="mt-2 rounded-2xl bg-amber-50 px-4 py-2.5 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                    Yang perlu diluruskan: {explainResult.misconception}
                  </p>
                )}
                <p className="mt-2 text-xs font-bold text-[var(--dim)]">{explainResult.mode}</p>
              </section>
            )}
            {explainResult?.followUp && !dialogResult && (
              <section aria-label="Dialog lanjutan dengan guru" className="rounded-3xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5">
                <h2 className="font-display text-lg font-bold">{meta.teacher} bertanya lagi</h2>
                <p className="mt-1 font-semibold leading-relaxed">{explainResult.followUp}</p>
                {!lengkap && (
                  <p className="mt-1 text-sm font-bold text-[var(--dim)]">
                    Dialog lanjutan ini opsional (+±2 menit di luar janji sesi {props.stepInfo.estimateLabel}). Melewatinya tidak mengurangi bukti penjelasanmu di atas — tombol LANJUT di bawah tetap bisa diketuk.
                  </p>
                )}
                <label className="mt-3 block">
                  <span className="sr-only">Jawaban dialog lanjutanmu</span>
                  <textarea
                    aria-label="Jawaban dialog lanjutanmu"
                    value={dialogText}
                    onChange={(e) => setDialogText(e.target.value)}
                    rows={3}
                    maxLength={2000}
                    placeholder="Jawab dengan situasimu sendiri…"
                    className="w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
                  />
                </label>
                <button
                  type="button"
                  disabled={!dialogText.trim() || judging}
                  onClick={async () => {
                    setJudging(true);
                    const r = await judge(dialogText.trim());
                    setJudging(false);
                    setDialogResult({ cls: r.cls, feedback: r.feedback, mode: r.mode });
                    // Dialog yang lemah menurunkan bukti penjelasan; yang kuat menguatkan.
                    if (r.cls === "belum-paham" && explainResult.cls === "bukti-sementara") {
                      save({ explainClass: "paham-tapi-kurang-tepat" });
                    }
                  }}
                  className="btn-chunky font-display mt-3 min-h-11 w-full rounded-3xl px-4 py-3 font-bold text-white disabled:opacity-50"
                  style={{ background: meta.color, ["--btn-edge" as string]: meta.edge }}
                >
                  {judging ? "GURU SEDANG MEMBACA…" : "JAWAB PERTANYAAN GURU"}
                </button>
              </section>
            )}
            {dialogResult && (
              <section aria-label="Tanggapan guru atas dialog" className="rounded-3xl bg-[var(--surface-2)] p-5">
                <p className="font-display text-lg font-bold">{CLASS_LABEL[dialogResult.cls]}</p>
                <p className="mt-1 font-semibold leading-relaxed">{dialogResult.feedback}</p>
                <p className="mt-2 text-xs font-bold text-[var(--dim)]">{dialogResult.mode} · dialog ini bagian dari bukti, bukan basa-basi</p>
              </section>
            )}
            {!explainResult ? (
              <>
                <BigButton color={meta.color} edge={meta.edge} disabled={!explainText.trim() || judging} onClick={submitExplain}>
                  {judging ? "GURU SEDANG MENILAI…" : "KIRIM KE GURU"}
                </BigButton>
                <button
                  type="button"
                  onClick={() => {
                    save({ explainClass: "skip" });
                    setStep("praktik");
                  }}
                  className="flex min-h-11 w-full items-center justify-center gap-1.5 font-extrabold text-[var(--dim)]"
                >
                  <SkipForward size={18} aria-hidden /> Lewati (tanpa bukti)
                </button>
              </>
            ) : (
              <>
                {explainResult.cls === "belum-paham" && !explainRetry && (
                  <GhostButton
                    onClick={() => {
                      setExplainRetry(true);
                      setExplainResult(null);
                      setExplainText("");
                    }}
                  >
                    Coba lagi dengan cara lain (dari kasusnya)
                  </GhostButton>
                )}
                <BigButton color={meta.color} edge={meta.edge} onClick={() => setStep("praktik")}>
                  LANJUT PRAKTIK
                </BigButton>
              </>
            )}
          </>
        )}

        {step === "praktik" && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={`Praktik hari ini terhubung ke rencana jika–makamu. Ukurannya sudah disesuaikan dengan kondisimu (${props.stepInfo.sizeLabel}). Sesuaikan rencananya bila perlu, lalu lakukan dan laporkan jujur.`}
            />
            <section aria-label="Praktik nyata" className="rounded-3xl p-5 text-white" style={{ background: meta.color }}>
              <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">Praktikmu hari ini</p>
              <p className="font-display mt-1 text-xl font-bold leading-snug">{props.stepInfo.practiceText}</p>
              <p className="mt-2 text-sm font-bold opacity-90">{props.stepInfo.windowLabel}</p>
              <p className="mt-1 text-sm font-bold opacity-90">{props.stepInfo.practiceNote}</p>
            </section>
            <PracticeTimer heavy={props.heavy} color={meta.color} edge={meta.edge} />
            <section aria-label="Rencana jika maka" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">Rencana jika–makamu</h2>
              <p className="mt-1 text-sm font-bold text-[var(--dim)]">
                {ringkas
                  ? `Sudah terisi untukmu: ${ifTrigger || deep?.ifThen.trigger}, ${ifAction || deep?.ifThen.action}. Di hari berat tidak perlu mengeditnya — ubah hanya bila tidak cocok dengan hidupmu.`
                  : "Ini rencana bawaan pelajaran ini, sudah terisi spesifik untukmu. Ubah kata-katanya agar cocok dengan hidupmu — tapi jangan dikosongkan."}
              </p>
              <label className="mt-3 block">
                <span className="text-sm font-extrabold">Jika…</span>
                <input
                  value={ifTrigger}
                  onChange={(e) => setIfTrigger(e.target.value)}
                  maxLength={200}
                  aria-label="Pemicu rencana jika maka"
                  className="mt-1 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
                />
              </label>
              <label className="mt-3 block">
                <span className="text-sm font-extrabold">maka aku…</span>
                <input
                  value={ifAction}
                  onChange={(e) => setIfAction(e.target.value)}
                  maxLength={300}
                  aria-label="Langkah rencana jika maka"
                  className="mt-1 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold"
                />
              </label>
              {ifError && (
                <p role="alert" className="mt-2 font-bold text-red-700 dark:text-red-300">
                  {ifError}
                </p>
              )}
            </section>
            <p className="font-display text-lg font-bold">Sudah kamu lakukan praktiknya?</p>
            <p className="-mt-3 text-sm font-bold text-[var(--dim)]">Jawab jujur — “belum sempat” bukan kegagalan, itu bahan untuk mengecilkan target besok.</p>
            {(
              [
                ["selesai", "SUDAH KULAKUKAN", true],
                ["belum", "Belum sempat", false],
                ["dilewati", "Dilewati", false],
              ] as [LessonProgress["practice"], string, boolean][]
            ).map(([value, label, primary]) =>
              primary ? (
                <BigButton
                  key={value}
                  color="var(--green)"
                  edge="#14532d"
                  onClick={() => {
                    if (!ifTrigger.trim() || !ifAction.trim()) {
                      setIfError("Rencana jika–maka jangan dikosongkan ya — pakai rencana bawaannya atau sesuaikan kata-katanya.");
                      return;
                    }
                    setIfError("");
                    save({ practice: value, ifTrigger: ifTrigger.trim(), ifAction: ifAction.trim() });
                    setStep(afterPraktik);
                  }}
                >
                  {label}
                </BigButton>
              ) : (
                <GhostButton
                  key={value}
                  onClick={() => {
                    save({
                      practice: value,
                      ifTrigger: ifTrigger.trim() || deep?.ifThen.trigger || "",
                      ifAction: ifAction.trim() || deep?.ifThen.action || "",
                    });
                    setStep(afterPraktik);
                  }}
                >
                  {label}
                </GhostButton>
              ),
            )}
          </>
        )}

        {step === "simulasi" && (
          <SimulasiPercakapan
            lesson={lesson}
            teacher={meta.teacher}
            color={meta.color}
            edge={meta.edge}
            context={`${profileContext(props.profile)} Kondisi: ${props.conditionLabel}. ${memoryContext}`.slice(0, 600)}
            onDone={() => setStep(lengkap ? "hambatan" : "selesai")}
          />
        )}

        {step === "hambatan" && (
          <>
            <TeacherBubble teacher={meta.teacher} text="Apa hambatan terbesarmu hari ini untuk pelajaran ini? Ceritakan jujur — dari hambatanmu target besok disesuaikan, bukan dihukum." />
            <label className="block">
              <span className="font-display text-base font-bold">Hambatan hari ini (boleh dikosongkan)</span>
              <textarea
                value={obstacleText}
                onChange={(e) => setObstacleText(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Misalnya: pulang kerja sudah lelah sekali…"
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
              />
            </label>
            {!sakaReply ? (
              <BigButton color={meta.color} edge={meta.edge} disabled={judging} onClick={submitObstacle}>
                {judging ? "GURU SEDANG MENDENGARKAN…" : "CERITAKAN KE GURU"}
              </BigButton>
            ) : (
              <>
                <TeacherBubble teacher={meta.teacher} text={sakaReply} />
                {replyMode && <p className="-mt-3 text-xs font-bold text-[var(--dim)]">{replyMode}</p>}
                <div>
                  <p className="font-display mb-2 text-base font-bold">Target besok bagaimana? Pilihanmu mengubah rencana jika–makamu.</p>
                  <div className="flex flex-wrap gap-2">
                    <Chip label="Kecilkan target besok" active={adjust === "kecilkan"} onClick={() => setAdjust("kecilkan")} />
                    <Chip label="Tetap seperti ini" active={adjust === "tetap"} onClick={() => setAdjust("tetap")} />
                    {prog.practice === "selesai" && !props.heavy && (
                      <Chip label="Naikkan sedikit" active={adjust === "naikkan"} onClick={() => setAdjust("naikkan")} />
                    )}
                  </div>
                  {adjust === "kecilkan" && (
                    <p className="mt-2 font-semibold">Rencana besok menjadi versi terkecil: {lesson.heavy}</p>
                  )}
                  {adjust === "naikkan" && (
                    <p className="mt-2 font-semibold">Rencana besok menjadi versi penuh: {lesson.practice}</p>
                  )}
                </div>
                <BigButton
                  color={meta.color}
                  edge={meta.edge}
                  disabled={!adjust}
                  onClick={() => {
                    if (adjust === "kecilkan") setIfAction(`maka aku ${lesson.heavy.charAt(0).toLowerCase()}${lesson.heavy.slice(1)}`);
                    if (adjust === "naikkan") setIfAction(`maka aku ${lesson.practice.charAt(0).toLowerCase()}${lesson.practice.slice(1)}`);
                    setStep("refleksi");
                  }}
                >
                  LANJUT: REFLEKSI
                </BigButton>
              </>
            )}
          </>
        )}

        {step === "penutup" && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={`Penutup singkat saja. ${lesson.reflect} Pilih yang paling jujur — pilihanmu menentukan ukuran rencana besok.`}
            />
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Refleksi singkatmu">
              <Chip label="Sudah jalan, lanjutkan besok" active={penutupPilihan === "lanjut"} onClick={() => setPenutupPilihan("lanjut")} />
              <Chip label="Berat, kecilkan besok" active={penutupPilihan === "kecilkan"} onClick={() => setPenutupPilihan("kecilkan")} />
              <Chip label="Belum jalan, coba versi terkecil" active={penutupPilihan === "belum"} onClick={() => setPenutupPilihan("belum")} />
            </div>
            <label className="block">
              <span className="font-display text-base font-bold">Mau tambah satu kalimat? (boleh dikosongkan)</span>
              <textarea
                aria-label="Refleksi singkatmu"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                rows={2}
                maxLength={1000}
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
              />
            </label>
            <section aria-label="Rencana jika maka besok" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">Rencana jika–maka untuk besok</h2>
              <p className="mt-1 font-semibold">
                {ifTrigger || deep?.ifThen.trigger},{" "}
                {penutupPilihan === "kecilkan" || penutupPilihan === "belum"
                  ? `maka aku ${lesson.heavy.charAt(0).toLowerCase()}${lesson.heavy.slice(1)}`
                  : ifAction || deep?.ifThen.action}
                .
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--dim)]">
                Besok ulangan {REVIEW_ESTIMATE.estimateLabel} menanyakan intinya dari ingatan dan apakah rencana ini benar-benar terjadi.
              </p>
            </section>
            <BigButton
              color={meta.color}
              edge={meta.edge}
              disabled={!penutupPilihan}
              onClick={() =>
                finish({
                  reflection:
                    reflection.trim() ||
                    (penutupPilihan === "lanjut"
                      ? "Sudah jalan, lanjutkan besok."
                      : penutupPilihan === "kecilkan"
                        ? "Berat, kecilkan besok."
                        : "Belum jalan, coba versi terkecil."),
                  ifTrigger: ifTrigger.trim() || deep?.ifThen.trigger || "",
                  ifAction:
                    penutupPilihan === "kecilkan" || penutupPilihan === "belum"
                      ? `maka aku ${lesson.heavy.charAt(0).toLowerCase()}${lesson.heavy.slice(1)}`
                      : ifAction.trim() || deep?.ifThen.action || "",
                })
              }
            >
              {penutupPilihan ? "SELESAIKAN SESI RINGKAS" : "PILIH REFLEKSI SINGKATMU DULU"}
            </BigButton>
          </>
        )}

        {step === "refleksi" && (
          <>
            <TeacherBubble teacher={meta.teacher} text={lesson.reflect} />
            <label className="block">
              <span className="font-display text-base font-bold">Refleksimu (boleh singkat)</span>
              <textarea
                aria-label="Refleksimu"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                rows={3}
                maxLength={1000}
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
              />
            </label>
            {!lengkap && (
              <section aria-label="Hambatan dan target besok" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
                <h2 className="font-display text-lg font-bold">Hambatan hari ini? (boleh dikosongkan)</h2>
                <label className="mt-2 block">
                  <span className="sr-only">Hambatan hari ini</span>
                  <textarea
                    aria-label="Hambatan hari ini"
                    value={obstacleText}
                    onChange={(e) => setObstacleText(e.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder="Misalnya: pulang kerja sudah lelah sekali…"
                    className="w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
                  />
                </label>
                {sakaReply && (
                  <>
                    <p role="status" className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 font-semibold">{sakaReply}</p>
                    {replyMode && <p className="mt-1 text-xs font-bold text-[var(--dim)]">{replyMode}</p>}
                  </>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <GhostButton onClick={submitObstacle}>
                    {judging ? "GURU SEDANG MENDENGARKAN…" : "Ceritakan ke guru (opsional)"}
                  </GhostButton>
                </div>
                <p className="font-display mb-2 mt-4 text-base font-bold">Target besok bagaimana?</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Target besok">
                  <Chip label="Kecilkan target besok" active={adjust === "kecilkan"} onClick={() => setAdjust("kecilkan")} />
                  <Chip label="Tetap seperti ini" active={adjust === "tetap" || adjust === ""} onClick={() => setAdjust("tetap")} />
                  {prog.practice === "selesai" && !props.heavy && (
                    <Chip label="Naikkan sedikit" active={adjust === "naikkan"} onClick={() => setAdjust("naikkan")} />
                  )}
                </div>
                {adjust === "kecilkan" && (
                  <p className="mt-2 font-semibold">Rencana besok menjadi versi terkecil: {lesson.heavy}</p>
                )}
                {adjust === "naikkan" && (
                  <p className="mt-2 font-semibold">Rencana besok menjadi versi penuh: {lesson.practice}</p>
                )}
              </section>
            )}
            <section aria-label="Rencana jika maka besok" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">Rencana jika–maka untuk besok</h2>
              <p className="mt-1 font-semibold">
                {ifTrigger || deep?.ifThen.trigger},{" "}
                {adjust === "kecilkan"
                  ? `maka aku ${lesson.heavy.charAt(0).toLowerCase()}${lesson.heavy.slice(1)}`
                  : adjust === "naikkan"
                    ? `maka aku ${lesson.practice.charAt(0).toLowerCase()}${lesson.practice.slice(1)}`
                    : ifAction || deep?.ifThen.action}
                .
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--dim)]">
                Besok ulangan {REVIEW_ESTIMATE.estimateLabel} menanyakan apakah rencana ini benar-benar terjadi. Keputusan yang dibuat sekarang tidak perlu dinegosiasikan lagi saat kamu lelah.
              </p>
            </section>
            <BigButton
              color={meta.color}
              edge={meta.edge}
              onClick={() =>
                finish({
                  reflection: reflection.trim(),
                  obstacle: obstacleText.trim() || prog.obstacle,
                  ifTrigger: ifTrigger.trim() || deep?.ifThen.trigger || "",
                  ifAction:
                    adjust === "kecilkan"
                      ? `maka aku ${lesson.heavy.charAt(0).toLowerCase()}${lesson.heavy.slice(1)}`
                      : adjust === "naikkan"
                        ? `maka aku ${lesson.practice.charAt(0).toLowerCase()}${lesson.practice.slice(1)}`
                        : ifAction.trim() || deep?.ifThen.action || "",
                })
              }
            >
              SELESAIKAN SESI HARI INI
            </BigButton>
          </>
        )}

        {step === "selesai" && (
          <>
            {prog.status === "bukti-sementara" && (
              <div className="pop-in flex items-center justify-center gap-3 rounded-3xl bg-[var(--surface-2)] px-5 py-4 text-center">
                <PartyPopper size={30} aria-hidden className="celebrate shrink-0 text-[var(--accent)]" />
                <p className="font-display text-lg font-bold">Sesi tuntas dengan bukti sementara. Kerja bagus!</p>
                <Sparkles size={26} aria-hidden className="celebrate shrink-0 text-[var(--amber)]" />
              </div>
            )}
            <TeacherBubble
              teacher={meta.teacher}
              text={
                prog.status === "dilewati"
                  ? "Pelajaran ini dilewati, tercatat jujur tanpa bukti. Ulangan tetap dijadwalkan besok dari versi terkecil — tidak ada hukuman di sini."
                  : prog.practice === "belum" || prog.practice === "dilewati"
                    ? "Hari ini bolong praktiknya — itu bukan gagal, dan tidak ada label gagal di sini. Besok coba lagi versi 5 menit yang terkecil, atau ulangi sekarang bila masih sanggup."
                    : prog.status === "perlu-diulang"
                    ? "Sesi selesai, tapi buktinya belum cukup: pelajaran ditandai perlu diulang. Itu wajar dan jujur — ulangan besok menunjukkan bagian mana yang menguat."
                    : "Sesi selesai. Tingkat buktimu di bawah ini dihitung dari cek, penjelasan, dan praktik — bukan dari klik selesai. Naik ke “ingat” dan “menerapkan” hanya lewat ulangan berjeda dan praktik nyata."
              }
            />
            <section aria-label="Ringkasan bukti" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">
                Bukti sesi ini{level ? `: ${LEVEL_LABEL[level]}` : ""}
              </h2>
              <ul className="mt-2 space-y-1.5 font-semibold">
                <li>Cek konsep: {prog.check === "mandiri" ? "benar mandiri" : prog.check === "dibantu" ? "benar dengan petunjuk" : prog.check === "belum" ? "belum tepat" : "dilewati"}</li>
                <li>Cek skenario: {prog.check2 === "mandiri" ? "benar mandiri" : prog.check2 === "dibantu" ? "benar dengan petunjuk" : prog.check2 === "belum" ? "belum tepat" : ringkas ? "tidak masuk sesi ringkas — tanpa bukti" : "dilewati"}</li>
                {prog.guessFlag && <li>Catatan guru: ada jawaban yang mungkin tebakan, jadi bukti belum dihitung mandiri.</li>}
                <li>Jelaskan kembali: {ringkas && prog.explainClass === "skip" ? "tidak masuk sesi ringkas — tanpa bukti, diuji di ulangan besok" : (CLASS_LABEL[prog.explainClass] ?? "—")}</li>
                <li>Praktik nyata: {prog.practice === "selesai" ? "sudah dilakukan" : prog.practice === "belum" ? "belum sempat" : "dilewati"}</li>
                <li>Ulangan berjeda berikutnya: {prettyDateId(prog.reviewDue)}.</li>
                {prog.ifTrigger && (
                  <li>
                    Rencana besok: {prog.ifTrigger}, {prog.ifAction}.
                  </li>
                )}
              </ul>
            </section>
            <section aria-label="Keputusan guru" className="rounded-3xl bg-[var(--surface-2)] p-5">
              <h2 className="font-display text-lg font-bold">Keputusan {meta.teacher}</h2>
              <p className="mt-1 font-semibold leading-relaxed">
                {prog.status === "perlu-diulang" || prog.status === "dilewati"
                  ? `Belum lanjut dulu: ulangi pelajaran ini dari versi terkecil, lalu ulangan ${prettyDateId(prog.reviewDue)} menunjukkan apakah sudah menguat. Lanjut tanpa bukti hanya menumpuk lubang.`
                  : props.nextLesson
                    ? `Kamu boleh lanjut. Berikutnya: “${props.nextLesson.title}” — tapi ulangan pelajaran ini ${prettyDateId(prog.reviewDue)} tetap lebih dulu dari pelajaran baru.`
                    : `Jalur ini selesai untuk tahap fondasi. Ulangan ${prettyDateId(prog.reviewDue)} tetap dijadwalkan; tahap lanjutan jalur ini belum bermateri dan tidak akan kupalsukan.`}
              </p>
            </section>
            {prog.status === "bukti-sementara" && props.nextLesson && (
              <BigButton color={meta.color} edge={meta.edge} onClick={() => { if (props.nextLesson) props.onOpenLesson(props.nextLesson.id); }}>
                PELAJARAN BERIKUTNYA
              </BigButton>
            )}
            {mode === "standar" && multiQ && (
              <GhostButton onClick={() => setStep("tantangan")}>
                Latihan opsional: tantangan pilih banyak (+±1 menit)
              </GhostButton>
            )}
            {mode !== "lengkap" && lesson.path === "komunikasi" && prog.status !== "dilewati" && (
              <GhostButton onClick={() => setStep("simulasi")}>
                Latihan opsional: simulasi percakapan (+±2–3 menit)
              </GhostButton>
            )}
            {(prog.practice === "belum" || prog.practice === "dilewati") && (
              <GhostButton onClick={() => setStep("praktik")}>
                Coba lagi 5 menit sekarang
              </GhostButton>
            )}
            <GhostButton onClick={props.onClose}>Kembali ke Beranda</GhostButton>
          </>
        )}

        {step === "ulangan" && deep && !reviewMc && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={`Ulangan berjeda dari “${lesson.title}” — varian soal baru, tanpa membuka materi. Ini yang membuktikan ingatan, bukan sesi kemarin.`}
            />
            <QuestionBlock
              title="Soal varian ulangan"
              q={deep.reviewQ}
              seed={`${lesson.id}-ulangan-${prog.reviewCount ?? 0}`}
              color={meta.color}
              edge={meta.edge}
              nextLabel="LANJUT: JELASKAN DARI INGATAN"
              onDone={(result, guess) => setReviewMc({ result, guess })}
            />
            <div className="grid grid-cols-2 gap-3">
              <GhostButton onClick={() => postpone(1)}>Tunda ke besok</GhostButton>
              <GhostButton onClick={() => postpone(3)}>Tunda 3 hari</GhostButton>
            </div>
            <p className="text-center text-sm font-bold text-[var(--dim)]">
              Menunda tidak memberi bukti dan tidak menghapus ulangan — ia muncul lagi pada tanggal barunya.
            </p>
          </>
        )}

        {step === "ulangan" && reviewMc && (
          <>
            <TeacherBubble teacher={meta.teacher} text={`Tanpa membuka materi: ${lesson.explain.prompt}`} />
            <section aria-label="Rencana kemarin" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="font-display text-lg font-bold">Rencana jika–makamu kemarin</h2>
              <p className="mt-1 font-semibold">
                {prog.ifTrigger || deep?.ifThen.trigger}, {prog.ifAction || deep?.ifThen.action}.
              </p>
              <p className="font-display mb-2 mt-3 text-base font-bold">Apakah rencana itu benar-benar terjadi?</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Apakah rencana terjadi">
                {(
                  [
                    ["terjadi", "Terjadi"],
                    ["sebagian", "Sebagian"],
                    ["belum", "Belum terjadi"],
                    ["dilewati", "Dilewati"],
                  ] as [typeof applied, string][]
                ).map(([v, label]) => (
                  <Chip key={v} label={label} active={applied === v} onClick={() => setApplied(v)} />
                ))}
              </div>
            </section>
            <label className="block">
              <span className="font-display text-base font-bold">Jawabanmu dari ingatan</span>
              <textarea
                value={explainText}
                onChange={(e) => setExplainText(e.target.value)}
                rows={4}
                maxLength={2000}
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
              />
            </label>
            <BigButton color={meta.color} edge={meta.edge} disabled={!explainText.trim() || !applied || judging} onClick={submitReview}>
              {judging ? "GURU SEDANG MENILAI…" : "KIRIM ULANGAN"}
            </BigButton>
            <div className="grid grid-cols-2 gap-3">
              <GhostButton onClick={() => postpone(1)}>Tunda ke besok</GhostButton>
              <GhostButton onClick={() => postpone(3)}>Tunda 3 hari</GhostButton>
            </div>
          </>
        )}

        {step === "tunda-selesai" && (
          <>
            <TeacherBubble
              teacher={meta.teacher}
              text={`Ulangan ditunda dan akan muncul lagi ${postponeLabel}. Tidak ada bukti yang bertambah dan tidak ada hukuman — ulangannya menunggu di tanggal barunya, bukan hilang.`}
            />
            <BigButton color={meta.color} edge={meta.edge} onClick={props.onClose}>
              KEMBALI
            </BigButton>
          </>
        )}

        {step === "ulangan-selesai" && explainResult && (
          <>
            <section aria-label="Hasil ulangan" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
              <p className="font-display text-lg font-bold">
                {level ? LEVEL_LABEL[level] : CLASS_LABEL[explainResult.cls]}
              </p>
              <p className="mt-1 font-semibold leading-relaxed">{explainResult.feedback}</p>
              <p className="mt-2 font-semibold leading-relaxed">{reviewMessage}</p>
              <p className="mt-2 text-xs font-bold text-[var(--dim)]">{explainResult.mode}</p>
            </section>
            <BigButton color={meta.color} edge={meta.edge} onClick={props.onClose}>
              KEMBALI
            </BigButton>
          </>
        )}
      </div>

      {step !== "selesai" && step !== "ulangan-selesai" && step !== "tunda-selesai" && (
        <div ref={askRef}>
          <AskTeacher
            lesson={lesson}
            teacher={meta.teacher}
            color={meta.color}
            edge={meta.edge}
            open={askOpen}
            onOpenChange={setAskOpen}
            context={`${profileContext(props.profile)} Kondisi hari ini: ${props.conditionLabel}. ${memoryContext} Hambatan tercatat: ${prog.obstacle || "belum ada"}.`.slice(0, 600)}
          />
        </div>
      )}

     </div>
      {step !== "selesai" && step !== "ulangan-selesai" && step !== "tunda-selesai" && (
        <div className="pb-safe -mx-4 flex shrink-0 gap-2.5 border-t-2 border-[var(--border)] bg-[var(--surface)] px-4 pt-2 sm:-mx-6 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setAskOpen(true);
              window.setTimeout(() => askRef.current?.scrollIntoView({ block: "start", behavior: "auto" }), 80);
            }}
            className="font-display flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-3 py-2 font-bold text-white"
            style={{ background: meta.color }}
          >
            <MessageCircle size={20} aria-hidden /> Tanya {meta.teacher}
          </button>
          {step !== "ajar" && (
            <button
              type="button"
              onClick={() => {
                setReadReturn(step);
                setAjarPage(0);
                setStep("ajar");
              }}
              className="font-display flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface)] px-3 py-2 font-bold text-[var(--accent)]"
            >
              <Volume2 size={20} aria-hidden /> Dengarkan
            </button>
          )}
        </div>
      )}

    </div>
  );
}

// ---------- Tanya Guru bebas (konteks materi+profil+kelemahan) ----------
function localAskAnswer(lesson: Lesson, question: string): { reply: string; followUp: string } {
  const q = question.toLowerCase();
  const deep = deepOf(lesson.id);
  if (/(sakit|nyeri|demam|sesak|pusing|obat|diagnosis|penyakit)/.test(q)) {
    return {
      reply: "Itu soal kesehatan yang tidak bisa kuputuskan dari sini — aku guru pendamping, bukan tenaga medis, dan aku tidak memberi diagnosis. Bila gejalanya menetap, berat, atau mengkhawatirkan, ke puskesmas/dokter ya. Yang bisa kita latih di pelajaran ini adalah kebiasaan dasarnya.",
      followUp: "Bagian kebiasaan dasar mana dari pelajaran ini yang mau kita kecilkan langkahnya hari ini?",
    };
  }
  if (/(investasi|saham|kripto|pinjol|utang|pinjaman|modal)/.test(q)) {
    return {
      reply: "Untuk uang, aku hanya memberi pendidikan umum, bukan nasihat keuangan pribadi dan bukan janji keuntungan. Periksa legalitas lembaga keuangan lewat OJK (kontak resmi 157), hitung total yang dibayar bukan cicilan per bulan, dan jangan menyetor ke janji untung besar tanpa risiko.",
      followUp: "Dari pelajaran ini, angka apa yang mau kita hitung bersama dari catatanmu sendiri?",
    };
  }
  if (/(fatwa|hukumnya|halal|haram|dalil|hadis|mazhab)/.test(q)) {
    return {
      reply: "Aku tidak mengeluarkan fatwa dan tidak mengarang dalil atau derajat hadis. Di sini kita belajar dasar yang dikenal luas; untuk hukum dan perbedaan pendapat, rujukannya guru/ustaz dan kitab yang kredibel. Yang bisa kulatih bersamamu adalah praktik dasarnya pelan-pelan.",
      followUp: "Praktik dasar apa dari pelajaran ini yang sanggup kamu jaga minggu ini?",
    };
  }
  const termHit = deep?.terms.find(([term]) => q.includes(term.toLowerCase()));
  if (termHit) {
    return {
      reply: `${termHit[0]}: ${termHit[1]} Dalam pelajaran “${lesson.title}”, itu terhubung ke tujuan kita: ${lesson.goal}`,
      followUp: "Coba sebutkan satu contohnya dari harimu sendiri.",
    };
  }
  if (/(sederhana|bingung|tidak paham|nggak paham|ga paham|susah)/.test(q)) {
    return {
      reply: `Pelan-pelan, satu ide saja: ${deep?.summary ?? lesson.goal} Bayangkan contohnya: ${lesson.example} Tidak perlu paham semuanya sekarang — pegang satu ide itu dulu.`,
      followUp: "Bagian mana yang masih paling membingungkan: idenya, contohnya, atau cara memulainya di hidupmu?",
    };
  }
  if (/(contoh|misalnya|gimana|bagaimana|caranya)/.test(q)) {
    return {
      reply: `Contoh dari materi kita: ${lesson.example} Langkah bertahapnya: ${(deep?.steps ?? []).join(" → ") || lesson.practice}`,
      followUp: "Langkah mana yang paling sanggup kamu coba hari ini?",
    };
  }
  return {
    reply: `Pertanyaan bagus. Inti pelajaran “${lesson.title}” adalah: ${deep?.summary ?? lesson.goal} Yang sering keliru: ${lesson.myth} Kalau pertanyaanmu di luar materi ini, aku jujur soal batas itu — tapi kita bisa kaitkan ke langkah praktikmu: ${lesson.practice}`,
    followUp: lesson.explain.prompt,
  };
}

function AskTeacher(props: { lesson: Lesson; teacher: string; color: string; edge: string; context: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const open = props.open;
  const setOpen = props.onOpenChange;
  const [question, setQuestion] = useState("");
  // Percakapan tutor berlanjut dalam sesi ini: pertanyaan lanjutan guru
  // bisa langsung dijawab, riwayatnya ikut jadi konteks giliran berikutnya.
  const [thread, setThread] = useState<{ from: "murid" | "guru"; text: string; mode?: string }[]>([]);
  const [asking, setAsking] = useState(false);
  const deep = deepOf(props.lesson.id);

  const ask = async (raw?: string) => {
    const q = (raw ?? question).trim();
    if (!q || asking) return;
    setQuestion("");
    setThread((t) => [...t, { from: "murid", text: q }]);
    setAsking(true);
    const history = thread.slice(-4).map((m) => `${m.from === "murid" ? "Murid" : props.teacher}: ${m.text}`).join(" | ");
    try {
      const r = await Promise.race([
        api.askTeacher({
          lessonTitle: props.lesson.title,
          concept: `${props.lesson.goal} ${props.lesson.teach.join(" ")} ${deep?.summary ?? ""}`.slice(0, 1500),
          question: q,
          context: `${props.context}${history ? ` Percakapan sebelumnya: ${history}` : ""}`.slice(0, 600),
          mode: "tanya",
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
      ]);
      if (r.source !== "ai" || !r.reply) throw new Error(r.notice || "ai_unavailable");
      setThread((t) => [...t, { from: "guru", text: r.followUp && !r.reply.includes(r.followUp) ? `${r.reply}\n\n${props.teacher} balik bertanya: ${r.followUp}` : r.reply, mode: "jawaban Guru AI" }]);
    } catch (e) {
      const local = localAskAnswer(props.lesson, q);
      const notice = e instanceof Error && e.message !== "timeout" && e.message !== "ai_unavailable" ? e.message : "";
      setThread((t) => [...t, {
        from: "guru",
        text: `${local.reply}\n\n${props.teacher} balik bertanya: ${local.followUp}`,
        mode: notice ? `jawaban lokal dari materi pelajaran — ${notice} — bukan pura-pura AI` : "jawaban lokal dari materi pelajaran (Guru AI tidak terjangkau) — bukan pura-pura AI",
      }]);
    }
    setAsking(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="font-display mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[var(--accent)] bg-[var(--surface)] px-6 py-3 font-bold text-[var(--accent)]"
      >
        Tanya {props.teacher} bebas tentang pelajaran ini
      </button>
    );
  }
  return (
    <section aria-label="Tanya guru bebas" className="mt-5 space-y-3 rounded-3xl border-2 border-dashed border-[var(--accent)] bg-[var(--surface)] p-5">
      <h2 className="font-display text-lg font-bold">Tanya {props.teacher} bebas — Guru AI-mu</h2>
      <p className="text-sm font-bold text-[var(--dim)]">
        {props.teacher} menjawab dari materimu dan hidupmu, lalu balik bertanya — jawab di kotak yang sama, percakapannya berlanjut.
        Bila Guru AI tidak terjangkau, jawaban lokal dari materi dipakai dan dilabeli jujur.
      </p>
      {thread.length === 0 && (
        <div>
          <p className="mb-2 text-sm font-extrabold text-[var(--dim)]">Mulai cepat, ketuk satu:</p>
          <div className="flex flex-wrap gap-2">
            {[
              "Jelaskan lebih sederhana, aku masih bingung",
              "Beri contoh dari hidup sehari-hari",
              "Kenapa aku tetap gagal padahal sudah tahu caranya?",
            ].map((starter) => (
              <Chip key={starter} label={starter} active={false} onClick={() => void ask(starter)} />
            ))}
          </div>
        </div>
      )}
      <div className="space-y-3" aria-live="polite">
        {thread.map((m, i) =>
          m.from === "murid" ? (
            <p key={i} className="ml-8 rounded-3xl rounded-br-md bg-[var(--surface-2)] px-4 py-3 font-semibold leading-relaxed">
              <span className="mb-0.5 block text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">Kamu</span>
              {m.text}
            </p>
          ) : (
            <div key={i}>
              <TeacherBubble teacher={props.teacher} text={m.text} />
              {m.mode && <p className="mt-1 text-xs font-bold text-[var(--dim)]">{m.mode}</p>}
            </div>
          ),
        )}
        {asking && <p role="status" className="font-bold text-[var(--dim)]">{props.teacher} sedang berpikir…</p>}
      </div>
      <label className="block">
        <span className="sr-only">Pertanyaanmu untuk guru</span>
        <textarea
          aria-label="Pertanyaanmu untuk guru"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder={thread.length > 0 ? "Jawab pertanyaan guru, atau tanya lagi…" : "Misalnya: kenapa aku tetap gagal padahal sudah tahu caranya?"}
          className="w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
        />
      </label>
      <BigButton color={props.color} edge={props.edge} disabled={!question.trim() || asking} onClick={() => void ask()}>
        {asking ? "GURU SEDANG BERPIKIR…" : thread.length > 0 ? `JAWAB / TANYA ${props.teacher.toUpperCase()} LAGI` : `TANYA ${props.teacher.toUpperCase()}`}
      </BigButton>
      <GhostButton onClick={() => setOpen(false)}>Tutup tanya guru (percakapan tetap tersimpan di sesi ini)</GhostButton>
    </section>
  );
}

// ---------- Simulasi percakapan Komunikasi ----------
const SIM_SCENARIOS: { partner: string; goal: string; suggestion: string }[] = [
  {
    partner: "Teman kerjamu menyapa: “Eh, kamu baru pulang? Hari ini rame banget ya.”",
    goal: "Balas dengan komentar situasi + satu pertanyaan ringan yang mudah dijawab.",
    suggestion: "“Iya, rame banget hari ini. Kamu sendiri pulang jam berapa biasanya?”",
  },
  {
    partner: "Ia menjawab: “Aku biasanya pulang agak malam, soalnya sekalian mampir ke rumah ibu.”",
    goal: "Tangkap kata kuncinya, lalu tanyakan lanjutan dari jawabannya — jangan ganti topik tiba-tiba.",
    suggestion: "“Oh, rumah ibumu dekat dari sini? Sering mampir sepulang kerja?”",
  },
  {
    partner: "Ia bercerita: “Dekat sih, tapi akhir-akhir ini aku capek banget, jarang sempat.”",
    goal: "Tunjukkan mendengarkan: ulangi intinya dengan bahasamu, lalu beri tanggapan yang hangat.",
    suggestion: "“Jadi kamu pengin sering mampir tapi badan sudah capek duluan ya. Wajar sih, hari ini memang padat.”",
  },
];

function SimulasiPercakapan(props: {
  lesson: Lesson;
  teacher: string;
  color: string;
  edge: string;
  context: string;
  onDone: () => void;
}) {
  const [turn, setTurn] = useState(0);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<{ reply: string; mode: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const scenario = SIM_SCENARIOS[Math.min(turn, SIM_SCENARIOS.length - 1)] as (typeof SIM_SCENARIOS)[number];

  const localEval = (t: string): string => {
    const hasQuestion = t.includes("?");
    const words = t.trim().split(/\s+/).filter(Boolean).length;
    const listening = /(jadi|oh|wah|iya|berarti|pantas)/i.test(t);
    const parts: string[] = [];
    parts.push(words >= 6 ? "Kalimatmu cukup utuh, tidak terlalu pendek." : "Kalimatmu masih sangat pendek — tambahkan satu kalimat lagi agar lawan punya bahan membalas.");
    parts.push(hasQuestion ? "Ada pertanyaan di dalamnya, itu yang menjaga percakapan hidup." : "Belum ada pertanyaan — lawan bicara jadi tidak punya giliran yang jelas. Tambahkan satu pertanyaan ringan.");
    if (listening) parts.push("Ada tanda kamu mendengarkan jawabannya, itu yang paling diingat lawan bicara.");
    parts.push(`Contoh kalimat yang bisa ditiru lalu diubah dengan gayamu: ${scenario.suggestion}`);
    return parts.join(" ");
  };

  const submit = async () => {
    const t = text.trim();
    if (!t) return;
    setAsking(true);
    try {
      const r = await Promise.race([
        api.askTeacher({
          lessonTitle: props.lesson.title,
          concept: `Simulasi percakapan. Lawan bicara berkata: ${scenario.partner} Tujuan murid: ${scenario.goal}`,
          question: t,
          context: props.context,
          mode: "simulasi",
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
      ]);
      if (r.source !== "ai" || !r.reply) throw new Error(r.notice || "ai_unavailable");
      setFeedback({ reply: `${r.reply}${r.followUp ? ` ${r.followUp}` : ""}`, mode: "evaluasi Guru AI" });
    } catch (e) {
      const notice = e instanceof Error && e.message !== "timeout" && e.message !== "ai_unavailable" ? e.message : "";
      setFeedback({ reply: localEval(t), mode: notice ? `evaluasi lokal — ${notice} — bukan pura-pura AI` : "evaluasi lokal (Guru AI tidak terjangkau) — bukan pura-pura AI" });
    }
    setAsking(false);
    setDoneCount(doneCount + 1);
  };

  return (
    <div className="space-y-4">
      <TeacherBubble
        teacher={props.teacher}
        text={`Simulasi percakapan, giliran ${Math.min(turn + 1, SIM_SCENARIOS.length)} dari ${SIM_SCENARIOS.length}. Aku jadi lawan bicaramu; kamu balas dengan kalimatmu sendiri, lalu kunilai dan kuberi contoh kalimat. Setelah itu ulangi dengan variasi berikutnya — di sinilah berani ngobrol dilatih tanpa risiko.`}
      />
      <section aria-label="Simulasi percakapan" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">Lawan bicaramu berkata</p>
        <p className="font-display mt-1 text-lg font-bold leading-snug">{scenario.partner}</p>
        <p className="mt-2 font-semibold text-[var(--dim)]">Tujuanmu: {scenario.goal}</p>
        <label className="mt-3 block">
          <span className="sr-only">Balasanmu dalam simulasi</span>
          <textarea
            aria-label="Balasanmu dalam simulasi"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Tulis balasanmu seperti bicara sungguhan…"
            className="w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
          />
        </label>
      </section>
      {feedback && (
        <section aria-label="Evaluasi simulasi" className="rounded-3xl bg-[var(--surface-2)] p-5">
          <p className="font-semibold leading-relaxed">{feedback.reply}</p>
          <p className="mt-2 text-xs font-bold text-[var(--dim)]">{feedback.mode}</p>
        </section>
      )}
      {!feedback ? (
        <BigButton color={props.color} edge={props.edge} disabled={!text.trim() || asking} onClick={submit}>
          {asking ? "LAWAN BICARA SEDANG MENANGGAPI…" : "KIRIM BALASANKU"}
        </BigButton>
      ) : turn + 1 < SIM_SCENARIOS.length ? (
        <BigButton
          color={props.color}
          edge={props.edge}
          onClick={() => {
            setTurn(turn + 1);
            setText("");
            setFeedback(null);
          }}
        >
          GILIRAN BERIKUTNYA (VARIASI BARU)
        </BigButton>
      ) : (
        <BigButton color="var(--green)" edge="#14532d" onClick={props.onDone}>
          SIMULASI SELESAI ({doneCount} GILIRAN) — LANJUT
        </BigButton>
      )}
      <GhostButton onClick={props.onDone}>Lewati simulasi (tanpa bukti)</GhostButton>
    </div>
  );
}
