// Guru yang terlihat dan terdengar: panggung video guru animasi
// (avatar bergerak + narasi suara perangkat + takarir) dan mode baca
// (bacakan materi dengan sorotan bagian yang sedang dibaca).
// Suara dipilih dari suara Bahasa Indonesia TERBAIK di perangkat:
// suara natural/neural non-Google (Microsoft, Apple, Samsung, dll.)
// selalu didahulukan; suara Google hanya dipakai bila itu satu-satunya
// suara Indonesia yang tersedia, dan itu dikatakan jujur di layar.
// Pengguna bisa mengganti suara sendiri; pilihannya diingat perangkat.
// Ucapan dibuat manusiawi: teks dibersihkan dari simbol, dipecah per
// kalimat/frasa pendek, diberi jeda napas antarfrasa, tempo sedikit
// bervariasi, dan nada khas per guru. Tanpa langganan berbayar.
// Soal pilihan ganda tidak pernah dibacakan otomatis dari sini.

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { TEACHER_AVATAR } from "./ui";
import { sakaAvatar } from "./assets-data";

export interface SpeechSegment {
  heading: string;
  text: string;
}

const RATES = [0.75, 0.9, 1, 1.15];

const VOICE_PREF_KEY = "pla-suara-guru-uri";

/** Nada khas tiap guru agar tidak terdengar seperti satu robot yang sama. */
const TEACHER_PITCH: Record<string, number> = { Saka: 0.92, Bibo: 1.12, Qori: 1.04 };

export function isGoogleVoice(v: SpeechSynthesisVoice): boolean {
  return /google/i.test(v.name) || /google/i.test(v.voiceURI);
}

/**
 * Skor kualitas suara Indonesia. Yang dicari: natural dan manusiawi.
 * Suara Google sengaja dihukum berat — permintaan pengguna jelas
 * "jangan Google kalau bisa" — jadi ia hanya menang bila tidak ada
 * suara Indonesia lain di perangkat.
 */
function voiceScore(v: SpeechSynthesisVoice): number {
  const name = `${v.name} ${v.voiceURI}`.toLowerCase();
  let score = 0;
  if (v.lang.toLowerCase() === "id-id") score += 40;
  else if (v.lang.toLowerCase().startsWith("id")) score += 30;
  if (/natural|neural|premium|enhanced|high.?quality|wavenet|journey|studio/.test(name)) score += 45;
  if (/microsoft|apple|samsung|amazon|nuance|ivona|acapela|cereproc|vocalizer/.test(name)) score += 30;
  if (/gadis|damayanti|ardi|andika|dewi|sari|putri|budi|rina/.test(name)) score += 18;
  if (v.localService) score += 10;
  if (v.default) score += 4;
  if (isGoogleVoice(v)) score -= 80;
  if (/espeak|festival|compact|novelty|whisper|robot/.test(name)) score -= 50;
  return score;
}

export interface VoiceInfo {
  voice: SpeechSynthesisVoice | null;
  hasId: boolean;
  /** Semua suara Indonesia di perangkat, terbaik dulu (Google paling akhir). */
  idVoices: SpeechSynthesisVoice[];
  /** Semua suara yang terdeteksi di perangkat. */
  totalVoices: number;
  /** Ada suara Indonesia non-Google yang bisa dipilih. */
  hasNonGoogleId: boolean;
  usingGoogle: boolean;
}

function readVoicePref(): string {
  try {
    return window.localStorage.getItem(VOICE_PREF_KEY) ?? "";
  } catch {
    return "";
  }
}

function pickIndonesianVoice(): VoiceInfo {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return { voice: null, hasId: false, idVoices: [], totalVoices: 0, hasNonGoogleId: false, usingGoogle: false };
  }
  const voices = window.speechSynthesis.getVoices();
  const byScore = (a: SpeechSynthesisVoice, b: SpeechSynthesisVoice) => voiceScore(b) - voiceScore(a);
  const idVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("id")).sort(byScore);
  const hasNonGoogleId = idVoices.some((v) => !isGoogleVoice(v));
  const pref = readVoicePref();
  const saved = idVoices.find((v) => v.voiceURI === pref);
  // Pilihan lama yang Google tidak dipertahankan bila sekarang ada suara
  // Indonesia non-Google: Google hanya fallback paling terakhir.
  const savedUsable = saved && !(isGoogleVoice(saved) && hasNonGoogleId) ? saved : undefined;
  const nonGoogleAny = voices.filter((v) => !isGoogleVoice(v)).sort(byScore)[0];
  const chosen = savedUsable ?? idVoices.find((v) => !isGoogleVoice(v)) ?? nonGoogleAny ?? idVoices[0] ?? voices[0] ?? null;
  return {
    voice: chosen,
    hasId: idVoices.length > 0,
    idVoices,
    totalVoices: voices.length,
    hasNonGoogleId,
    usingGoogle: chosen ? isGoogleVoice(chosen) : false,
  };
}

/**
 * Bersihkan teks agar dibaca seperti manusia, bukan dibaca simbolnya:
 * panah, persen, singkatan, dan tanda baca ganda diubah jadi kata/jeda.
 */
export function humanizeSpeechText(text: string): string {
  return text
    .replace(/[“”"]/g, "")
    .replace(/→/g, ", lalu ")
    .replace(/±/g, "sekitar ")
    .replace(/(\d)\s*%/g, "$1 persen")
    .replace(/(\d)\.(\d{3})\b/g, "$1$2")
    .replace(/(\d),(\d)/g, "$1 koma $2")
    .replace(/\bdll\./gi, "dan lain-lain")
    .replace(/\bdsb\./gi, "dan sebagainya")
    .replace(/\bmis\./gi, "misalnya")
    .replace(/\bHP\b/g, "hape")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Pemutar ucapan per segmen: putar/jeda/berhenti/kecepatan + sorotan.
 * Teks dipecah per kalimat, kalimat panjang dipecah lagi per frasa:
 * speechSynthesis Android macet pada ucapan panjang, dan frasa pendek
 * dengan jeda napas terdengar jauh lebih manusiawi daripada satu
 * paragraf dibaca datar tanpa henti. Pengawas waktu memajukan bacaan
 * bila onend tidak pernah datang. */
function useSpeechPlayer(segments: SpeechSegment[], teacher = "Saka") {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const units = segments.flatMap((seg, segIdx) => {
    const sentences =
      humanizeSpeechText(seg.text).match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g) ?? [seg.text];
    const phrases: { text: string; pauseAfter: number }[] = [];
    for (const sentence of sentences) {
      const clean = sentence.trim();
      if (!clean) continue;
      // Kalimat panjang: pecah di koma/titik koma agar ada napas alami.
      const parts =
        clean.length > 110
          ? clean.split(/(?<=,|;)\s+/).filter(Boolean)
          : [clean];
      parts.forEach((part, i) => {
        const last = i === parts.length - 1;
        phrases.push({
          text: part.trim(),
          // Jeda napas: akhir kalimat lebih lama, akhir bagian paling lama.
          pauseAfter: last ? 420 : 180,
        });
      });
    }
    if (phrases.length > 0) {
      const tail = phrases[phrases.length - 1];
      if (tail) tail.pauseAfter = 650;
    }
    return phrases.map((ph) => ({ seg: segIdx, ...ph }));
  });
  const [unitIdx, setUnitIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [rate, setRate] = useState(0.92);
  const [voiceInfo, setVoiceInfo] = useState(() => pickIndonesianVoice());
  const idx = unitIdx >= 0 ? (units[unitIdx]?.seg ?? -1) : -1;
  const stateRef = useRef({ unit: -1, playing: false, rate: 0.92, gen: 0 });
  stateRef.current = { unit: unitIdx, playing, rate, gen: stateRef.current.gen };
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!supported) return;
    const update = () => setVoiceInfo(pickIndonesianVoice());
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    // Sebagian HP Android mengembalikan daftar kosong dulu; coba lagi
    // sebentar agar suara non-Google yang datang belakangan terdeteksi.
    let tries = 0;
    const poll = window.setInterval(() => {
      tries += 1;
      update();
      if (window.speechSynthesis.getVoices().length > 0 || tries >= 8) window.clearInterval(poll);
    }, 600);
    return () => {
      window.clearInterval(poll);
      window.speechSynthesis.removeEventListener("voiceschanged", update);
    };
  }, [supported]);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const speakUnit = (start: number, useRate: number) => {
    const unit = units[start];
    stateRef.current.gen += 1;
    const gen = stateRef.current.gen;
    if (!unit) {
      setPlaying(false);
      setPaused(false);
      setFinished(true);
      return;
    }
    setUnitIdx(start);
    setPlaying(true);
    setPaused(false);
    setFinished(false);
    clearTimer();
    const words = unit.text.split(/\s+/).filter(Boolean).length;
    const estimateMs = Math.max(2200, (words * 440) / useRate);
    const advanceAfterPause = () => {
      if (!stateRef.current.playing || stateRef.current.gen !== gen) return;
      clearTimer();
      // Jeda napas antarfrasa: inilah yang membedakan dari robot datar.
      timerRef.current = window.setTimeout(() => {
        if (stateRef.current.playing && stateRef.current.gen === gen) {
          speakUnit(start + 1, stateRef.current.rate);
        }
      }, unit.pauseAfter);
    };
    if (!supported) {
      // Tanpa suara perangkat: takarir tetap berjalan terjadwal agar
      // animasi guru dan sorotan tetap hidup, dengan label jujur.
      timerRef.current = window.setTimeout(advanceAfterPause, estimateMs);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(unit.text);
    utter.lang = "id-ID";
    // Tempo sedikit bervariasi per frasa (±3%) seperti orang bicara,
    // bukan metronom. Nada khas guru, bukan nada bawaan robot.
    utter.rate = useRate * (0.97 + ((start * 37) % 5) * 0.015);
    utter.pitch = TEACHER_PITCH[teacher] ?? 1;
    const { voice } = pickIndonesianVoice();
    if (voice) utter.voice = voice;
    utter.onend = advanceAfterPause;
    utter.onerror = (e) => {
      if (e.error === "canceled" || e.error === "interrupted") return;
      advanceAfterPause();
    };
    window.speechSynthesis.speak(utter);
    // Pengawas: sebagian perangkat tidak pernah mengirim onend.
    timerRef.current = window.setTimeout(advanceAfterPause, estimateMs + 6000);
  };

  const play = () => {
    if (paused && supported && unitIdx >= 0) {
      window.speechSynthesis.resume();
      setPaused(false);
      setPlaying(true);
      const unit = units[unitIdx];
      const gen = stateRef.current.gen;
      if (unit) {
        const words = unit.text.split(/\s+/).filter(Boolean).length;
        clearTimer();
        timerRef.current = window.setTimeout(() => {
          if (stateRef.current.playing && stateRef.current.gen === gen) {
            speakUnit(unitIdx + 1, stateRef.current.rate);
          }
        }, Math.max(3000, (words * 440) / rate) + 6000);
      }
      return;
    }
    speakUnit(unitIdx >= 0 && !finished ? unitIdx : 0, rate);
  };

  const pause = () => {
    if (supported) window.speechSynthesis.pause();
    clearTimer();
    setPaused(true);
    setPlaying(false);
  };

  const stop = () => {
    stateRef.current.gen += 1;
    if (supported) window.speechSynthesis.cancel();
    clearTimer();
    setPlaying(false);
    setPaused(false);
    setUnitIdx(-1);
    setFinished(false);
  };

  const restart = () => speakUnit(0, rate);

  const changeRate = (r: number) => {
    setRate(r);
    if (playing && unitIdx >= 0) speakUnit(unitIdx, r);
  };

  /** Ganti suara: pilihan diingat perangkat, ucapan berjalan diulang. */
  const changeVoice = (voiceURI: string) => {
    try {
      window.localStorage.setItem(VOICE_PREF_KEY, voiceURI);
    } catch {
      // Penyimpanan penuh/diblokir: suara tetap berganti sesi ini.
    }
    setVoiceInfo(pickIndonesianVoice());
    if (playing && unitIdx >= 0) speakUnit(unitIdx, rate);
  };

  /** Contoh suara terpilih, satu kalimat sapaan guru. */
  const previewVoice = () => {
    if (!supported) return;
    stop();
    const utter = new SpeechSynthesisUtterance(
      humanizeSpeechText(
        `Halo, aku ${teacher}, gurumu. Kita belajar pelan-pelan saja, satu langkah kecil hari ini.`,
      ),
    );
    utter.lang = "id-ID";
    utter.rate = rate;
    utter.pitch = TEACHER_PITCH[teacher] ?? 1;
    const { voice } = pickIndonesianVoice();
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
  };

  useEffect(
    () => () => {
      stateRef.current.gen += 1;
      if (supported) window.speechSynthesis.cancel();
      clearTimer();
    },
    [supported],
  );

  return {
    supported,
    idx,
    playing,
    paused,
    finished,
    rate,
    voiceInfo,
    play,
    pause,
    stop,
    restart,
    changeRate,
    changeVoice,
    previewVoice,
    speakFrom: (segIdx: number) => {
      const first = units.findIndex((u) => u.seg === segIdx);
      speakUnit(first >= 0 ? first : 0, rate);
    },
  };
}

type SpeechPlayer = ReturnType<typeof useSpeechPlayer>;

function voiceLabel(player: SpeechPlayer): string {
  const info = player.voiceInfo;
  if (!player.supported)
    return "Perangkat ini tidak menyediakan suara bacaan — takarir tetap berjalan dan materi bisa dibaca sendiri.";
  if (!info.hasId)
    return `Suara Bahasa Indonesia tidak terdeteksi di perangkat ini (${info.totalVoices} suara terdeteksi) — suara perangkat lain dipakai, takarir tetap tampil penuh. Ini suara bawaan perangkat, bukan suara AI.`;
  if (info.usingGoogle && !info.hasNonGoogleId)
    return "HP ini hanya menyediakan suara Google untuk Bahasa Indonesia, jadi itu yang dipakai sebagai pilihan terakhir. Ini suara bawaan perangkat, bukan suara AI. Pasang mesin Text-to-speech lain di Pengaturan HP, lalu kembali ke sini — suara non-Google otomatis didahulukan.";
  if (info.usingGoogle)
    return "Suara Google sedang terpilih sebagai pilihan terakhir. Ada suara Indonesia lain di perangkat ini — ganti di pilihan suara di bawah.";
  return `Suara ${info.voice?.name ?? "Indonesia"} — bukan Google, dipilih yang paling natural dari ${info.idVoices.length} suara Indonesia di perangkatmu. Ini suara bawaan perangkat, bukan suara AI.`;
}

/** Pilihan suara guru: suara terdeteksi, terbaik dulu, + coba dengar. */
function VoiceControls(props: { player: SpeechPlayer; teacher: string }) {
  const { player } = props;
  const info = player.voiceInfo;
  if (!player.supported) {
    return <p className="text-xs font-bold text-[var(--dim)]">{voiceLabel(player)}</p>;
  }
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold leading-relaxed text-[var(--dim)]">{voiceLabel(player)}</p>
      <div className="flex flex-wrap items-center gap-2">
        {info.idVoices.length > 0 && (
          <label className="flex min-w-0 flex-1 items-center gap-2">
            <span className="shrink-0 text-xs font-extrabold text-[var(--dim)]">Suara {props.teacher}</span>
            <select
              aria-label={`Pilih suara ${props.teacher}`}
              value={info.voice?.voiceURI ?? ""}
              onChange={(e) => player.changeVoice(e.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-bold"
            >
              {info.idVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                  {isGoogleVoice(v) ? " (Google · pilihan terakhir)" : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          onClick={player.previewVoice}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl border-2 border-[var(--accent)] px-3.5 py-2 font-extrabold text-[var(--accent)]"
        >
          <Volume2 size={18} aria-hidden /> Coba dengar
        </button>
      </div>
    </div>
  );
}

/**
 * Panggung "Video Saka/guru": avatar besar yang bergerak dan berbicara
 * (narasi suara perangkat), takarir per baris, kontrol putar/jeda/ulang.
 * Ini pembuka tiap sesi pelajaran — guru menyapa, menyebut tujuan, dan
 * kenapa pelajaran ini relevan untuk murid ini, sebelum materi dimulai.
 */
export function TeacherStage(props: {
  teacher: string;
  title: string;
  lines: string[];
  color: string;
  edge: string;
}) {
  const segments: SpeechSegment[] = props.lines.map((text, i) => ({
    heading: `Baris ${i + 1}`,
    text,
  }));
  const player = useSpeechPlayer(segments, props.teacher);
  const current = player.idx >= 0 ? props.lines[player.idx] : undefined;
  const started = player.idx >= 0 || player.finished;
  const progress =
    props.lines.length === 0
      ? 0
      : player.finished
        ? 100
        : Math.round(((player.idx + (player.playing ? 0.5 : 0)) / props.lines.length) * 100);

  return (
    <section
      aria-label={`Video ${props.teacher}: ${props.title}`}
      className="pop-in overflow-hidden rounded-3xl shadow-sm"
    >
      <div
        className="relative px-5 pb-4 pt-5 text-white"
        style={{ background: `linear-gradient(150deg, ${props.color}, ${props.edge})` }}
      >
        <p className="text-xs font-extrabold uppercase tracking-wide opacity-85">
          {props.teacher} · gurumu
        </p>
        <div className="mt-3 flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={TEACHER_AVATAR[props.teacher] ?? sakaAvatar}
              alt={`${props.teacher}, gurumu, sedang mengajar`}
              width={112}
              height={112}
              className={`h-20 w-20 rounded-3xl border-4 border-white/70 object-cover shadow-lg ${
                player.playing ? "teacher-talk" : "avatar-bob"
              }`}
            />
            {player.playing && (
              <span aria-hidden className="absolute -right-2 -top-2 flex items-end gap-0.5 rounded-full bg-white px-2 py-1.5 shadow">
                <span className="sound-bar block w-1 rounded bg-[var(--accent)]" style={{ height: 10 }} />
                <span className="sound-bar block w-1 rounded bg-[var(--accent)]" style={{ height: 16, animationDelay: "0.15s" }} />
                <span className="sound-bar block w-1 rounded bg-[var(--accent)]" style={{ height: 12, animationDelay: "0.3s" }} />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold leading-tight">{props.title}</h2>
            <p className="mt-1 text-sm font-bold opacity-90">
              {props.teacher} mengajarimu langsung: dengarkan dulu, baru kita praktik.
            </p>
          </div>
        </div>

        <div
          aria-live="polite"
          className="mt-3 min-h-16 rounded-3xl rounded-tl-md bg-white/95 p-4 text-[var(--text)] shadow"
        >
          <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent)]">
            {props.teacher} berkata{player.idx >= 0 ? ` · ${player.idx + 1}/${props.lines.length}` : ""}
          </p>
          <p className="mt-1 font-semibold leading-relaxed">
            {current ??
              (player.finished
                ? "Selesai. Sekarang giliranmu — kita masuk ke tujuannya."
                : `Ketuk tombol putar, ${props.teacher} akan menyapa dan menjelaskan kenapa pelajaran ini penting untukmu.`)}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={player.playing ? player.pause : player.play}
            aria-label={
              player.playing
                ? `Jeda video ${props.teacher}`
                : player.paused
                  ? `Lanjutkan video ${props.teacher}`
                  : `Putar video ${props.teacher}`
            }
            className="btn-chunky flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[var(--accent)] shadow-lg"
            style={{ ["--btn-edge" as string]: "rgba(0,0,0,0.35)" }}
          >
            {player.playing ? <Pause size={28} aria-hidden /> : <Play size={28} aria-hidden fill="currentColor" />}
          </button>
          <div className="min-w-0 flex-1">
            <div
              className="h-2.5 overflow-hidden rounded-full bg-white/30"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Kemajuan video ${props.teacher}`}
            >
              <div className="h-full rounded-full bg-white transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1.5 text-xs font-extrabold opacity-90">
              {player.finished
                ? "Video selesai — lanjut ke bawah"
                : player.playing
                  ? `${props.teacher} sedang berbicara…`
                  : player.paused
                    ? "Dijeda — ketuk putar untuk lanjut"
                    : started
                      ? "Berhenti — ketuk putar untuk mulai lagi"
                      : "±45 detik · ada takarirnya, bisa dijeda kapan pun"}
            </p>
          </div>
          {(started || player.paused) && (
            <>
              <button
                type="button"
                onClick={player.restart}
                aria-label={`Ulangi video ${props.teacher} dari awal`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 text-white"
              >
                <RotateCcw size={20} aria-hidden />
              </button>
              <button
                type="button"
                onClick={player.stop}
                aria-label={`Berhenti video ${props.teacher}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 text-white"
              >
                <Square size={18} aria-hidden />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="bg-[var(--surface)] px-5 py-3">
        <VoiceControls player={player} teacher={props.teacher} />
      </div>
    </section>
  );
}

/**
 * Mode baca: seluruh materi pelajaran dibacakan per bagian dengan
 * sorotan pada bagian yang sedang dibaca. Ketuk satu bagian untuk
 * mulai dari sana. Soal pilihan ganda tidak dibacakan otomatis.
 */
export function ReadAloud(props: {
  teacher: string;
  segments: SpeechSegment[];
  color: string;
  edge: string;
}) {
  const player = useSpeechPlayer(props.segments, props.teacher);
  const listRef = useRef<HTMLDivElement>(null);
  // Teks bacaan dilipat secara bawaan: daftar seluruh materi di atas
  // halaman materi membuat layar sangat panjang dan area gulir bersarang
  // yang menjebak jari di HP. Yang tampil: bagian yang sedang dibaca.
  const [showText, setShowText] = useState(false);
  const currentSeg = player.idx >= 0 ? props.segments[player.idx] : undefined;

  useEffect(() => {
    if (player.idx < 0 || !player.playing) return;
    const el = listRef.current?.querySelector(`[data-segment="${player.idx}"]`);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [player.idx, player.playing]);

  return (
    <section
      aria-label="Mode baca: bacakan materi pelajaran"
      className="rounded-3xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
          style={{ background: props.color }}
        >
          <Volume2 size={22} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-bold leading-tight">Mode baca — dengarkan materinya</h2>
          <p className="text-sm font-bold text-[var(--dim)]">
            {props.teacher} membacakan seluruh materi; bagian yang sedang dibaca tersorot.
          </p>
        </div>
      </div>

      <div className="mt-3">
        <VoiceControls player={player} teacher={props.teacher} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={player.playing ? player.pause : player.play}
          className="btn-chunky font-display flex min-h-12 items-center gap-2 rounded-3xl px-5 py-3 font-bold text-white"
          style={{ background: props.color, ["--btn-edge" as string]: props.edge }}
        >
          {player.playing ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden fill="currentColor" />}
          {player.playing ? "JEDA" : player.paused ? "LANJUTKAN" : player.finished ? "BACAKAN LAGI" : "BACAKAN MATERI"}
        </button>
        {(player.idx >= 0 || player.paused) && (
          <button
            type="button"
            onClick={player.stop}
            className="font-display flex min-h-12 items-center gap-2 rounded-3xl border-2 border-[var(--border)] px-4 py-3 font-bold text-[var(--dim)]"
          >
            <Square size={17} aria-hidden /> Berhenti
          </button>
        )}
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Kecepatan bacaan">
          <span className="text-xs font-extrabold text-[var(--dim)]">Kecepatan</span>
          {RATES.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={player.rate === r}
              aria-label={`Kecepatan bacaan ${r} kali`}
              onClick={() => player.changeRate(r)}
              className={`min-h-11 rounded-full border-2 px-3 py-1.5 text-sm font-extrabold ${
                player.rate === r
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {r}×
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="mt-2 text-sm font-extrabold text-[var(--dim)]">
        {player.finished
          ? "Materi selesai dibacakan. Sekarang buktikan di cek pemahaman."
          : player.idx >= 0
            ? `Bagian ${player.idx + 1} dari ${props.segments.length}${player.playing ? " — sedang dibaca" : player.paused ? " — dijeda" : ""}`
            : "Ketuk BACAKAN MATERI, atau ketuk satu bagian untuk mulai dari sana."}
      </p>

      {!showText && currentSeg && (
        <div aria-live="polite" className="mt-3 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface-2)] px-4 py-3">
          <span className="font-display block text-sm font-bold" style={{ color: props.color }}>
            {currentSeg.heading}
            {player.playing ? " · sedang dibaca" : ""}
          </span>
          <span className="mt-0.5 block font-semibold leading-relaxed">{currentSeg.text}</span>
        </div>
      )}
      <button
        type="button"
        aria-expanded={showText}
        onClick={() => setShowText(!showText)}
        className="mt-3 flex min-h-11 items-center font-extrabold text-[var(--accent)]"
      >
        {showText ? "Sembunyikan teks bacaan" : `Lihat teks bacaan (${props.segments.length} bagian)`}
      </button>
      {showText && (
      <div ref={listRef} className="mt-1 space-y-2">
        {props.segments.map((seg, i) => {
          const active = i === player.idx;
          return (
            <button
              key={i}
              type="button"
              data-segment={i}
              aria-current={active ? "true" : undefined}
              aria-label={`Bacakan mulai bagian ${seg.heading}`}
              onClick={() => player.speakFrom(i)}
              className={`block w-full rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                active
                  ? "border-[var(--accent)] bg-[var(--surface-2)]"
                  : "border-transparent bg-[var(--surface-2)]/50"
              }`}
            >
              <span className="font-display block text-sm font-bold" style={{ color: props.color }}>
                {seg.heading}
                {active && player.playing ? " · sedang dibaca" : ""}
              </span>
              <span className="mt-0.5 block font-semibold leading-relaxed">{seg.text}</span>
            </button>
          );
        })}
      </div>
      )}
      <p className="mt-3 text-xs font-bold text-[var(--dim)]">
        Soal pilihan ganda tidak dibacakan otomatis — itu bagianmu membaca dan berpikir sendiri.
      </p>
    </section>
  );
}
