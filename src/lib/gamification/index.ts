/** Aturan gamifikasi. Angka di sini adalah PERKIRAAN tampilan; server (submit_activity) yang menentukan. */

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 30 * 60 * 1000;
export const XP_PER_CORRECT_LESSON = 2;
export const XP_PERFECT_BONUS = 5;
export const XP_REPEAT_FACTOR = 0.25;
export const XP_PER_CORRECT_PRACTICE = 1;
export const PRACTICE_DAILY_CAP = 30;
export const XP_PER_CORRECT_REVIEW = 2;
export const REVIEW_DAILY_CAP = 60;

export function estimateLessonXp(args: { correct: number; wrong: number; lessonReward: number; firstCompletion: boolean; passed: boolean }): number {
  if (!args.passed) return 0;
  const full = args.correct * XP_PER_CORRECT_LESSON + args.lessonReward + (args.wrong === 0 ? XP_PERFECT_BONUS : 0);
  return args.firstCompletion ? full : Math.floor(full * XP_REPEAT_FACTOR);
}

/** Hitung hati saat ini dari hati tersimpan + waktu pemulihan. */
export function computeHearts(hearts: number, updatedAt: string | Date, now: Date = new Date()) {
  if (hearts >= MAX_HEARTS) return { hearts: MAX_HEARTS, nextHeartInMs: 0 };
  const t = new Date(updatedAt).getTime();
  const gain = Math.floor((now.getTime() - t) / HEART_REGEN_MS);
  const h = Math.min(MAX_HEARTS, hearts + Math.max(0, gain));
  if (h >= MAX_HEARTS) return { hearts: MAX_HEARTS, nextHeartInMs: 0 };
  const into = (now.getTime() - t) - Math.max(0, gain) * HEART_REGEN_MS;
  return { hearts: h, nextHeartInMs: Math.max(0, HEART_REGEN_MS - into) };
}

/** Level pemain dari total XP: level n membutuhkan 100 * (n-1)^2 XP. */
export function levelFromXp(xp: number) {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
  const base = 100 * (level - 1) ** 2;
  const next = 100 * level ** 2;
  return { level, base, next, progress: (xp - base) / (next - base) };
}
