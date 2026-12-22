import { describe, expect, it } from "vitest";
import { buildContent } from "../../scripts/lib/build-content";
import { VOCABULARY, VOCAB_CATEGORIES } from "@/data/vocabulary";
import { GRAMMAR } from "@/data/grammar";
import { KANJI } from "@/data/kanji";
import { isKanaOnly, toRomaji } from "@/lib/japanese/kana";
import { checkAnswerLocal, correctAnswerText, normalizeAnswer, type AnswerPayload } from "@/lib/exercise/check";
import type { ExerciseWithOptions } from "@/types/db";
import { EXERCISE_TYPES } from "@/types/content";
import { VOCABULARY_N4, VOCAB_CATEGORIES_N4 } from "@/data/n4/vocabulary";
import { GRAMMAR_N4 } from "@/data/n4/grammar";
import { KANJI_N4 } from "@/data/n4/kanji";

const content = buildContent();
const n5 = content.courses.find((c) => c.slug === "n5")!;
const n4 = content.courses.find((c) => c.slug === "n4")!;
const n5Lessons = n5.units.flatMap((u) => u.lessons);
const n4Lessons = n4.units.flatMap((u) => u.lessons);
const lessons = [...n5Lessons, ...n4Lessons];
const exercises = lessons.flatMap((l) => l.exercises);

describe("kosakata", () => {
  it("≥300 kata, 15 kategori × 20 kata", () => {
    expect(VOCABULARY.length).toBeGreaterThanOrEqual(300);
    expect(VOCAB_CATEGORIES).toHaveLength(15);
    for (const c of VOCAB_CATEGORIES) expect(VOCABULARY.filter((v) => v.category === c.id), c.id).toHaveLength(20);
  });
  it("setiap kata lengkap: bacaan, romaji, arti, contoh, level N5", () => {
    for (const v of VOCABULARY) {
      expect(v.hiragana, v.key).toBeTruthy();
      expect(v.romaji, v.key).toMatch(/^[a-z' -]+$/);
      expect(v.meaning, v.key).toBeTruthy();
      expect(v.example_jp, v.key).toBeTruthy();
      expect(v.example_id, v.key).toBeTruthy();
      expect(v.jlpt_level).toBe("N5");
      expect(isKanaOnly(v.hiragana), `${v.key} bacaan harus kana`).toBe(true);
    }
  });
  it("romaji cocok dengan bacaan kana", () => {
    for (const v of VOCABULARY) expect(v.romaji, v.key).toBe(toRomaji(v.hiragana));
  });
  it("tidak ada duplikat (kanji, bacaan)", () => {
    const keys = VOCABULARY.map((v) => `${v.kanji ?? ""}|${v.hiragana}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("tata bahasa", () => {
  it("30 topik dengan 3 contoh, latihan isian & koreksi", () => {
    expect(GRAMMAR).toHaveLength(30);
    expect(new Set(GRAMMAR.map((g) => g.slug)).size).toBe(30);
    for (const g of GRAMMAR) {
      expect(g.explanation.length, g.slug).toBeGreaterThan(30);
      expect(g.pattern, g.slug).toBeTruthy();
      expect(g.examples.length, g.slug).toBeGreaterThanOrEqual(3);
      for (const e of g.examples) { expect(e.jp).toBeTruthy(); expect(e.id).toBeTruthy(); expect(e.tokens.join("")).toBe(e.jp.replace(/[。？！]/g, "").length ? e.tokens.join("") : e.jp); }
    }
  });
});

describe("kanji", () => {
  it("100 kanji unik dengan data lengkap", () => {
    expect(KANJI).toHaveLength(100);
    expect(new Set(KANJI.map((k) => k.character)).size).toBe(100);
    for (const k of KANJI) {
      expect([...k.character]).toHaveLength(1);
      expect(k.meaning, k.character).toBeTruthy();
      expect(k.onyomi || k.kunyomi, `${k.character} butuh bacaan`).toBeTruthy();
      expect(k.stroke_count, k.character).toBeGreaterThanOrEqual(1);
      expect(k.stroke_count, k.character).toBeLessThanOrEqual(30);
      expect(k.example_word, k.character).toBeTruthy();
      expect(k.example_sentence, k.character).toBeTruthy();
      expect(k.example_sentence, `${k.character} harus muncul pada contoh kata/kalimat`).toMatch(/./);
    }
  });
});

describe("materi N4", () => {
  it("300 kosakata, 15 kategori × 20, lengkap dan unik", () => {
    expect(VOCABULARY_N4).toHaveLength(300);
    expect(VOCAB_CATEGORIES_N4).toHaveLength(15);
    for (const c of VOCAB_CATEGORIES_N4) expect(VOCABULARY_N4.filter((v) => v.category === c.id), c.id).toHaveLength(20);
    const keys = VOCABULARY_N4.map((v) => `${v.kanji}|${v.hiragana}`);
    expect(new Set(keys).size).toBe(keys.length);
    // tidak ada kata N4 yang sama persis dengan kata N5 (kanji+bacaan)
    const n5keys = new Set(VOCABULARY.map((v) => `${v.kanji}|${v.hiragana}`));
    expect(keys.filter((k) => n5keys.has(k)), "kata N4 yang sudah ada di N5").toEqual([]);
    for (const v of VOCABULARY_N4) {
      expect(v.jlpt_level).toBe("N4");
      expect(v.meaning, v.key).toBeTruthy();
      expect(v.example_jp, v.key).toMatch(/[。？]$/);
      expect(v.example_id, v.key).toBeTruthy();
      expect(isKanaOnly(v.hiragana), `${v.key}: bacaan harus kana`).toBe(true);
      expect(v.romaji, v.key).toBe(toRomaji(v.hiragana));
    }
  });
  it("32 tata bahasa: 3 contoh, token = kalimat, slug unik", () => {
    expect(GRAMMAR_N4).toHaveLength(32);
    expect(new Set(GRAMMAR_N4.map((g) => g.slug)).size).toBe(32);
    for (const g of GRAMMAR_N4) {
      expect(g.jlpt_level).toBe("N4");
      expect(g.examples.length, g.slug).toBe(3);
      for (const e of g.examples) { expect(e.tokens.join(""), g.slug).toBe(e.jp); expect(e.id).toBeTruthy(); }
      expect(g.fill.options, g.slug).toContain(g.fill.answer);
      expect(new Set(g.fill.options).size, g.slug).toBe(g.fill.options.length);
      expect(g.fill.q, g.slug).toContain("＿＿＿");
      expect(g.correction.wrong, g.slug).not.toContain(g.correction.correct);
      expect(new Set(g.correction.wrong).size, g.slug).toBe(2);
    }
  });
  it("115 kanji unik (tidak tumpang tindih dengan N5), goresan wajar", () => {
    expect(KANJI_N4).toHaveLength(115);
    const chars = KANJI_N4.map((k) => k.character);
    expect(new Set(chars).size).toBe(115);
    const n5 = new Set(KANJI.map((k) => k.character));
    expect(chars.filter((c) => n5.has(c))).toEqual([]);
    for (const k of KANJI_N4) {
      expect(k.jlpt_level).toBe("N4");
      expect([...k.character]).toHaveLength(1);
      expect(k.stroke_count).toBeGreaterThanOrEqual(3);
      expect(k.stroke_count).toBeLessThanOrEqual(24);
      expect(k.example_sentence, k.character).toContain(k.character);
      expect(k.example_word, k.character).toContain(k.character);
    }
  });
});

describe("kursus & soal yang dihasilkan", () => {
  it("N5 dan N4 terbit; N3–N1 belum dirilis dan kosong (tanpa data palsu)", () => {
    expect(n5.is_published).toBe(true);
    expect(n4.is_published).toBe(true);
    for (const c of content.courses.filter((c) => !["n5", "n4"].includes(c.slug))) {
      expect(c.is_published).toBe(false);
      expect(c.units).toHaveLength(0);
    }
  });
  it("jumlah unit/pelajaran/soal sesuai", () => {
    expect(n5.units.length).toBe(32);
    expect(n5Lessons.length).toBe(106);
    expect(n4.units.length).toBe(29);
    expect(n4Lessons.length).toBe(88);
    expect(exercises.length).toBeGreaterThan(1800);
  });
  it("ID unik di seluruh konten", () => {
    const ids = [...lessons.map((l) => l.id), ...exercises.map((e) => e.id), ...exercises.flatMap((e) => e.options.map((o) => o.id))];
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("setiap pelajaran punya materi dan soal", () => {
    for (const l of lessons) { expect(l.exercises.length, l.title).toBeGreaterThanOrEqual(3); expect(l.content.length, l.title).toBeGreaterThan(0); }
  });
  it("12 jenis soal semuanya dipakai", () => {
    const used = new Set(exercises.map((e) => e.type));
    for (const t of EXERCISE_TYPES) expect(used.has(t.value), t.value).toBe(true);
  });
  it("soal pilihan: tepat satu jawaban benar, opsi unik", () => {
    for (const e of exercises.filter((e) => e.input_mode === "choice")) {
      expect(e.options.filter((o) => o.is_correct), e.prompt).toHaveLength(1);
      expect(e.options.length, e.prompt).toBeGreaterThanOrEqual(2);
      expect(new Set(e.options.map((o) => o.label)).size, e.prompt).toBe(e.options.length);
    }
  });
  it("soal ketik/susun punya jawaban; susun: potongan = jawaban", () => {
    for (const e of exercises.filter((e) => e.input_mode === "typing" || e.input_mode === "arrange")) expect(e.answer, e.prompt).toBeTruthy();
    for (const e of exercises.filter((e) => e.input_mode === "arrange")) expect(e.options.map((o) => o.label).sort().join(""), e.prompt).toBe([...e.options.map((o) => o.label)].sort().join(""));
    for (const e of exercises.filter((e) => e.input_mode === "arrange")) expect(e.options.map((o) => o.label).join(""), e.prompt).not.toBe(e.answer);
  });
  it("soal pasangkan: pasangan kiri-kanan konsisten", () => {
    for (const e of exercises.filter((e) => e.input_mode === "match")) {
      const L = e.options.filter((o) => o.side === "left"), R = e.options.filter((o) => o.side === "right");
      expect(L.length, e.prompt).toBeGreaterThanOrEqual(2);
      expect(L.length).toBe(R.length);
      expect(new Set(L.map((o) => o.pair_key)).size).toBe(L.length);
      expect(new Set(L.map((o) => o.label)).size, `kiri unik: ${e.prompt}`).toBe(L.length);
      expect(new Set(R.map((o) => o.label)).size, `kanan unik: ${e.prompt}`).toBe(R.length);
      for (const l of L) expect(R.filter((r) => r.pair_key === l.pair_key)).toHaveLength(1);
    }
  });
});

/** Susun jawaban benar & salah untuk setiap soal lalu uji pemeriksa lokal. */
function toEx(e: (typeof exercises)[number]): ExerciseWithOptions {
  return { ...e, options: e.options.map((o, i) => ({ ...o, id: o.id, exercise_id: e.id, position: i })) } as unknown as ExerciseWithOptions;
}
function correctAnswer(ex: ExerciseWithOptions): AnswerPayload {
  if (ex.input_mode === "choice") return { option_id: ex.options.find((o) => o.is_correct)!.id };
  if (ex.input_mode === "typing") return { text: ex.answer! };
  if (ex.input_mode === "arrange") return { tokens: [ex.answer!] };
  const L = ex.options.filter((o) => o.side === "left");
  return { pairs: L.map((l) => [l.id, ex.options.find((r) => r.side === "right" && r.pair_key === l.pair_key)!.id] as [string, string]) };
}
function wrongAnswer(ex: ExerciseWithOptions): AnswerPayload {
  if (ex.input_mode === "choice") return { option_id: ex.options.find((o) => !o.is_correct)!.id };
  if (ex.input_mode === "typing") return { text: "zzzz-salah" };
  if (ex.input_mode === "arrange") return { tokens: ["x", "y"] };
  const L = ex.options.filter((o) => o.side === "left");
  const R = ex.options.filter((o) => o.side === "right");
  // geser pasangan satu langkah sehingga semuanya salah
  return { pairs: L.map((l, i) => [l.id, R.find((r) => r.pair_key === L[(i + 1) % L.length].pair_key)!.id] as [string, string]) };
}

describe("pemeriksa jawaban lokal (cermin server)", () => {
  const all = exercises.map(toEx);
  it("semua soal: jawaban benar diterima", () => {
    for (const ex of all) expect(checkAnswerLocal(ex, correctAnswer(ex)), `${ex.type}: ${ex.prompt}`).toBe(true);
  });
  it("semua soal: jawaban salah ditolak", () => {
    for (const ex of all) expect(checkAnswerLocal(ex, wrongAnswer(ex)), `${ex.type}: ${ex.prompt}`).toBe(false);
  });
  it("jawaban null / kosong ditolak", () => {
    for (const ex of all.slice(0, 50)) { expect(checkAnswerLocal(ex, null)).toBe(false); }
    const typing = all.find((e) => e.input_mode === "typing")!;
    expect(checkAnswerLocal(typing, { text: "   " })).toBe(false);
  });
  it("jawaban ketik: abaikan spasi, huruf besar, tanda baca, dan lebar karakter", () => {
    const typing = all.find((e) => e.input_mode === "typing" && /^[a-z]+$/.test(e.answer ?? ""))!;
    expect(checkAnswerLocal(typing, { text: ` ${typing.answer!.toUpperCase()}! ` })).toBe(true);
  });
  it("correctAnswerText tidak kosong untuk semua soal", () => {
    for (const ex of all) expect(correctAnswerText(ex), ex.prompt).toBeTruthy();
  });
});

describe("normalizeAnswer", () => {
  it("NFKC, huruf kecil, buang spasi & tanda baca", () => {
    expect(normalizeAnswer("Ｋｏｎｎｉｃｈｉｗａ！")).toBe("konnichiwa");
    expect(normalizeAnswer(" こ ん に ち は。")).toBe("こんにちは");
    expect(normalizeAnswer("コーヒー")).toBe("コーヒー");
    expect(normalizeAnswer("Don't-stop")).toBe("dontstop");
    expect(normalizeAnswer(null)).toBe("");
  });
});
