import { describe, expect, it } from "vitest";
import { masteryOf, sm2Next, SRS_INITIAL } from "@/lib/srs/sm2";
import { computeHearts, estimateLessonXp, levelFromXp, HEART_REGEN_MS, MAX_HEARTS } from "@/lib/gamification";
import { addDays, localDate } from "@/lib/utils/date";

describe("SM-2", () => {
  it("jawaban benar: interval 1 → 6 → 6×ease", () => {
    let s = sm2Next(SRS_INITIAL, true);
    expect(s).toMatchObject({ interval: 1, repetitions: 1 });
    s = sm2Next(s, true);
    expect(s).toMatchObject({ interval: 6, repetitions: 2 });
    s = sm2Next(s, true);
    expect(s.ease).toBe(2.5); // q=4 tidak mengubah ease
    expect(s.interval).toBe(15); // round(6 × 2.5)
  });
  it("jawaban salah mereset repetisi, interval 1 hari, ease turun tetapi tidak di bawah 1.3", () => {
    let s = { ease: 1.35, interval: 30, repetitions: 5 };
    s = sm2Next(s, false);
    expect(s).toMatchObject({ interval: 1, repetitions: 0 });
    expect(s.ease).toBeGreaterThanOrEqual(1.3);
    for (let i = 0; i < 20; i++) s = sm2Next(s, false);
    expect(s.ease).toBe(1.3);
  });
  it("tingkat penguasaan", () => {
    expect(masteryOf(1)).toBe("learning");
    expect(masteryOf(6)).toBe("reviewing");
    expect(masteryOf(21)).toBe("mastered");
  });
});

describe("hati, XP, level", () => {
  const t0 = new Date("2026-01-01T00:00:00Z");
  it("hati pulih 1 per 30 menit hingga maksimum 5", () => {
    expect(computeHearts(2, t0, new Date(t0.getTime() + 29 * 60000)).hearts).toBe(2);
    expect(computeHearts(2, t0, new Date(t0.getTime() + HEART_REGEN_MS)).hearts).toBe(3);
    expect(computeHearts(0, t0, new Date(t0.getTime() + 70 * 60000)).hearts).toBe(2);
    expect(computeHearts(3, t0, new Date(t0.getTime() + 10 * 3600000))).toEqual({ hearts: MAX_HEARTS, nextHeartInMs: 0 });
  });
  it("hitung mundur hati berikutnya", () => {
    const r = computeHearts(1, t0, new Date(t0.getTime() + 10 * 60000));
    expect(r.nextHeartInMs).toBe(20 * 60000);
  });
  it("estimasi XP pelajaran sama dengan aturan server", () => {
    // 10 benar, 0 salah, hadiah 20 → 10*2 + 20 + 5 = 45
    expect(estimateLessonXp({ correct: 10, wrong: 0, lessonReward: 20, firstCompletion: true, passed: true })).toBe(45);
    expect(estimateLessonXp({ correct: 9, wrong: 1, lessonReward: 20, firstCompletion: true, passed: true })).toBe(38);
    expect(estimateLessonXp({ correct: 10, wrong: 0, lessonReward: 20, firstCompletion: false, passed: true })).toBe(11);
    expect(estimateLessonXp({ correct: 3, wrong: 5, lessonReward: 20, firstCompletion: true, passed: false })).toBe(0);
  });
  it("level naik sesuai XP", () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(400).level).toBe(3);
    expect(levelFromXp(150).progress).toBeCloseTo(50 / 300);
  });
});

describe("tanggal", () => {
  it("zona waktu menentukan hari kalender", () => {
    const d = new Date("2026-03-10T18:30:00Z"); // 01:30 WIB hari berikutnya
    expect(localDate(d, "UTC")).toBe("2026-03-10");
    expect(localDate(d, "Asia/Jakarta")).toBe("2026-03-11");
    expect(localDate(d, "America/Los_Angeles")).toBe("2026-03-10");
  });
  it("addDays lintas bulan/tahun", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});
