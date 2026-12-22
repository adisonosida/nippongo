import type { InputMode } from "@/types/content";
import type { ExerciseOption, ExerciseWithOptions } from "@/types/db";

export type ChoiceAnswer = { option_id: string };
export type TypingAnswer = { text: string };
export type ArrangeAnswer = { tokens: string[] };
export type MatchAnswer = { pairs: [string, string][] };
export type AnswerPayload = ChoiceAnswer | TypingAnswer | ArrangeAnswer | MatchAnswer;

/**
 * Normalisasi jawaban ketikan. HARUS identik dengan public.normalize_answer() di database:
 * NFKC, huruf kecil, buang spasi dan tanda baca umum (tanda panjang ー dipertahankan).
 */
export function normalizeAnswer(s: string | null | undefined): string {
  return (s ?? "").normalize("NFKC").replace(/[\s。、.,!?'’-]/g, "").toLowerCase();
}

/**
 * Pemeriksaan lokal untuk umpan balik instan dan mode offline.
 * Server SELALU memeriksa ulang jawaban (public.check_answer); hasil ini hanya untuk tampilan.
 */
export function checkAnswerLocal(ex: ExerciseWithOptions, answer: AnswerPayload | null): boolean {
  if (!answer) return false;
  const mode: InputMode = ex.input_mode;
  if (mode === "choice") {
    const id = (answer as ChoiceAnswer).option_id;
    return ex.options.some((o) => o.id === id && o.is_correct);
  }
  if (mode === "typing") {
    const n = normalizeAnswer((answer as TypingAnswer).text);
    if (!n) return false;
    return [ex.answer ?? "", ...(ex.accepted_answers ?? [])].some((a) => normalizeAnswer(a) === n);
  }
  if (mode === "arrange") {
    const tokens = (answer as ArrangeAnswer).tokens;
    if (!Array.isArray(tokens)) return false;
    const n = normalizeAnswer(tokens.join(""));
    if (!n) return false;
    return [ex.answer ?? "", ...(ex.accepted_answers ?? [])].some((a) => normalizeAnswer(a) === n);
  }
  if (mode === "match") {
    const pairs = (answer as MatchAnswer).pairs;
    const left = ex.options.filter((o) => o.side === "left");
    if (!Array.isArray(pairs) || left.length === 0 || pairs.length !== left.length) return false;
    const byId = new Map<string, ExerciseOption>(ex.options.map((o) => [o.id, o]));
    const usedL = new Set<string>();
    const usedR = new Set<string>();
    for (const [l, r] of pairs) {
      const lo = byId.get(l);
      const ro = byId.get(r);
      if (!lo || !ro || lo.side !== "left" || ro.side !== "right" || lo.pair_key !== ro.pair_key) return false;
      usedL.add(l);
      usedR.add(r);
    }
    return usedL.size === left.length && usedR.size === left.length;
  }
  return false;
}

/** Teks jawaban benar untuk ditampilkan saat jawaban salah. */
export function correctAnswerText(ex: ExerciseWithOptions): string {
  if (ex.input_mode === "choice") return ex.options.find((o) => o.is_correct)?.label ?? ex.answer ?? "";
  if (ex.input_mode === "match") {
    return ex.options
      .filter((o) => o.side === "left")
      .map((l) => `${l.label} = ${ex.options.find((r) => r.side === "right" && r.pair_key === l.pair_key)?.label ?? "?"}`)
      .join("  ·  ");
  }
  return ex.answer ?? "";
}
