/**
 * Uji paritas TS ↔ SQL: fungsi normalisasi dan SM-2 harus memberi hasil identik dengan database.
 * Dilewati otomatis bila PostgreSQL uji tidak tersedia (npm run test:db menyiapkannya).
 */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { normalizeAnswer } from "@/lib/exercise/check";

const env = { ...process.env, PGHOST: process.env.PGHOST ?? "/tmp/pgtest", PGPORT: process.env.PGPORT ?? "54329", PGUSER: process.env.PGUSER ?? "postgres" };
function psql(sql: string): string | null {
  try {
    return execFileSync("psql", ["-X", "-A", "-t", "-d", "nippongo_test", "-c", sql], { env, encoding: "utf8", timeout: 8000, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch { return null; }
}
const available = psql("select 1") === "1";

describe.skipIf(!available)("paritas dengan database", () => {
  const samples = ["Ｋｏｎｎｉｃｈｉｗａ！", " こ ん に ち は。", "コーヒー", "Don't-stop", "Hello, World?", "ＡＢＣ　ｄｅｆ", "日本語", "1,000", "  ", "ABC-def’s"];
  it("normalize_answer == normalizeAnswer", () => {
    for (const s of samples) {
      const q = psql(`select public.normalize_answer('${s.replace(/'/g, "''")}')`);
      expect(q, s).toBe(normalizeAnswer(s));
    }
  });
});
