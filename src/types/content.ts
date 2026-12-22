/** Tipe konten pembelajaran bersama (aplikasi + skrip seed). */

export type ExerciseType =
  | "multiple_choice"
  | "translate_jp_id"
  | "translate_id_jp"
  | "fill_blank"
  | "arrange_words"
  | "match_pairs"
  | "hiragana_recognition"
  | "katakana_recognition"
  | "kanji_recognition"
  | "grammar_correction"
  | "reading_comprehension"
  | "listening_comprehension";

export type InputMode = "choice" | "typing" | "arrange" | "match";

export const EXERCISE_TYPES: { value: ExerciseType; label: string }[] = [
  { value: "multiple_choice", label: "Pilihan ganda" },
  { value: "translate_jp_id", label: "Terjemahkan Jepang → Indonesia" },
  { value: "translate_id_jp", label: "Terjemahkan Indonesia → Jepang" },
  { value: "fill_blank", label: "Isi bagian kosong" },
  { value: "arrange_words", label: "Susun kata" },
  { value: "match_pairs", label: "Pasangkan" },
  { value: "hiragana_recognition", label: "Mengenali Hiragana" },
  { value: "katakana_recognition", label: "Mengenali Katakana" },
  { value: "kanji_recognition", label: "Mengenali Kanji" },
  { value: "grammar_correction", label: "Koreksi tata bahasa" },
  { value: "reading_comprehension", label: "Membaca" },
  { value: "listening_comprehension", label: "Mendengarkan" },
];

export type UnitKind = "hiragana" | "katakana" | "vocabulary" | "grammar" | "kanji" | "reading" | "mixed";

export type LessonCard =
  | { type: "char"; jp: string; romaji: string; note?: string }
  | { type: "word"; jp: string; reading: string; romaji: string; meaning: string; example_jp: string; example_id: string }
  | { type: "grammar"; title: string; pattern: string; explanation: string; examples: { jp: string; id: string }[] }
  | {
      type: "kanji";
      jp: string;
      onyomi: string;
      kunyomi: string;
      meaning: string;
      strokes: number;
      word: string;
      word_reading: string;
      word_meaning: string;
    }
  | { type: "text"; title: string; body: string };
