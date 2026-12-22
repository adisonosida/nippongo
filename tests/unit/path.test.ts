import { describe, expect, it } from "vitest";
import { lessonStates, nextLesson, orderLessons } from "@/lib/path";
import type { Course, Lesson, LessonProgress, Unit } from "@/types/db";

const course = { id: "c1", slug: "n5", title: "N5", description: "", jlpt_level: "N5", sort_order: 1, is_published: true } as Course;
const unit = (id: string, so: number) => ({ id, course_id: "c1", title: id, description: "", kind: "mixed", sort_order: so, is_published: true }) as Unit;
const lesson = (id: string, unit_id: string, so: number) => ({ id, unit_id, title: id, description: "", xp_reward: 20, sort_order: so, is_published: true }) as Lesson;
const done = (id: string): LessonProgress => ({ lesson_id: id, status: "completed", best_score: 100, attempts: 1, xp_earned: 10, completed_at: "2026-01-01" });

const ordered = orderLessons([course], [unit("u2", 2), unit("u1", 1)], [lesson("b2", "u2", 1), lesson("a2", "u1", 2), lesson("a1", "u1", 1)]);

describe("jalur belajar", () => {
  it("diurutkan kursus → unit → pelajaran", () => {
    expect(ordered.map((l) => l.id)).toEqual(["a1", "a2", "b2"]);
  });
  it("pelajaran pertama 'current', sisanya tetap terbuka (tidak ada kunci)", () => {
    const s = lessonStates(ordered, {});
    expect(s).toEqual({ a1: "current", a2: "open", b2: "open" });
  });
  it("setelah selesai, berikutnya terbuka", () => {
    const s = lessonStates(ordered, { a1: done("a1") });
    expect(s).toEqual({ a1: "completed", a2: "current", b2: "open" });
    expect(nextLesson(ordered, { a1: done("a1") })?.id).toBe("a2");
  });
  it("melompat ke level lebih sulit diperbolehkan", () => {
    const s = lessonStates(ordered, { b2: done("b2") });
    expect(s.a1).toBe("current");
    expect(s.a2).toBe("open");
    expect(s.b2).toBe("completed");
  });
  it("tidak ada satu pun pelajaran berstatus terkunci", () => {
    const s = lessonStates(ordered, {});
    expect(Object.values(s)).not.toContain("locked");
  });
  it("kursus berbeda punya urutan sendiri (N4 bisa langsung dimulai)", () => {
    const c2 = { ...course, id: "c2", slug: "n4", jlpt_level: "N4", sort_order: 2 } as Course;
    const u3 = { ...unit("u3", 1), course_id: "c2" } as Unit;
    const all = orderLessons([course, c2], [unit("u1", 1), u3], [lesson("a1", "u1", 1), lesson("a2", "u1", 2), lesson("n1", "u3", 1), lesson("n2", "u3", 2)]);
    const s = lessonStates(all, {});
    expect(s).toEqual({ a1: "current", a2: "open", n1: "current", n2: "open" });
  });
  it("semua selesai → tidak ada pelajaran berikutnya", () => {
    expect(nextLesson(ordered, { a1: done("a1"), a2: done("a2"), b2: done("b2") })).toBeNull();
  });
});
