// Sinkronisasi satu arah: sumber Space Personal Life Academy -> versi web
// mandiri ini. Jalankan: node scripts/sync-from-space.mjs
// Sumber bawaan: ../ts-spaces/personal-life-academy/client/src
// (bisa diganti lewat env PLA_SPACE_SRC).
// Yang disalin: materi + UI yang sama persis. Yang diganti hanya lapisan
// platform: api lokal (src/api.ts, ditulis tangan), main.tsx, dan gambar
// yang disimpan sebagai teks base64 di assets-src/ agar repo cukup teks.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = process.env.PLA_SPACE_SRC
  ? resolve(process.env.PLA_SPACE_SRC)
  : resolve(root, "../ts-spaces/personal-life-academy/client/src");
if (!existsSync(srcDir)) {
  console.error(`Sumber Space tidak ditemukan: ${srcDir}`);
  process.exit(1);
}

const FILES = [
  "App.tsx",
  "curriculum.ts",
  "deep.ts",
  "evidence.ts",
  "focus.tsx",
  "lesson.tsx",
  "module.tsx",
  "paths.ts",
  "plan.ts",
  "session.ts",
  "videos.ts",
  "multi.ts",
  "teacher.tsx",
  "ui.tsx",
  "theme.css",
];

// Batas input yang di Space berasal dari skema server (actionFields macro);
// di versi mandiri ditulis eksplisit dengan nilai yang sama.
const FIELD_LIMITS = [
  ["{...FIELDS.askTeacher.question}", "maxLength={500}"],
  ["{...FIELDS.companionReply.obstacle}", "maxLength={500}"],
  ["{...FIELDS.tutorCheck.text}", "maxLength={2000}"],
  ["{...FIELDS.evaluateExplanation.text}", "maxLength={2000}"],
  ["{...FIELDS.saveProgress.progress.practice.trigger}", "maxLength={200}"],
  ["{...FIELDS.saveProgress.progress.practice.action}", "maxLength={300}"],
];

function transform(name, text) {
  let out = text;
  // Lapisan platform Space yang tidak ada di web mandiri.
  out = out.replace(/import \{ actionFields \} from "@hatch\/space-sdk\/fields" with \{ type: "macro" \};\n/g, "");
  out = out.replace(/import type \{ Actions \} from "\.\.\/\.\.\/server\/src\/actions";\n/g, "");
  out = out.replace(/const FIELDS = actionFields<typeof Actions>\(\);\n/g, "");
  out = out.replace(/import \{ SafeAreaTopScrim \} from "@hatch\/space-sdk\/client";\n/g, "");
  out = out.replace(
    /<SafeAreaTopScrim backgroundColor="var\(--bg\)" \/>/g,
    '<div aria-hidden className="pt-safe shrink-0" />',
  );
  for (const [from, to] of FIELD_LIMITS) out = out.split(from).join(to);
  // Gambar dirujuk URL /img/*.webp (lihat assets-data.ts).
  out = out.replace(
    /import heroAcademy from "\.\/assets\/hero-academy\.webp";/g,
    'import { heroAcademy } from "./assets-data";',
  );
  out = out.replace(
    /import sakaAvatar from "\.\/assets\/saka\.webp";/g,
    'import { sakaAvatar } from "./assets-data";',
  );
  out = out.replace(
    /import biboAvatar from "\.\/assets\/bibo\.webp";/g,
    'import { biboAvatar } from "./assets-data";',
  );
  out = out.replace(
    /import qoriAvatar from "\.\/assets\/qori\.webp";/g,
    'import { qoriAvatar } from "./assets-data";',
  );
  if (out.includes("@hatch/space-sdk") || out.includes("FIELDS.") || out.includes("./assets/")) {
    throw new Error(`Transformasi ${name} belum bersih dari lapisan Space.`);
  }
  return out;
}

for (const name of FILES) {
  const text = readFileSync(join(srcDir, name), "utf8");
  writeFileSync(join(root, "src", name), transform(name, text));
  console.log(`salin ${name}`);
}

const IMAGES = [
  ["heroAcademy", "hero-academy.webp"],
  ["sakaAvatar", "saka.webp"],
  ["biboAvatar", "bibo.webp"],
  ["qoriAvatar", "qori.webp"],
];
// Gambar dirujuk URL /img/*.webp, bukan data URI di dalam bundle JS:
// base64 gambar (~110KB) di chunk utama memaksa HP lemah mem-parse
// gambar sebelum tombol pertama bisa diketuk. Di repo gambar disimpan
// sebagai teks base64 di assets-src/; scripts/materialize-images.mjs
// menulisnya kembali ke public/img/ sebelum dev/build.
mkdirSync(join(root, "public", "img"), { recursive: true });
mkdirSync(join(root, "assets-src"), { recursive: true });
let assets = "// Gambar yang sama dengan Space, disalin ke public/img/ oleh\n// scripts/sync-from-space.mjs — jangan diedit tangan.\n";
for (const [exportName, file] of IMAGES) {
  const bytes = readFileSync(join(srcDir, "assets", file));
  writeFileSync(join(root, "public", "img", file), bytes);
  const b64 = bytes.toString("base64").replace(/(.{76})/g, "$1\n");
  writeFileSync(join(root, "assets-src", `${file}.b64`), `${b64}\n`);
  assets += `export const ${exportName} = "/img/${file}";\n`;
}
writeFileSync(join(root, "src", "assets-data.ts"), assets);
console.log("salin public/img/*.webp + assets-src/*.b64 + assets-data.ts");
console.log("Selesai. api.ts dan main.tsx versi mandiri tidak ditimpa.");
