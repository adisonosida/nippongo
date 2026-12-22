/**
 * Pembangun kurikulum Nippongo.
 * Menyusun course → unit → lesson → exercise dari data di src/data.
 * Seluruh ID dibuat deterministik (UUID v5) sehingga seed.sql idempoten.
 */
import { createHash } from "node:crypto";
import { ACHIEVEMENTS, DAILY_CHALLENGES } from "../../src/data/achievements";
import { GRAMMAR, type GrammarEntry } from "../../src/data/grammar";
import { GRAMMAR_N4 } from "../../src/data/n4/grammar";
import { KANJI_N4 } from "../../src/data/n4/kanji";
import { READING_PASSAGES_N4 } from "../../src/data/n4/reading";
import { VOCABULARY_N4, VOCAB_CATEGORIES_N4 } from "../../src/data/n4/vocabulary";
import { KANJI, type KanjiEntry } from "../../src/data/kanji";
import { READING_PASSAGES } from "../../src/data/reading";
import { VOCABULARY, VOCAB_CATEGORIES, vocabSurface, type VocabEntry } from "../../src/data/vocabulary";
import {
  HIRAGANA_GROUPS,
  KATAKANA_GROUPS,
  collapseLongVowels,
  flattenKana,
  toHiragana,
  type KanaChar,
  type KanaGroup,
} from "../../src/lib/japanese/kana";
import type { ExerciseType, InputMode, LessonCard, UnitKind } from "../../src/types/content";

/* ------------------------------------------------------------------ util */

const NAMESPACE = "6f1d2c8e-9b7a-4a52-8c1e-4e0f6a7b3d10";

export function uuid5(name: string): string {
  const ns = Buffer.from(NAMESPACE.replace(/-/g, ""), "hex");
  const h = createHash("sha1").update(ns).update(name, "utf8").digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const x = h.subarray(0, 16).toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
}

function rng(seed: string): () => number {
  let a = createHash("sha1").update(seed).digest().readUInt32LE(0);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: readonly T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Ambil n pengecoh unik (label berbeda dari jawaban benar) dari kumpulan pool berurutan. */
function pick(correct: string, pools: string[][], n: number, r: () => number): string[] {
  const out: string[] = [];
  const seen = new Set<string>([correct]);
  for (const pool of pools) {
    for (const c of shuffle(pool, r)) {
      if (out.length >= n) break;
      if (!seen.has(c)) {
        seen.add(c);
        out.push(c);
      }
    }
  }
  if (out.length < n) throw new Error(`Pengecoh kurang untuk "${correct}"`);
  return out;
}

const chunk = <T>(arr: T[], n: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
};

/* ----------------------------------------------------------------- tipe */

export interface GenOption {
  id: string;
  label: string;
  is_correct: boolean;
  position: number;
  side: "left" | "right" | null;
  pair_key: string | null;
}

export interface GenExercise {
  id: string;
  lesson_id: string;
  type: ExerciseType;
  input_mode: InputMode;
  prompt: string;
  prompt_extra: string | null;
  audio_text: string | null;
  answer: string | null;
  accepted_answers: string[];
  explanation: string;
  difficulty: 1 | 2 | 3;
  position: number;
  vocabulary_id: string | null;
  kanji_id: string | null;
  options: GenOption[];
}

export interface GenLesson {
  id: string;
  unit_id: string;
  title: string;
  description: string;
  content: LessonCard[];
  xp_reward: number;
  sort_order: number;
  exercises: GenExercise[];
}

export interface GenUnit {
  id: string;
  course_id: string;
  title: string;
  description: string;
  kind: UnitKind;
  sort_order: number;
  is_published: boolean;
  lessons: GenLesson[];
}

export interface GenCourse {
  id: string;
  slug: string;
  title: string;
  description: string;
  jlpt_level: "N5" | "N4" | "N3" | "N2" | "N1";
  sort_order: number;
  is_published: boolean;
  units: GenUnit[];
}

/* --------------------------------------------------- pembuat latihan dasar */

class ExBuilder {
  list: GenExercise[] = [];
  constructor(private lessonKey: string, private lessonId: string) {}

  private base(
    type: ExerciseType,
    mode: InputMode,
    prompt: string,
    explanation: string,
    difficulty: 1 | 2 | 3,
  ): GenExercise {
    const position = this.list.length + 1;
    const id = uuid5(`${this.lessonKey}:ex:${position}:${type}`);
    const ex: GenExercise = {
      id,
      lesson_id: this.lessonId,
      type,
      input_mode: mode,
      prompt,
      prompt_extra: null,
      audio_text: null,
      answer: null,
      accepted_answers: [],
      explanation,
      difficulty,
      position,
      vocabulary_id: null,
      kanji_id: null,
      options: [],
    };
    this.list.push(ex);
    return ex;
  }

  choice(
    type: ExerciseType,
    prompt: string,
    correct: string,
    distractors: string[],
    explanation: string,
    opts: { extra?: string; audio?: string; difficulty?: 1 | 2 | 3; vocab?: string; kanji?: string } = {},
  ) {
    const ex = this.base(type, "choice", prompt, explanation, opts.difficulty ?? 1);
    ex.prompt_extra = opts.extra ?? null;
    ex.audio_text = opts.audio ?? null;
    ex.vocabulary_id = opts.vocab ?? null;
    ex.kanji_id = opts.kanji ?? null;
    ex.answer = correct;
    const r = rng(ex.id);
    const labels = shuffle([correct, ...distractors], r);
    ex.options = labels.map((label, i) => ({
      id: uuid5(`${ex.id}:opt:${i}`),
      label,
      is_correct: label === correct,
      position: i + 1,
      side: null,
      pair_key: null,
    }));
    return ex;
  }

  typing(
    type: ExerciseType,
    prompt: string,
    answer: string,
    accepted: string[],
    explanation: string,
    opts: { extra?: string; difficulty?: 1 | 2 | 3; vocab?: string; kanji?: string } = {},
  ) {
    const ex = this.base(type, "typing", prompt, explanation, opts.difficulty ?? 1);
    ex.prompt_extra = opts.extra ?? null;
    ex.vocabulary_id = opts.vocab ?? null;
    ex.kanji_id = opts.kanji ?? null;
    ex.answer = answer;
    ex.accepted_answers = [...new Set(accepted.filter((a) => a && a !== answer))];
    return ex;
  }

  arrange(
    type: ExerciseType,
    prompt: string,
    tokens: string[],
    explanation: string,
    opts: { extra?: string; difficulty?: 1 | 2 | 3 } = {},
  ) {
    const ex = this.base(type, "arrange", prompt, explanation, opts.difficulty ?? 2);
    ex.prompt_extra = opts.extra ?? null;
    ex.answer = tokens.join("");
    const r = rng(ex.id);
    let order = shuffle(tokens, r);
    // hindari urutan acak yang kebetulan sama dengan jawaban
    if (order.join("") === ex.answer && tokens.length > 1) order = [...order.slice(1), order[0]];
    ex.options = order.map((label, i) => ({
      id: uuid5(`${ex.id}:opt:${i}`),
      label,
      is_correct: false,
      position: i + 1,
      side: null,
      pair_key: null,
    }));
    return ex;
  }

  match(type: ExerciseType, prompt: string, pairs: [string, string][], explanation: string, difficulty: 1 | 2 | 3 = 1) {
    const ex = this.base(type, "match", prompt, explanation, difficulty);
    const r = rng(ex.id);
    const left = pairs.map(([l], i) => ({ l, key: `p${i}` }));
    const right = shuffle(
      pairs.map(([, rt], i) => ({ rt, key: `p${i}` })),
      r,
    );
    const opts: GenOption[] = [];
    left.forEach((x, i) =>
      opts.push({ id: uuid5(`${ex.id}:L:${i}`), label: x.l, is_correct: false, position: i + 1, side: "left", pair_key: x.key }),
    );
    right.forEach((x, i) =>
      opts.push({ id: uuid5(`${ex.id}:R:${i}`), label: x.rt, is_correct: false, position: i + 1, side: "right", pair_key: x.key }),
    );
    ex.options = opts;
    return ex;
  }
}

/* ------------------------------------------------------------------ kana */

const KANA_BY_SCRIPT = {
  hiragana: flattenKana(HIRAGANA_GROUPS, "hiragana"),
  katakana: flattenKana(KATAKANA_GROUPS, "katakana"),
};

function kanaLesson(
  script: "hiragana" | "katakana",
  lessonKey: string,
  lessonId: string,
  chars: KanaChar[],
  extraWords: VocabEntry[] = [],
): { exercises: GenExercise[]; cards: LessonCard[] } {
  const b = new ExBuilder(lessonKey, lessonId);
  const r = rng(lessonKey);
  const type: ExerciseType = script === "hiragana" ? "hiragana_recognition" : "katakana_recognition";
  const name = script === "hiragana" ? "Hiragana" : "Katakana";
  const all = KANA_BY_SCRIPT[script];
  const romajiPool = all.map((c) => c.romaji);
  const kanaPool = all.map((c) => c.kana);
  const lessonRomaji = chars.map((c) => c.romaji);
  const lessonKana = chars.map((c) => c.kana);

  const order = shuffle(chars, r);
  const nA = Math.min(chars.length, 6);
  for (const c of order.slice(0, nA)) {
    b.choice(
      type,
      `Bagaimana cara membaca 「${c.kana}」?`,
      c.romaji,
      pick(c.romaji, [lessonRomaji, romajiPool], 3, r),
      `「${c.kana}」 dibaca 「${c.romaji}」.`,
    );
  }
  for (const c of shuffle(chars, r).slice(0, Math.min(chars.length, 4))) {
    // huruf dengan bunyi sama (じ/ぢ, ず/づ) tidak boleh menjadi pengecoh
    const sameSound = new Set(all.filter((x) => x.romaji === c.romaji).map((x) => x.kana));
    b.choice(
      type,
      `Pilih huruf ${name} untuk bunyi 「${c.romaji}」`,
      c.kana,
      pick(
        c.kana,
        [lessonKana.filter((k) => !sameSound.has(k) || k === c.kana), kanaPool.filter((k) => !sameSound.has(k) || k === c.kana)],
        3,
        r,
      ),
      `Bunyi 「${c.romaji}」 ditulis 「${c.kana}」 dalam ${name}.`,
    );
  }
  if (chars.length >= 5) {
    const sample = shuffle(chars, r).slice(0, 5);
    // pasangan kana-romaji harus unik pada sisi kanan
    const seen = new Set<string>();
    const uniq = sample.filter((c) => (seen.has(c.romaji) ? false : (seen.add(c.romaji), true)));
    if (uniq.length >= 4) {
      b.match(type, "Pasangkan huruf dengan cara bacanya", uniq.map((c) => [c.kana, c.romaji]), `Pasangan huruf ${name} dan romaji-nya.`);
    }
  }
  for (const c of shuffle(chars, r).slice(0, Math.min(chars.length, 2))) {
    b.typing(
      type,
      `Ketik romaji untuk 「${c.kana}」`,
      c.romaji,
      c.alt,
      `「${c.kana}」 dibaca 「${c.romaji}」${c.alt.length ? ` (juga diterima: ${c.alt.join(", ")})` : ""}.`,
      { extra: "Gunakan huruf latin (romaji)." },
    );
  }

  const cards: LessonCard[] = chars.map((c) => ({ type: "char", jp: c.kana, romaji: c.romaji }));

  // kata serapan (hanya katakana): latihan membaca kata nyata
  if (extraWords.length) {
    const words = extraWords;
    const surf = (w: VocabEntry) => w.hiragana;
    for (const w of shuffle(words, r).slice(0, 4)) {
      b.choice(
        "katakana_recognition",
        `Bagaimana cara membaca 「${surf(w)}」?`,
        w.romaji,
        pick(w.romaji, [words.map((x) => x.romaji)], 3, r),
        `「${surf(w)}」 dibaca 「${w.romaji}」 dan berarti "${w.meaning}".`,
        { difficulty: 2, vocab: uuid5(w.key) },
      );
    }
    for (const w of shuffle(words, r).slice(0, 3)) {
      b.choice(
        "translate_jp_id",
        `Apa arti 「${surf(w)}」?`,
        w.meaning,
        pick(w.meaning, [words.map((x) => x.meaning)], 3, r),
        `「${surf(w)}」 (${w.romaji}) berarti "${w.meaning}".`,
        { difficulty: 2, vocab: uuid5(w.key) },
      );
    }
    const mw = shuffle(words, r).slice(0, 5);
    b.match("match_pairs", "Pasangkan kata serapan dengan artinya", mw.map((w) => [surf(w), w.meaning]), "Kata serapan ditulis dengan katakana.", 2);
    for (const w of words) {
      cards.push({
        type: "word",
        jp: w.hiragana,
        reading: w.hiragana,
        romaji: w.romaji,
        meaning: w.meaning,
        example_jp: w.example_jp,
        example_id: w.example_id,
      });
    }
  }
  return { exercises: b.list, cards };
}

/* ------------------------------------------------------------- kosakata */

const vocabLabel = (v: VocabEntry) => (v.kanji && v.kanji !== v.hiragana ? `${v.kanji}（${v.hiragana}）` : v.hiragana);

function vocabAccepted(v: VocabEntry): string[] {
  const h = toHiragana(v.hiragana);
  return [v.hiragana, h, v.romaji, collapseLongVowels(v.romaji), v.kanji];
}

function vocabLesson(lessonKey: string, lessonId: string, words: VocabEntry[], category: string, all: VocabEntry[]) {
  const b = new ExBuilder(lessonKey, lessonId);
  const r = rng(lessonKey);
  const same = all.filter((v) => v.category === category);
  const meaningPool = [same.map((v) => v.meaning), all.map((v) => v.meaning)];
  const labelPool = [same.map(vocabLabel), all.map(vocabLabel)];
  const w = shuffle(words, r);
  const take = (i: number) => w[i % w.length];
  const idOf = (v: VocabEntry) => uuid5(v.key);
  const surface = (v: VocabEntry) => vocabSurface(v);
  const reading = (v: VocabEntry) => (v.kanji ? `${v.hiragana} · ${v.romaji}` : v.romaji);

  // 1) jp → id
  for (let i = 0; i < 3; i++) {
    const v = take(i);
    b.choice("translate_jp_id", `Apa arti 「${surface(v)}」?`, v.meaning, pick(v.meaning, meaningPool, 3, r),
      `「${surface(v)}」 (${v.hiragana}, ${v.romaji}) berarti "${v.meaning}". Contoh: ${v.example_jp} — ${v.example_id}`,
      { extra: reading(v), vocab: idOf(v) });
  }
  // 2) id → jp
  for (let i = 3; i < 6; i++) {
    const v = take(i);
    b.choice("multiple_choice", `Pilih kata Jepang untuk 「${v.meaning}」`, vocabLabel(v), pick(vocabLabel(v), labelPool, 3, r),
      `"${v.meaning}" dalam bahasa Jepang adalah 「${surface(v)}」 (${v.hiragana}, ${v.romaji}).`,
      { vocab: idOf(v) });
  }
  // 3) listening
  {
    const v = take(6);
    b.choice("listening_comprehension", "Dengarkan, lalu pilih artinya", v.meaning, pick(v.meaning, meaningPool, 3, r),
      `Kata yang diucapkan adalah 「${surface(v)}」 (${v.hiragana}, ${v.romaji}) = "${v.meaning}".`,
      { audio: v.hiragana, vocab: idOf(v) });
  }
  // 4) typing id → jp
  for (const i of [7, 8]) {
    const v = take(i);
    b.typing("translate_id_jp", `Tulis dalam bahasa Jepang: 「${v.meaning}」`, v.hiragana, vocabAccepted(v),
      `"${v.meaning}" = 「${surface(v)}」 (${v.hiragana}, ${v.romaji}).`,
      { extra: "Boleh dengan hiragana/katakana, kanji, atau romaji.", difficulty: 2, vocab: idOf(v) });
  }
  // 5) pasangan
  {
    const mw = w.slice(0, 5);
    b.match("match_pairs", "Pasangkan kata dengan artinya", mw.map((v) => [surface(v), v.meaning]), "Latihan memasangkan kosakata dengan artinya.");
  }
  // 6) isian
  let blanks = 0;
  for (const v of w) {
    if (blanks >= 2) break;
    const s = surface(v);
    if (!v.example_jp.includes(s) || s.length < 2) continue;
    const sentence = v.example_jp.replace(s, "＿＿＿");
    const distract = pick(s, [same.map(surface).filter((x) => x.length >= 2), all.map(surface)], 3, r);
    b.choice("fill_blank", `Lengkapi kalimat: ${sentence}`, s, distract,
      `Kalimat lengkap: ${v.example_jp} — ${v.example_id}`,
      { extra: v.example_id, difficulty: 2, vocab: idOf(v) });
    blanks++;
  }
  // pastikan jumlah latihan cukup: tambah jp→id bila isian kurang
  let extra = 9;
  while (b.list.length < 12) {
    const v = take(extra++);
    b.choice("translate_jp_id", `Apa arti 「${surface(v)}」?`, v.meaning, pick(v.meaning, meaningPool, 3, r),
      `「${surface(v)}」 (${v.hiragana}, ${v.romaji}) berarti "${v.meaning}".`,
      { extra: reading(v), vocab: idOf(v) });
  }

  const cards: LessonCard[] = words.map((v) => ({
    type: "word",
    jp: surface(v),
    reading: v.hiragana,
    romaji: v.romaji,
    meaning: v.meaning,
    example_jp: v.example_jp,
    example_id: v.example_id,
  }));
  return { exercises: b.list, cards };
}

/* --------------------------------------------------------------- grammar */

function grammarLesson(lessonKey: string, lessonId: string, g: GrammarEntry, all: GrammarEntry[]) {
  const b = new ExBuilder(lessonKey, lessonId);
  const r = rng(lessonKey);
  const otherTranslations = all.filter((x) => x.slug !== g.slug).flatMap((x) => x.examples.map((e) => e.id));

  const [e0, e1, e2] = g.examples;
  b.choice("translate_jp_id", `Apa arti kalimat ini?\n${e0.jp}`, e0.id, pick(e0.id, [otherTranslations], 3, r),
    `${e0.jp} = "${e0.id}"`, { difficulty: 2 });
  b.choice("fill_blank", g.fill.q, g.fill.answer, pick(g.fill.answer, [g.fill.options], 3, r), g.fill.explain, { difficulty: 2 });
  b.arrange("arrange_words", `Susun menjadi kalimat Jepang yang benar:\n"${e1.id}"`, e1.tokens, `Urutan yang benar: ${e1.jp}`);
  b.choice("grammar_correction", g.correction.prompt, g.correction.correct, [...g.correction.wrong], g.correction.explain, { difficulty: 3 });
  b.arrange("translate_id_jp", `Terjemahkan ke bahasa Jepang:\n"${e2.id}"`, e2.tokens, `Jawaban: ${e2.jp}`, { difficulty: 3 });
  b.choice("translate_jp_id", `Apa arti kalimat ini?\n${e1.jp}`, e1.id, pick(e1.id, [otherTranslations], 3, r), `${e1.jp} = "${e1.id}"`, { difficulty: 2 });

  const cards: LessonCard[] = [
    {
      type: "grammar",
      title: g.title,
      pattern: g.pattern,
      explanation: g.notes ? `${g.explanation}\n\nCatatan: ${g.notes}` : g.explanation,
      examples: g.examples.map((e) => ({ jp: e.jp, id: e.id })),
    },
  ];
  return { exercises: b.list, cards };
}

/* ----------------------------------------------------------------- kanji */

function kanjiLesson(lessonKey: string, lessonId: string, items: KanjiEntry[], all: KanjiEntry[]) {
  const b = new ExBuilder(lessonKey, lessonId);
  const r = rng(lessonKey);
  const meaningPool = [items.map((k) => k.meaning), all.map((k) => k.meaning)];
  const charPool = [items.map((k) => k.character), all.map((k) => k.character)];
  const readingPool = [all.map((k) => k.example_reading)];
  const idOf = (k: KanjiEntry) => uuid5(k.key);

  for (const k of items) {
    b.choice("kanji_recognition", `Apa arti kanji 「${k.character}」?`, k.meaning, pick(k.meaning, meaningPool, 3, r),
      `「${k.character}」 berarti "${k.meaning}". Onyomi: ${k.onyomi}; Kunyomi: ${k.kunyomi}; ${k.stroke_count} goresan.`,
      { kanji: idOf(k) });
  }
  for (const k of shuffle(items, r).slice(0, 3)) {
    b.choice("kanji_recognition", `Pilih kanji untuk 「${k.meaning}」`, k.character, pick(k.character, charPool, 3, r),
      `"${k.meaning}" ditulis 「${k.character}」.`, { kanji: idOf(k) });
  }
  for (const k of shuffle(items, r).slice(0, 2)) {
    b.choice("kanji_recognition", `Bagaimana membaca 「${k.example_word}」?`, k.example_reading, pick(k.example_reading, readingPool, 3, r),
      `「${k.example_word}」 dibaca 「${k.example_reading}」 dan berarti "${k.example_meaning}".`,
      { difficulty: 2, kanji: idOf(k) });
  }
  b.match("match_pairs", "Pasangkan kanji dengan artinya", items.map((k) => [k.character, k.meaning]), "Pasangan kanji dan artinya.");
  let blanks = 0;
  for (const k of shuffle(items, r)) {
    if (blanks >= 2) break;
    if (!k.example_sentence.includes(k.character)) continue;
    b.choice("fill_blank", `Lengkapi kalimat: ${k.example_sentence.replace(k.character, "＿")}`, k.character,
      pick(k.character, [items.map((x) => x.character).filter((c) => c !== k.character), all.map((x) => x.character)], 3, r),
      `Kalimat lengkap: ${k.example_sentence} — ${k.example_sentence_id}`,
      { extra: k.example_sentence_id, difficulty: 2, kanji: idOf(k) });
    blanks++;
  }
  const cards: LessonCard[] = items.map((k) => ({
    type: "kanji",
    jp: k.character,
    onyomi: k.onyomi,
    kunyomi: k.kunyomi,
    meaning: k.meaning,
    strokes: k.stroke_count,
    word: k.example_word,
    word_reading: k.example_reading,
    word_meaning: k.example_meaning,
  }));
  return { exercises: b.list, cards };
}

/* --------------------------------------------------------------- reading */

function readingLesson(lessonKey: string, lessonId: string, passages: typeof READING_PASSAGES) {
  const b = new ExBuilder(lessonKey, lessonId);
  const r = rng(lessonKey);
  for (const p of passages) {
    for (const q of p.questions) {
      b.choice("reading_comprehension", q.prompt, q.answer, pick(q.answer, [q.options], 3, r),
        `${q.explain}\n\nTerjemahan teks: ${p.translation}`, { extra: `${p.title}\n${p.text}`, difficulty: 2 });
    }
  }
  const cards: LessonCard[] = [
    {
      type: "text",
      title: "Tips membaca",
      body: "Baca teks sekali tanpa terjemahan, cari kata yang sudah kamu kenal, lalu jawab pertanyaan. Jika ragu, baca ulang kalimat yang relevan.",
    },
  ];
  return { exercises: b.list, cards };
}

/* --------------------------------------------------------- susun kurikulum */

const isKatakanaOnly = (s: string) => /^[\u30a1-\u30fa\u30fc]+$/.test(s);

function kanaUnits(script: "hiragana" | "katakana", courseId: string, startOrder: number): GenUnit[] {
  const groups: KanaGroup[] = script === "hiragana" ? HIRAGANA_GROUPS : KATAKANA_GROUPS;
  const byId = (ids: string[]) => ids.flatMap((id) => groups.filter((g) => g.id === id));
  const name = script === "hiragana" ? "Hiragana" : "Katakana";
  const charsOf = (gs: KanaGroup[]) => KANA_BY_SCRIPT[script].filter((c) => gs.some((g) => g.id === c.group));

  const plan: { unit: string; desc: string; lessons: string[][]; extra?: boolean }[] = [
    { unit: `${name}: Dasar`, desc: `46 ${name} dasar (gojūon).`, lessons: [["vokal", "k"], ["s", "t"], ["n", "h"], ["m", "y"], ["r", "wn"]] },
    { unit: `${name}: Dakuten & Handakuten`, desc: "Bunyi bersuara (゛) dan huruf P (゜).", lessons: [["g", "z"], ["d", "b"], ["p"]] },
    {
      unit: script === "hiragana" ? `${name}: Youon` : `${name}: Youon & Kata Serapan`,
      desc: script === "hiragana" ? "Gabungan huruf dengan ya/yu/yo kecil." : "Youon, bunyi tambahan, dan kata serapan.",
      lessons: [["yo-kg", "yo-sj"], ["yo-cn", "yo-hbp"], ["yo-mr"]],
      extra: script === "katakana",
    },
  ];
  const units: GenUnit[] = [];
  plan.forEach((u, ui) => {
    const unitKey = `unit:${script}:${ui}`;
    const unitId = uuid5(unitKey);
    const lessonSets = [...u.lessons];
    if (u.extra) lessonSets.push(["kata-extra"]);
    const lessons: GenLesson[] = lessonSets.map((ids, li) => {
      const gs = byId(ids);
      const chars = charsOf(gs);
      const lessonKey = `lesson:${script}:${ui}:${li}`;
      const lessonId = uuid5(lessonKey);
      const isExtra = ids.includes("kata-extra");
      const words = isExtra ? VOCABULARY.filter((v) => isKatakanaOnly(v.hiragana) && v.hiragana.length >= 3) : [];
      const { exercises, cards } = kanaLesson(script, lessonKey, lessonId, chars, words);
      const sample = chars.slice(0, 5).map((c) => c.kana).join(" ");
      return {
        id: lessonId,
        unit_id: unitId,
        title: isExtra ? "Bunyi tambahan & kata serapan" : gs.map((g) => g.title).join(" + "),
        description: `${chars.length} huruf: ${sample}${chars.length > 5 ? " …" : ""}`,
        content: cards,
        xp_reward: 20,
        sort_order: li + 1,
        exercises,
      };
    });
    units.push({
      id: unitId,
      course_id: courseId,
      title: u.unit,
      description: u.desc,
      kind: script,
      sort_order: startOrder + ui,
      is_published: true,
      lessons,
    });
  });
  return units;
}

/** Opsi satu level: kumpulan materi + awalan kunci (kosong untuk N5 agar UUID lama tidak berubah). */
interface LevelSpec {
  level: "N5" | "N4";
  courseId: string;
  prefix: string;
  vocab: VocabEntry[];
  categories: { id: string; title: string }[];
  grammar: GrammarEntry[];
  grammarUnitTitles: string[];
  grammarPerUnit: number;
  kanji: KanjiEntry[];
  reading: typeof READING_PASSAGES;
}

function levelUnits(spec: LevelSpec, startOrder: number): GenUnit[] {
  const { level, courseId, prefix: P } = spec;
  const units: GenUnit[] = [];
  let order = startOrder;
  // kosakata: satu unit per kategori, 2 pelajaran @10 kata
  for (const cat of spec.categories) {
    const unitId = uuid5(`unit:vocab:${cat.id}`);
    const words = spec.vocab.filter((v) => v.category === cat.id);
    const lessons: GenLesson[] = chunk(words, 10).map((ws, li) => {
      const lessonKey = `lesson:vocab:${cat.id}:${li}`;
      const lessonId = uuid5(lessonKey);
      const { exercises, cards } = vocabLesson(lessonKey, lessonId, ws, cat.id, spec.vocab);
      return {
        id: lessonId,
        unit_id: unitId,
        title: `${cat.title} ${li + 1}`,
        description: ws.map(vocabSurface).slice(0, 4).join("・") + "…",
        content: cards,
        xp_reward: 20,
        sort_order: li + 1,
        exercises,
      };
    });
    units.push({
      id: unitId,
      course_id: courseId,
      title: `Kosakata: ${cat.title}`,
      description: `${words.length} kosakata ${level} tentang ${cat.title.toLowerCase()}.`,
      kind: "vocabulary",
      sort_order: order++,
      is_published: true,
      lessons,
    });
  }

  // grammar
  const gUnitTitles = spec.grammarUnitTitles;
  chunk(spec.grammar, spec.grammarPerUnit).forEach((gs, ui) => {
    const unitId = uuid5(`unit:grammar:${P}${ui}`);
    const lessons: GenLesson[] = gs.map((g, li) => {
      const lessonKey = `lesson:grammar:${g.slug}`;
      const lessonId = uuid5(lessonKey);
      const { exercises, cards } = grammarLesson(lessonKey, lessonId, g, spec.grammar);
      return {
        id: lessonId,
        unit_id: unitId,
        title: g.title,
        description: g.pattern,
        content: cards,
        xp_reward: 25,
        sort_order: li + 1,
        exercises,
      };
    });
    units.push({
      id: unitId,
      course_id: courseId,
      title: gUnitTitles[ui],
      description: `Materi tata bahasa ${level} beserta latihannya.`,
      kind: "grammar",
      sort_order: order++,
      is_published: true,
      lessons,
    });
  });

  // kanji: 4 unit @5 pelajaran @5 kanji
  chunk(chunk(spec.kanji, 5), 5).forEach((lessonGroups, ui) => {
    const unitId = uuid5(`unit:kanji:${P}${ui}`);
    const lessons: GenLesson[] = lessonGroups.map((items, li) => {
      const lessonKey = `lesson:kanji:${P}${ui}:${li}`;
      const lessonId = uuid5(lessonKey);
      const { exercises, cards } = kanjiLesson(lessonKey, lessonId, items, spec.kanji);
      return {
        id: lessonId,
        unit_id: unitId,
        title: items.map((k) => k.character).join(" "),
        description: items.map((k) => k.meaning.split(";")[0]).join(", "),
        content: cards,
        xp_reward: 25,
        sort_order: li + 1,
        exercises,
      };
    });
    units.push({
      id: unitId,
      course_id: courseId,
      title: `Kanji ${ui + 1}`,
      description: `${lessonGroups.flat().length} kanji dasar ${level}.`,
      kind: "kanji",
      sort_order: order++,
      is_published: true,
      lessons,
    });
  });

  // membaca
  {
    const unitId = uuid5(`unit:reading:${P}0`);
    const lessons: GenLesson[] = chunk(spec.reading, 2).map((ps, li) => {
      const lessonKey = `lesson:reading:${P}${li}`;
      const lessonId = uuid5(lessonKey);
      const { exercises, cards } = readingLesson(lessonKey, lessonId, ps);
      return {
        id: lessonId,
        unit_id: unitId,
        title: ps.map((p) => p.title).join("・"),
        description: "Latihan membaca teks pendek.",
        content: cards,
        xp_reward: 30,
        sort_order: li + 1,
        exercises,
      };
    });
    units.push({
      id: unitId,
      course_id: courseId,
      title: `Membaca ${level}`,
      description: `Teks pendek orisinal ${level} untuk melatih pemahaman bacaan (bukan soal resmi JLPT).`,
      kind: "reading",
      sort_order: order++,
      is_published: true,
      lessons,
    });
  }
  return units;
}

export interface Content {
  courses: GenCourse[];
  vocabulary: (VocabEntry & { id: string })[];
  grammar: ((typeof GRAMMAR)[number] & { id: string })[];
  kanji: ((typeof KANJI)[number] & { id: string })[];
  achievements: (typeof ACHIEVEMENTS)[number][];
  challenges: typeof DAILY_CHALLENGES;
}

export function buildContent(): Content {
  const n5Id = uuid5("course:n5");
  const units: GenUnit[] = [];
  let order = 1;

  units.push(...kanaUnits("hiragana", n5Id, order));
  order += 3;
  units.push(...kanaUnits("katakana", n5Id, order));
  order += 3;

  // materi per level (N5)
  const N5_SPEC: LevelSpec = {
    level: "N5",
    courseId: n5Id,
    prefix: "",
    vocab: VOCABULARY,
    categories: VOCAB_CATEGORIES,
    grammar: GRAMMAR,
    grammarPerUnit: 5,
    grammarUnitTitles: [
      "Tata Bahasa 1: Kalimat & Partikel Dasar",
      "Tata Bahasa 2: Partikel Tempat dan Cara",
      "Tata Bahasa 3: Arah, Benda, dan Keberadaan",
      "Tata Bahasa 4: Kata Kerja dan Kata Sifat",
      "Tata Bahasa 5: Bentuk Te dan Nai",
      "Tata Bahasa 6: Bentuk Lampau, Keinginan, Ajakan",
    ],
    kanji: KANJI,
    reading: READING_PASSAGES,
  };
  units.push(...levelUnits(N5_SPEC, order));

  // materi N4 (kursus terpisah, tanpa kana)
  const n4Id = uuid5("course:n4");
  const N4_SPEC: LevelSpec = {
    level: "N4",
    courseId: n4Id,
    prefix: "n4:",
    vocab: VOCABULARY_N4,
    categories: VOCAB_CATEGORIES_N4,
    grammar: GRAMMAR_N4,
    grammarPerUnit: 4,
    grammarUnitTitles: [
      "Tata Bahasa N4-1: Izin, Larangan, Kewajiban",
      "Tata Bahasa N4-2: Kemampuan dan Pengalaman",
      "Tata Bahasa N4-3: Rencana, Pendapat, Kutipan",
      "Tata Bahasa N4-4: Saran dan Bentuk Te Lanjutan",
      "Tata Bahasa N4-5: Memberi-Menerima, Pasif, Kausatif",
      "Tata Bahasa N4-6: Pengandaian dan Syarat",
      "Tata Bahasa N4-7: Bersamaan, Tampak, Kabar",
      "Tata Bahasa N4-8: Berlebihan, Sebab, Dugaan",
    ],
    kanji: KANJI_N4,
    reading: READING_PASSAGES_N4,
  };
  const n4Units = levelUnits(N4_SPEC, 1);

  const courses: GenCourse[] = [
    {
      id: n5Id,
      slug: "n5",
      title: "Bahasa Jepang N5 — Pemula",
      description: "Hiragana, katakana, 300 kosakata, 30 tata bahasa, dan 100 kanji dasar untuk level JLPT N5.",
      jlpt_level: "N5",
      sort_order: 1,
      is_published: true,
      units,
    },
    {
      id: n4Id,
      slug: "n4",
      title: "Bahasa Jepang N4 — Dasar Lanjutan",
      description: "300 kosakata, 32 tata bahasa, 115 kanji, dan latihan membaca untuk level JLPT N4. Disusun sebagai kelanjutan N5.",
      jlpt_level: "N4",
      sort_order: 2,
      is_published: true,
      units: n4Units,
    },
    ...(
      [
        ["N3", "n3", "Bahasa Jepang N3 — Menengah"],
        ["N2", "n2", "Bahasa Jepang N2 — Menengah Atas"],
        ["N1", "n1", "Bahasa Jepang N1 — Mahir"],
      ] as const
    ).map(([lvl, slug, title], i): GenCourse => ({
      id: uuid5(`course:${slug}`),
      slug,
      title,
      description: `Materi ${lvl} belum dirilis. Struktur kursus sudah disiapkan agar konten dapat ditambahkan lewat dashboard admin.`,
      jlpt_level: lvl,
      sort_order: i + 3,
      is_published: false,
      units: [],
    })),
  ];

  return {
    courses,
    vocabulary: [...VOCABULARY, ...VOCABULARY_N4].map((v) => ({ ...v, id: uuid5(v.key) })),
    grammar: [...GRAMMAR, ...GRAMMAR_N4].map((g) => ({ ...g, id: uuid5(g.key) })),
    kanji: [...KANJI, ...KANJI_N4].map((k) => ({ ...k, id: uuid5(k.key) })),
    achievements: ACHIEVEMENTS,
    challenges: DAILY_CHALLENGES,
  };
}
