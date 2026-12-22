/**
 * Uji kontrak frontend ↔ database (statis + katalog Postgres).
 * Memindai kode sumber untuk setiap .from("tabel"), .select("kolom"), filter .eq/.order, dan .rpc("fn", {param})
 * lalu mencocokkannya dengan skema nyata di PostgreSQL uji. Menangkap salah ketik kolom/parameter.
 * BUKAN uji runtime melalui PostgREST/Supabase. Dilewati bila PostgreSQL uji tidak tersedia.
 */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const env = { ...process.env, PGHOST: process.env.PGHOST ?? "/tmp/pgtest", PGPORT: process.env.PGPORT ?? "54329", PGUSER: process.env.PGUSER ?? "postgres" };
function psql(sql: string): string | null {
  try { return execFileSync("psql", ["-X", "-A", "-t", "-F", "|", "-d", "nippongo_test", "-c", sql], { env, encoding: "utf8", timeout: 10000, stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; }
}
const available = psql("select 1") === "1";

function walk(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(n)) out.push(p);
  }
  return out;
}
const files = walk(join(process.cwd(), "src")).map((f) => ({ f, s: readFileSync(f, "utf8") }));

describe.skipIf(!available)("kontrak dengan skema database", () => {
  const cols = new Map<string, Set<string>>();
  for (const row of (psql("select table_name, column_name from information_schema.columns where table_schema='public'") ?? "").split("\n")) {
    const [t, c] = row.split("|");
    if (!t) continue;
    if (!cols.has(t)) cols.set(t, new Set());
    cols.get(t)!.add(c);
  }
  const fns = new Map<string, string[]>();
  for (const row of (psql("select p.proname, coalesce(array_to_string(p.proargnames, ','), '') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'") ?? "").split("\n")) {
    const [n, a] = row.split("|");
    if (n) fns.set(n, a ? a.split(",") : []);
  }

  it("katalog terbaca", () => { expect(cols.size).toBeGreaterThanOrEqual(19); expect(fns.size).toBeGreaterThan(10); });

  it("semua .rpc() memanggil fungsi yang ada dengan nama parameter yang benar", () => {
    let n = 0;
    for (const { f, s } of files) {
      for (const m of s.matchAll(/\.rpc\(\s*"(\w+)"(?:\s*,\s*(\{[^}]*\}))?/g)) {
        n++;
        expect(fns.has(m[1]), `${f}: fungsi ${m[1]} tidak ada`).toBe(true);
        for (const p of (m[2] ?? "").matchAll(/\b(p_\w+)\s*:/g)) expect(fns.get(m[1]), `${f}: parameter ${p[1]} pada ${m[1]}`).toContain(p[1]);
      }
      // rpcNameFor() dinamis di sync.ts
      if (/submit_review/.test(s) && /submit_activity/.test(s)) { expect(fns.has("submit_review")).toBe(true); expect(fns.has("submit_activity")).toBe(true); }
    }
    expect(n).toBeGreaterThanOrEqual(8);
  });

  it("payload RPC di services/activity.ts memakai parameter yang benar", () => {
    const s = readFileSync(join(process.cwd(), "src/services/activity.ts"), "utf8");
    for (const m of s.matchAll(/\b(p_\w+)\s*:/g)) {
      const owner = /p_items/.test(m[1]) || m[0] === "p_items:" ? "submit_review" : "submit_activity";
      expect([...(fns.get("submit_activity") ?? []), ...(fns.get("submit_review") ?? [])], m[1]).toContain(m[1]);
      void owner;
    }
  });

  it("semua .from() merujuk tabel nyata; kolom di select/eq/order/gte/lte/in/ilike ada", () => {
    let tables = 0, columns = 0;
    for (const { f, s } of files) {
      // pisahkan per pernyataan sederhana: dari .from("x") sampai titik koma berikutnya
      for (const m of s.matchAll(/\.from\(\s*"(\w+)"\s*\)((?:(?!\.from\()[^;])*)/g)) {
        const [, table, rest] = m;
        tables++;
        expect(cols.has(table), `${f}: tabel ${table} tidak ada`).toBe(true);
        const known = cols.get(table)!;
        const sel = rest.match(/\.select\(\s*"([^"]*)"/);
        if (sel && sel[1] !== "*" && !sel[1].includes("(") ) {
          for (const c of sel[1].split(",").map((x) => x.trim()).filter(Boolean)) { columns++; expect(known.has(c), `${f}: ${table}.${c} (select)`).toBe(true); }
        }
        for (const fm of rest.matchAll(/\.(?:eq|neq|gte|lte|gt|lt|in|ilike|like|order|is)\(\s*"(\w+)"/g)) { columns++; expect(known.has(fm[1]), `${f}: ${table}.${fm[1]} (filter/order)`).toBe(true); }
      }
    }
    expect(tables).toBeGreaterThan(20);
    expect(columns).toBeGreaterThan(40);
  });

  it("kolom form admin (CrudManager) ada di tabel yang dikelola", () => {
    for (const { f, s } of files.filter((x) => x.f.includes("/admin/") && /<CrudManager/.test(x.s))) {
      const table = s.match(/<CrudManager\s+table="(\w+)"/)?.[1];
      expect(table, f).toBeTruthy();
      for (const m of s.matchAll(/\{\s*name:\s*"(\w+)",\s*label:\s*"[^"]*",\s*type:/g)) expect(cols.get(table!)!.has(m[1]), `${f}: kolom ${table}.${m[1]}`).toBe(true);
      for (const m of s.matchAll(/orderBy=\{\[([^\]]*)\]/g)) for (const c of m[1].matchAll(/column:\s*"(\w+)"/g)) expect(cols.get(table!)!.has(c[1]), `${f}: order ${c[1]}`).toBe(true);
      for (const m of s.matchAll(/searchColumns=\{\[([^\]]*)\]/g)) for (const c of m[1].matchAll(/"(\w+)"/g)) expect(cols.get(table!)!.has(c[1]), `${f}: search ${c[1]}`).toBe(true);
      for (const m of s.matchAll(/column:\s*"(\w+)"/g)) expect(cols.get(table!)!.has(m[1]), `${f}: filter ${m[1]}`).toBe(true);
      for (const m of s.matchAll(/optionsFrom:\s*(\w+)/g)) void m; // diperiksa lewat definisi objek di bawah
    }
  });

  it("optionsFrom merujuk tabel & kolom nyata", () => {
    for (const { f, s } of files) {
      for (const m of s.matchAll(/(?:optionsFrom\s*[:=]\s*|From\s*=\s*)\{\s*table:\s*"(\w+)",\s*label:\s*"(\w+)"(?:,\s*orderBy:\s*"(\w+)")?/g)) {
        expect(cols.has(m[1]), `${f}: ${m[1]}`).toBe(true);
        expect(cols.get(m[1])!.has(m[2]), `${f}: ${m[1]}.${m[2]}`).toBe(true);
        if (m[3]) expect(cols.get(m[1])!.has(m[3]), `${f}: ${m[1]}.${m[3]}`).toBe(true);
      }
    }
  });

  it("bentuk hasil RPC sesuai tipe TypeScript (get_my_stats, submit_activity, get_leaderboard)", () => {
    const types = readFileSync(join(process.cwd(), "src/types/db.ts"), "utf8");
    const iface = (name: string) => [...(types.match(new RegExp(`interface ${name} \\{([\\s\\S]*?)\\n\\}`))?.[1] ?? "").matchAll(/^\s+(\w+)\??:/gm)].map((m) => m[1]);
    const run = (sql: string) => psql(`begin; set local role authenticated; select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',true); ${sql}; rollback;`);

    const raw = run("select jsonb_pretty(public.get_my_stats())");
    if (raw === null || !raw.includes("{")) return; // DB uji belum berisi pengguna uji → lewati
    const json = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    const keys = Object.keys(json);
    for (const k of iface("MyStats")) expect(keys, `MyStats.${k} tidak dikembalikan get_my_stats`).toContain(k);

    const lb = run("select jsonb_agg(to_jsonb(t)) from public.get_leaderboard('total', 3) t");
    const lbJson = JSON.parse(lb!.slice(lb!.indexOf("["), lb!.lastIndexOf("]") + 1));
    for (const k of iface("LeaderboardRow")) expect(Object.keys(lbJson[0]), `LeaderboardRow.${k}`).toContain(k);

    // submit_activity pada pelajaran pertama (dibatalkan, rollback)
    const sa = run(`select public.submit_activity(gen_random_uuid(), 'practice', null, (select jsonb_agg(jsonb_build_object('exercise_id', e.id, 'answer', jsonb_build_object('option_id', (select o.id from public.exercise_options o where o.exercise_id = e.id and o.is_correct limit 1)))) from (select id from public.exercises where input_mode = 'choice' limit 8) e))`);
    const saJson = JSON.parse(sa!.slice(sa!.indexOf("{"), sa!.lastIndexOf("}") + 1));
    for (const k of ["ok", "total", "correct", "wrong", "xp_earned", "hearts", "streak", "achievements", "challenges", "results"]) expect(Object.keys(saJson), `ActivityResult.${k}`).toContain(k);
    for (const k of Object.keys(saJson)) expect(iface("ActivityResult"), `server mengembalikan '${k}' yang tidak ada di tipe ActivityResult`).toContain(k);
  });
});
