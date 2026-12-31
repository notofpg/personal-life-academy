// Suara AI guru Personal Life Academy (Gemini TTS) — HANYA di server Vercel.
//
// - API key hanya dari environment server: GEMINI_API_KEY_1 (slot 2/3 dan
//   GEMINI_API_KEY tunggal juga diterima, sama seperti api/guru.js).
//   Key tidak pernah masuk kode, repo, browser, log, atau respons.
// - Yang dikirim ke Gemini hanya teks MATERI pelajaran (maks 600
//   karakter per potongan). Baris personal (nama, kondisi, hambatan,
//   tujuan) tidak pernah sampai ke sini: klien membacakannya dengan
//   suara perangkat.
// - Rate limit utama penyimpanan bersama (Upstash Redis REST) per IP +
//   global, slot diambil SEBELUM Gemini dipanggil. Bila penyimpanan
//   bersama belum dipasang, penjaga cadangan memori instans
//   (api/_penjaga.js) bekerja dengan batas jauh lebih ketat (per
//   instans, bukan global sejati). Bila penyimpanan terpasang tapi
//   gagal, FAIL-CLOSED: suara perangkat berlabel jujur yang dipakai.
// - Cache audio di penyimpanan bersama (hash teks+guru, 30 hari) bila
//   terpasang; tanpa itu klien tetap menyimpan rekaman di IndexedDB
//   perangkatnya, jadi dengar ulang tidak membakar kuota.
// - Model TTS ditemukan dari daftar model nyata untuk key itu
//   (flash-lite/flash didahulukan, pro dihindari karena tidak gratis),
//   pola yang sama dengan aplikasi Belajar Psikologi.
//
// Environment yang dibutuhkan (Vercel > Settings > Environment Variables):
// - GEMINI_API_KEY_1
// - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (opsional tapi
//   disarankan; nama lama Vercel KV juga diterima: KV_REST_API_URL +
//   KV_REST_API_TOKEN)

import { createHash, createHmac } from "node:crypto";
import { claimMemorySlot } from "./_penjaga.js";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const KEY_SLOTS = ["GEMINI_API_KEY_1", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GEMINI_API_KEY"];
const FALLBACK_MODELS = ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"];
// Pilihan suara AI yang benar-benar bisa dipilih pengguna (sama dengan
// Space): setiap id dipetakan ke suara bawaan Gemini TTS yang berbeda.
const AI_VOICES = {
  tenang: "Charon",
  ceria: "Puck",
  lembut: "Aoede",
  tegas: "Kore",
  semangat: "Fenrir",
  ringan: "Leda",
};
// Suara bawaan tiap guru bila pengguna belum memilih sendiri.
const TEACHER_VOICE = { Saka: "tenang", Bibo: "ceria", Qori: "lembut" };

/**
 * Teks yang dikirim ke model TTS HANYA teks materi, kata demi kata.
 * Instruksi gaya ("bacakan teks berikut dengan suara guru yang…")
 * TIDAK boleh ikut dikirim: model pernah membacakan instruksi itu
 * keras-keras sebelum materi (laporan pengguna 2026-12-31).
 * Karakter suara diatur lewat voiceName. Sebagai pertahanan
 * tambahan, awalan instruksi lama dibuang sebelum dikirim.
 */
const LEAKED_INSTRUCTION =
  /^\s*bacakan teks berikut dengan suara guru yang[^:.\n]*dalam bahasa indonesia,?\s*tanpa menambah atau mengurangi kata\s*[:.\-]?\s*/i;
function ttsTranscript(text) {
  return text.replace(LEAKED_INSTRUCTION, "").trim();
}

const LIMITS = {
  ipPerWindow: 30,
  ipPerDay: 240,
  globalPerWindow: 80,
  globalPerDay: 600,
  windowSec: 600,
  daySec: 86_400,
};
// Batas penjaga cadangan memori instans (tanpa Upstash), lebih ketat
// dari LIMITS penyimpanan bersama. Cache klien (IndexedDB) membuat
// dengar ulang materi yang sama tidak sampai ke endpoint ini.
const MEMORY_LIMITS = {
  ipPerWindow: 20,
  ipPerDay: 120,
  globalPerWindow: 40,
  globalPerDay: 300,
  windowSec: 600,
  daySec: 86_400,
};
const MAX_BODY_BYTES = 4096;
const MAX_TEXT = 600;
const MAX_ATTEMPTS = 4;
const CACHE_TTL_SEC = 30 * 86_400;
const CACHE_MAX_CHARS = 900_000;

const NOTICES = {
  rateLimited:
    "batas suara AI tercapai untuk sementara, jadi suara perangkat yang dipakai — coba lagi nanti",
  storeUnavailable:
    "penjaga batas suara AI sedang tidak tersedia, jadi suara AI tidak dipanggil dan suara perangkat yang dipakai",
  notConfigured:
    "suara AI belum terpasang di server ini (GEMINI_API_KEY_1 belum ada), jadi suara perangkat yang dipakai",
  quota:
    "kuota suara AI hari ini habis, jadi suara perangkat yang dipakai",
  aiUnavailable: "suara AI sedang tidak tersedia, jadi suara perangkat yang dipakai",
};

function ownerKeys() {
  return [...new Set(KEY_SLOTS.map((n) => (process.env[n] ?? "").trim()).filter(Boolean))];
}

function storeConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? "").trim();
  if (!url || !token) return null;
  try {
    if (new URL(url).protocol !== "https:") return null;
  } catch {
    return null;
  }
  return { url: url.replace(/\/$/, ""), token };
}

async function redis(store, command, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(store.url, {
      method: "POST",
      signal: controller.signal,
      headers: { authorization: `Bearer ${store.token}`, "content-type": "application/json" },
      body: JSON.stringify(command),
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return json && "result" in json ? json.result : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function ipBucket(ip, store) {
  const secret = (process.env.PLA_RATE_LIMIT_SALT ?? "").trim() || store.token;
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

const CLAIM_SCRIPT = `
local counts = {}
for i = 1, 4 do
  local c = redis.call('INCR', KEYS[i])
  if c == 1 then redis.call('EXPIRE', KEYS[i], ARGV[i]) end
  counts[i] = c
end
return counts
`;

async function claimSlot(ip, store) {
  if (!store) {
    const secret = (process.env.PLA_RATE_LIMIT_SALT ?? "").trim() || ownerKeys()[0] || "";
    return claimMemorySlot("pla:suara", ip, secret, MEMORY_LIMITS);
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const windowBucket = Math.floor(nowSec / LIMITS.windowSec);
  const dayBucket = Math.floor(nowSec / LIMITS.daySec);
  const who = ipBucket(ip, store);
  const keys = [
    `pla:suara:ip:${who}:w:${windowBucket}`,
    `pla:suara:ip:${who}:d:${dayBucket}`,
    `pla:suara:global:w:${windowBucket}`,
    `pla:suara:global:d:${dayBucket}`,
  ];
  const ttls = [LIMITS.windowSec, LIMITS.daySec, LIMITS.windowSec, LIMITS.daySec];
  const maxes = [LIMITS.ipPerWindow, LIMITS.ipPerDay, LIMITS.globalPerWindow, LIMITS.globalPerDay];
  const counts = await redis(store, ["EVAL", CLAIM_SCRIPT, 4, ...keys, ...ttls.map(String)]);
  if (!Array.isArray(counts) || counts.length !== 4 || counts.some((c) => !Number.isFinite(c))) {
    return { ok: false, storeDown: true };
  }
  for (let i = 0; i < 4; i++) {
    if (counts[i] > maxes[i]) {
      const span = i % 2 === 0 ? LIMITS.windowSec : LIMITS.daySec;
      const bucket = i % 2 === 0 ? windowBucket : dayBucket;
      return { ok: false, limited: true, retryAfterSec: Math.max(1, (bucket + 1) * span - nowSec) };
    }
  }
  return { ok: true };
}

function cacheKey(teacher, text, voiceId) {
  // Awalan v2 membuang rekaman lama yang mungkin berisi instruksi TTS
  // yang ikut terbaca; pilihan suara ikut kunci agar tidak tertukar.
  const hash = createHash("sha256")
    .update(`${teacher}\n${voiceId ?? ""}\n${text}`)
    .digest("hex")
    .slice(0, 40);
  return `pla:suara:cache-v2:${hash}`;
}

function rankTtsModels(ids) {
  return ids
    .filter((id) => /tts/i.test(id))
    .sort((a, b) => {
      const skor = (s) =>
        (/lite/.test(s) ? 30 : 0) +
        (/flash/.test(s) ? 20 : 0) -
        (/pro/.test(s) ? 40 : 0) -
        (/preview/.test(s) ? 5 : 0) +
        Math.min(10, parseFloat(s.match(/(\d+(?:\.\d+)?)/)?.[1] ?? "0") * 2);
      return skor(b) - skor(a);
    });
}

/** PCM 16-bit mono -> WAV 16 kHz mono (ringan untuk HP lemah). */
function pcmToWav16k(pcm, rate) {
  const targetRate = 16000;
  const inSamples = Math.floor(pcm.length / 2);
  const outSamples = rate === targetRate ? inSamples : Math.max(1, Math.round((inSamples * targetRate) / rate));
  const out = Buffer.alloc(44 + outSamples * 2);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + outSamples * 2, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(targetRate, 24);
  out.writeUInt32LE(targetRate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(outSamples * 2, 40);
  for (let i = 0; i < outSamples; i++) {
    const pos = (i * rate) / targetRate;
    const i0 = Math.min(inSamples - 1, Math.floor(pos));
    const i1 = Math.min(inSamples - 1, i0 + 1);
    const frac = pos - Math.floor(pos);
    const s0 = pcm.readInt16LE(i0 * 2);
    const s1 = pcm.readInt16LE(i1 * 2);
    out.writeInt16LE(Math.round(s0 + (s1 - s0) * frac), 44 + i * 2);
  }
  return out;
}

function wavToPcm(bytes) {
  if (bytes.length < 44) return null;
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE") return null;
  let rate = 24000;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    if (id === "fmt " && size >= 16) rate = bytes.readUInt32LE(offset + 12);
    if (id === "data") return { pcm: bytes.subarray(offset + 8, offset + 8 + size), rate };
    offset += 8 + size + (size % 2);
  }
  return null;
}

let modelCache = null;

async function discoverModels(key) {
  if (modelCache) return modelCache;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetch(`${BASE}/models?pageSize=1000`, {
        headers: { "x-goog-api-key": key },
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const ranked = rankTtsModels(
          (data.models ?? [])
            .filter((m) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
            .map((m) => m.name.replace(/^models\//, "")),
        );
        if (ranked.length > 0) {
          modelCache = ranked;
          return ranked;
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Daftar model gagal: model TTS yang dikenal jadi cadangan.
  }
  return FALLBACK_MODELS;
}

async function synthesize(text, teacher, keys, voiceId) {
  const voiceName = AI_VOICES[voiceId ?? TEACHER_VOICE[teacher] ?? "tenang"];
  const transcript = ttsTranscript(text);
  if (!transcript) return { ok: false, status: 0 };
  let attempts = 0;
  let lastStatus = 0;
  for (const key of keys) {
    const models = await discoverModels(key);
    for (const model of models.slice(0, 3)) {
      if (attempts >= MAX_ATTEMPTS) return { ok: false, status: lastStatus };
      attempts += 1;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30_000);
      try {
        const res = await fetch(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          signal: controller.signal,
          headers: { "x-goog-api-key": key, "content-type": "application/json" },
          body: JSON.stringify({
            // Hanya teks materi yang dikirim — tanpa kalimat instruksi
            // apa pun, agar tidak ada yang bisa ikut terbaca.
            contents: [{ role: "user", parts: [{ text: transcript }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
            },
          }),
        });
        if (!res.ok) {
          lastStatus = res.status;
          if (res.status === 401 || res.status === 403) break;
          continue;
        }
        const data = await res.json().catch(() => ({}));
        const part = (data.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data)?.inlineData;
        if (!part?.data) {
          lastStatus = 0;
          continue;
        }
        const bytes = Buffer.from(part.data, "base64");
        const mime = part.mimeType ?? "";
        if (/mp3|mpeg/i.test(mime)) {
          return { ok: true, audioBase64: bytes.toString("base64"), mimeType: "audio/mpeg" };
        }
        const wav = wavToPcm(bytes);
        const out = wav
          ? pcmToWav16k(wav.pcm, wav.rate)
          : pcmToWav16k(bytes, Number(mime.match(/rate=(\d+)/)?.[1] ?? 24000));
        return { ok: true, audioBase64: out.toString("base64"), mimeType: "audio/wav" };
      } catch {
        lastStatus = 0;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return { ok: false, status: lastStatus };
}

function send(res, status, body, extraHeaders = {}) {
  res.setHeader("cache-control", "no-store");
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  const keys = ownerKeys();
  const store = storeConfig();
  if (req.method === "GET") {
    // Status jujur tanpa membocorkan slot/nilai kunci apa pun.
    return send(res, 200, {
      configured: keys.length > 0,
      protected: true,
      guard: store !== null ? "shared" : "memory",
    });
  }
  if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });

  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return send(res, 403, { error: "forbidden_origin" });
    } catch {
      return send(res, 403, { error: "forbidden_origin" });
    }
  }
  const contentType = String(req.headers["content-type"] ?? "");
  if (!contentType.includes("application/json")) {
    return send(res, 415, { error: "unsupported_media_type" });
  }
  const declaredLength = Number(req.headers["content-length"] ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return send(res, 413, { error: "payload_too_large" });
  }
  const body = typeof req.body === "object" && req.body ? req.body : null;
  if (!body || Array.isArray(body)) return send(res, 400, { error: "bad_request" });
  if (JSON.stringify(body).length > MAX_BODY_BYTES) {
    return send(res, 413, { error: "payload_too_large" });
  }

  // Validasi dulu: permintaan tidak valid tidak mengambil slot dan
  // tidak pernah mencapai Gemini.
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const teacher = typeof body.teacher === "string" ? body.teacher : "";
  const voice = typeof body.voice === "string" ? body.voice : undefined;
  if (
    !text ||
    text.length > MAX_TEXT ||
    !(teacher in TEACHER_VOICE) ||
    (voice !== undefined && !(voice in AI_VOICES)) ||
    !ttsTranscript(text)
  ) {
    return send(res, 400, { error: "bad_task" });
  }

  if (keys.length === 0) {
    return send(res, 503, { error: "ai_unavailable", reason: "ai_not_configured", notice: NOTICES.notConfigured });
  }
  // Cache dulu (bila penyimpanan bersama terpasang): materi yang sama
  // tidak membakar kuota/slot. Tanpa penyimpanan, cache IndexedDB
  // klien yang menahan dengar ulang.
  const cKey = cacheKey(teacher, text, voice);
  const cachedRaw = store ? await redis(store, ["GET", cKey]) : null;
  if (typeof cachedRaw === "string" && cachedRaw) {
    try {
      const cached = JSON.parse(cachedRaw);
      if (cached.audioBase64 && cached.mimeType) {
        return send(res, 200, { ...cached, source: "ai", notice: "", audioUrl: "", cached: true });
      }
    } catch {
      // Cache rusak: buat ulang di bawah.
    }
  }

  const ip = String(req.headers["x-forwarded-for"] ?? req.headers["x-real-ip"] ?? "unknown")
    .split(",")[0]
    .trim() || "unknown";
  const slot = await claimSlot(ip, store);
  if (!slot.ok && slot.limited) {
    return send(res, 429, { error: "rate_limited", notice: NOTICES.rateLimited }, { "retry-after": String(slot.retryAfterSec) });
  }
  if (!slot.ok) {
    return send(res, 503, {
      error: "ai_unavailable",
      reason: "rate_limit_store_unavailable",
      notice: NOTICES.storeUnavailable,
    });
  }

  const hasil = await synthesize(text, teacher, keys, voice);
  if (!hasil.ok) {
    return send(res, 503, {
      error: "ai_unavailable",
      reason: hasil.status === 429 ? "quota" : "ai_failed",
      notice: hasil.status === 429 ? NOTICES.quota : NOTICES.aiUnavailable,
    });
  }

  const payload = { audioBase64: hasil.audioBase64, mimeType: hasil.mimeType };
  if (store && JSON.stringify(payload).length <= CACHE_MAX_CHARS) {
    // Best effort: cache gagal tidak menggagalkan suara sesi ini.
    await redis(store, ["SET", cKey, JSON.stringify(payload), "EX", String(CACHE_TTL_SEC)]);
  }
  return send(res, 200, { ...payload, source: "ai", notice: "", audioUrl: "", cached: false });
}

// Untuk pengujian lokal saja (tidak mengubah perilaku endpoint).
export const _internals = { rankTtsModels, pcmToWav16k, wavToPcm, cacheKey, ttsTranscript, AI_VOICES, LIMITS, MEMORY_LIMITS, NOTICES };
