// Memecah supabase/seed.sql menjadi bagian kecil (supabase/seed-parts/*.sql) agar muat di SQL Editor Supabase
// bila file utuh (~1 MB) terlalu besar untuk ditempel. Urutan bagian WAJIB dijalankan 01 → N.
// Pakai: node scripts/split-seed.mjs   (atau: npm run db:seed-parts)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "supabase/seed.sql"), "utf8").split("\n");
const MAX = 240_000; // byte per bagian (aman untuk SQL Editor)

// 1) Pecah menjadi pernyataan "insert ... ;" dengan baris-barisnya.
const stmts = [];
let cur = null;
for (const line of src) {
  if (/^insert into /.test(line)) cur = { head: line, rows: [], tail: "" };
  else if (cur && /^on conflict/.test(line)) { cur.tail = line; stmts.push(cur); cur = null; }
  // Baris baru dimulai dengan "  ('<uuid>'"; baris lain adalah lanjutan teks multibaris dari baris sebelumnya.
  else if (cur && /^\s+\('[0-9a-f-]{36}'/.test(line)) cur.rows.push(line);
  else if (cur && cur.rows.length) cur.rows[cur.rows.length - 1] += "\n" + line;
}
if (cur) throw new Error("pernyataan insert tidak lengkap");

// 2) Pecah tiap pernyataan besar menjadi beberapa insert; satukan menjadi file ≤ MAX.
const pieces = [];
for (const s of stmts) {
  let chunk = [], size = 0;
  const flush = () => {
    if (!chunk.length) return;
    const rows = chunk.map((r, i) => r.replace(/,\s*$/, "") + (i === chunk.length - 1 ? "" : ","));
    pieces.push([s.head, ...rows, s.tail].join("\n") + "\n");
    chunk = []; size = 0;
  };
  for (const r of s.rows) { if (size + r.length > MAX && chunk.length) flush(); chunk.push(r); size += r.length + 1; }
  flush();
}
const parts = [];
let buf = "", n = 0;
for (const p of pieces) { if (buf.length + p.length > MAX && buf) { parts.push(buf); buf = ""; } buf += "\n" + p; }
if (buf) parts.push(buf);

const dir = join(root, "supabase/seed-parts");
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
parts.forEach((body, i) => {
  const name = `seed-${String(i + 1).padStart(2, "0")}-of-${String(parts.length).padStart(2, "0")}.sql`;
  const hdr = `-- Nippongo seed bagian ${i + 1}/${parts.length} (dihasilkan scripts/split-seed.mjs). Jalankan SEMUA bagian berurutan. Aman diulang.\nbegin;\n`;
  writeFileSync(join(dir, name), hdr + body + "\ncommit;\n");
  n += body.length;
});
console.log(`${parts.length} bagian dibuat di supabase/seed-parts/ (${(n / 1024).toFixed(0)} KB)`);
