// Menggabungkan seluruh migrasi menjadi supabase/schema.sql (untuk SQL Editor Supabase).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "supabase", "migrations");
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const header = `-- ============================================================================
-- Nippongo — schema.sql (GABUNGAN otomatis dari supabase/migrations/*.sql)
-- Jalankan SEKALI pada project Supabase yang masih kosong (SQL Editor → New query).
-- Dihasilkan oleh: npm run db:schema
-- ============================================================================\n\n`;
const body = files.map((f) => `-- >>>>>>>>>> ${f}\n${readFileSync(join(dir, f), "utf8")}`).join("\n\n");
writeFileSync(join(root, "supabase", "schema.sql"), header + body, "utf8");
console.log("schema.sql ditulis dari", files.length, "migrasi");
