// Gambar guru/hero disimpan di repo sebagai teks base64 (assets-src/*.b64)
// agar repo cukup berkas teks; skrip ini menulisnya kembali menjadi
// public/img/*.webp sebelum dev/build. Hasilnya tidak di-commit
// (lihat .gitignore).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "assets-src");
const outDir = join(root, "public", "img");
mkdirSync(outDir, { recursive: true });

let count = 0;
for (const name of readdirSync(srcDir).sort()) {
  if (!name.endsWith(".b64")) continue;
  const data = Buffer.from(readFileSync(join(srcDir, name), "utf8").trim(), "base64");
  writeFileSync(join(outDir, name.slice(0, -".b64".length)), data);
  count += 1;
}
console.log(`materialize-images: ${count} gambar -> public/img/`);
