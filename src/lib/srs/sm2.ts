/**
 * SM-2 sederhana — HARUS selaras dengan public._srs_apply() di database.
 * Kualitas: benar = 4, salah = 1. Dipakai untuk pratinjau dan pengujian; server adalah sumber kebenaran.
 */
export interface SrsState {
  ease: number;
  interval: number; // hari
  repetitions: number;
}

export const SRS_INITIAL: SrsState = { ease: 2.5, interval: 0, repetitions: 0 };

export function sm2Next(state: SrsState, correct: boolean): SrsState {
  const q = correct ? 4 : 1;
  let { interval, repetitions } = state;
  if (correct) {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.max(1, Math.round(interval * state.ease));
    repetitions += 1;
  } else {
    repetitions = 0;
    interval = 1;
  }
  const ease = Math.max(1.3, state.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { ease: Math.round(ease * 100) / 100, interval, repetitions };
}

export type Mastery = "new" | "learning" | "reviewing" | "mastered";

export function masteryOf(interval: number): Mastery {
  if (interval >= 21) return "mastered";
  if (interval >= 6) return "reviewing";
  return "learning";
}

export const MASTERY_LABEL: Record<Mastery, string> = {
  new: "Baru",
  learning: "Dipelajari",
  reviewing: "Diulang",
  mastered: "Dikuasai",
};
