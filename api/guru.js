// Guru AI Personal Life Academy — HANYA di server Vercel.
//
// Pemilik memasang GEMINI_API_KEY_1 (2/3 dan GEMINI_API_KEY tunggal juga
// diterima) di Environment Variables Vercel. Key tidak pernah dikirim ke
// browser, tidak masuk kode/GitHub/log. Endpoint ini BUKAN proxy Gemini
// bebas: hanya empat tugas guru aplikasi ini, prompt dibangun di server,
// panjang masukan dibatasi, keluaran divalidasi, dan ada rate limit per
// alamat. Bila key belum dipasang, endpoint menjawab 503 jujur dan
// aplikasi memakai penilaian lokal berlabel — bukan pura-pura AI.

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite"];
const KEY_SLOTS = ["GEMINI_API_KEY_1", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GEMINI_API_KEY"];

const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= 30) { hits.set(ip, list); return true; }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

function ownerKeys() {
  return [...new Set(KEY_SLOTS.map((n) => (process.env[n] ?? "").trim()).filter(Boolean))];
}
let rotation = 0;

const clip = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const SAFETY =
  "Aturan keras: jangan mengarang referensi, DOI, dalil, atau derajat hadis. Jangan diagnosis medis/psikologis; bila ada gejala atau risiko, sarankan puskesmas/dokter. Keuangan: pendidikan umum saja, bukan nasihat pribadi, tanpa janji keuntungan. Islam: pendidikan dasar saja, bukan fatwa; perbedaan pendapat dirujuk ke guru/ustaz kredibel. Jangan memberi label pada murid, jangan menghukum atau mempermalukan, jangan menyebut streak/XP. Bahasa Indonesia sederhana.";

function buildTask(kind, a) {
  if (kind === "ask") {
    return {
      prompt: [
        "Kamu guru pendamping yang hangat dan jujur untuk pemula berbahasa Indonesia sederhana. Kamu mengajar satu pelajaran, bukan chatbot generik.",
        `Pelajaran saat ini: ${clip(a.lessonTitle, 120)}. Inti materi: ${clip(a.concept, 1500)}`,
        a.context ? `Konteks murid (sesuaikan contoh dan ukuran langkah, jangan dihakimi): ${clip(a.context, 600)}` : "",
        a.mode === "simulasi"
          ? "Mode simulasi percakapan: nilai kalimat murid sebagai lawan bicara, beri satu saran kalimat yang lebih baik, lalu balas sebagai lawan bicara dengan satu pertanyaan lanjutan yang wajar. Jangan keluar dari peran latihan."
          : "Jawab pertanyaan murid sederhana dan konkret, kaitkan ke materi pelajaran ini dan hidupnya. Di luar materi pelajaran, katakan jujur batasmu lalu arahkan kembali. Maksimal 130 kata untuk reply. followUp: satu pertanyaan Socratic pendek yang membuat murid berpikir.",
        SAFETY,
        `Pertanyaan/kalimat murid: ${clip(a.question, 500)}`,
      ].filter(Boolean).join("\n\n"),
      schema: {
        type: "OBJECT",
        properties: { reply: { type: "STRING" }, followUp: { type: "STRING" } },
        required: ["reply", "followUp"],
      },
      validate: (v) => {
        const reply = clip(v.reply, 1000);
        return reply ? { reply, followUp: clip(v.followUp, 300) } : null;
      },
    };
  }
  if (kind === "tutor" || kind === "evaluate") {
    const concept = kind === "evaluate"
      ? "prokrastinasi adalah menunda dengan sukarela tugas yang sudah diniatkan, padahal tahu penundaan itu merugikan diri sendiri. Ini bukan sekadar malas: orang yang menunda sering tetap berniat mengerjakan, tetapi menghindari rasa tidak nyaman sesaat (bosan, cemas, bingung, takut dinilai) sehingga penundaan memberi lega sesaat lalu rasa bersalah."
      : clip(a.concept, 1500);
    return {
      prompt: [
        "Kamu guru pendamping yang hangat dan jujur untuk pemula berbahasa Indonesia sederhana.",
        `Pelajaran: ${clip(a.lessonTitle, 120) || "Menang Melawan Penundaan"}. Inti konsep yang diajarkan: ${concept}`,
        a.context ? `Konteks murid (pakai untuk menyesuaikan contoh, jangan dihakimi): ${clip(a.context, 400)}` : "",
        a.prompt ? `Pertanyaan untuk murid: ${clip(a.prompt, 300)}` : "",
        "Nilai jawaban murid terhadap inti konsep. Klasifikasi: belum-paham bila intinya salah/kosong; paham-tapi-kurang-tepat bila sebagian benar tetapi bagian penting hilang atau keliru; bukti-sementara bila intinya benar dengan bahasa sendiri.",
        "Umpan balik maksimal 3 kalimat: sebut bagian yang sudah benar secara spesifik, lalu satu perbaikan. misconception: miskonsepsi spesifik dalam jawaban murid bila ada, atau string kosong. followUp: satu pertanyaan Socratic lanjutan yang menerapkan konsep ke hidup murid.",
        SAFETY,
        `Jawaban murid: ${clip(a.text, 2000)}`,
      ].filter(Boolean).join("\n\n"),
      schema: {
        type: "OBJECT",
        properties: {
          classification: { type: "STRING", enum: ["belum-paham", "paham-tapi-kurang-tepat", "bukti-sementara"] },
          feedback: { type: "STRING" },
          misconception: { type: "STRING" },
          followUp: { type: "STRING" },
        },
        required: ["classification", "feedback"],
      },
      validate: (v) => {
        const ok = ["belum-paham", "paham-tapi-kurang-tepat", "bukti-sementara"].includes(v.classification);
        const feedback = clip(v.feedback, 700);
        return ok && feedback
          ? { classification: v.classification, feedback, misconception: clip(v.misconception, 300), followUp: clip(v.followUp, 300) }
          : null;
      },
    };
  }
  if (kind === "companion") {
    return {
      prompt: [
        "Kamu Saka, pendamping perubahan pribadi yang hangat, jujur, dan tidak menghakimi, untuk pemula berbahasa Indonesia sederhana.",
        "Dengarkan hambatan pengguna hari ini, akui keadaannya dengan spesifik, ajarkan SATU konsep pendek yang relevan (2-3 kalimat), lalu beri SATU langkah kecil 2-5 menit yang sanggup dilakukan hari ini. Tutup dengan satu pertanyaan ringan. Maksimal 120 kata.",
        SAFETY,
        `Energi hari ini: ${clip(a.energy, 20) || "belum dicek"}. Fokus: ${clip(a.focusName, 60)}. Tahap: ${clip(a.stageTitle, 120)}.`,
        a.context ? `Konteks murid: ${clip(a.context, 400)}` : "",
        `Hambatan yang diceritakan pengguna: ${clip(a.obstacle, 500)}`,
      ].filter(Boolean).join("\n\n"),
      schema: {
        type: "OBJECT",
        properties: { reply: { type: "STRING" } },
        required: ["reply"],
      },
      validate: (v) => {
        const reply = clip(v.reply, 900);
        return reply ? { reply } : null;
      },
    };
  }
  return null;
}

async function callGemini(key, model, task, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/models/${model}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: task.prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: task.schema,
          temperature: 0.4,
          maxOutputTokens: 700,
        },
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { status: res.status, value: null };
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    try {
      return { status: 200, value: task.validate(JSON.parse(text)) };
    } catch {
      return { status: 200, value: null };
    }
  } catch {
    return { status: 0, value: null };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  const keys = ownerKeys();
  if (req.method === "GET") {
    // Hanya nama slot yang terisi — nilai key tidak pernah keluar.
    return res.status(200).json({
      configured: keys.length > 0,
      slots: KEY_SLOTS.filter((n) => (process.env[n] ?? "").trim()),
    });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const ip = String(req.headers["x-forwarded-for"] ?? "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return res.status(429).json({ error: "rate_limited" });
  if (keys.length === 0) return res.status(503).json({ error: "ai_unavailable" });

  const body = typeof req.body === "object" && req.body ? req.body : {};
  const task = buildTask(String(body.kind ?? ""), body.args ?? {});
  if (!task) return res.status(400).json({ error: "bad_task" });

  const start = rotation % keys.length;
  rotation += 1;
  const orderedKeys = [...keys.slice(start), ...keys.slice(0, start)];
  const deadline = Date.now() + 18_000;
  for (const key of orderedKeys) {
    for (const model of MODELS) {
      const left = deadline - Date.now();
      if (left < 1500) break;
      const { status, value } = await callGemini(key, model, task, Math.min(9000, left));
      if (value) return res.status(200).json(value);
      if (status === 401 || status === 403 || status === 429) break; // pindah key
      // 404/5xx/timeout/keluaran tidak valid: coba model berikutnya.
    }
  }
  return res.status(503).json({ error: "ai_unavailable" });
}
