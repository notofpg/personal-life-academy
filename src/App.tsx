import { Suspense, lazy, useMemo, useRef, useState, type CSSProperties } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  Home,
  Lock,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { heroAcademy } from "./assets-data";
import { sakaAvatar } from "./assets-data";
import type { Progress } from "./module";
import { FACULTIES, LESSONS, PATH_META, lessonById, lessonsOf, pathMeta, type Lesson, type PathId } from "./curriculum";
import {
  OBSTACLE_LABEL,
  SUPPORT_LABEL,
  TRIGGER_LABEL,
  buildPlan,
  obstacleList,
  problemList,
  supportList,
  triggerList,
  type Obstacle,
  type Plan,
  type Profile,
  type ProfilePathId,
  type Support,
  type Trigger,
} from "./plan";
import type { LessonProgress, LessonsState } from "./lesson";
import { LEVEL_LABEL, LEVEL_ORDER, deriveLevel, prettyDateId, reviewQueue, todayStep } from "./evidence";
import { BigButton, Chip, GhostButton, TeacherBubble, TEACHER_AVATAR } from "./ui";
import type { FocusState } from "./focus";

// Layar berat (sesi pelajaran, modul mendalam, kurikulum fokus) dimuat
// malas: Beranda dan onboarding di HP lemah tidak perlu mengunduh dan
// mem-parse seluruh materi pendalaman sebelum tombol pertama bisa diketuk.
const LessonSession = lazy(() => import("./lesson").then((m) => ({ default: m.LessonSession })));
const Belajar = lazy(() => import("./module").then((m) => ({ default: m.Belajar })));
const FocusCurriculum = lazy(() => import("./focus").then((m) => ({ default: m.FocusCurriculum })));
const FocusPractice = lazy(() => import("./focus").then((m) => ({ default: m.FocusPractice })));
// Pengaturan suara dimuat malas: Beranda tidak perlu kode suara sebelum dibuka.
const VoiceSettings = lazy(() => import("./teacher").then((m) => ({ default: m.VoiceSettings })));
const EMPTY_FOCUS: FocusState = { days: {}, exams: {} };
const EVIDENCE_NAMES = [
  "Belum mulai",
  "Pernah diajarkan",
  "Bisa dengan bantuan",
  "Bisa sendiri (bukti sementara)",
  "Ingat setelah jeda",
  "Praktik nyata",
  "Transfer ke konteks baru",
];

function LoadingScreen(props: { label: string }) {
  return (
    <p role="status" className="py-16 text-center font-bold text-[var(--dim)]">
      {props.label}
    </p>
  );
}

type State = ApiResponse<typeof api, "getState">;
type Companion = NonNullable<State["companion"]>;
type Day = Companion["days"][string];
type Tab = "beranda" | "hari" | "jalur" | "bukti" | "pengaturan";

function jakartaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}
function jakartaHour(): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false }).format(new Date()),
  );
}
function prettyDate(date: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function freshDay(): Day {
  return {
    energy: "",
    mood: "",
    sleep: "",
    heavy: false,
    obstacle: "",
    sakaReply: "",
    focus: "",
    stage: 0,
    step: "kondisi",
    practice: "",
    practiceStatus: "",
    reflection: "",
    ifTrigger: "",
    ifAction: "",
    reviewAnswer: "",
  };
}

const ENERGY = [
  ["habis", "Habis"],
  ["rendah", "Rendah"],
  ["cukup", "Cukup"],
  ["baik", "Baik"],
] as const;
const MOOD = [
  ["berat", "Berat"],
  ["biasa", "Biasa saja"],
  ["ringan", "Ringan"],
] as const;
const SLEEP = [
  ["kurang", "Kurang"],
  ["cukup", "Cukup"],
  ["nyenyak", "Nyenyak"],
] as const;

function statusLabel(p: LessonProgress | undefined): string {
  if (!p) return "Belum dimulai";
  const level = deriveLevel(p);
  const levelText = level ? LEVEL_LABEL[level] : "Sedang berjalan";
  if (p.status === "dilewati")
    return p.reviewDue
      ? `Dilewati (tanpa bukti) · ulangan ${prettyDateId(p.reviewDue)}`
      : "Dilewati (tanpa bukti) · ulangan hari ini";
  if (p.status === "perlu-diulang") return `${levelText} · perlu diulang`;
  if (p.reviewDue) return `${levelText} · ulangan ${prettyDateId(p.reviewDue)}`;
  return levelText;
}

/**
 * Pelajaran berikutnya: SATU jalan berurutan mengikuti urutan rencana
 * personal, bab demi bab dari Bab 1. Bab yang dilewati/perlu diulang
 * kembali dulu sebelum jalan maju — tidak ada bab yang dilompati dan
 * tidak ada jalur lain yang disela sebelum fondasi jalur ini terbukti.
 */
function nextLesson(plan: Plan, lessons: LessonsState): Lesson {
  for (const pathId of plan.order) {
    for (const l of lessonsOf(pathId)) {
      const p = lessons.lessons[l.id];
      if (!p || p.status !== "bukti-sementara") return l;
    }
  }
  const focusList = lessonsOf(plan.focus);
  return focusList[focusList.length - 1] as Lesson;
}

/** Bab terbuka hanya bila bab sebelumnya sudah terbukti (atau bab pertama,
 *  atau bab ini sendiri sudah pernah dikerjakan/ulangan). */
function lessonUnlocked(list: Lesson[], index: number, lessons: LessonsState): boolean {
  if (index <= 0) return true;
  const prev = list[index - 1] as Lesson;
  const self = list[index] as Lesson;
  return (
    lessons.lessons[prev.id]?.status === "bukti-sementara" ||
    Boolean(lessons.lessons[self.id])
  );
}

function dueReviews(lessons: LessonsState, today: string): Lesson[] {
  // Ulangan muncul lagi pada tanggalnya walau pernah lulus/ditunda:
  // reviewDone hanya berarti pernah lulus, bukan selesai selamanya.
  // Pelajaran yang dilewati juga masuk antrean pada tanggalnya — sesi
  // yang dilewati dijanjikan diulang besok, bukan dibuang dari jadwal.
  // Data lama yang rusak oleh bug tunda (reviewDone=true + reviewDue
  // terisi) ikut pulih karena tanggalnya sudah lewat.
  return reviewQueue(LESSONS, lessons.lessons, today).due;
}

function upcomingReviews(lessons: LessonsState, today: string): { lesson: Lesson; due: string }[] {
  return reviewQueue(LESSONS, lessons.lessons, today).upcoming;
}

export function App() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("beranda");
  const [showModule, setShowModule] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [session, setSession] = useState<{ lessonId: string; review: boolean } | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const today = useMemo(jakartaToday, []);
  const hour = useMemo(jakartaHour, []);

  const state = useQuery({ queryKey: ["state", today], queryFn: () => api.getState({ today }) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state", today] });
  const onError = () => setNotice("Gagal menyimpan. Coba lagi ya, datamu tidak berubah.");

  const [localCompanion, setLocalCompanion] = useState<Companion | null>(null);
  const companion: Companion = localCompanion ?? state.data?.companion ?? { days: {}, paths: {} };
  const [localProfile, setLocalProfile] = useState<Profile | null | undefined>(undefined);
  const profile: Profile | null = localProfile !== undefined ? localProfile : (state.data?.profile ?? null);
  const [localLessons, setLocalLessons] = useState<LessonsState | null>(null);
  const lessons: LessonsState = localLessons ?? state.data?.lessons ?? { lessons: {} };
  const progress: Progress | null = state.data?.progress ?? null;
  const [localFocus, setLocalFocus] = useState<FocusState | null>(null);
  const focus: FocusState = localFocus ?? state.data?.focus ?? EMPTY_FOCUS;
  const plan: Plan | null = profile ? buildPlan(profile) : null;

  const saveCompanion = useMutation({
    mutationFn: (c: Companion) => api.saveCompanion({ companion: c }),
    onError: () => setNotice("Kemajuan gagal disimpan ke server. Tetap lanjut di layar ini, lalu coba lagi."),
  });
  const day: Day = companion.days[today] ?? freshDay();
  const updateDay = (patch: Partial<Day>) => {
    const next = { ...companion, days: { ...companion.days, [today]: { ...day, ...patch } } };
    setLocalCompanion(next);
    saveCompanion.mutate(next);
  };

  const saveProfile = useMutation({
    mutationFn: (p: Profile) => api.saveProfile({ profile: p }),
    onError: () => setNotice("Profil gagal disimpan ke server. Tetap lanjut di layar ini, lalu coba lagi."),
  });
  const applyProfile = (p: Profile) => {
    setLocalProfile(p);
    setEditingProfile(false);
    // Selesai kenalan/ubah profil langsung ke Beranda: satu langkah
    // hari ini dan satu tombol MULAI, bukan kembali ke tab asal.
    setTab("beranda");
    saveProfile.mutate(p);
  };

  const saveLessons = useMutation({
    mutationFn: (l: LessonsState) => api.saveLessons({ lessons: l }),
    onError: () => setNotice("Bukti pelajaran gagal disimpan ke server. Tetap lanjut di layar ini."),
  });
  const saveLessonProgress = (id: string, p: LessonProgress) => {
    const next: LessonsState = { lessons: { ...lessons.lessons, [id]: p } };
    setLocalLessons(next);
    saveLessons.mutate(next);
  };

  const saveFocus = useMutation({
    mutationFn: (f: FocusState) => api.saveFocus({ focus: f }),
    onError: () => setNotice("Praktik jalur fokus gagal disimpan ke server. Tetap lanjut di layar ini."),
  });
  const applyFocus = (f: FocusState) => {
    setLocalFocus(f);
    saveFocus.mutate(f);
  };
  const saveProgress = useMutation({
    mutationFn: (p: Progress) => api.saveProgress({ progress: p }),
    onError: () => setNotice("Kemajuan modul gagal disimpan ke server. Tetap lanjut di layar ini."),
    onSettled: invalidate,
  });
  const exportData = useMutation({
    mutationFn: () => api.exportData({}),
    onSuccess: (data) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "personal-life-academy-data.json";
      a.click();
      URL.revokeObjectURL(url);
      setNotice("Data berhasil diekspor sebagai berkas JSON.");
    },
    onError,
  });
  const deleteAll = useMutation({
    mutationFn: () => api.deleteAllData({ confirm: true }),
    onSuccess: () => {
      setConfirmDeleteAll(false);
      setLocalCompanion({ days: {}, paths: {} });
      setLocalProfile(null);
      setLocalLessons({ lessons: {} });
      setLocalFocus(EMPTY_FOCUS);
      setResetKey((k) => k + 1);
      setShowModule(false);
      setSession(null);
      setTab("beranda");
      setNotice("Semua data ruangan ini sudah dihapus.");
    },
    onError,
    onSettled: invalidate,
  });

  const greeting =
    hour < 4 ? "Selamat malam" : hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 19 ? "Selamat sore" : "Selamat malam";

  const goTab = (t: Tab) => {
    setShowModule(false);
    setSession(null);
    setTab(t);
    document.querySelector("main")?.scrollTo({ top: 0 });
  };
  const openLesson = (lessonId: string, review = false) => {
    setShowModule(false);
    setSession({ lessonId, review });
    document.querySelector("main")?.scrollTo({ top: 0 });
  };

  const heavy = day.heavy || day.energy === "habis" || day.energy === "rendah";
  const reviews = dueReviews(lessons, today);
  const sessionLesson = session ? lessonById(session.lessonId) : undefined;
  const needsOnboarding = state.data && (!profile || editingProfile);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      <div aria-hidden className="pt-safe shrink-0" />
      <main
        className={`mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col px-4 pt-3 sm:px-6 ${
          state.data && needsOnboarding
            ? "overflow-hidden pb-3"
            : session
              ? "overflow-hidden pb-0"
              : "overflow-y-auto pb-4"
        }`}
      >
        {state.isPending && <p className="py-16 text-center font-bold text-[var(--dim)]">Menyiapkan pendampingmu…</p>}
        {state.error && (
          <div className="py-16 text-center">
            <p className="font-bold">Data gagal dimuat.</p>
            <button
              type="button"
              onClick={() => state.refetch()}
              className="btn-chunky font-display mt-4 rounded-2xl bg-[var(--accent)] px-6 py-3 text-lg font-bold text-white"
            >
              Coba lagi
            </button>
          </div>
        )}

        {state.data && needsOnboarding && (
          <Onboarding
            initial={editingProfile ? profile : null}
            onDone={applyProfile}
            onCancel={editingProfile ? () => setEditingProfile(false) : undefined}
          />
        )}

        {state.data && !needsOnboarding && profile && plan && session && sessionLesson && (
          <Suspense fallback={<LoadingScreen label="Menyiapkan sesi belajarmu…" />}>
          <LessonSession
            key={`${session.lessonId}-${session.review ? "review" : "lesson"}-${resetKey}`}
            lesson={sessionLesson}
            heavy={heavy}
            profile={profile}
            existing={lessons.lessons[session.lessonId]}
            today={today}
            review={session.review}
            stepInfo={todayStep({ profile, plan, day, lesson: sessionLesson, hour })}
            plan={plan}
            day={day}
            nextLesson={(() => {
              // Bab berikutnya di jalan yang sama; bab terakhir jalur ini
              // lanjut ke Bab 1 jalur berikutnya di urutan rencana.
              const list = lessonsOf(sessionLesson.path);
              const idx = list.findIndex((l) => l.id === sessionLesson.id);
              const nx = idx >= 0 ? list[idx + 1] : undefined;
              if (nx) return { id: nx.id, title: nx.title };
              const orderIdx = plan.order.indexOf(sessionLesson.path);
              const nextPath = orderIdx >= 0 ? plan.order[orderIdx + 1] : undefined;
              const first = nextPath ? lessonsOf(nextPath)[0] : undefined;
              return first
                ? { id: first.id, title: `${pathMeta(first.path).name} Bab 1: ${first.title}` }
                : null;
            })()}
            onOpenLesson={(id) => openLesson(id)}
            conditionLabel={`energi ${day.energy || "belum dicek"}, perasaan ${day.mood || "belum dicek"}, tidur semalam ${day.sleep || "belum dicek"}${day.heavy ? ", hari berat" : ""}`}
            onSave={saveLessonProgress}
            onClose={() => setSession(null)}
          />
          </Suspense>
        )}

        {state.data && !needsOnboarding && profile && plan && !session && showModule && (
          <div>
            <button
              type="button"
              onClick={() => setShowModule(false)}
              className="mb-3 flex min-h-11 items-center gap-1.5 px-1 font-extrabold text-[var(--accent-ink)]"
            >
              <ArrowLeft size={19} aria-hidden /> Kembali ke Akademi
            </button>
            <Suspense fallback={<LoadingScreen label="Menyiapkan modul mendalam…" />}>
              <Belajar key={resetKey} progress={progress} today={today} onSave={(p) => saveProgress.mutate(p)} goTab={goTab} />
            </Suspense>
          </div>
        )}

        {state.data && !needsOnboarding && profile && plan && !session && !showModule && tab === "beranda" && (
          <Beranda
            greeting={greeting}
            dateLabel={prettyDate(today)}
            profile={profile}
            plan={plan}
            day={day}
            heavy={heavy}
            reviews={reviews}
            next={nextLesson(plan, lessons)}
            lessons={lessons}
            focus={focus}
            updateDay={updateDay}
            goTab={goTab}
            openLesson={openLesson}
          />
        )}
        {state.data && !needsOnboarding && profile && plan && !session && !showModule && tab === "hari" && (
          <HariIni
            profile={profile}
            plan={plan}
            day={day}
            heavy={heavy}
            updateDay={updateDay}
            reviews={reviews}
            next={nextLesson(plan, lessons)}
            lessons={lessons}
            focus={focus}
            onSaveFocus={applyFocus}
            today={today}
            openLesson={openLesson}
            goTab={goTab}
          />
        )}
        {state.data && !needsOnboarding && profile && plan && !session && !showModule && tab === "jalur" && (
          <Jalur
            profile={profile}
            plan={plan}
            lessons={lessons}
            focus={focus}
            today={today}
            onSaveFocus={applyFocus}
            openLesson={openLesson}
            openModule={() => {
              setShowModule(true);
              document.querySelector("main")?.scrollTo({ top: 0 });
            }}
            goTab={goTab}
          />
        )}
        {state.data && !needsOnboarding && profile && plan && !session && !showModule && tab === "bukti" && (
          <Bukti
            profile={profile}
            plan={plan}
            lessons={lessons}
            companion={companion}
            progress={progress}
            reviews={reviews}
            upcoming={upcomingReviews(lessons, today)}
            openLesson={openLesson}
            goTab={goTab}
          />
        )}
        {state.data && !needsOnboarding && profile && plan && !session && !showModule && tab === "pengaturan" && (
          <Pengaturan
            onEditProfile={() => setEditingProfile(true)}
            onExport={() => exportData.mutate()}
            exporting={exportData.isPending}
            onDeleteAll={() => setConfirmDeleteAll(true)}
          />
        )}

        {notice && (
          <p role="status" className="mt-4 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-center text-sm font-bold">
            {notice}
          </p>
        )}
      </main>

      {!(state.data && needsOnboarding) && !session && !showModule && (
      <nav aria-label="Menu utama" className="pb-safe z-20 shrink-0 border-t-2 border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {(
            [
              ["beranda", "Beranda", Home],
              ["hari", "Hari Ini", Sun],
              ["jalur", "Akademi", BookOpen],
              ["bukti", "Bukti", ShieldCheck],
              ["pengaturan", "Pengaturan", Settings],
            ] as [Tab, string, LucideIcon][]
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-current={tab === key && !showModule && !session ? "page" : undefined}
              onClick={() => goTab(key)}
              className={`flex min-h-16 flex-col items-center justify-center gap-0.5 py-2 text-xs font-extrabold ${
                tab === key && !showModule && !session ? "text-[var(--accent-ink)]" : "text-[var(--dim)]"
              }`}
            >
              <span className={`rounded-full px-3 py-1 ${tab === key && !showModule && !session ? "bg-[var(--surface-2)]" : ""}`}>
                <Icon size={24} strokeWidth={2.5} aria-hidden />
              </span>
              {label}
            </button>
          ))}
        </div>
      </nav>
      )}

      {confirmDeleteAll && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="delete-all-title">
          <div className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-5">
            <h2 id="delete-all-title" className="font-display text-xl font-bold">Hapus semua data?</h2>
            <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
              Profil personal, bukti pelajaran, cek kondisi, praktik, refleksi, dan modul di ruangan ini akan dihapus permanen.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmDeleteAll(false)} className="font-display rounded-2xl border-2 border-[var(--border)] py-3 font-bold">
                Batal
              </button>
              <button
                type="button"
                disabled={deleteAll.isPending}
                onClick={() => deleteAll.mutate()}
                className="btn-chunky font-display rounded-2xl bg-red-600 py-3 font-bold text-white disabled:opacity-60"
                style={{ "--btn-edge": "#7f1d1d" } as CSSProperties}
              >
                Ya, hapus semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- Onboarding personal ----------------

function Onboarding(props: {
  initial: Profile | null;
  onDone: (p: Profile) => void;
  onCancel?: () => void;
}) {
  const init = props.initial;
  const [step, setStep] = useState(0);
  const [name, setName] = useState(init?.name ?? "");
  // Masalah boleh banyak: urutan ketuk = urutan jalan. Yang pertama
  // jadi fokus utama, sisanya menyusul berurutan.
  const [problems, setProblems] = useState<ProfilePathId[]>(init ? problemList(init) : []);
  const [sleepAt, setSleepAt] = useState(init?.sleepAt ?? "00:00");
  const [wakeAt, setWakeAt] = useState(init?.wakeAt ?? "06:00");
  const [workStart, setWorkStart] = useState(init?.workStart ?? "");
  const [energyBase, setEnergyBase] = useState<Profile["energyBase"] | "">(init?.energyBase ?? "");
  const [ability, setAbility] = useState<Profile["ability"] | "">(init?.ability ?? "");
  const [minutes, setMinutes] = useState<number>(init?.minutes ?? 10);
  // Hambatan juga boleh banyak, berurutan.
  const [obstacles, setObstacles] = useState<Obstacle[]>(init ? obstacleList(init) : []);
  const [triggers, setTriggers] = useState<Trigger[]>(init ? triggerList(init) : []);
  const [supports, setSupports] = useState<Support[]>(init ? supportList(init) : []);
  const [obstacleText, setObstacleText] = useState(init?.obstacleText ?? "");
  const [goal30, setGoal30] = useState(init?.goal30 ?? "");
  const [habitPrivate, setHabitPrivate] = useState(init?.habitPrivate ?? false);
  const [error, setError] = useState("");

  const totalSteps = 11;
  const hardest = problems[0];
  const draft: Profile | null =
    hardest && energyBase && ability && obstacles[0]
      ? {
          name: name.trim(),
          hardest,
          also: problems.slice(1, 4),
          sleepAt,
          wakeAt,
          workStart,
          energyBase,
          ability,
          minutes,
          obstacle: obstacles[0],
          obstacles,
          triggers,
          supports,
          obstacleText: obstacleText.trim(),
          goal30: goal30.trim(),
          habitPrivate,
          createdAt: init?.createdAt || new Date().toISOString(),
        }
      : null;
  const plan = draft ? buildPlan(draft) : null;

  const next = () => {
    setError("");
    if (step === 1 && problems.length === 0) return setError("Pilih dulu minimal satu masalah yang mengganggumu ya — boleh lebih dari satu.");
    if (step === 4 && !energyBase) return setError("Pilih kondisi energimu biasanya.");
    if (step === 5 && !ability) return setError("Pilih kemampuan awalmu di fokus itu.");
    if (step === 7 && obstacles.length === 0) return setError("Pilih dulu minimal satu hambatanmu — boleh lebih dari satu.");
    setStep(Math.min(step + 1, totalSteps - 1));
    scrollRef.current?.scrollTo({ top: 0 });
  };
  const back = () => {
    setError("");
    setStep(Math.max(step - 1, 0));
    scrollRef.current?.scrollTo({ top: 0 });
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  const stepTitle = [
    "Halo, selamat datang",
    "Masalah apa saja yang mengganggumu?",
    "Urutan jalanmu",
    "Jam tidurmu bagaimana?",
    "Energimu biasanya?",
    "Kemampuan awalmu?",
    "Berapa menit sehari?",
    "Hambatan apa saja?",
    "Kapan kambuh, bantuan apa?",
    "Tujuan 30 hari ke depan",
    "Rencana personalmu",
  ][step];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
          Kenalan dulu · langkah {step + 1} dari {totalSteps}
        </p>
        {props.onCancel && (
          <button type="button" onClick={props.onCancel} className="min-h-11 px-2 font-extrabold text-[var(--accent-ink)]">
            Batal
          </button>
        )}
      </div>
      <div className="mt-1 h-2.5 shrink-0 overflow-hidden rounded-full bg-[var(--surface-2)]" aria-hidden>
        <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
      </div>

      <div ref={scrollRef} className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto pb-4 pr-0.5">
        {step === 0 && (
          <>
            <div className="overflow-hidden rounded-3xl">
              <img
                src={heroAcademy}
                alt="Qori, Bibo, dan Saka di depan gedung akademi"
                className="aspect-[3/2] max-h-[23dvh] w-full object-cover object-[center_62%]"
              />
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble
              teacher="Saka"
              text="Halo, aku Saka, gurumu. Jawab beberapa pertanyaan jujur, lalu kubuat rencana yang mengikuti hidupmu — bukan misi generik."
            />
            <label className="block">
              <span className="font-display text-base font-bold">Panggilanmu (boleh dikosongkan)</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                placeholder="Nama panggilan"
                autoComplete="nickname"
                enterKeyHint="next"
                onKeyDown={(e) => { if (e.key === "Enter") next(); }}
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-semibold"
              />
            </label>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Orang jarang punya satu masalah saja. Ketuk SEMUA yang mengganggumu — urutan ketukmu adalah urutan jalanmu. Yang pertama jadi fokus utama, sisanya menyusul satu per satu, tidak dikerjakan semua sekaligus." />
            <p className="text-sm font-bold text-[var(--dim)]" role="status">
              Boleh pilih banyak (maksimal 4). Terpilih: {problems.length}
              {problems.length > 0 ? ` · fokus utama: ${pathMeta(problems[0] as ProfilePathId).name}` : ""}
            </p>
            <div className="space-y-2.5" role="group" aria-label="Masalah yang mengganggumu, boleh pilih banyak">
              {PATH_META.filter((m) => m.id !== "umum" && m.id !== "karier").map((m) => {
                const id = m.id as ProfilePathId;
                const idx = problems.indexOf(id);
                const active = idx >= 0;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${m.name}${active ? `, terpilih urutan ${idx + 1}${idx === 0 ? ", fokus utama" : ""}` : ""}`}
                    onClick={() =>
                      setProblems(active ? problems.filter((x) => x !== id) : [...problems, id].slice(0, 4))
                    }
                    className={`w-full rounded-3xl border-2 p-4 text-left ${active ? "text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}
                    style={active ? { background: m.color, borderColor: m.edge } : undefined}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-bold">{m.name}</span>
                      {active && (
                        <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-[var(--text)]">
                          {idx === 0 ? "✓ Fokus utama" : `✓ Urutan ${idx + 1}`}
                        </span>
                      )}
                    </span>
                    <span className={`block text-sm font-semibold ${active ? "text-white" : "text-[var(--dim)]"}`}>{m.short}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Ini jalanmu, berurutan. Kita selesaikan fondasi fokus utama dulu dari Bab 1 sampai akhir, baru lanjut ke masalah berikutnya. Kalau urutannya kurang pas, ketuk “Jadikan utama”." />
            <ol className="space-y-2.5" aria-label="Urutan masalahmu">
              {problems.map((id, i) => {
                const m = pathMeta(id);
                return (
                  <li key={id} className="flex items-center gap-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                    <span
                      className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                      style={{ background: m.color }}
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-display block font-bold leading-tight">{m.name}</span>
                      <span className="block text-sm font-semibold text-[var(--dim)]">
                        {i === 0 ? "Fokus utama — mulai dari sini" : `Menyusul setelah urutan ${i} fondasinya terbukti`}
                      </span>
                    </span>
                    {i > 0 && (
                      <button
                        type="button"
                        onClick={() => setProblems([id, ...problems.filter((x) => x !== id)])}
                        className="min-h-11 shrink-0 rounded-full border-2 border-[var(--border)] px-3 py-1.5 text-[13px] font-extrabold text-[var(--accent-ink)]"
                      >
                        Jadikan utama
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
            <label className="mt-4 flex items-start gap-3">
              <input
                type="checkbox"
                checked={habitPrivate}
                aria-label="Ada kebiasaan pribadi yang ingin kukurangi"
                onChange={(e) => setHabitPrivate(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
              />
              <span className="font-semibold">
                Ada kebiasaan pribadi yang ingin kukurangi.
                <span className="block text-sm font-semibold text-[var(--dim)]">
                  Tidak perlu disebutkan apa. Dibahas netral, tanpa label, tanpa malu. Boleh dilewati.
                </span>
              </span>
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Jam berapa kamu biasanya rebahan dan bangun? Dari sini kuhitung target tidur malam ini — digeser pelan, bukan dipaksa." />
      <div className="grid grid-cols-2 gap-3">
              <label className="block rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                <span className="font-display text-base font-bold">Biasanya rebahan</span>
                <input type="time" value={sleepAt} onChange={(e) => setSleepAt(e.target.value || "00:00")} className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] px-3 py-3 text-lg font-extrabold" aria-label="Jam biasanya rebahan" />
              </label>
              <label className="block rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                <span className="font-display text-base font-bold">Biasanya bangun</span>
                <input type="time" value={wakeAt} onChange={(e) => setWakeAt(e.target.value || "06:00")} className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] px-3 py-3 text-lg font-extrabold" aria-label="Jam biasanya bangun" />
              </label>
            </div>
            <label className="block">
              <span className="font-display text-base font-bold">Mulai kerja/sekolah jam berapa? (boleh kosong)</span>
              <input type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)} className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-semibold" aria-label="Jam mulai kerja atau sekolah" />
            </label>
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Energi badanmu biasanya bagaimana? Ini menentukan seberapa kecil langkah harianmu kubuat." />
            <div className="space-y-2.5" role="radiogroup" aria-label="Kondisi energi biasanya">
              {(
                [
                  ["sering-habis", "Sering habis", "Bangun saja sudah lelah, hari terasa berat"],
                  ["naik-turun", "Naik turun", "Kadang cukup, kadang drop"],
                  ["cukup", "Cukup bertenaga", "Umumnya badan sanggup beraktivitas"],
                ] as [Profile["energyBase"], string, string][]
              ).map(([v, label, desc]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={energyBase === v}
                  onClick={() => setEnergyBase(v)}
                  className={`w-full rounded-3xl border-2 p-4 text-left ${energyBase === v ? "border-[var(--accent)] bg-[var(--surface-2)]" : "border-[var(--border)] bg-[var(--surface)]"}`}
                >
                  <span className="font-display text-lg font-bold">{label}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{desc}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble
              teacher="Saka"
              text={`Di fokusmu${hardest ? ` (${pathMeta(hardest).name})` : ""}, kemampuan awalmu sejauh mana? Semua orang mulai dari Bab 1 tanpa lompat — jawabanmu menentukan seberapa dalam contoh dan tantangannya.`}
            />
            <div className="space-y-2.5" role="radiogroup" aria-label="Kemampuan awal">
              {(
                [
                  ["dari-nol", "Benar-benar dari nol", "Belum pernah belajar/menjalani ini dengan benar"],
                  ["sedikit", "Sudah sedikit bisa", "Pernah mencoba — tetap Bab 1, contohnya lebih menantang"],
                  ["sudah-jalan", "Sudah jalan, ingin naik tingkat", "Sudah rutin — tetap runtut, tantangannya di praktik nyata"],
                ] as [Profile["ability"], string, string][]
              ).map(([v, label, desc]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={ability === v}
                  onClick={() => setAbility(v)}
                  className={`w-full rounded-3xl border-2 p-4 text-left ${ability === v ? "border-[var(--accent)] bg-[var(--surface-2)]" : "border-[var(--border)] bg-[var(--surface)]"}`}
                >
                  <span className="font-display text-lg font-bold">{label}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{desc}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Berapa menit yang sanggup kamu beri tiap hari? Jujur saja — yang kecil tapi jalan mengalahkan yang besar tapi hanya niat." />
            <div>
              <p className="font-display mb-2 text-base font-bold">Waktu yang sanggup kamu beri tiap hari?</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Menit per hari">
                {[5, 10, 15, 20, 30].map((m) => (
                  <Chip key={m} label={`${m} menit`} active={minutes === m} onClick={() => setMinutes(m)} />
                ))}
              </div>
              <p className="mt-2 text-sm font-bold text-[var(--dim)]">Jujur saja — {minutes} menit yang jalan tiap hari mengalahkan 1 jam yang hanya niat.</p>
            </div>
          </>
        )}

        {step === 7 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Hambatan juga jarang cuma satu. Ketuk SEMUA yang mengganggumu — misalnya scroll HP sekaligus badan lelah sekaligus malu. Urutan ketuk = urutan penting. Semuanya kuingat dan menyesuaikan praktikmu, bukan cuma yang pertama." />
            <p className="text-sm font-bold text-[var(--dim)]" role="status">
              Boleh pilih banyak. Terpilih: {obstacles.length}
              {obstacles.length > 0 ? ` · paling utama: ${OBSTACLE_LABEL[obstacles[0] as Obstacle]}` : ""}
            </p>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Hambatanmu, boleh pilih banyak">
              {(Object.keys(OBSTACLE_LABEL) as Obstacle[]).map((k) => {
                const idx = obstacles.indexOf(k);
                return (
                  <Chip
                    key={k}
                    label={idx >= 0 ? `${idx + 1}. ${OBSTACLE_LABEL[k]}` : OBSTACLE_LABEL[k]}
                    active={idx >= 0}
                    onClick={() =>
                      setObstacles(idx >= 0 ? obstacles.filter((x) => x !== k) : [...obstacles, k])
                    }
                  />
                );
              })}
            </div>
          </>
        )}

        {step === 8 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Dua hal lagi, dua-duanya boleh pilih banyak: kapan kamu paling sering kambuh, dan bantuan apa yang paling terasa membantu. Dari sini rencana jika–maka dan cara mengajarku disesuaikan." />
            <div>
              <p className="font-display mb-2 text-base font-bold">Paling sering kambuh saat… (boleh banyak)</p>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Kapan paling sering kambuh, boleh pilih banyak">
                {(Object.keys(TRIGGER_LABEL) as Trigger[]).map((k) => (
                  <Chip
                    key={k}
                    label={TRIGGER_LABEL[k]}
                    active={triggers.includes(k)}
                    onClick={() =>
                      setTriggers(triggers.includes(k) ? triggers.filter((x) => x !== k) : [...triggers, k])
                    }
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="font-display mb-2 text-base font-bold">Bantuan yang paling membantu… (boleh banyak)</p>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Bantuan yang disukai, boleh pilih banyak">
                {(Object.keys(SUPPORT_LABEL) as Support[]).map((k) => (
                  <Chip
                    key={k}
                    label={SUPPORT_LABEL[k]}
                    active={supports.includes(k)}
                    onClick={() =>
                      setSupports(supports.includes(k) ? supports.filter((x) => x !== k) : [...supports, k])
                    }
                  />
                ))}
              </div>
            </div>
            <label className="block">
              <span className="font-display text-base font-bold">Ceritakan hambatanmu (boleh singkat, boleh kosong)</span>
              <textarea
                value={obstacleText}
                onChange={(e) => setObstacleText(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Misalnya: pulang kerja jam 9 malam, badan habis, akhirnya scroll sampai jam 2…"
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 font-semibold"
              />
            </label>
          </>
        )}

        {step === 9 && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble teacher="Saka" text="Satu tujuan kecil untuk 30 hari ke depan. Bukan janji besar — arah saja." />
            <label className="block">
              <span className="font-display text-base font-bold">Tujuan 30 hari ke depan</span>
              <input
                value={goal30}
                onChange={(e) => setGoal30(e.target.value)}
                maxLength={200}
                placeholder="Misalnya: tidur sebelum 23.30 dan bangun segar"
                className="mt-2 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-semibold"
              />
            </label>
          </>
        )}

        {step === 10 && draft && plan && (
          <>
            <h1 className="font-display text-2xl font-bold leading-tight">{stepTitle}</h1>
            <TeacherBubble
              teacher="Saka"
              text={`${draft.name ? `${draft.name}, ini` : "Ini"} rencanamu — dibuat dari jawabanmu sendiri. Kalau jawabanmu berubah, rencananya ikut berubah. Kamu bisa mengubah profil kapan pun di tab Bukti.`}
            />
            <PlanCard profile={draft} plan={plan} />
          </>
        )}

      </div>

      <div className="shrink-0 space-y-2.5 pb-safe pt-2">
        {error && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-center font-bold text-red-800 dark:bg-red-950 dark:text-red-100">
            {error}
          </p>
        )}
        {step < totalSteps - 1 ? (
          <div className="flex items-stretch gap-2.5">
            {step > 0 && (
              <div className="w-28 shrink-0">
                <GhostButton onClick={back}>Kembali</GhostButton>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <BigButton onClick={next}>
                <span className="inline-flex items-center gap-2">
                  LANJUT <ArrowRight size={22} aria-hidden />
                </span>
              </BigButton>
            </div>
          </div>
        ) : (
          <div className="flex items-stretch gap-2.5">
            <div className="w-28 shrink-0">
              <GhostButton onClick={back}>Ubah jawaban</GhostButton>
            </div>
            <div className="min-w-0 flex-1">
              <BigButton disabled={!draft} onClick={() => draft && props.onDone(draft)}>
                SIMPAN &amp; MULAI
              </BigButton>
            </div>
          </div>
        )}
        <p className="text-center text-xs font-bold text-[var(--dim)]">
          {step < totalSteps - 1 ? "Satu pertanyaan tiap layar · bisa kembali kapan pun" : "Rencana ini bisa diubah kapan pun di tab Bukti"}
        </p>
      </div>
    </div>
  );
}

function PlanCard(props: { profile: Profile; plan: Plan }) {
  const { profile, plan } = props;
  const focus = pathMeta(plan.focus);
  return (
    <section aria-label="Rencana personalmu" className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm">
      <div className="p-5 text-white" style={{ background: focus.color }}>
        <p className="text-xs font-extrabold uppercase tracking-wide">Fokus utama 30 hari</p>
        <h2 className="font-display mt-1 text-2xl font-bold">{focus.name}</h2>
        <p className="mt-1 text-sm font-bold">
          Mulai dari Bab 1: {plan.firstLesson.title} · sesi {plan.sessionMinutes} menit/hari
          {problemList(profile).length > 1
            ? ` · ${problemList(profile).length} masalahmu berurutan, satu fondasi dulu`
            : ""}
        </p>
      </div>
      <div className="space-y-4 p-5">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-3">
            <p className="font-display text-lg font-bold">{plan.sleepNow}</p>
            <p className="text-[11px] font-extrabold text-[var(--dim)]">REBAHAN BIASANYA</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-3">
            <p className="font-display text-lg font-bold">{plan.sleepTonight}</p>
            <p className="text-[11px] font-extrabold text-[var(--dim)]">TARGET MALAM INI</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-3">
            <p className="font-display text-lg font-bold">{plan.sleepGoal}</p>
            <p className="text-[11px] font-extrabold text-[var(--dim)]">TUJUAN AKHIR</p>
          </div>
        </div>
        <p className="font-semibold">
          Tidurmu sekarang ±{plan.sleepHours} jam. Kita geser 15 menit lebih awal tiap beberapa hari menuju {plan.sleepGoal} (7,5 jam sebelum bangun {profile.wakeAt.replace(":", ".")}).
        </p>
        <div>
          <h3 className="font-display text-base font-bold">Urutan jalurmu</h3>
          <ol className="mt-2 space-y-1.5">
            {plan.order.map((id, i) => (
              <li key={id} className="flex items-center gap-2.5 font-semibold">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  style={{ background: pathMeta(id).color }}
                >
                  {i + 1}
                </span>
                {pathMeta(id).name}
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl bg-[var(--surface-2)] p-4">
          <h3 className="font-display text-base font-bold">Kenapa rencana ini untukmu</h3>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 font-semibold">
            {plan.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base font-bold">
            Hambatanmu ({obstacleList(profile).length}) &amp; rencana jika–makanya
          </h3>
          <ol className="mt-1.5 space-y-1.5 font-semibold">
            {plan.ifThens.map((it, i) => (
              <li key={it.obstacle}>
                {i + 1}. {OBSTACLE_LABEL[it.obstacle]}: <strong>{it.trigger}, {it.action}.</strong>
              </li>
            ))}
          </ol>
          {triggerList(profile).length > 0 && (
            <p className="mt-2 font-semibold">
              Momen kambuh yang dijaga: {triggerList(profile).map((t) => TRIGGER_LABEL[t].toLowerCase()).join(" · ")}.
            </p>
          )}
          {supportList(profile).length > 0 && (
            <p className="mt-1 font-semibold">
              Bantuan pilihanmu: {supportList(profile).map((x) => SUPPORT_LABEL[x].toLowerCase()).join(" · ")}.
            </p>
          )}
        </div>
        <p className="text-sm font-bold text-[var(--dim)]">Ritme mingguan: {plan.weekly}</p>
      </div>
    </section>
  );
}


// ---- Perjalanan 0 → 100 berbasis bukti ----
// Persen dihitung dari tingkat bukti tiap pelajaran fondasi jalur itu:
// belum 0, dibantu 40, mandiri 65, ingat 85, menerapkan 100. Jadi angka
// naik hanya karena cek/penjelasan/ulangan/praktik nyata — bukan klik.
const LEVEL_WEIGHT: Record<string, number> = {
  belum: 0,
  dibantu: 0.4,
  mandiri: 0.65,
  ingat: 0.85,
  menerapkan: 1,
};

function pathProgress(pathId: PathId, lessons: LessonsState): number {
  const list = lessonsOf(pathId);
  if (list.length === 0) return 0;
  const sum = list.reduce((acc, l) => {
    const lv = deriveLevel(lessons.lessons[l.id]);
    return acc + (lv ? (LEVEL_WEIGHT[lv] ?? 0) : 0);
  }, 0);
  return Math.round((sum / list.length) * 100);
}

function stageOf(pct: number): string {
  if (pct <= 0) return "Fondasi · baru mulai";
  if (pct < 40) return "Fondasi";
  if (pct < 70) return "Mulai terampil";
  if (pct < 100) return "Makin mandiri";
  return "100 · bisa menerapkan";
}

const JOURNEY_STAGES = [
  ["0", "Fondasi", "Paham konsep dasarnya"],
  ["40", "Terampil", "Bisa dengan sedikit bantuan"],
  ["70", "Mandiri", "Ingat & jalan tanpa disuruh"],
  ["100", "Menerapkan", "Terbukti di hidup nyata"],
] as const;

function JourneyStages() {
  return (
    <ol className="grid grid-cols-4 gap-1.5" aria-label="Tahap perjalanan 0 sampai 100">
      {JOURNEY_STAGES.map(([num, name, desc]) => (
        <li key={num} className="rounded-2xl bg-[var(--surface-2)] px-1 py-2.5 text-center">
          <span className="font-display block text-base font-bold text-[var(--accent-ink)]">{num}</span>
          <span className="block text-[10px] font-extrabold leading-tight">{name}</span>
          <span className="mt-0.5 hidden text-[11px] font-semibold leading-tight text-[var(--dim)] sm:block">{desc}</span>
        </li>
      ))}
    </ol>
  );
}

// ---------------- Beranda: satu langkah personal hari ini ----------------
// Beranda bukan katalog: guru, satu langkah hari ini (kenapa untuk hidup
// pengguna, ukuran menit, praktiknya), satu tombol besar, cek kondisi
// ringkas yang langsung mengubah ukuran langkah, dan strip fokus kecil.
// Statistik fakultas, kurikulum, dan peta semua bab ada di tab Akademi.

function FoundationMap(props: {
  plan: Plan;
  lessons: LessonsState;
  currentId: string;
  openLesson: (id: string, review?: boolean) => void;
  goTab: (t: Tab) => void;
}) {
  const safety = lessonById("uang-4") ?? (lessonsOf("uang")[0] as Lesson);
  const safetyDone = props.lessons.lessons[safety.id]?.status === "bukti-sementara";
  const nextOf = (pathId: PathId): { lesson: Lesson; label: string } => {
    const list = lessonsOf(pathId);
    for (const lesson of list) {
      const st = props.lessons.lessons[lesson.id]?.status;
      if (st === "perlu-diulang") return { lesson, label: "Perlu diulang" };
      if (st !== "bukti-sementara")
        return { lesson, label: lesson.id === props.currentId ? "Mulai di sini" : "Nanti" };
    }
    return { lesson: list[list.length - 1] as Lesson, label: "Fondasi terbukti" };
  };
  return (
    <section aria-label="Peta perjalanan 0 sampai 100" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold leading-tight">Perjalananmu · 0 → 100</h2>
          <p className="text-sm font-semibold text-[var(--dim)]">Satu jalan berurutan, bab demi bab. Persen naik hanya dari bukti nyata.</p>
        </div>
      </div>

      <ol className="mt-3 space-y-1" aria-label="Urutan fondasi personalmu">
        {props.plan.order.map((pathId, i) => {
          const meta = pathMeta(pathId);
          const { lesson, label } = nextOf(pathId);
          const pct = pathProgress(pathId, props.lessons);
          const isFocus = pathId === props.plan.focus;
          const isCurrent = lesson.id === props.currentId;
          const rowLabel = isCurrent
            ? "Kamu di sini — ketuk untuk mulai"
            : pct >= 100
              ? "Fondasi terbukti"
              : "Nanti — setelah jalan sebelumnya terbukti";
          return (
            <li key={pathId}>
              <button
                type="button"
                disabled={!isCurrent}
                onClick={() => props.openLesson(lesson.id)}
                aria-label={`${meta.name}: ${lesson.title} — ${rowLabel}, bukti ${pct} persen`}
                className={`flex min-h-14 w-full items-center gap-3 rounded-3xl px-3 py-2.5 text-left ${
                  isCurrent ? "bg-[var(--surface-2)]" : ""
                }`}
              >
                <span
                  className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                  style={{ background: meta.color }}
                >
                  {pct >= 100 ? <Check size={18} aria-hidden /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block font-bold leading-tight">
                    {meta.name}
                    {isFocus ? <span className="text-sm font-extrabold text-[var(--accent-ink)]"> · fokusmu</span> : null}
                  </span>
                  <span className="block text-sm font-semibold leading-snug text-[var(--dim)]">{lesson.title}</span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]" aria-hidden>
                    <span className="block h-full rounded-full" style={{ background: meta.color, width: `${pct}%` }} />
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="font-display block text-base font-bold">{pct > 0 ? `${pct}%` : "—"}</span>
                  <span className="block max-w-24 text-[11px] font-extrabold leading-tight text-[var(--dim)]">
                    {isCurrent ? label : pct >= 100 ? "Terbukti" : "Nanti"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={() => props.openLesson(safety.id)}
        className="mt-2 flex min-h-12 w-full items-center gap-2.5 rounded-3xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-left dark:bg-amber-950/40"
      >
        <ShieldCheck size={20} aria-hidden className="shrink-0 text-amber-600 dark:text-amber-300" />
        <span className="min-w-0 flex-1 text-sm font-bold leading-snug">
          Aman dari penipuan: {safety.title}
          <span className="block text-xs font-semibold text-[var(--dim)]">
            {safetyDone ? "Sudah terbukti — ulangan tetap jalan." : "Setelah sesi utama, atau sekarang bila ada yang menekanmu soal uang."}
          </span>
        </span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--dim)]" />
      </button>
    </section>
  );
}

// Satu kebiasaan buruk yang sedang diubah, per jalur fokus. Inilah inti
// PLA: bukan katalog pelajaran, melainkan satu kebiasaan yang digeser
// pelan-pelan lewat langkah kecil, praktik nyata, refleksi, dan bukti —
// tanpa malu, tanpa hukuman.
const HABIT: Record<PathId, { from: string; to: string }> = {
  tidur: { from: "Begadang & scroll sampai larut", to: "Rebahan di jam yang kamu tentukan" },
  kendali: { from: "Menunda & kabur ke HP", to: "Mulai dari langkah 2 menit" },
  tubuh: { from: "Badan jarang bergerak", to: "Gerak kecil tiap hari" },
  komunikasi: { from: "Diam & menghindar ngobrol", to: "Berani membuka percakapan kecil" },
  uang: { from: "Uang keluar tanpa rem", to: "Berhenti–Periksa–Tanya sebelum bayar" },
  islam: { from: "Ibadah sering terlewat", to: "Satu ibadah kecil yang dijaga" },
  belajar: { from: "Belajar menunggu mood", to: "Belajar sedikit, tapi tiap hari" },
  umum: { from: "Hari berjalan tanpa arah", to: "Satu langkah jelas tiap hari" },
  karier: { from: "Kerja tanpa arah naik", to: "Satu keterampilan dibangun bertahap" },
};

function Beranda(props: {
  greeting: string;
  dateLabel: string;
  profile: Profile;
  plan: Plan;
  day: Day;
  heavy: boolean;
  reviews: Lesson[];
  next: Lesson;
  lessons: LessonsState;
  focus: FocusState;
  updateDay: (patch: Partial<Day>) => void;
  goTab: (t: Tab) => void;
  openLesson: (id: string, review?: boolean) => void;
}) {
  const { profile, plan, next, day } = props;
  const meta = pathMeta(next.path);
  const focus = pathMeta(plan.focus);
  const habit = HABIT[plan.focus];
  const stepInfo = todayStep({ profile, plan, day, lesson: next, hour: jakartaHour() });
  const review = props.reviews[0];
  const target = review ?? next;
  const targetMeta = pathMeta(target.path);
  const conditionChecked = Boolean(day.energy || day.mood || day.sleep || day.heavy);
  const focusPct = pathProgress(plan.focus, props.lessons);
  // Posisi persis di jalan 0→100: bab ke berapa dari berapa, dan bab
  // apa sesudahnya — pemula tidak perlu menebak lanjut ke mana.
  const targetList = lessonsOf(target.path);
  const targetIdx = targetList.findIndex((l) => l.id === target.id);
  const afterTarget = targetIdx >= 0 ? targetList[targetIdx + 1] : undefined;
  const problems = problemList(profile);
  const obstacles = obstacleList(profile);


  return (
    <div className="space-y-4 pb-2">
      <header className="flex items-center gap-3">
        <img
          src={heroAcademy}
          alt="Qori, Bibo, dan Saka, gurumu di akademi"
          className="h-10 w-10 shrink-0 rounded-2xl object-cover object-[center_62%]"
        />
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold leading-tight">
            {props.greeting}
            {profile.name ? `, ${profile.name}` : ""}
          </h1>
          <p className="text-sm font-bold text-[var(--dim)]">{props.dateLabel} · satu langkah hari ini cukup.</p>
        </div>
      </header>

      {/* Satu layar, satu kebiasaan, satu langkah, satu tombol. */}
      <section aria-label="Satu kebiasaan yang sedang kamu ubah" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
        <p className="text-[13px] font-bold leading-snug text-[var(--dim)]">
          Kebiasaan yang diubah: <span className="line-through decoration-2">{habit.from}</span>
          <span className={`font-display ink-${focus.id} block text-[15px] font-bold`}>↓ jadi: {habit.to}</span>
        </p>

        <div className="my-3 border-t-2 border-[var(--border)]" aria-hidden />

        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
          {review
            ? "Langkah hari ini · ulangan dari ingatan"
            : `Langkah hari ini · ${targetMeta.name} Bab ${targetIdx + 1} dari ${targetList.length}`}
        </p>
        <h2 className="font-display mt-1 text-xl font-bold leading-tight">{target.title}</h2>
        <p className="mt-1.5 text-[13px] font-semibold leading-snug text-[var(--dim)]">
          {review
            ? "Jawab dari ingatan, cek rencana kemarin, refleksi sebentar."
            : `Pahami bersama ${meta.teacher} (${stepInfo.estimateLabel}) → praktik kecil → refleksi. Bolong pun bukan gagal.`}
        </p>

        <div className="mt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-base font-bold">Energimu hari ini?</p>
            <button
              type="button"
              aria-pressed={day.heavy}
              onClick={() => props.updateDay({ heavy: !day.heavy })}
              className={`min-h-11 shrink-0 rounded-full border-2 px-3 py-1.5 text-[13px] font-extrabold ${
                day.heavy
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {day.heavy ? "✓ " : ""}Hari berat
            </button>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Energi hari ini">
            {ENERGY.map(([v, label]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={day.energy === v}
                onClick={() => props.updateDay({ energy: v as Day["energy"] })}
                className={`min-h-11 whitespace-nowrap rounded-full border-2 px-1 py-2 text-[13px] font-extrabold ${
                  day.energy === v
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {!conditionChecked && (
            <p className="mt-2 text-[13px] font-bold text-[var(--dim)]">
              Boleh langsung MULAI. Pilih energi hanya kalau mau ukuran langkahnya menyesuaikan.
            </p>
          )}
        </div>

        <div className="mt-3">
          <BigButton
            color={targetMeta.color}
            edge={targetMeta.edge}
            onClick={() => (review ? props.openLesson(review.id, true) : props.openLesson(next.id))}
          >
            <span className="inline-flex items-center gap-2">
              <Play size={22} aria-hidden /> {review ? "MULAI ULANGAN" : "MULAI SEKARANG"}
            </span>
          </BigButton>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]" aria-hidden>
            <div className="h-full rounded-full transition-all" style={{ background: focus.color, width: `${focusPct}%` }} />
          </div>
          <p className="shrink-0 text-sm font-extrabold">
            {focusPct > 0 ? (
              <>{focusPct}% <span className="font-bold text-[var(--dim)]">bukti kebiasaan</span></>
            ) : (
              <span className="font-bold text-[var(--dim)]">Belum ada bukti — titik mulai</span>
            )}
          </p>
        </div>
      </section>

      {/* Pemula harus tahu lanjut ke mana setelah tombol ini. */}
      <section aria-label="Setelah langkah hari ini" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
        <h2 className="font-display text-base font-bold">Jalanmu, berurutan</h2>
        <ol className="mt-2 space-y-1.5 text-sm font-semibold leading-snug">
          <li><strong>1. Sekarang:</strong> {target.title} bersama {targetMeta.teacher}.</li>
          <li><strong>2. Setelah belajar:</strong> satu praktik kecil di hidup nyata, lalu refleksi singkat.</li>
          <li>
            <strong>3. Besok:</strong> ulangan ±3 menit dari ingatan
            {afterTarget
              ? <>, baru lanjut Bab {targetIdx + 2}: “{afterTarget.title}”.</>
              : <>, baru lanjut fondasi berikutnya di urutan jalanmu.</>}
          </li>
          {problems.length > 1 && (
            <li>
              <strong>Urutan masalahmu:</strong> {problems.map((id) => pathMeta(id).name).join(" → ")}.
              Satu fondasi dulu sampai terbukti.
            </li>
          )}
          {obstacles.length > 1 && (
            <li>
              <strong>Hambatan yang kuingat:</strong> {obstacles.map((o) => OBSTACLE_LABEL[o]).join(" · ")} —
              semuanya menyesuaikan praktikmu.
            </li>
          )}
        </ol>
        <button
          type="button"
          onClick={() => props.goTab("jalur")}
          className="mt-2 flex min-h-11 items-center text-sm font-extrabold text-[var(--accent-ink)] underline"
        >
          Lihat peta perjalanan lengkap di Akademi
        </button>
      </section>
    </div>
  );
}
// ---------------- Hari Ini ----------------

function HariIni(props: {
  profile: Profile;
  plan: Plan;
  day: Day;
  heavy: boolean;
  updateDay: (patch: Partial<Day>) => void;
  reviews: Lesson[];
  next: Lesson;
  lessons: LessonsState;
  focus: FocusState;
  onSaveFocus: (f: FocusState) => void;
  today: string;
  openLesson: (id: string, review?: boolean) => void;
  goTab: (t: Tab) => void;
}) {
  const { day, plan, next } = props;
  const meta = pathMeta(next.path);
  const review = props.reviews[0];
  const stepInfo = todayStep({ profile: props.profile, plan, day, lesson: next, hour: jakartaHour() });
  const doneToday = LESSONS.filter((l) => {
    const p = props.lessons.lessons[l.id];
    return p && p.updatedAt.slice(0, 10) === props.today && p.status !== "sedang";
  });

  const chipRow = (
    label: string,
    options: readonly (readonly [string, string])[],
    value: string,
    set: (v: string) => void,
  ) => (
    <div>
      <p className="font-display mb-2 text-base font-bold">{label}</p>
      <div className={`grid gap-1.5 ${options.length >= 4 ? "grid-cols-4" : "grid-cols-3"}`} role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <Chip key={v} label={l} active={value === v} onClick={() => set(v)} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="font-display text-2xl font-bold">Hari Ini</h1>
        <p className="font-bold text-[var(--dim)]">
          Urutannya: 1 cek kondisi → 2 ulangan/pelajaran → 3 praktik fokus. Fokus: {pathMeta(plan.focus).name}.
        </p>
      </header>

      <section aria-label="Kondisi hari ini" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
        {chipRow("1 · Energimu hari ini?", ENERGY, day.energy, (v) => props.updateDay({ energy: v as Day["energy"] }))}
        <details className="mt-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-extrabold text-[var(--accent-ink)]">
            Kondisi lain (opsional): perasaan, tidur, hari berat
          </summary>
          <div className="mt-2 space-y-4">
        {chipRow("Perasaan hari ini", MOOD, day.mood, (v) => props.updateDay({ mood: v as Day["mood"] }))}
        {chipRow("Tidur semalam", SLEEP, day.sleep, (v) => props.updateDay({ sleep: v as Day["sleep"] }))}
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={day.heavy}
            aria-label="Hari ini berat, kecilkan langkahku"
            onChange={(e) => props.updateDay({ heavy: e.target.checked })}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
          />
          <span className="font-semibold">
            Hari ini berat — kecilkan langkahku.
            <span className="block text-sm font-semibold text-[var(--dim)]">Sesi dipotong jadi intinya saja, ±4–5 menit. Materi lengkap tetap bisa dibuka.</span>
          </span>
        </label>
          </div>
        </details>
      </section>

      {review && (
        <section aria-label="Ulangan tertunda" className="rounded-3xl p-5 text-white" style={{ background: pathMeta(review.path).color }}>
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide">
            <RotateCcw size={15} aria-hidden /> Ulangan tertunda lebih dulu
          </p>
          <h2 className="font-display mt-1 text-xl font-bold">{review.title}</h2>
          <button
            type="button"
            onClick={() => props.openLesson(review.id, true)}
            className="btn-chunky font-display mt-3 w-full rounded-3xl bg-white px-6 py-3.5 text-lg font-bold text-[var(--text)]"
            style={{ "--btn-edge": "rgba(0,0,0,0.35)" } as CSSProperties}
          >
            KERJAKAN ULANGAN
          </button>
        </section>
      )}

      <section aria-label="Sesi pelajaran hari ini" className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
        <p className={`ink-${meta.id} text-xs font-extrabold uppercase tracking-wide`}>
          {review ? "Setelah ulangan · pelajaran berikutnya" : `Langkah berikutnya · ${meta.name} bersama ${meta.teacher}`}
        </p>
        <h2 className="font-display mt-1 text-xl font-bold leading-tight">{next.title}</h2>
        <p className="mt-1 text-sm font-bold text-[var(--dim)]">
          Sekitar {stepInfo.estimateLabel} di aplikasi. {stepInfo.windowLabel}
        </p>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-[var(--dim)]">
          <span className="font-extrabold text-[var(--text)]">Praktik nyata:</span> {stepInfo.practiceText}
        </p>
        <div className="mt-4">
          {review ? (
            <GhostButton onClick={() => props.openLesson(next.id)}>
              Atau langsung pelajaran baru (ulangan tetap menunggu)
            </GhostButton>
          ) : (
            <BigButton color={meta.color} edge={meta.edge} onClick={() => props.openLesson(next.id)}>
              <span className="inline-flex items-center gap-2">
                <Play size={22} aria-hidden /> MULAI BELAJAR
              </span>
            </BigButton>
          )}
        </div>
      </section>

      <Suspense fallback={<LoadingScreen label="Menyiapkan praktik jalur fokus…" />}>
        <FocusPractice
          profile={props.profile}
          plan={plan}
          lessons={props.lessons}
          focus={props.focus}
          today={props.today}
          heavy={props.heavy}
          onSave={props.onSaveFocus}
        />
      </Suspense>

      {doneToday.length > 0 && (
        <section aria-label="Sudah dikerjakan hari ini" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Sudah kamu kerjakan hari ini</h2>
          <ul className="mt-2 space-y-2">
            {doneToday.map((l) => {
              const p = props.lessons.lessons[l.id] as LessonProgress;
              return (
                <li key={l.id} className="font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Check size={18} aria-hidden className="text-[var(--green)]" /> {l.title}
                  </span>
                  <span className="block text-sm font-bold text-[var(--dim)]">
                    {statusLabel(p)}
                    {p.ifTrigger ? ` · Rencana besok: ${p.ifTrigger}, ${p.ifAction}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 font-semibold">
            Target rebahan malam ini {props.plan.sleepTonight}. Besok ada ulangan tertunda sebelum pelajaran baru.
          </p>
        </section>
      )}
    </div>
  );
}

// ---------------- Akademi: delapan fakultas ----------------

function Jalur(props: {
  profile: Profile;
  plan: Plan;
  lessons: LessonsState;
  focus: FocusState;
  today: string;
  onSaveFocus: (f: FocusState) => void;
  openLesson: (id: string, review?: boolean) => void;
  openModule: () => void;
  goTab: (t: Tab) => void;
}) {
  // Semua fakultas tertutup dulu: membuka satu fakultas merender semua
  // babnya, dan di HP lemah itu membuat tab Akademi berat (audit
  // 2026-12-31: halaman ±7.900px). Pemula mulai dari peta di atas.
  const [openId, setOpenId] = useState<string>("");
  const [showFocus, setShowFocus] = useState(false);

  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="font-display text-2xl font-bold">Akademi</h1>
        <p className="text-sm font-bold text-[var(--dim)]">Fokusmu dulu, fondasi lain menyusul satu per satu.</p>
      </header>
      <FoundationMap
        plan={props.plan}
        lessons={props.lessons}
        currentId={nextLesson(props.plan, props.lessons).id}
        openLesson={props.openLesson}
        goTab={props.goTab}
      />

      {!showFocus ? (
        <button
          type="button"
          onClick={() => setShowFocus(true)}
          className="w-full rounded-3xl border-2 border-dashed border-[var(--accent)] bg-[var(--surface)] p-4 text-left"
        >
          <span className="font-display block text-base font-bold">Kurikulum 4 minggu jalur fokusmu</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">
            Ketuk untuk membuka: minggu, modul, ujian tahap, dan praktik bertingkat {pathMeta(props.plan.focus).name}.
          </span>
        </button>
      ) : (
        <Suspense fallback={<LoadingScreen label="Menyiapkan kurikulum jalur fokus…" />}>
          <FocusCurriculum
            profile={props.profile}
            plan={props.plan}
            lessons={props.lessons}
            focus={props.focus}
            today={props.today}
            openLesson={props.openLesson}
            onSave={props.onSaveFocus}
          />
        </Suspense>
      )}

      {FACULTIES.map((faculty, fi) => {
        const facultyLessons = faculty.paths.flatMap((id) => lessonsOf(id));
        const done = facultyLessons.filter((l) => props.lessons.lessons[l.id]?.status === "bukti-sementara").length;
        const headMeta = pathMeta(faculty.paths[0] as PathId);
        const open = openId === faculty.id;
        const isFocus = faculty.paths.includes(props.plan.focus);
        return (
          <section key={faculty.id} aria-label={`Fakultas ${faculty.name}`} className="overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenId(open ? "" : faculty.id)}
              className="flex w-full items-center gap-3 p-4 text-left text-white"
              style={{ background: headMeta.color }}
            >
              <img src={TEACHER_AVATAR[headMeta.teacher]} alt="" className="h-12 w-12 shrink-0 rounded-2xl object-cover" width={48} height={48} />
              <span className="min-w-0 flex-1">
                <span className="font-display block text-lg font-bold leading-tight">
                  Fakultas {fi + 1} · {faculty.name}
                  {isFocus ? " · fokusmu" : ""}
                </span>
                <span className="block text-sm font-semibold">
                  Program: {faculty.program}{done > 0 ? ` · ${done} bukti sementara` : ""}
                </span>
              </span>
              <ChevronDown size={24} aria-hidden className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
              <div className="space-y-4 p-4">
                <p className="text-sm font-semibold text-[var(--dim)]">
                  Fondasi bermateri penuh, berurutan dari Bab 1 sampai akhir: bab berikutnya terbuka setelah bab sebelumnya terbukti — tidak lompat.
                </p>
                {faculty.paths.map((pathId) => {
                  const meta = pathMeta(pathId);
                  const list = lessonsOf(pathId);
                  return (
                    <div key={pathId}>
                      <h3 className={`font-display ink-${meta.id} text-base font-bold`}>
                        {meta.name} · bersama {meta.teacher}
                      </h3>
                      <p className="text-sm font-semibold text-[var(--dim)]">{meta.short}</p>
                      <ol className="relative mt-3 space-y-2.5 border-l-4 border-dashed pl-0" style={{ borderColor: meta.color }}>
                        {list.map((lesson, i) => {
                          const p = props.lessons.lessons[lesson.id];
                          const prereq = i > 0 ? list[i - 1] : undefined;
                          const doneLesson = p?.status === "bukti-sementara";
                          const weak = p?.status === "perlu-diulang";
                          const unlocked = lessonUnlocked(list, i, props.lessons);
                          return (
                            <li key={lesson.id} className="relative pl-8">
                              <span
                                aria-hidden
                                className="font-display absolute -left-[18px] top-3 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ring-4 ring-[var(--surface)]"
                                style={{
                                  background: doneLesson ? "var(--green)" : weak ? "var(--amber)" : meta.color,
                                  // Angka putih di atas amber hanya 2,15:1 —
                                  // teks gelap di atas amber 6,97:1.
                                  color: weak && !doneLesson ? "#451a03" : "#ffffff",
                                }}
                              >
                                {doneLesson ? <Check size={16} aria-hidden /> : i + 1}
                              </span>
                              <button
                                type="button"
                                disabled={!unlocked}
                                onClick={() => props.openLesson(lesson.id)}
                                aria-label={
                                  unlocked
                                    ? `Bab ${i + 1}. ${lesson.title} — ${statusLabel(p)}`
                                    : `Bab ${i + 1}. ${lesson.title} — terkunci, selesaikan Bab ${i} dulu`
                                }
                                className="w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-3.5 text-left"
                              >
                                <span className="font-display flex items-center gap-1.5 text-base font-bold leading-snug">
                                  {!unlocked && <Lock size={16} aria-hidden className="shrink-0 text-[var(--dim)]" />}
                                  Bab {i + 1}. {lesson.title}
                                </span>
                                <span className="block text-sm font-semibold text-[var(--dim)]">{lesson.goal}</span>
                                <span className="mt-1 block text-xs font-extrabold text-[var(--dim)]">
                                  {unlocked ? (
                                    <>
                                      {todayStep({ profile: props.profile, plan: props.plan, day: { energy: "", mood: "", sleep: "", heavy: false }, lesson, hour: jakartaHour() }).estimateLabel} · {statusLabel(p)}
                                      {prereq ? ` · setelah “${prereq.title}”` : " · bab pembuka, mulai di sini"}
                                    </>
                                  ) : (
                                    <>Terkunci — selesaikan Bab {i} “{prereq?.title}” dulu, baru bab ini terbuka.</>
                                  )}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                      {pathId === "kendali" && (
                        <button
                          type="button"
                          onClick={props.openModule}
                          className="mt-3 w-full rounded-3xl border-2 border-dashed border-[var(--accent)] bg-[var(--surface-2)] p-4 text-left"
                        >
                          <span className="font-display block text-base font-bold">Modul mendalam: Menang Melawan Penundaan</span>
                          <span className="block text-sm font-semibold text-[var(--dim)]">
                            Empat konsep prokrastinasi dengan diagnosis, bukti per konsep, dan ulangan tertunda bersama Saka.
                          </span>
                        </button>
                      )}
                      {meta.reference && (
                        <a
                          href={meta.reference.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block min-h-11 py-2 text-sm font-extrabold text-[var(--accent-ink)] underline"
                        >
                          {meta.reference.label} (alat bantu opsional)
                        </a>
                      )}
                    </div>
                  );
                })}
                <p className="rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-sm font-bold text-[var(--dim)]">
                  {faculty.nextStage}. Yang tampil di atas adalah yang benar-benar terisi penuh.
                </p>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

// ---------------- Bukti ----------------

function Bukti(props: {
  profile: Profile;
  plan: Plan;
  lessons: LessonsState;
  companion: Companion;
  progress: Progress | null;
  reviews: Lesson[];
  upcoming: { lesson: Lesson; due: string }[];
  openLesson: (id: string, review?: boolean) => void;
  goTab: (t: Tab) => void;
}) {
  const entries = LESSONS.map((l) => ({ lesson: l, p: props.lessons.lessons[l.id] })).filter(
    (e): e is { lesson: Lesson; p: LessonProgress } => Boolean(e.p),
  );
  const bukti = entries.filter((e) => e.p.status === "bukti-sementara");
  const weak = entries.filter((e) => e.p.status === "perlu-diulang");
  const skipped = entries.filter((e) => e.p.status === "dilewati");
  const practices = entries.filter((e) => e.p.practice === "selesai");
  const daysChecked = Object.keys(props.companion.days).length;
  const levelCounts = LEVEL_ORDER.map((lv) => ({
    level: lv,
    count: entries.filter((e) => deriveLevel(e.p) === lv).length,
  }));
  const explainGood = entries.filter((e) => e.p.explainClass === "bukti-sementara").length;
  const explainPartial = entries.filter((e) => e.p.explainClass === "paham-tapi-kurang-tepat").length;

  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="font-display text-2xl font-bold">Bukti Perubahan</h1>
        <p className="text-sm font-bold text-[var(--dim)]">Bukan XP, bukan klik — bukti dari praktik nyata dan ulangan.</p>
      </header>

      {entries.length === 0 && (
        <section aria-label="Belum ada bukti" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Belum ada bukti — titik mulai yang jujur</h2>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-[var(--dim)]">
            Bukti pertamamu muncul setelah satu sesi dan satu praktik kecil nyata.
          </p>
          <div className="mt-4">
            <BigButton onClick={() => props.goTab("beranda")}>MULAI BELAJAR</BigButton>
          </div>
        </section>
      )}

      <section aria-label="Perjalanan fokusmu 0 sampai 100" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              Fokusmu: {pathMeta(props.plan.focus).name}
            </h2>
            <p className="text-sm font-bold text-[var(--dim)]">{stageOf(pathProgress(props.plan.focus, props.lessons))}</p>
          </div>
          <p className="font-display text-4xl font-bold text-[var(--accent-ink)]">
            {pathProgress(props.plan.focus, props.lessons)}%
          </p>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--surface-2)]" aria-hidden>
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${pathProgress(props.plan.focus, props.lessons)}%` }}
          />
        </div>
        <div className="mt-3">
          <JourneyStages />
        </div>
      </section>

      {entries.length > 0 && (
      <div className="grid grid-cols-2 gap-3">
        {(
          [
            [String(bukti.length), "pelajaran bukti sementara"],
            [String(practices.length), "praktik nyata selesai"],
            [String(weak.length), "perlu diulang"],
            [String(daysChecked), "hari cek kondisi"],
          ] as [string, string][]
        ).map(([num, label]) => (
          <div key={label} className="rounded-3xl bg-[var(--surface)] p-4 text-center shadow-sm">
            <p className="font-display text-3xl font-bold text-[var(--accent-ink)]">{num}</p>
            <p className="text-sm font-extrabold text-[var(--dim)]">{label}</p>
          </div>
        ))}
      </div>
      )}

      {entries.length > 0 && (
      <section aria-label="Tingkat bukti" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold">Tingkat bukti per pelajaran</h2>
        <p className="mt-1 text-sm font-bold text-[var(--dim)]">
          Naik hanya dari cek mandiri, ulangan berjeda, dan praktik nyata.
        </p>
        <ul className="mt-3 space-y-2">
          {levelCounts.map(({ level, count }) => (
            <li key={level} className="flex items-center justify-between gap-3 font-semibold">
              <span>{LEVEL_LABEL[level]}</span>
              <span className="font-display text-lg font-bold text-[var(--accent-ink)]">{count}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
          Jelaskan kembali: {explainGood} bukti sementara · {explainPartial} paham sebagian.
        </p>
      </section>
      )}

      {props.upcoming.length > 0 && (
        <section aria-label="Jadwal ulangan berikutnya" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Jadwal ulangan berjeda berikutnya</h2>
          <ul className="mt-2 space-y-1.5 font-semibold">
            {props.upcoming.slice(0, 6).map(({ lesson, due }) => (
              <li key={lesson.id} className="flex items-center justify-between gap-3">
                <span>{lesson.title}</span>
                <span className="shrink-0 text-sm font-extrabold text-[var(--dim)]">{prettyDateId(due)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm font-bold text-[var(--dim)]">
            Ulangan yang ditunda tetap muncul pada tanggal barunya; yang lulus dijadwalkan lagi dengan jeda lebih panjang.
          </p>
        </section>
      )}

      {props.reviews.length > 0 && (
        <section aria-label="Ulangan tertunda" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Ulangan tertunda menunggu</h2>
          <div className="mt-3 space-y-2.5">
            {props.reviews.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => props.openLesson(l.id, true)}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-left font-bold"
              >
                {l.title}
                <RotateCcw size={19} aria-hidden className="shrink-0 text-[var(--accent-ink)]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {weak.length > 0 && (
        <section aria-label="Materi lemah" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Yang perlu diulang (Guru mengingat ini)</h2>
          <ul className="mt-2 space-y-2">
            {weak.map(({ lesson, p }) => (
              <li key={lesson.id}>
                <button type="button" onClick={() => props.openLesson(lesson.id)} className="min-h-11 w-full text-left font-bold text-[var(--accent-ink)] underline">
                  {lesson.title}
                </button>
                {p.obstacle && <span className="block text-sm font-semibold text-[var(--dim)]">Hambatanmu waktu itu: {p.obstacle}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {practices.length > 0 && (
        <section aria-label="Praktik nyata" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Praktik nyata yang sudah jalan</h2>
          <ul className="mt-2 space-y-1.5 font-semibold">
            {practices.map(({ lesson }) => (
              <li key={lesson.id} className="flex gap-2">
                <Check size={19} aria-hidden className="mt-0.5 shrink-0 text-[var(--green)]" />
                {lesson.practice}
              </li>
            ))}
          </ul>
        </section>
      )}

      {skipped.length > 0 && (
        <p className="rounded-3xl bg-[var(--surface-2)] px-5 py-4 font-semibold">
          {skipped.length} pelajaran dilewati tercatat jujur tanpa bukti — bisa dibuka lagi kapan pun dari Jalur.
        </p>
      )}

      {props.progress && (
        <section aria-label="Modul mendalam" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold">Modul mendalam: Menang Melawan Penundaan</h2>
          <p className="mt-1 font-semibold">
            Bukti konsep: {props.progress.evidence}/4 · tingkat: {EVIDENCE_NAMES[Math.min(props.progress.evidence, 4)]}
            {props.progress.weak.length > 0 ? ` · lemah di: ${props.progress.weak.join(", ")}` : ""}
          </p>
        </section>
      )}

      <details className="rounded-3xl bg-[var(--surface)] px-4 py-2 shadow-sm">
        <summary className="font-display flex min-h-11 cursor-pointer items-center text-base font-bold">
          Rencana personalmu (dari jawaban onboarding)
        </summary>
        <div className="pb-3">
          <PlanCard profile={props.profile} plan={props.plan} />
        </div>
      </details>
      <div className="flex items-center gap-3 px-1">
        <img src={sakaAvatar} alt="Saka si serigala, pendampingmu" className="h-11 w-11 rounded-2xl object-cover" width={44} height={44} />
        <p className="text-sm font-bold text-[var(--dim)]">
          Kita tidak mengubah hidup dalam sehari. Satu langkah terkecil hari ini, ulangan besok, lalu ulangi.
        </p>
      </div>
      <p className="px-1 pb-2 text-center text-xs font-bold text-[var(--dim)]">
        Personal Life Academy · versi 1.9.5
      </p>
    </div>
  );
}

// ---------------- Pengaturan ----------------
// Satu-satunya tempat pilihan suara (permintaan pengguna: jangan
// memenuhi langkah belajar), plus profil dan data.

function Pengaturan(props: {
  onEditProfile: () => void;
  onExport: () => void;
  exporting: boolean;
  onDeleteAll: () => void;
}) {
  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="font-display text-2xl font-bold">Pengaturan</h1>
        <p className="text-sm font-bold text-[var(--dim)]">Suara guru, profil, dan datamu — diatur di sini saja.</p>
      </header>

      <section aria-label="Pengaturan suara" className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold">Suara</h2>
        <div className="mt-3">
          <Suspense fallback={<LoadingScreen label="Menyiapkan pilihan suara…" />}>
            <VoiceSettings />
          </Suspense>
        </div>
      </section>

      <GhostButton onClick={props.onEditProfile}>Ubah profil & rencanaku</GhostButton>

      <section aria-label="Data saya" className="space-y-3 rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-lg font-bold">Dataku</h2>
        <p className="font-semibold text-[var(--dim)]">
          Profil, bukti pelajaran, dan cek kondisi tersimpan di ruangan ini. Ekspor atau hapus kapan pun.
        </p>
        <button
          type="button"
          disabled={props.exporting}
          onClick={props.onExport}
          className="font-display flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-[var(--border)] py-3.5 font-bold disabled:opacity-50"
        >
          <Download size={20} aria-hidden /> {props.exporting ? "Mengekspor…" : "Ekspor data (JSON)"}
        </button>
        <button
          type="button"
          onClick={props.onDeleteAll}
          className="font-display flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-red-300 py-3.5 font-bold text-red-700 dark:text-red-300"
        >
          <Trash2 size={20} aria-hidden /> Hapus semua data
        </button>
      </section>

    </div>
  );
}
