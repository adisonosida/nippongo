/**
 * Menghasilkan supabase/seed.sql dari data konten di src/data.
 * Jalankan: npm run db:seed
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildContent, uuid5 } from "./lib/build-content";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const q = (s: string | null | undefined) => (s === null || s === undefined ? "null" : `'${s.replace(/'/g, "''")}'`);
const j = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;
const arr = (a: string[]) => (a.length ? `array[${a.map(q).join(",")}]::text[]` : "'{}'::text[]");
const n = (v: number | null) => (v === null ? "null" : String(v));
const b = (v: boolean) => (v ? "true" : "false");

function insertRows(table: string, cols: string[], rows: string[][], conflict = "on conflict (id) do nothing", size = 150): string {
  const out: string[] = [];
  for (let i = 0; i < rows.length; i += size) {
    const part = rows.slice(i, i + size).map((r) => `  (${r.join(", ")})`);
    out.push(`insert into public.${table} (${cols.join(", ")}) values\n${part.join(",\n")}\n${conflict};`);
  }
  return out.join("\n\n");
}

const c = buildContent();
const parts: string[] = [];

parts.push(`-- ============================================================================
-- Nippongo — seed data (DIHASILKAN OTOMATIS oleh scripts/generate-seed.ts)
-- Jangan edit manual; ubah data di src/data lalu jalankan: npm run db:seed
-- Aman dijalankan berulang kali (idempotent, memakai ON CONFLICT DO NOTHING).
-- ============================================================================
begin;
`);

parts.push("-- Achievement");
parts.push(
  insertRows(
    "achievements",
    ["id", "code", "title", "description", "icon", "xp_reward", "condition_type", "threshold", "condition_ref"],
    c.achievements.map((a) => [q(uuid5(`ach:${a.code}`)), q(a.code), q(a.title), q(a.description), q(a.icon), n(a.xp_reward), q(a.condition_type), n(a.threshold), q(a.condition_ref)]),
  ),
);

parts.push("-- Tantangan harian");
parts.push(
  insertRows(
    "daily_challenges",
    ["id", "code", "title", "description", "target_type", "target_value", "xp_reward"],
    c.challenges.map((d) => [q(uuid5(`challenge:${d.code}`)), q(d.code), q(d.title), q(d.description), q(d.target_type), n(d.target_value), n(d.xp_reward)]),
  ),
);

parts.push("-- Course");
parts.push(
  insertRows(
    "courses",
    ["id", "slug", "title", "description", "jlpt_level", "sort_order", "is_published"],
    c.courses.map((x) => [q(x.id), q(x.slug), q(x.title), q(x.description), q(x.jlpt_level), n(x.sort_order), b(x.is_published)]),
  ),
);

const units = c.courses.flatMap((x) => x.units);
parts.push("-- Unit");
parts.push(
  insertRows(
    "units",
    ["id", "course_id", "title", "description", "kind", "sort_order", "is_published"],
    units.map((u) => [q(u.id), q(u.course_id), q(u.title), q(u.description), q(u.kind), n(u.sort_order), b(u.is_published)]),
  ),
);

const lessons = units.flatMap((u) => u.lessons);
parts.push("-- Lesson");
parts.push(
  insertRows(
    "lessons",
    ["id", "unit_id", "title", "description", "content", "xp_reward", "sort_order", "is_published"],
    lessons.map((l) => [q(l.id), q(l.unit_id), q(l.title), q(l.description), j(l.content), n(l.xp_reward), n(l.sort_order), "true"]),
    "on conflict (id) do nothing",
    40,
  ),
);

parts.push("-- Kosakata N5");
parts.push(
  insertRows(
    "vocabulary",
    ["id", "kanji", "hiragana", "romaji", "meaning", "example_jp", "example_id", "category", "jlpt_level"],
    c.vocabulary.map((v) => [q(v.id), q(v.kanji || null), q(v.hiragana), q(v.romaji), q(v.meaning), q(v.example_jp), q(v.example_id), q(v.category), q(v.jlpt_level)]),
  ),
);

parts.push("-- Grammar N5");
parts.push(
  insertRows(
    "grammar",
    ["id", "slug", "title", "pattern", "explanation", "notes", "examples", "jlpt_level", "sort_order"],
    c.grammar.map((g, i) => [q(g.id), q(g.slug), q(g.title), q(g.pattern), q(g.explanation), q(g.notes), j(g.examples.map((e) => ({ jp: e.jp, id: e.id, tokens: e.tokens }))), q(g.jlpt_level), n(i + 1)]),
  ),
);

parts.push("-- Kanji N5");
parts.push(
  insertRows(
    "kanji",
    ["id", "character", "onyomi", "kunyomi", "meaning", "stroke_count", "example_word", "example_reading", "example_meaning", "example_sentence", "example_sentence_id", "jlpt_level"],
    c.kanji.map((k) => [q(k.id), q(k.character), q(k.onyomi), q(k.kunyomi), q(k.meaning), n(k.stroke_count), q(k.example_word), q(k.example_reading), q(k.example_meaning), q(k.example_sentence), q(k.example_sentence_id), q(k.jlpt_level)]),
  ),
);

const exercises = lessons.flatMap((l) => l.exercises);
parts.push("-- Latihan");
parts.push(
  insertRows(
    "exercises",
    ["id", "lesson_id", "type", "input_mode", "prompt", "prompt_extra", "audio_text", "answer", "accepted_answers", "explanation", "difficulty", "position", "vocabulary_id", "kanji_id"],
    exercises.map((e) => [q(e.id), q(e.lesson_id), q(e.type), q(e.input_mode), q(e.prompt), q(e.prompt_extra), q(e.audio_text), q(e.answer), arr(e.accepted_answers), q(e.explanation), n(e.difficulty), n(e.position), q(e.vocabulary_id), q(e.kanji_id)]),
  ),
);

parts.push("-- Opsi latihan");
parts.push(
  insertRows(
    "exercise_options",
    ["id", "exercise_id", "label", "is_correct", "position", "side", "pair_key"],
    exercises.flatMap((e) => e.options.map((o) => [q(o.id), q(e.id), q(o.label), b(o.is_correct), n(o.position), q(o.side), q(o.pair_key)])),
    "on conflict (id) do nothing",
    300,
  ),
);

parts.push("commit;\n");

const sql = parts.join("\n\n");
mkdirSync(join(root, "supabase"), { recursive: true });
writeFileSync(join(root, "supabase", "seed.sql"), sql, "utf8");

const stats = {
  courses: c.courses.length,
  units: units.length,
  lessons: lessons.length,
  exercises: exercises.length,
  options: exercises.reduce((s, e) => s + e.options.length, 0),
  vocabulary: c.vocabulary.length,
  grammar: c.grammar.length,
  kanji: c.kanji.length,
  sizeKB: Math.round(Buffer.byteLength(sql) / 1024),
};
console.log("seed.sql ditulis:", stats);
