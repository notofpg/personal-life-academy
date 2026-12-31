// Penjaga batas cadangan di memori instans serverless.
//
// Dipakai HANYA bila penyimpanan bersama (Upstash Redis) belum dipasang.
// Jujur soal batasnya: penghitung hidup di memori satu instans fungsi,
// jadi batasnya per instans, bukan global sejati — instans baru mulai
// dari nol dan beberapa instans berjalan bersamaan masing-masing punya
// penghitung sendiri. Karena itu batas cadangan dibuat jauh lebih ketat
// dari batas penyimpanan bersama, supaya total pemakaian tetap kecil
// walau ada beberapa instans. Begitu UPSTASH_REDIS_REST_URL +
// UPSTASH_REDIS_REST_TOKEN dipasang, endpoint otomatis kembali memakai
// penyimpanan bersama (batas global sejati) tanpa perubahan kode.
//
// IP tidak pernah disimpan mentah: yang jadi kunci penghitung adalah
// HMAC-nya, dan penghitung lama dibuang berkala.

import { createHmac } from "node:crypto";

const counters = new Map(); // kunci -> { count, expiresAtMs }
const MAX_ENTRIES = 5000;

function prune(nowMs) {
  for (const [key, entry] of counters) {
    if (entry.expiresAtMs <= nowMs) counters.delete(key);
  }
}

/**
 * Mengambil satu slot dari penghitung memori instans ini.
 * limits: { ipPerWindow, ipPerDay, globalPerWindow, globalPerDay,
 *           windowSec, daySec }
 * Mengembalikan { ok:true } atau { ok:false, limited:true, retryAfterSec }.
 * Slot hanya terpakai bila semua batas lolos (permintaan yang ditolak
 * tidak ikut menghabiskan jatah).
 */
export function claimMemorySlot(namespace, ip, secret, limits) {
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  const windowBucket = Math.floor(nowSec / limits.windowSec);
  const dayBucket = Math.floor(nowSec / limits.daySec);
  const who = createHmac("sha256", secret || "pla-penjaga-memori")
    .update(ip)
    .digest("hex")
    .slice(0, 32);
  const specs = [
    { key: `${namespace}:ip:${who}:w:${windowBucket}`, max: limits.ipPerWindow, span: limits.windowSec, bucket: windowBucket },
    { key: `${namespace}:ip:${who}:d:${dayBucket}`, max: limits.ipPerDay, span: limits.daySec, bucket: dayBucket },
    { key: `${namespace}:global:w:${windowBucket}`, max: limits.globalPerWindow, span: limits.windowSec, bucket: windowBucket },
    { key: `${namespace}:global:d:${dayBucket}`, max: limits.globalPerDay, span: limits.daySec, bucket: dayBucket },
  ];

  if (counters.size > MAX_ENTRIES) prune(nowMs);
  // Peta penuh oleh IP-IP baru (serangan): tolak yang baru daripada
  // membiarkan penghitung tumbuh tanpa batas. Pengguna lama yang sudah
  // punya penghitung tetap bisa lewat.
  const isNewIp = !counters.has(specs[0].key) && !counters.has(specs[1].key);
  if (isNewIp && counters.size >= MAX_ENTRIES) {
    return { ok: false, limited: true, retryAfterSec: 600 };
  }

  for (const spec of specs) {
    const entry = counters.get(spec.key);
    if (entry && entry.expiresAtMs > nowMs && entry.count >= spec.max) {
      return {
        ok: false,
        limited: true,
        retryAfterSec: Math.max(1, (spec.bucket + 1) * spec.span - nowSec),
      };
    }
  }
  for (const spec of specs) {
    const entry = counters.get(spec.key);
    if (entry && entry.expiresAtMs > nowMs) {
      entry.count += 1;
    } else {
      counters.set(spec.key, {
        count: 1,
        expiresAtMs: (spec.bucket + 1) * spec.span * 1000,
      });
    }
  }
  return { ok: true };
}

// Untuk pengujian lokal saja.
export const _memoryInternals = { counters };
