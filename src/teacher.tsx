// Guru yang terlihat dan terdengar: panggung video guru animasi
// (avatar bergerak + narasi + takarir) dan mode baca (bacakan materi
// dengan sorotan bagian yang sedang dibaca).
//
// Suara utama untuk TEKS MATERI adalah suara AI guru (Gemini TTS lewat
// endpoint server; key tidak pernah ada di perangkat ini). Rekaman
// disimpan di IndexedDB perangkat: dengar ulang materi yang sama tidak
// membakar kuota dan tetap bunyi offline.
// Baris PERSONAL (nama, kondisi, hambatan, tujuan, contoh hidupmu)
// tidak pernah dikirim ke TTS — selalu dibacakan suara perangkat.
// Bila suara AI gagal (key belum terpasang, kuota habis, batas
// tercapai, jaringan putus), suara perangkat otomatis jadi cadangan
// dengan label jujur menyebut alasannya. Suara perangkat dipilih dari
// suara Bahasa Indonesia terbaik: natural/neural non-Google
// didahulukan; Google hanya bila satu-satunya pilihan.
// Soal pilihan ganda tidak pernah dibacakan otomatis dari sini.

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { TEACHER_AVATAR } from "./ui";
import { api } from "./api";
import { sakaAvatar } from "./assets-data";

export interface SpeechSegment {
  heading: string;
  text: string;
  /** Baris personal: hanya suara perangkat, tidak pernah dikirim ke TTS AI. */
  personal?: boolean;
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

/** Potong teks jadi potongan <=220 karakter di batas kalimat/frasa:
 * cukup panjang agar suara AI mengalir natural dan kuota hemat,
 * cukup pendek agar pembuatan suara tidak lama di HP lemah. */
function chunkText(text: string): string[] {
  const clean = humanizeSpeechText(text);
  const sentences = clean.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g) ?? [clean];
  const pieces: string[] = [];
  for (const sentence of sentences) {
    const s = sentence.trim();
    if (!s) continue;
    if (s.length <= 220) {
      pieces.push(s);
      continue;
    }
    for (const part of s.split(/(?<=,|;|:)\s+/).filter(Boolean)) {
      const t = part.trim();
      if (t.length <= 220) pieces.push(t);
      else {
        let rest = t;
        while (rest.length > 220) {
          const cut = rest.lastIndexOf(" ", 220);
          pieces.push(rest.slice(0, cut > 80 ? cut : 220).trim());
          rest = rest.slice(cut > 80 ? cut : 220).trim();
        }
        if (rest) pieces.push(rest);
      }
    }
  }
  const chunks: string[] = [];
  for (const piece of pieces) {
    const last = chunks[chunks.length - 1];
    if (last && last.length + 1 + piece.length <= 220) {
      chunks[chunks.length - 1] = `${last} ${piece}`;
    } else {
      chunks.push(piece);
    }
  }
  return chunks.filter(Boolean);
}

// ---- Cache rekaman suara AI di perangkat (IndexedDB) ----
const aiMemoryCache = new Map<string, Blob>();
let aiCooldownUntil = 0;
let aiLastNotice = "";

function aiCacheKey(teacher: string, text: string): string {
  const input = `${teacher}\n${text}`;
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${input.length}`;
}

function idbOpen(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open("pla-suara-ai", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("audio");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function idbRead(key: string): Promise<Blob | null> {
  try {
    const db = await idbOpen();
    return await new Promise((res) => {
      const r = db.transaction("audio").objectStore("audio").get(key);
      r.onsuccess = () => {
        const v = r.result as { audio?: Blob } | undefined;
        res(v?.audio ?? null);
      };
      r.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}

async function idbWrite(key: string, audio: Blob): Promise<void> {
  try {
    const db = await idbOpen();
    const store = db.transaction("audio", "readwrite").objectStore("audio");
    store.put({ audio, at: Date.now() }, key);
    // Jaga penyimpanan HP lemah: simpan maksimal 80 rekaman terbaru.
    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result <= 80) return;
      const entries: { key: string; at: number }[] = [];
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          entries.push({ key: String(cursor.key), at: (cursor.value as { at?: number })?.at ?? 0 });
          cursor.continue();
        } else {
          entries
            .sort((a, b) => a.at - b.at)
            .slice(0, entries.length - 80)
            .forEach((e) => store.delete(e.key));
        }
      };
    };
  } catch {
    // Penyimpanan penuh/diblokir: suara tetap bunyi, hanya tidak disimpan.
  }
}

function base64ToBlob(b64: string, mimeType: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mimeType || "audio/wav" });
}

/**
 * Ambil rekaman suara AI untuk satu potongan teks materi: cache
 * perangkat dulu, lalu endpoint server. Melempar Error berpesan jujur
 * bila AI tidak bisa dipakai (pemanggil jatuh ke suara perangkat).
 */
async function fetchAiAudio(teacher: string, text: string): Promise<Blob> {
  const key = aiCacheKey(teacher, text);
  const mem = aiMemoryCache.get(key);
  if (mem) return mem;
  if (typeof indexedDB !== "undefined") {
    const stored = await idbRead(key);
    if (stored) {
      aiMemoryCache.set(key, stored);
      return stored;
    }
  }
  if (Date.now() < aiCooldownUntil) {
    throw new Error(aiLastNotice || "suara AI sedang tidak tersedia, jadi suara perangkat yang dipakai");
  }
  let hasil: Awaited<ReturnType<typeof api.synthesizeSpeech>>;
  try {
    hasil = await api.synthesizeSpeech({
      text,
      teacher: teacher === "Bibo" || teacher === "Qori" ? teacher : "Saka",
    });
  } catch (e) {
    const notice = e instanceof Error && e.message ? e.message : "suara AI sedang tidak tersedia, jadi suara perangkat yang dipakai";
    aiLastNotice = notice;
    aiCooldownUntil = Date.now() + 5 * 60 * 1000;
    throw new Error(notice);
  }
  if (hasil.source !== "ai" || (!hasil.audioUrl && !hasil.audioBase64)) {
    const notice = hasil.notice || "suara AI sedang tidak tersedia, jadi suara perangkat yang dipakai";
    aiLastNotice = notice;
    aiCooldownUntil = Date.now() + 5 * 60 * 1000;
    throw new Error(notice);
  }
  let blob: Blob;
  if (hasil.audioBase64) {
    blob = base64ToBlob(hasil.audioBase64, hasil.mimeType);
  } else {
    const res = await fetch(hasil.audioUrl);
    if (!res.ok) throw new Error("rekaman suara AI gagal diunduh, jadi suara perangkat yang dipakai");
    blob = await res.blob();
  }
  aiMemoryCache.set(key, blob);
  if (typeof indexedDB !== "undefined") void idbWrite(key, blob);
  return blob;
}

/**
 * Pemutar ucapan per segmen: putar/jeda/berhenti/kecepatan + sorotan.
 * Potongan teks materi dibacakan suara AI guru; baris personal dan
 * cadangan saat AI gagal dibacakan suara perangkat per frasa pendek
 * dengan jeda napas. Pengawas waktu memajukan bacaan bila onend
 * perangkat tidak pernah datang.
 */
function useSpeechPlayer(segments: SpeechSegment[], teacher = "Saka") {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const units = segments.flatMap((seg, segIdx) =>
    chunkText(seg.text).map((text) => ({ seg: segIdx, text, personal: seg.personal === true })),
  );
  const [unitIdx, setUnitIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiActive, setAiActive] = useState(false);
  const [aiNotice, setAiNotice] = useState(aiLastNotice);
  const [rate, setRate] = useState(0.92);
  const [voiceInfo, setVoiceInfo] = useState(() => pickIndonesianVoice());
  const idx = unitIdx >= 0 ? (units[unitIdx]?.seg ?? -1) : -1;
  const stateRef = useRef({ unit: -1, playing: false, rate: 0.92, gen: 0, mode: "none" as "ai" | "device" | "none" });
  stateRef.current = { unit: unitIdx, playing, rate, gen: stateRef.current.gen, mode: stateRef.current.mode };
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string>("");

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

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = "";
    }
  };

  const advance = (start: number, gen: number, pauseMs: number) => {
    if (stateRef.current.gen !== gen) return;
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      if (stateRef.current.gen === gen && stateRef.current.playing) {
        speakUnit(start + 1, stateRef.current.rate);
      }
    }, pauseMs);
  };

  /** Cadangan suara perangkat: frasa pendek + jeda napas antarfrasa. */
  const speakDevice = (start: number, gen: number, useRate: number) => {
    const unit = units[start];
    if (!unit) return;
    stateRef.current.mode = "device";
    const words = unit.text.split(/\s+/).filter(Boolean).length;
    const estimateMs = Math.max(2200, (words * 440) / useRate);
    if (!supported) {
      // Tanpa suara perangkat: takarir tetap berjalan terjadwal agar
      // animasi guru dan sorotan tetap hidup, dengan label jujur.
      clearTimer();
      timerRef.current = window.setTimeout(() => advance(start, gen, 350), estimateMs);
      return;
    }
    const phrases =
      unit.text.length > 110 ? unit.text.split(/(?<=,|;)\s+/).filter(Boolean) : [unit.text];
    window.speechSynthesis.cancel();
    let phraseIdx = 0;
    const speakPhrase = () => {
      if (stateRef.current.gen !== gen || !stateRef.current.playing) return;
      const phrase = phrases[phraseIdx];
      if (phrase === undefined) {
        advance(start, gen, 420);
        return;
      }
      const utter = new SpeechSynthesisUtterance(phrase.trim());
      utter.lang = "id-ID";
      // Tempo sedikit bervariasi per frasa (±3%) seperti orang bicara,
      // bukan metronom. Nada khas guru, bukan nada bawaan robot.
      utter.rate = useRate * (0.97 + (((start + phraseIdx) * 37) % 5) * 0.015);
      utter.pitch = TEACHER_PITCH[teacher] ?? 1;
      const { voice } = pickIndonesianVoice();
      if (voice) utter.voice = voice;
      let done = false;
      const next = () => {
        if (done) return;
        done = true;
        clearTimer();
        phraseIdx += 1;
        const last = phraseIdx >= phrases.length;
        timerRef.current = window.setTimeout(speakPhrase, last ? 0 : 180);
      };
      utter.onend = next;
      utter.onerror = (e) => {
        if (e.error === "canceled" || e.error === "interrupted") return;
        next();
      };
      window.speechSynthesis.speak(utter);
      // Pengawas: sebagian perangkat tidak pernah mengirim onend.
      const pWords = phrase.split(/\s+/).filter(Boolean).length;
      clearTimer();
      timerRef.current = window.setTimeout(next, Math.max(2500, (pWords * 440) / useRate) + 6000);
    };
    speakPhrase();
  };

  const speakUnit = (start: number, useRate: number) => {
    const unit = units[start];
    stateRef.current.gen += 1;
    const gen = stateRef.current.gen;
    stopAudio();
    if (supported) window.speechSynthesis.cancel();
    clearTimer();
    if (!unit) {
      stateRef.current.mode = "none";
      setPlaying(false);
      setPaused(false);
      setLoading(false);
      setFinished(true);
      return;
    }
    setUnitIdx(start);
    setPlaying(true);
    setPaused(false);
    setFinished(false);
    stateRef.current.playing = true;
    // Siapkan potongan materi berikutnya selagi yang ini bunyi, agar
    // tidak ada jeda menunggu pembuatan suara AI.
    const nextUnit = units[start + 1];
    if (nextUnit && !nextUnit.personal) {
      void fetchAiAudio(teacher, nextUnit.text).catch((e: unknown) => {
        if (e instanceof Error) setAiNotice(e.message);
      });
    }
    if (unit.personal) {
      setLoading(false);
      speakDevice(start, gen, useRate);
      return;
    }
    setLoading(true);
    void fetchAiAudio(teacher, unit.text)
      .then((blob) => {
        if (stateRef.current.gen !== gen || !stateRef.current.playing) return;
        setLoading(false);
        setAiActive(true);
        setAiNotice("");
        stateRef.current.mode = "ai";
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audio.playbackRate = useRate;
        audioRef.current = audio;
        audio.onended = () => advance(start, gen, 350);
        audio.onerror = () => {
          if (stateRef.current.gen !== gen) return;
          setAiNotice("rekaman suara AI gagal diputar, jadi suara perangkat yang dipakai");
          speakDevice(start, gen, stateRef.current.rate);
        };
        void audio.play().catch(() => {
          if (stateRef.current.gen !== gen) return;
          speakDevice(start, gen, stateRef.current.rate);
        });
      })
      .catch((e: unknown) => {
        if (stateRef.current.gen !== gen || !stateRef.current.playing) return;
        setLoading(false);
        setAiActive(false);
        if (e instanceof Error) setAiNotice(e.message);
        speakDevice(start, gen, useRate);
      });
  };

  const play = () => {
    if (paused && unitIdx >= 0) {
      setPaused(false);
      setPlaying(true);
      stateRef.current.playing = true;
      if (stateRef.current.mode === "ai" && audioRef.current) {
        void audioRef.current.play().catch(() => speakUnit(unitIdx, rate));
        return;
      }
      if (supported && stateRef.current.mode === "device") {
        window.speechSynthesis.resume();
        const unit = units[unitIdx];
        const gen = stateRef.current.gen;
        if (unit) {
          const words = unit.text.split(/\s+/).filter(Boolean).length;
          clearTimer();
          timerRef.current = window.setTimeout(
            () => advance(unitIdx, gen, 350),
            Math.max(3000, (words * 440) / rate) + 6000,
          );
        }
        return;
      }
    }
    speakUnit(unitIdx >= 0 && !finished ? unitIdx : 0, rate);
  };

  const pause = () => {
    if (stateRef.current.mode === "ai") audioRef.current?.pause();
    else if (supported) window.speechSynthesis.pause();
    clearTimer();
    setPaused(true);
    setPlaying(false);
    stateRef.current.playing = false;
  };

  const stop = () => {
    stateRef.current.gen += 1;
    stateRef.current.mode = "none";
    stopAudio();
    if (supported) window.speechSynthesis.cancel();
    clearTimer();
    setPlaying(false);
    setPaused(false);
    setLoading(false);
    setUnitIdx(-1);
    setFinished(false);
  };

  const restart = () => speakUnit(0, rate);

  const changeRate = (r: number) => {
    setRate(r);
    stateRef.current.rate = r;
    if (stateRef.current.mode === "ai" && audioRef.current) {
      audioRef.current.playbackRate = r;
    } else if (playing && unitIdx >= 0) {
      speakUnit(unitIdx, r);
    }
  };

  /** Ganti suara perangkat: pilihan diingat, ucapan perangkat diulang. */
  const changeVoice = (voiceURI: string) => {
    try {
      window.localStorage.setItem(VOICE_PREF_KEY, voiceURI);
    } catch {
      // Penyimpanan penuh/diblokir: suara tetap berganti sesi ini.
    }
    setVoiceInfo(pickIndonesianVoice());
    if (playing && unitIdx >= 0 && stateRef.current.mode === "device") speakUnit(unitIdx, rate);
  };

  /** Contoh suara guru: suara AI dulu, cadangan suara perangkat. */
  const previewVoice = () => {
    stop();
    const contoh = `Halo, aku ${teacher}, gurumu. Kita belajar pelan-pelan saja, satu langkah kecil hari ini.`;
    setLoading(true);
    void fetchAiAudio(teacher, contoh)
      .then((blob) => {
        setLoading(false);
        setAiActive(true);
        setAiNotice("");
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audio.playbackRate = rate;
        audioRef.current = audio;
        stateRef.current.mode = "ai";
        void audio.play().catch(() => undefined);
      })
      .catch((e: unknown) => {
        setLoading(false);
        setAiActive(false);
        if (e instanceof Error) setAiNotice(e.message);
        if (!supported) return;
        const utter = new SpeechSynthesisUtterance(humanizeSpeechText(contoh));
        utter.lang = "id-ID";
        utter.rate = rate;
        utter.pitch = TEACHER_PITCH[teacher] ?? 1;
        const { voice } = pickIndonesianVoice();
        if (voice) utter.voice = voice;
        window.speechSynthesis.speak(utter);
      });
  };

  useEffect(
    () => () => {
      stateRef.current.gen += 1;
      stopAudio();
      if (supported) window.speechSynthesis.cancel();
      clearTimer();
    },
    // stopAudio/clearTimer stabil per render; cukup jalan saat lepas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supported],
  );

  return {
    supported,
    idx,
    playing,
    paused,
    finished,
    loading,
    aiActive,
    aiNotice,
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

function deviceVoiceLabel(player: SpeechPlayer): string {
  const info = player.voiceInfo;
  if (!player.supported)
    return "Perangkat ini tidak menyediakan suara bacaan cadangan — takarir tetap berjalan dan materi bisa dibaca sendiri.";
  if (!info.hasId)
    return `Suara Bahasa Indonesia tidak terdeteksi di perangkat ini (${info.totalVoices} suara terdeteksi) untuk cadangan/baris personal — suara perangkat lain dipakai, takarir tetap tampil penuh.`;
  if (info.usingGoogle && !info.hasNonGoogleId)
    return "Cadangan perangkat di HP ini hanya suara Google untuk Bahasa Indonesia, jadi itu yang dipakai sebagai pilihan terakhir. Pasang mesin Text-to-speech lain di Pengaturan HP agar cadangan non-Google didahulukan.";
  if (info.usingGoogle)
    return "Suara Google sedang terpilih untuk cadangan perangkat. Ada suara Indonesia lain di perangkat ini — ganti di pilihan suara di bawah.";
  return `Cadangan perangkat: suara ${info.voice?.name ?? "Indonesia"} — bukan Google, dipilih yang paling natural dari ${info.idVoices.length} suara Indonesia di perangkatmu.`;
}

function aiVoiceLabel(player: SpeechPlayer, teacher: string): string {
  if (player.loading) return `Menyiapkan suara AI ${teacher}…`;
  if (player.aiActive) return `Suara AI ${teacher} membacakan materi.`;
  if (player.aiNotice) return `Suara AI belum bisa: ${player.aiNotice}. Cadangan suara perangkat yang bunyi.`;
  return `Suara: AI ${teacher} dicoba dulu, cadangan suara HP bila belum aktif.`;
}

function aiVoiceDetail(player: SpeechPlayer, teacher: string): string {
  const base = `Teks materi dibacakan suara AI ${teacher} (Gemini) dari server dan rekamannya disimpan di perangkat ini agar dengar ulang tidak memakai kuota. Baris personal (nama, kondisi, hambatanmu) selalu memakai suara perangkat dan tidak dikirim ke mana pun. Bila suara AI gagal atau kuota habis, suara perangkat otomatis jadi cadangan.`;
  return `${base} ${deviceVoiceLabel(player)}`;
}

/** Status suara AI + pilihan suara perangkat cadangan + coba dengar. */
function VoiceControls(props: { player: SpeechPlayer; teacher: string }) {
  const { player } = props;
  const info = player.voiceInfo;
  return (
    <div className="space-y-2">
      <p role="status" className="text-xs font-bold leading-relaxed text-[var(--dim)]">
        {aiVoiceLabel(player, props.teacher)}
      </p>
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center text-xs font-extrabold text-[var(--accent)]">
          Tentang suara ini
        </summary>
        <p className="text-xs font-bold leading-relaxed text-[var(--dim)]">
          {aiVoiceDetail(player, props.teacher)}
        </p>
      </details>
      <div className="flex flex-wrap items-center gap-2">
        {info.idVoices.length > 0 && (
          <label className="flex min-w-0 flex-1 items-center gap-2">
            <span className="shrink-0 text-xs font-extrabold text-[var(--dim)]">Cadangan</span>
            <select
              aria-label={`Pilih suara perangkat cadangan ${props.teacher}`}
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
          disabled={player.loading}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl border-2 border-[var(--accent)] px-3.5 py-2 font-extrabold text-[var(--accent)] disabled:opacity-60"
        >
          <Volume2 size={18} aria-hidden /> {player.loading ? "Menyiapkan…" : "Coba dengar"}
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
  /** Baris personal per indeks: suara perangkat saja, tidak ke TTS AI. */
  personalLines?: boolean[];
  color: string;
  edge: string;
}) {
  const segments: SpeechSegment[] = props.lines.map((text, i) => ({
    heading: `Baris ${i + 1}`,
    text,
    personal: props.personalLines?.[i] === true,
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
                : player.loading
                  ? `Menyiapkan suara ${props.teacher}…`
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
      className="rounded-3xl border-2 border-[var(--accent)] bg-[var(--surface)] p-4 shadow-sm"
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
          <h2 className="font-display text-lg font-bold leading-tight">Dengarkan materinya</h2>
          <p className="text-sm font-bold text-[var(--dim)]">
            {props.teacher} membacakan materi pelajaran ini. Boleh juga dibaca sendiri.
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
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
              className={`min-h-11 whitespace-nowrap rounded-full border-2 px-2.5 py-1.5 text-sm font-extrabold ${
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
      <details className="mt-3">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-extrabold text-[var(--accent)]">
          Pengaturan suara &amp; coba dengar
        </summary>
        <div className="mt-1">
          <VoiceControls player={player} teacher={props.teacher} />
        </div>
      </details>
      <p className="mt-2 text-xs font-bold text-[var(--dim)]">
        Soal pilihan ganda tidak dibacakan otomatis — itu bagianmu membaca dan berpikir sendiri.
      </p>
    </section>
  );
}
