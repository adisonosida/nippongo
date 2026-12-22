/**
 * Pengambilan konten dengan strategi "jaringan dulu, cadangan offline":
 *  1. Online  → ambil dari Supabase, simpan ke IndexedDB.
 *  2. Gagal / offline → pakai cache terakhir atau salinan yang diunduh ("Unduh materi offline").
 */
import { getSupabase } from "@/lib/supabase/client";
import { cacheGet, cacheSet, DOWNLOAD_META_KEY, loadTable, saveTable, type DownloadMeta } from "@/lib/offline/content-store";
import type {
  Achievement, Course, Exercise, ExerciseOption, ExerciseWithOptions, Grammar, Kanji, Lesson, Unit, Vocabulary,
} from "@/types/db";

export const isOnline = () => typeof navigator === "undefined" || navigator.onLine;

async function networkFirst<T>(key: string, fetcher: () => Promise<T>, fallback?: () => Promise<T | undefined>): Promise<T> {
  if (isOnline()) {
    try {
      const data = await fetcher();
      void cacheSet(key, data);
      return data;
    } catch (e) {
      const c = await cacheGet<T>(key);
      if (c) return c.data;
      const f = await fallback?.();
      if (f !== undefined) return f;
      throw e;
    }
  }
  const c = await cacheGet<T>(key);
  if (c) return c.data;
  const f = await fallback?.();
  if (f !== undefined) return f;
  throw new Error("Anda sedang offline dan materi ini belum diunduh.");
}

async function tableRows<T>(name: string): Promise<T[] | undefined> {
  return (await loadTable<T>(name))?.rows;
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? ([] as unknown)) as T;
}

/* ------------------------------------------------------------ jalur belajar */

export interface PathData {
  courses: Course[];
  units: Unit[];
  lessons: Lesson[];
}

export function getPath(): Promise<PathData> {
  return networkFirst<PathData>(
    "path",
    async () => {
      const sb = getSupabase();
      const [c, u, l] = await Promise.all([
        sb.from("courses").select("*").eq("is_published", true).order("sort_order"),
        sb.from("units").select("*").eq("is_published", true).order("sort_order"),
        sb.from("lessons").select("id,unit_id,title,description,xp_reward,sort_order,is_published").eq("is_published", true).order("sort_order"),
      ]);
      return { courses: must<Course[]>(c), units: must<Unit[]>(u), lessons: must<Lesson[]>(l) };
    },
    async () => {
      const [courses, units, lessons] = await Promise.all([
        tableRows<Course>("courses"), tableRows<Unit>("units"), tableRows<Lesson>("lessons"),
      ]);
      if (!courses || !units || !lessons) return undefined;
      return {
        courses: courses.filter((x) => x.is_published).sort((a, b) => a.sort_order - b.sort_order),
        units: units.filter((x) => x.is_published).sort((a, b) => a.sort_order - b.sort_order),
        lessons: lessons.filter((x) => x.is_published).sort((a, b) => a.sort_order - b.sort_order),
      };
    },
  );
}

export interface LessonBundle {
  lesson: Lesson;
  exercises: ExerciseWithOptions[];
}

function attachOptions(exs: Exercise[], opts: ExerciseOption[]): ExerciseWithOptions[] {
  const by = new Map<string, ExerciseOption[]>();
  for (const o of opts) {
    const arr = by.get(o.exercise_id) ?? [];
    arr.push(o);
    by.set(o.exercise_id, arr);
  }
  return exs
    .map((e) => ({ ...e, options: (by.get(e.id) ?? []).sort((a, b) => a.position - b.position) }))
    .sort((a, b) => a.position - b.position);
}

export function getLessonBundle(lessonId: string): Promise<LessonBundle> {
  return networkFirst<LessonBundle>(
    `lesson:${lessonId}`,
    async () => {
      const sb = getSupabase();
      const [lr, er] = await Promise.all([
        sb.from("lessons").select("*").eq("id", lessonId).eq("is_published", true).maybeSingle(),
        sb.from("exercises").select("*").eq("lesson_id", lessonId).eq("is_published", true).order("position"),
      ]);
      const lesson = must<Lesson | null>(lr);
      if (!lesson) throw new Error("Pelajaran tidak ditemukan atau belum dirilis.");
      const exercises = must<Exercise[]>(er);
      const ids = exercises.map((e) => e.id);
      const opts = ids.length ? must<ExerciseOption[]>(await sb.from("exercise_options").select("*").in("exercise_id", ids)) : [];
      return { lesson, exercises: attachOptions(exercises, opts) };
    },
    async () => {
      const [lessons, exs, opts] = await Promise.all([
        tableRows<Lesson>("lessons"), tableRows<Exercise>("exercises"), tableRows<ExerciseOption>("exercise_options"),
      ]);
      if (!lessons || !exs || !opts) return undefined;
      const lesson = lessons.find((l) => l.id === lessonId);
      if (!lesson) return undefined;
      const mine = exs.filter((e) => e.lesson_id === lessonId && e.is_published);
      const ids = new Set(mine.map((e) => e.id));
      return { lesson, exercises: attachOptions(mine, opts.filter((o) => ids.has(o.exercise_id))) };
    },
  );
}

/** Kumpulkan soal untuk sesi latihan dari beberapa pelajaran acak. */
export async function getPracticeSet(kinds: string[] | null, count = 10): Promise<ExerciseWithOptions[]> {
  const path = await getPath();
  const unitKind = new Map(path.units.map((u) => [u.id, u.kind]));
  const pool = path.lessons.filter((l) => !kinds || kinds.includes(unitKind.get(l.unit_id) ?? ""));
  if (!pool.length) return [];
  const chosen = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
  const bundles = await Promise.all(chosen.map((l) => getLessonBundle(l.id)));
  const all = bundles.flatMap((b) => b.exercises).filter((e) => e.type !== "reading_comprehension");
  return all.sort(() => Math.random() - 0.5).slice(0, count);
}

/* --------------------------------------------------------- tabel referensi */

type RefName = "vocabulary" | "grammar" | "kanji" | "achievements";

const ORDER: Record<RefName, string> = {
  vocabulary: "category",
  grammar: "sort_order",
  kanji: "stroke_count",
  achievements: "xp_reward",
};

async function fetchAll<T>(table: string, order: string, filter?: (q: ReturnType<ReturnType<typeof getSupabase>["from"]>["select"] extends (...a: never[]) => infer R ? R : never) => unknown): Promise<T[]> {
  void filter;
  const sb = getSupabase();
  const out: T[] = [];
  const page = 500;
  for (let from = 0; ; from += page) {
    const { data, error } = await sb.from(table).select("*").order(order).order("id").range(from, from + page - 1);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < page) break;
  }
  return out;
}

export function getReference<T>(name: RefName): Promise<T[]> {
  return networkFirst<T[]>(
    `ref:${name}`,
    () => fetchAll<T>(name, ORDER[name]),
    async () => tableRows<T>(name),
  );
}

export const getVocabulary = () => getReference<Vocabulary>("vocabulary");
export const getGrammar = () => getReference<Grammar>("grammar");
export const getKanji = () => getReference<Kanji>("kanji");
export const getAchievements = async () => (await getReference<Achievement>("achievements")).filter((a) => a.is_active);

/* ----------------------------------------------------------- unduh offline */

export type DownloadProgress = (done: number, total: number, label: string) => void;

/** Unduh seluruh materi (teks) ke IndexedDB agar dapat dipelajari tanpa internet. */
export async function downloadAllContent(onProgress?: DownloadProgress): Promise<DownloadMeta> {
  if (!isOnline()) throw new Error("Hubungkan ke internet untuk mengunduh materi.");
  const steps: { name: string; table: string; order: string; eq?: [string, boolean] }[] = [
    { name: "courses", table: "courses", order: "sort_order", eq: ["is_published", true] },
    { name: "units", table: "units", order: "sort_order", eq: ["is_published", true] },
    { name: "lessons", table: "lessons", order: "sort_order", eq: ["is_published", true] },
    { name: "exercises", table: "exercises", order: "position", eq: ["is_published", true] },
    { name: "exercise_options", table: "exercise_options", order: "position" },
    { name: "vocabulary", table: "vocabulary", order: "category" },
    { name: "grammar", table: "grammar", order: "sort_order" },
    { name: "kanji", table: "kanji", order: "stroke_count" },
    { name: "achievements", table: "achievements", order: "xp_reward" },
  ];
  const sb = getSupabase();
  const counts: Record<string, number> = {};
  let i = 0;
  for (const s of steps) {
    onProgress?.(i, steps.length, s.name);
    const rows: unknown[] = [];
    const page = 1000;
    for (let from = 0; ; from += page) {
      let q = sb.from(s.table).select("*");
      if (s.eq) q = q.eq(s.eq[0], s.eq[1]);
      const { data, error } = await q.order(s.order).order("id").range(from, from + page - 1);
      if (error) throw new Error(error.message);
      rows.push(...(data ?? []));
      if (!data || data.length < page) break;
    }
    await saveTable(s.name, rows);
    counts[s.name] = rows.length;
    i++;
  }
  const meta: DownloadMeta = { at: Date.now(), counts };
  await cacheSet(DOWNLOAD_META_KEY, meta);
  onProgress?.(steps.length, steps.length, "selesai");
  return meta;
}

export async function getDownloadMeta(): Promise<DownloadMeta | undefined> {
  return (await cacheGet<DownloadMeta>(DOWNLOAD_META_KEY))?.data;
}
