// Guru yang terlihat dan terdengar: panggung video guru animasi
// (avatar bergerak + narasi suara perangkat + takarir) dan mode baca
// (bacakan materi dengan sorotan bagian yang sedang dibaca).
// Keduanya memakai speechSynthesis perangkat — ringan, tanpa berkas
// audio, tanpa jaringan. Label jujur: ini animasi + suara perangkat,
// bukan rekaman video orang asli. Bila suara Bahasa Indonesia tidak
// ada di perangkat, itu dikatakan apa adanya dan teks tetap tampil.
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

function pickIndonesianVoice(): { voice: SpeechSynthesisVoice | null; hasId: boolean } {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return { voice: null, hasId: false };
  }
  const voices = window.speechSynthesis.getVoices();
  const id = voices.find((v) => v.lang.toLowerCase().startsWith("id"));
  if (id) return { voice: id, hasId: true };
  const any = voices.find((v) => v.default) ?? voices[0] ?? null;
  return { voice: any, hasId: false };
}

/** Pemutar ucapan per segmen: putar/jeda/berhenti/kecepatan + sorotan.
 * Teks panjang dipecah per kalimat (maks ~160 karakter per ucapan):
 * speechSynthesis Android berhenti/macet pada ucapan panjang, jadi satu
 * paragraf utuh bisa membuat mode baca diam selamanya di tengah.
 * Pengawas waktu memajukan bacaan bila onend tidak pernah datang. */
function useSpeechPlayer(segments: SpeechSegment[]) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const units = segments.flatMap((seg, segIdx) => {
    const sentences = seg.text.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g) ?? [seg.text];
    const packed: string[] = [];
    for (const sentence of sentences) {
      const clean = sentence.trim();
      if (!clean) continue;
      const last = packed[packed.length - 1];
      if (last && last.length + clean.length <= 160) packed[packed.length - 1] = `${last} ${clean}`;
      else packed.push(clean);
    }
    return packed.map((text) => ({ seg: segIdx, text }));
  });
  const [unitIdx, setUnitIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [voiceInfo, setVoiceInfo] = useState(() => pickIndonesianVoice());
  const idx = unitIdx >= 0 ? (units[unitIdx]?.seg ?? -1) : -1;
  const stateRef = useRef({ unit: -1, playing: false, rate: 0.9, gen: 0 });
  stateRef.current = { unit: unitIdx, playing, rate, gen: stateRef.current.gen };
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!supported) return;
    const update = () => setVoiceInfo(pickIndonesianVoice());
    update();
    window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", update);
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
    const estimateMs = Math.max(2400, (words * 430) / useRate);
    if (!supported) {
      // Tanpa suara perangkat: takarir tetap berjalan terjadwal agar
      // animasi guru dan sorotan tetap hidup, dengan label jujur.
      timerRef.current = window.setTimeout(() => {
        if (stateRef.current.playing && stateRef.current.gen === gen) {
          speakUnit(start + 1, stateRef.current.rate);
        }
      }, estimateMs);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(unit.text);
    utter.lang = "id-ID";
    utter.rate = useRate;
    const { voice } = pickIndonesianVoice();
    if (voice) utter.voice = voice;
    const advance = () => {
      if (stateRef.current.playing && stateRef.current.gen === gen) {
        speakUnit(start + 1, stateRef.current.rate);
      }
    };
    utter.onend = advance;
    utter.onerror = (e) => {
      if (e.error === "canceled" || e.error === "interrupted") return;
      advance();
    };
    window.speechSynthesis.speak(utter);
    // Pengawas: sebagian perangkat tidak pernah mengirim onend.
    timerRef.current = window.setTimeout(advance, estimateMs + 6000);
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
        }, Math.max(3000, (words * 430) / rate) + 6000);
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
    speakFrom: (segIdx: number) => {
      const first = units.findIndex((u) => u.seg === segIdx);
      speakUnit(first >= 0 ? first : 0, rate);
    },
  };
}

function voiceLabel(supported: boolean, hasId: boolean, voiceName: string | undefined): string {
  if (!supported) return "Perangkat ini tidak menyediakan suara bacaan — takarir tetap berjalan dan materi bisa dibaca sendiri.";
  if (hasId) return `Suara Bahasa Indonesia dari perangkatmu${voiceName ? ` (${voiceName})` : ""}.`;
  return "Suara Bahasa Indonesia tidak ditemukan di perangkat ini — suara bawaan dipakai, takarir tetap tampil penuh.";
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
  const player = useSpeechPlayer(segments);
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
          Video {props.teacher} · guru pembuka sesi ini
        </p>
        <div className="mt-3 flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={TEACHER_AVATAR[props.teacher] ?? sakaAvatar}
              alt={`${props.teacher}, gurumu, sedang mengajar`}
              width={112}
              height={112}
              className={`h-24 w-24 rounded-3xl border-4 border-white/70 object-cover shadow-lg ${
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
      <p className="bg-[var(--surface)] px-5 py-3 text-xs font-bold text-[var(--dim)]">
        Video guru animasi di dalam aplikasi: {props.teacher} bergerak dan berbicara memakai suara
        perangkatmu, bukan rekaman video orang asli.{" "}
        {voiceLabel(player.supported, player.voiceInfo.hasId, player.voiceInfo.voice?.name)}
      </p>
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
  const player = useSpeechPlayer(props.segments);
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
            {props.teacher} membacakan seluruh materi; bagian yang sedang dibaca tersorot.{" "}
            {voiceLabel(player.supported, player.voiceInfo.hasId, player.voiceInfo.voice?.name)}
          </p>
        </div>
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
